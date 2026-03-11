"""
Vistas de la aplicación de Usuarios.
ViewSets para gestión de usuarios mediante API REST.
"""
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Count

from .models import Usuario
from .serializers import (
    UsuarioSerializer,
    UsuarioDetalleSerializer,
    UsuarioCreacionSerializer,
    UsuarioActualizacionSerializer,
    CambioPasswordSerializer,
)
from services.email_service import enviar_correo_bienvenida


class UsuarioViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión completa de usuarios.
    
    Endpoints disponibles:
    - GET /usuarios/ - Listar usuarios
    - POST /usuarios/ - Crear usuario
    - GET /usuarios/{id}/ - Detalle de usuario
    - PUT /usuarios/{id}/ - Actualizar usuario completo
    - PATCH /usuarios/{id}/ - Actualizar usuario parcialmente
    - DELETE /usuarios/{id}/ - Eliminar usuario
    - POST /usuarios/{id}/cambiar_password/ - Cambiar contraseña
    - GET /usuarios/me/ - Información del usuario actual
    - GET /usuarios/tecnicos/ - Listar solo técnicos
    - GET /usuarios/estadisticas/ - Estadísticas de usuarios
    """
    
    queryset = Usuario.objects.all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    
    # Filtros
    filterset_fields = {
        'rol': ['exact'],
        'departamento': ['exact', 'icontains'],
        'activo': ['exact'],
        'is_staff': ['exact'],
    }
    
    # Búsqueda
    search_fields = [
        'username',
        'first_name',
        'last_name',
        'email',
        'departamento',
    ]
    
    # Ordenamiento
    ordering_fields = [
        'username',
        'email',
        'fecha_creacion',
        'last_login',
    ]
    ordering = ['-fecha_creacion']
    
    def get_serializer_class(self):
        """
        Retorna el serializer apropiado según la acción.
        """
        if self.action == 'create':
            return UsuarioCreacionSerializer
        elif self.action in ['update', 'partial_update']:
            return UsuarioActualizacionSerializer
        elif self.action == 'retrieve':
            return UsuarioDetalleSerializer
        elif self.action == 'cambiar_password':
            return CambioPasswordSerializer
        return UsuarioSerializer
    
    def get_queryset(self):
        """
        Personaliza el queryset con anotaciones para optimización.
        """
        queryset = super().get_queryset()
        
        # Agregar contadores de tickets para estadísticas
        if self.action in ['retrieve', 'list']:
            queryset = queryset.annotate(
                total_tickets=Count('tickets_creados', distinct=True),
                tickets_asignados_count=Count('tickets_asignados', distinct=True)
            )
        
        return queryset
    
    def create(self, request, *args, **kwargs):
        """
        Crea un nuevo usuario y envía correo de bienvenida.
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        usuario = serializer.save()
        
        # Enviar correo de bienvenida (sin bloquear la respuesta si falla)
        enviar_correo_bienvenida(usuario)
        
        # Retornar con serializer detallado
        output_serializer = UsuarioDetalleSerializer(usuario)
        return Response(
            output_serializer.data,
            status=status.HTTP_201_CREATED
        )
    
    def update(self, request, *args, **kwargs):
        """
        Actualiza un usuario existente.
        """
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        usuario = serializer.save()
        
        # Retornar con serializer detallado
        output_serializer = UsuarioDetalleSerializer(usuario)
        return Response(output_serializer.data)
    
    @action(detail=False, methods=['get', 'patch', 'put'])
    def me(self, request):
        """
        Endpoint para obtener y actualizar información del usuario actual.
        GET /usuarios/me/ - Obtener información
        PATCH /usuarios/me/ - Actualizar información parcialmente
        PUT /usuarios/me/ - Actualizar información completa
        """
        if request.method == 'GET':
            serializer = UsuarioDetalleSerializer(request.user)
            return Response(serializer.data)
        
        # Para PATCH y PUT
        partial = request.method == 'PATCH'
        serializer = UsuarioActualizacionSerializer(
            request.user, 
            data=request.data, 
            partial=partial
        )
        serializer.is_valid(raise_exception=True)
        usuario = serializer.save()
        
        # Retornar con serializer detallado
        output_serializer = UsuarioDetalleSerializer(usuario)
        return Response(output_serializer.data)
    
    @action(detail=False, methods=['get'])
    def tecnicos(self, request):
        """
        Endpoint para listar solo usuarios técnicos y administradores.
        GET /usuarios/tecnicos/
        """
        tecnicos = self.get_queryset().filter(
            Q(rol=Usuario.Rol.TECNICO) | Q(rol=Usuario.Rol.ADMIN)
        )
        
        # Aplicar filtros de búsqueda si existen
        tecnicos = self.filter_queryset(tecnicos)
        
        page = self.paginate_queryset(tecnicos)
        if page is not None:
            serializer = UsuarioSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = UsuarioSerializer(tecnicos, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def estadisticas(self, request):
        """
        Endpoint para obtener estadísticas generales de usuarios.
        GET /usuarios/estadisticas/
        """
        from apps.tickets.models import Ticket
        
        total_usuarios = Usuario.objects.count()
        usuarios_activos = Usuario.objects.filter(activo=True).count()
        
        # Contar por rol
        stats_por_rol = {}
        for rol_code, rol_nombre in Usuario.Rol.choices:
            stats_por_rol[rol_code] = {
                'nombre': rol_nombre,
                'count': Usuario.objects.filter(rol=rol_code).count()
            }
        
        # Top usuarios con más tickets creados
        top_creadores = Usuario.objects.annotate(
            total=Count('tickets_creados')
        ).filter(total__gt=0).order_by('-total')[:5]
        
        # Top técnicos con más tickets asignados
        top_tecnicos = Usuario.objects.filter(
            Q(rol=Usuario.Rol.TECNICO) | Q(rol=Usuario.Rol.ADMIN)
        ).annotate(
            total=Count('tickets_asignados')
        ).filter(total__gt=0).order_by('-total')[:5]
        
        return Response({
            'total_usuarios': total_usuarios,
            'usuarios_activos': usuarios_activos,
            'usuarios_inactivos': total_usuarios - usuarios_activos,
            'por_rol': stats_por_rol,
            'top_creadores': UsuarioSerializer(top_creadores, many=True).data,
            'top_tecnicos': UsuarioSerializer(top_tecnicos, many=True).data,
        })
    
    @action(detail=True, methods=['post'])
    def cambiar_password(self, request, pk=None):
        """
        Endpoint para cambiar la contraseña de un usuario.
        POST /usuarios/{id}/cambiar_password/
        
        Body: {
            "password_actual": "...",
            "password_nueva": "...",
            "password_nueva_confirm": "..."
        }
        """
        usuario = self.get_object()
        
        # Solo el mismo usuario puede cambiar su contraseña
        # (en producción esto se controlaría con permisos)
        if request.user.id != usuario.id and not request.user.is_superuser:
            return Response(
                {'error': 'No tienes permiso para cambiar esta contraseña.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = CambioPasswordSerializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        return Response({
            'mensaje': 'Contraseña actualizada exitosamente.'
        })
    
    @action(detail=True, methods=['post'])
    def activar(self, request, pk=None):
        """
        Endpoint para activar un usuario.
        POST /usuarios/{id}/activar/
        """
        usuario = self.get_object()
        usuario.activo = True
        usuario.save()
        
        serializer = UsuarioSerializer(usuario)
        return Response({
            'mensaje': f'Usuario {usuario.username} activado exitosamente.',
            'usuario': serializer.data
        })
    
    @action(detail=True, methods=['post'])
    def desactivar(self, request, pk=None):
        """
        Endpoint para desactivar un usuario.
        POST /usuarios/{id}/desactivar/
        """
        usuario = self.get_object()
        usuario.activo = False
        usuario.save()
        
        serializer = UsuarioSerializer(usuario)
        return Response({
            'mensaje': f'Usuario {usuario.username} desactivado exitosamente.',
            'usuario': serializer.data
        })

