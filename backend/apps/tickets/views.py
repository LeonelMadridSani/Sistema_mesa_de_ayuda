"""
Vistas de la aplicación de Tickets.
ViewSets para gestión de tickets y su historial mediante API REST.
"""
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Count, Avg
from django.utils import timezone

from .models import Ticket, HistorialTicket
from .serializers import (
    TicketSerializer,
    TicketDetalleSerializer,
    TicketCreacionSerializer,
    TicketActualizacionSerializer,
    HistorialTicketSerializer,
)
from .permissions import TicketPermission
from apps.usuarios.models import Usuario
from services.email_service import (
    enviar_correo_nuevo_ticket_admin,
    enviar_correo_asignacion_tecnico,
    enviar_correo_ticket_cerrado,
    enviar_correo_ticket_reabierto,
)


class TicketViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión completa de tickets.
    
    Endpoints disponibles:
    - GET /tickets/ - Listar tickets
    - POST /tickets/ - Crear ticket
    - GET /tickets/{id}/ - Detalle de ticket
    - PUT /tickets/{id}/ - Actualizar ticket completo
    - PATCH /tickets/{id}/ - Actualizar ticket parcialmente
    - DELETE /tickets/{id}/ - Eliminar ticket
    - GET /tickets/mis_tickets/ - Tickets creados por el usuario actual
    - GET /tickets/asignados/ - Tickets asignados al usuario actual (técnicos)
    - GET /tickets/sin_asignar/ - Tickets sin técnico asignado
    - POST /tickets/{id}/asignar/ - Asignar técnico a un ticket
    - POST /tickets/{id}/en_proceso/ - Cambiar ticket a estado EN_PROCESO
    - POST /tickets/{id}/cerrar/ - Cerrar un ticket
    - POST /tickets/{id}/reabrir/ - Reabrir un ticket cerrado
    - GET /tickets/estadisticas/ - Estadísticas de tickets
    """
    
    queryset = Ticket.objects.all()
    permission_classes = [IsAuthenticated, TicketPermission]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    
    # Filtros
    filterset_fields = {
        'estado': ['exact'],
        'prioridad': ['exact'],
        'categoria': ['exact'],
        'usuario_creador': ['exact'],
        'tecnico_asignado': ['exact', 'isnull'],
        'fecha_creacion': ['gte', 'lte', 'date'],
    }
    
    # Búsqueda por texto
    search_fields = [
        'titulo',
        'descripcion',
        'usuario_creador__username',
        'usuario_creador__first_name',
        'usuario_creador__last_name',
        'tecnico_asignado__username',
        'tecnico_asignado__first_name',
        'tecnico_asignado__last_name',
    ]
    
    # Ordenamiento
    ordering_fields = [
        'fecha_creacion',
        'fecha_actualizacion',
        'fecha_cierre',
        'prioridad',
        'estado',
    ]
    ordering = ['-fecha_creacion']
    
    def get_serializer_class(self):
        """
        Retorna el serializer apropiado según la acción.
        """
        if self.action == 'create':
            return TicketCreacionSerializer
        elif self.action in ['update', 'partial_update']:
            return TicketActualizacionSerializer
        elif self.action == 'retrieve':
            return TicketDetalleSerializer
        return TicketSerializer
    
    def get_queryset(self):
        """
        Personaliza el queryset con select_related para optimización.
        Filtra tickets según el rol del usuario SOLO para la acción 'list':
        - ADMIN: ve todos los tickets
        - TECNICO: ve tickets asignados a él
        - CLIENTE: ve solo sus propios tickets creados
        
        Las acciones personalizadas (mis_tickets, asignados) manejan sus propios filtros.
        """
        queryset = super().get_queryset()
        user = self.request.user
        
        # SOLO aplicar filtros de rol para la acción 'list' (GET /tickets/)
        # Las demás acciones (mis_tickets, asignados, retrieve) tienen su propia lógica
        if self.action == 'list':
            if user.rol == 'ADMIN':
                # Admin ve todos los tickets
                pass
            elif user.rol == 'TECNICO':
                # Técnico ve tickets asignados a él
                queryset = queryset.filter(tecnico_asignado=user)
            elif user.rol == 'CLIENTE':
                # Cliente ve solo sus propios tickets
                queryset = queryset.filter(usuario_creador=user)
        
        # Optimizar consultas con select_related
        queryset = queryset.select_related(
            'usuario_creador',
            'tecnico_asignado'
        )
        
        # Para el detalle, incluir prefetch del historial
        if self.action == 'retrieve':
            queryset = queryset.prefetch_related('historial__usuario')
        
        return queryset
    
    def create(self, request, *args, **kwargs):
        """
        Crea un nuevo ticket y notifica a los administradores.
        El usuario creador se establece automáticamente desde request.user.
        """
        serializer = self.get_serializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        ticket = serializer.save()
        
        # Enviar correo a los administradores (sin bloquear la respuesta si falla)
        enviar_correo_nuevo_ticket_admin(ticket)
        
        # Retornar con serializer detallado
        output_serializer = TicketDetalleSerializer(ticket)
        return Response(
            output_serializer.data,
            status=status.HTTP_201_CREATED
        )
    
    def update(self, request, *args, **kwargs):
        """
        Actualiza un ticket existente.
        Los cambios se registran automáticamente en el historial.
        """
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(
            instance,
            data=request.data,
            partial=partial,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        ticket = serializer.save()
        
        # Retornar con serializer detallado
        output_serializer = TicketDetalleSerializer(ticket)
        return Response(output_serializer.data)
    
    def destroy(self, request, *args, **kwargs):
        """
        Elimina un ticket.
        Los clientes solo pueden eliminar sus propios tickets si están ABIERTOS.
        """
        ticket = self.get_object()
        
        # Verificar permisos
        self.check_object_permissions(request, ticket)
        
        # Validación adicional: solo se puede eliminar si está ABIERTO o CERRADO
        if ticket.estado == Ticket.Estado.EN_PROCESO:
            return Response(
                {
                    'error': f'No se puede eliminar el ticket. Los tickets EN PROCESO no pueden ser eliminados porque un técnico está trabajando en ellos. Estado actual: {ticket.get_estado_display()}'
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Guardar información antes de eliminar
        ticket_id = ticket.id
        ticket_titulo = ticket.titulo
        
        # Eliminar el ticket
        ticket.delete()
        
        return Response(
            {
                'mensaje': f'Ticket #{ticket_id} "{ticket_titulo}" eliminado exitosamente.'
            },
            status=status.HTTP_200_OK
        )
    
    @action(detail=False, methods=['get'])
    def mis_tickets(self, request):
        """
        Endpoint para obtener tickets del usuario actual según su rol:
        - CLIENTE: tickets creados por él
        - TECNICO: tickets asignados a él
        - ADMIN: todos los tickets
        GET /tickets/mis_tickets/
        """
        user = request.user
        
        # Filtrar según el rol del usuario
        if user.rol == 'ADMIN':
            # Admin ve todos los tickets
            mis_tickets = self.get_queryset()
        elif user.rol == 'TECNICO':
            # Técnico ve tickets asignados a él
            mis_tickets = self.get_queryset().filter(tecnico_asignado=user)
        else:  # CLIENTE
            # Cliente ve tickets creados por él
            mis_tickets = self.get_queryset().filter(usuario_creador=user)
        
        # Aplicar filtros adicionales
        mis_tickets = self.filter_queryset(mis_tickets)
        
        page = self.paginate_queryset(mis_tickets)
        if page is not None:
            serializer = TicketSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = TicketSerializer(mis_tickets, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def asignados(self, request):
        """
        Endpoint para obtener tickets asignados al usuario actual.
        Solo funciona para técnicos y administradores.
        GET /tickets/asignados/
        """
        # Verificar que el usuario puede gestionar tickets
        if not request.user.puede_gestionar_tickets():
            return Response(
                {'error': 'No tienes permisos para ver tickets asignados.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        tickets_asignados = self.get_queryset().filter(
            tecnico_asignado=request.user
        )
        
        # Aplicar filtros adicionales
        tickets_asignados = self.filter_queryset(tickets_asignados)
        
        page = self.paginate_queryset(tickets_asignados)
        if page is not None:
            serializer = TicketSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = TicketSerializer(tickets_asignados, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def sin_asignar(self, request):
        """
        Endpoint para obtener tickets sin técnico asignado.
        GET /tickets/sin_asignar/
        """
        tickets_sin_asignar = self.get_queryset().filter(
            tecnico_asignado__isnull=True
        ).exclude(
            estado=Ticket.Estado.CERRADO
        )
        
        # Aplicar filtros adicionales
        tickets_sin_asignar = self.filter_queryset(tickets_sin_asignar)
        
        page = self.paginate_queryset(tickets_sin_asignar)
        if page is not None:
            serializer = TicketSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = TicketSerializer(tickets_sin_asignar, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def asignar(self, request, pk=None):
        """
        Endpoint para asignar un técnico a un ticket.
        POST /tickets/{id}/asignar/
        
        Body: {
            "tecnico_id": 1
        }
        """
        ticket = self.get_object()
        tecnico_id = request.data.get('tecnico_id')
        
        if not tecnico_id:
            return Response(
                {'error': 'Debes proporcionar el ID del técnico.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            tecnico = Usuario.objects.get(id=tecnico_id)
        except Usuario.DoesNotExist:
            return Response(
                {'error': 'El técnico especificado no existe.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Verificar que es técnico o admin
        if not tecnico.puede_gestionar_tickets():
            return Response(
                {'error': 'El usuario especificado no es un técnico o administrador.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Asignar el técnico
        tecnico_anterior = ticket.tecnico_asignado
        ticket.tecnico_asignado = tecnico
        ticket.save()
        
        # Registrar en historial
        tipo_cambio = (
            HistorialTicket.TipoCambio.REASIGNACION
            if tecnico_anterior
            else HistorialTicket.TipoCambio.ASIGNACION
        )
        
        HistorialTicket.objects.create(
            ticket=ticket,
            usuario=request.user,
            tipo_cambio=tipo_cambio,
            campo_modificado='tecnico_asignado',
            valor_anterior=str(tecnico_anterior) if tecnico_anterior else '',
            valor_nuevo=str(tecnico),
            comentario=f'Ticket asignado a {tecnico.get_full_name() or tecnico.username}'
        )
        
        # Enviar correo al técnico asignado (sin bloquear la respuesta si falla)
        enviar_correo_asignacion_tecnico(ticket, tecnico)
        
        serializer = TicketDetalleSerializer(ticket)
        return Response({
            'mensaje': f'Ticket asignado exitosamente a {tecnico.get_full_name() or tecnico.username}',
            'ticket': serializer.data
        })
    
    @action(detail=True, methods=['post'])
    def cerrar(self, request, pk=None):
        """
        Endpoint para cerrar un ticket.
        POST /tickets/{id}/cerrar/
        
        Body (requerido): {
            "solucion": "Descripción de la solución aplicada...",
            "comentario": "Ticket resuelto..." (opcional)
        }
        """
        ticket = self.get_object()
        
        # Validar permisos explícitamente
        self.check_object_permissions(request, ticket)
        
        if ticket.estado == Ticket.Estado.CERRADO:
            return Response(
                {'error': 'El ticket ya está cerrado.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validar que se proporcione una solución
        solucion = request.data.get('solucion', '').strip()
        if not solucion:
            return Response(
                {'error': 'Debe proporcionar una descripción de la solución aplicada.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        estado_anterior = ticket.get_estado_display()
        ticket.estado = Ticket.Estado.CERRADO
        ticket.solucion = solucion
        ticket.save()  # El modelo maneja automáticamente fecha_cierre
        
        # Registrar en historial
        comentario = request.data.get('comentario', f'Ticket cerrado. Solución: {solucion[:100]}...')
        HistorialTicket.objects.create(
            ticket=ticket,
            usuario=request.user,
            tipo_cambio=HistorialTicket.TipoCambio.CAMBIO_ESTADO,
            campo_modificado='estado',
            valor_anterior=estado_anterior,
            valor_nuevo='Cerrado',
            comentario=comentario
        )
        
        # Enviar correo al cliente notificando el cierre con la solución
        enviar_correo_ticket_cerrado(ticket)
        
        serializer = TicketDetalleSerializer(ticket)
        return Response({
            'mensaje': 'Ticket cerrado exitosamente.',
            'ticket': serializer.data
        })
    
    @action(detail=True, methods=['post'])
    def reabrir(self, request, pk=None):
        """
        Endpoint para reabrir un ticket cerrado.
        POST /tickets/{id}/reabrir/
        
        Body (opcional): {
            "comentario": "Reabriendo por..."
        }
        """
        ticket = self.get_object()
        
        # Validar permisos explícitamente
        self.check_object_permissions(request, ticket)
        
        if ticket.estado != Ticket.Estado.CERRADO:
            return Response(
                {'error': 'Solo se pueden reabrir tickets cerrados.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        ticket.estado = Ticket.Estado.ABIERTO
        ticket.save()  # El modelo limpia automáticamente fecha_cierre
        
        # Registrar en historial
        comentario = request.data.get('comentario', 'Ticket reabierto')
        HistorialTicket.objects.create(
            ticket=ticket,
            usuario=request.user,
            tipo_cambio=HistorialTicket.TipoCambio.CAMBIO_ESTADO,
            campo_modificado='estado',
            valor_anterior='Cerrado',
            valor_nuevo='Abierto',
            comentario=comentario
        )
        
        # Enviar notificación por email
        enviar_correo_ticket_reabierto(ticket)
        
        serializer = TicketDetalleSerializer(ticket)
        return Response({
            'mensaje': 'Ticket reabierto exitosamente.',
            'ticket': serializer.data
        })
    
    @action(detail=True, methods=['post'])
    def en_proceso(self, request, pk=None):
        """
        Endpoint para cambiar un ticket a estado EN_PROCESO.
        POST /tickets/{id}/en_proceso/
        
        Body (opcional): {
            "comentario": "Comenzando a trabajar en..."
        }
        """
        ticket = self.get_object()
        
        # Validar permisos explícitamente
        self.check_object_permissions(request, ticket)
        
        if ticket.estado == Ticket.Estado.CERRADO:
            return Response(
                {'error': 'No se puede cambiar el estado de un ticket cerrado.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if ticket.estado == Ticket.Estado.EN_PROCESO:
            return Response(
                {'error': 'El ticket ya está en proceso.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        estado_anterior = ticket.get_estado_display()
        ticket.estado = Ticket.Estado.EN_PROCESO
        ticket.save()
        
        # Registrar en historial
        comentario = request.data.get('comentario', 'Ticket puesto en proceso')
        HistorialTicket.objects.create(
            ticket=ticket,
            usuario=request.user,
            tipo_cambio=HistorialTicket.TipoCambio.CAMBIO_ESTADO,
            campo_modificado='estado',
            valor_anterior=estado_anterior,
            valor_nuevo='En Proceso',
            comentario=comentario
        )
        
        serializer = TicketDetalleSerializer(ticket)
        return Response({
            'mensaje': 'Ticket cambiado a "En Proceso" exitosamente.',
            'ticket': serializer.data
        })
    
    @action(detail=False, methods=['get'])
    def estadisticas(self, request):
        """
        Endpoint para obtener estadísticas generales de tickets.
        GET /tickets/estadisticas/
        """
        total_tickets = Ticket.objects.count()
        
        # Estadísticas por estado
        stats_por_estado = {}
        for estado_code, estado_nombre in Ticket.Estado.choices:
            stats_por_estado[estado_code] = {
                'nombre': estado_nombre,
                'count': Ticket.objects.filter(estado=estado_code).count()
            }
        
        # Estadísticas por prioridad
        stats_por_prioridad = {}
        for prioridad_code, prioridad_nombre in Ticket.Prioridad.choices:
            stats_por_prioridad[prioridad_code] = {
                'nombre': prioridad_nombre,
                'count': Ticket.objects.filter(prioridad=prioridad_code).count()
            }
        
        # Estadísticas por categoría
        stats_por_categoria = {}
        for categoria_code, categoria_nombre in Ticket.Categoria.choices:
            stats_por_categoria[categoria_code] = {
                'nombre': categoria_nombre,
                'count': Ticket.objects.filter(categoria=categoria_code).count()
            }
        
        # Tickets sin asignar
        sin_asignar = Ticket.objects.filter(
            tecnico_asignado__isnull=True
        ).exclude(estado=Ticket.Estado.CERRADO).count()
        
        # Últimos tickets creados
        ultimos_tickets = Ticket.objects.order_by('-fecha_creacion')[:5]
        
        return Response({
            'total_tickets': total_tickets,
            'por_estado': stats_por_estado,
            'por_prioridad': stats_por_prioridad,
            'por_categoria': stats_por_categoria,
            'sin_asignar': sin_asignar,
            'ultimos_tickets': TicketSerializer(ultimos_tickets, many=True).data,
        })


class HistorialTicketViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet de solo lectura para el historial de tickets.
    
    Endpoints disponibles:
    - GET /historial/ - Listar historial
    - GET /historial/{id}/ - Detalle de historial
    - GET /historial/por_ticket/?ticket_id={id} - Historial de un ticket específico
    """
    
    queryset = HistorialTicket.objects.all()
    serializer_class = HistorialTicketSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    
    # Filtros
    filterset_fields = {
        'ticket': ['exact'],
        'usuario': ['exact'],
        'tipo_cambio': ['exact'],
        'fecha_cambio': ['gte', 'lte', 'date'],
    }
    
    # Ordenamiento
    ordering_fields = ['fecha_cambio']
    ordering = ['-fecha_cambio']
    
    def get_queryset(self):
        """
        Optimiza el queryset con select_related.
        """
        queryset = super().get_queryset()
        return queryset.select_related('ticket', 'usuario')
    
    @action(detail=False, methods=['get'])
    def por_ticket(self, request):
        """
        Endpoint para obtener el historial de un ticket específico.
        GET /historial/por_ticket/?ticket_id={id}
        """
        ticket_id = request.query_params.get('ticket_id')
        
        if not ticket_id:
            return Response(
                {'error': 'Debes proporcionar el parámetro ticket_id.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            ticket = Ticket.objects.get(id=ticket_id)
        except Ticket.DoesNotExist:
            return Response(
                {'error': 'El ticket especificado no existe.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        historial = self.get_queryset().filter(ticket=ticket)
        
        page = self.paginate_queryset(historial)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(historial, many=True)
        return Response(serializer.data)

