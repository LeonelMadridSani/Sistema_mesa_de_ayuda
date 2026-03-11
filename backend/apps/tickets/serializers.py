"""
Serializers de la aplicación de Tickets.
Transforman los modelos de Ticket y HistorialTicket a JSON y viceversa.
"""
from rest_framework import serializers
from django.utils import timezone
from .models import Ticket, HistorialTicket
from apps.usuarios.models import Usuario


class HistorialTicketSerializer(serializers.ModelSerializer):
    """
    Serializer para el historial de cambios de tickets.
    Muestra quién hizo qué cambio y cuándo.
    """
    
    # Información del usuario en formato legible
    usuario_username = serializers.CharField(source='usuario.username', read_only=True)
    usuario_nombre = serializers.SerializerMethodField()
    tipo_cambio_display = serializers.CharField(source='get_tipo_cambio_display', read_only=True)
    
    # Fecha formateada
    fecha_cambio_formateada = serializers.SerializerMethodField()
    
    class Meta:
        model = HistorialTicket
        fields = [
            'id',
            'ticket',
            'usuario',
            'usuario_username',
            'usuario_nombre',
            'tipo_cambio',
            'tipo_cambio_display',
            'campo_modificado',
            'valor_anterior',
            'valor_nuevo',
            'comentario',
            'fecha_cambio',
            'fecha_cambio_formateada',
        ]
        read_only_fields = ['id', 'fecha_cambio']
    
    def get_usuario_nombre(self, obj):
        """Retorna el nombre completo del usuario que hizo el cambio."""
        if obj.usuario:
            return obj.usuario.get_full_name() or obj.usuario.username
        return 'Sistema'
    
    def get_fecha_cambio_formateada(self, obj):
        """Retorna la fecha formateada en español."""
        return obj.fecha_cambio.strftime('%d/%m/%Y %H:%M:%S')


class TicketSerializer(serializers.ModelSerializer):
    """
    Serializer básico de Ticket para listados.
    Muestra información esencial con relaciones legibles.
    """
    
    # Campos display (legibles)
    categoria_display = serializers.CharField(source='get_categoria_display', read_only=True)
    prioridad_display = serializers.CharField(source='get_prioridad_display', read_only=True)
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    
    # Información de usuarios en formato legible
    creador_username = serializers.CharField(source='usuario_creador.username', read_only=True)
    creador_nombre = serializers.SerializerMethodField()
    tecnico_username = serializers.CharField(source='tecnico_asignado.username', read_only=True, allow_null=True)
    tecnico_nombre = serializers.SerializerMethodField()
    
    # Propiedades del modelo
    esta_abierto = serializers.BooleanField(read_only=True)
    esta_cerrado = serializers.BooleanField(read_only=True)
    tiene_tecnico_asignado = serializers.BooleanField(read_only=True)
    
    # Fechas formateadas
    fecha_creacion_formateada = serializers.SerializerMethodField()
    
    class Meta:
        model = Ticket
        fields = [
            'id',
            'titulo',
            'descripcion',
            'categoria',
            'categoria_display',
            'prioridad',
            'prioridad_display',
            'estado',
            'estado_display',
            # Usuario creador
            'usuario_creador',
            'creador_username',
            'creador_nombre',
            # Técnico asignado
            'tecnico_asignado',
            'tecnico_username',
            'tecnico_nombre',
            # Propiedades
            'esta_abierto',
            'esta_cerrado',
            'tiene_tecnico_asignado',
            # Fechas
            'fecha_creacion',
            'fecha_creacion_formateada',
            'fecha_actualizacion',
            'imagen',
            'solucion',
        ]
        read_only_fields = [
            'id',
            'usuario_creador',
            'fecha_creacion',
            'fecha_actualizacion',
        ]
    
    def get_creador_nombre(self, obj):
        """Retorna el nombre completo del creador."""
        return obj.usuario_creador.get_full_name() or obj.usuario_creador.username
    
    def get_tecnico_nombre(self, obj):
        """Retorna el nombre completo del técnico asignado."""
        if obj.tecnico_asignado:
            return obj.tecnico_asignado.get_full_name() or obj.tecnico_asignado.username
        return None
    
    def get_fecha_creacion_formateada(self, obj):
        """Retorna la fecha de creación formateada."""
        return obj.fecha_creacion.strftime('%d/%m/%Y %H:%M')


class TicketDetalleSerializer(serializers.ModelSerializer):
    """
    Serializer detallado de Ticket con toda la información.
    Incluye historial completo de cambios.
    """
    
    # Campos display (legibles)
    categoria_display = serializers.CharField(source='get_categoria_display', read_only=True)
    prioridad_display = serializers.CharField(source='get_prioridad_display', read_only=True)
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    
    # Información de usuarios en formato legible
    creador_username = serializers.CharField(source='usuario_creador.username', read_only=True)
    creador_nombre = serializers.SerializerMethodField()
    creador_email = serializers.CharField(source='usuario_creador.email', read_only=True)
    creador_departamento = serializers.CharField(source='usuario_creador.departamento', read_only=True)
    
    tecnico_username = serializers.CharField(source='tecnico_asignado.username', read_only=True, allow_null=True)
    tecnico_nombre = serializers.SerializerMethodField()
    tecnico_email = serializers.CharField(source='tecnico_asignado.email', read_only=True, allow_null=True)
    
    # Propiedades del modelo
    esta_abierto = serializers.BooleanField(read_only=True)
    esta_cerrado = serializers.BooleanField(read_only=True)
    tiene_tecnico_asignado = serializers.BooleanField(read_only=True)
    tiempo_resolucion = serializers.SerializerMethodField()
    
    # Historial de cambios
    historial = HistorialTicketSerializer(many=True, read_only=True)
    total_cambios = serializers.SerializerMethodField()
    
    # Fechas formateadas
    fecha_creacion_formateada = serializers.SerializerMethodField()
    fecha_actualizacion_formateada = serializers.SerializerMethodField()
    fecha_cierre_formateada = serializers.SerializerMethodField()
    
    class Meta:
        model = Ticket
        fields = [
            'id',
            'titulo',
            'descripcion',
            'categoria',
            'categoria_display',
            'prioridad',
            'prioridad_display',
            'estado',
            'estado_display',
            # Usuario creador
            'usuario_creador',
            'creador_username',
            'creador_nombre',
            'creador_email',
            'creador_departamento',
            # Técnico asignado
            'tecnico_asignado',
            'tecnico_username',
            'tecnico_nombre',
            'tecnico_email',
            # Propiedades
            'esta_abierto',
            'esta_cerrado',
            'tiene_tecnico_asignado',
            'tiempo_resolucion',
            # Fechas
            'fecha_creacion',
            'fecha_creacion_formateada',
            'fecha_actualizacion',
            'fecha_actualizacion_formateada',
            'fecha_cierre',
            'fecha_cierre_formateada',
            'solucion',
            # Historial
            'historial',
            'total_cambios',
            'imagen',
        ]
        read_only_fields = [
            'id',
            'usuario_creador',
            'fecha_creacion',
            'fecha_actualizacion',
            'fecha_cierre',
        ]
    
    def get_creador_nombre(self, obj):
        """Retorna el nombre completo del creador."""
        return obj.usuario_creador.get_full_name() or obj.usuario_creador.username
    
    def get_tecnico_nombre(self, obj):
        """Retorna el nombre completo del técnico asignado."""
        if obj.tecnico_asignado:
            return obj.tecnico_asignado.get_full_name() or obj.tecnico_asignado.username
        return None
    
    def get_tiempo_resolucion(self, obj):
        """Retorna el tiempo de resolución en formato legible."""
        tiempo = obj.tiempo_resolucion
        if tiempo:
            dias = tiempo.days
            horas = tiempo.seconds // 3600
            minutos = (tiempo.seconds % 3600) // 60
            
            partes = []
            if dias > 0:
                partes.append(f"{dias} día{'s' if dias != 1 else ''}")
            if horas > 0:
                partes.append(f"{horas} hora{'s' if horas != 1 else ''}")
            if minutos > 0:
                partes.append(f"{minutos} minuto{'s' if minutos != 1 else ''}")
            
            return ', '.join(partes) if partes else 'Menos de 1 minuto'
        return None
    
    def get_total_cambios(self, obj):
        """Retorna el total de cambios registrados en el historial."""
        return obj.historial.count()
    
    def get_fecha_creacion_formateada(self, obj):
        """Retorna la fecha de creación formateada."""
        return obj.fecha_creacion.strftime('%d/%m/%Y %H:%M:%S')
    
    def get_fecha_actualizacion_formateada(self, obj):
        """Retorna la fecha de actualización formateada."""
        return obj.fecha_actualizacion.strftime('%d/%m/%Y %H:%M:%S')
    
    def get_fecha_cierre_formateada(self, obj):
        """Retorna la fecha de cierre formateada."""
        if obj.fecha_cierre:
            return obj.fecha_cierre.strftime('%d/%m/%Y %H:%M:%S')
        return None


class TicketCreacionSerializer(serializers.ModelSerializer):
    """
    Serializer para creación de tickets.
    El usuario creador se establece automáticamente desde el request.
    """
    
    class Meta:
        model = Ticket
        fields = [
            'titulo',
            'descripcion',
            'categoria',
            'prioridad',
            'imagen',
        ]
    
    def validate_titulo(self, value):
        """Valida la longitud del título."""
        if len(value.strip()) < 5:
            raise serializers.ValidationError(
                'El título debe tener al menos 5 caracteres.'
            )
        return value.strip()
    
    def validate_descripcion(self, value):
        """Valida la longitud de la descripción."""
        if len(value.strip()) < 10:
            raise serializers.ValidationError(
                'La descripción debe tener al menos 10 caracteres.'
            )
        return value.strip()
    
    def create(self, validated_data):
        """
        Crea el ticket y registra en el historial.
        El usuario creador viene del contexto del request.
        Asigna automáticamente un técnico activo disponible.
        """
        from apps.usuarios.models import Usuario
        from django.db.models import Count, Q
        
        # Obtener el usuario del contexto
        usuario = self.context['request'].user
        
        # Buscar técnico disponible para asignación automática
        tecnico_asignado = self._obtener_tecnico_disponible()
        
        # Crear el ticket
        ticket = Ticket.objects.create(
            usuario_creador=usuario,
            tecnico_asignado=tecnico_asignado,  # Puede ser None si no hay técnicos
            **validated_data
        )
        
        # Crear registro en el historial - Creación
        HistorialTicket.objects.create(
            ticket=ticket,
            usuario=usuario,
            tipo_cambio=HistorialTicket.TipoCambio.CREACION,
            comentario=f'Ticket creado por {usuario.get_full_name() or usuario.username}'
        )
        
        # Si se asignó automáticamente, registrar la asignación
        if tecnico_asignado:
            HistorialTicket.objects.create(
                ticket=ticket,
                usuario=usuario,
                tipo_cambio=HistorialTicket.TipoCambio.ASIGNACION,
                comentario=f'Asignado automáticamente a {tecnico_asignado.get_full_name() or tecnico_asignado.username}'
            )
        
        return ticket
    
    def _obtener_tecnico_disponible(self):
        """
        Obtiene un técnico activo disponible mediante balanceo de carga.
        Retorna el técnico con menos tickets asignados activos (abiertos/en progreso).
        SOLO asigna a usuarios con rol TECNICO, NO ADMIN.
        Si no hay técnicos activos, retorna None.
        """
        from apps.usuarios.models import Usuario
        from django.db.models import Count, Q
        
        # Buscar SOLO técnicos activos (NO incluir ADMIN)
        tecnicos = Usuario.objects.filter(
            rol=Usuario.Rol.TECNICO,
            activo=True,
            is_active=True
        ).annotate(
            tickets_activos=Count(
                'tickets_asignados',
                filter=Q(
                    tickets_asignados__estado__in=[
                        Ticket.Estado.ABIERTO,
                        Ticket.Estado.EN_PROCESO
                    ]
                )
            )
        ).order_by('tickets_activos')
        
        # Retornar el técnico con menos carga (o None si no hay técnicos)
        return tecnicos.first() if tecnicos.exists() else None


class TicketActualizacionSerializer(serializers.ModelSerializer):
    """
    Serializer para actualización de tickets.
    Registra los cambios en el historial.
    """
    
    class Meta:
        model = Ticket
        fields = [
            'titulo',
            'descripcion',
            'categoria',
            'prioridad',
            'estado',
            'tecnico_asignado',
        ]
    
    def validate_tecnico_asignado(self, value):
        """Valida que el técnico asignado tenga el rol correcto."""
        if value and not value.puede_gestionar_tickets():
            raise serializers.ValidationError(
                'El usuario asignado debe ser un técnico o administrador.'
            )
        return value
    
    def update(self, instance, validated_data):
        """
        Actualiza el ticket y registra los cambios en el historial.
        """
        usuario = self.context['request'].user
        
        # Detectar cambios importantes
        cambios = []
        
        # Cambio de estado
        if 'estado' in validated_data and validated_data['estado'] != instance.estado:
            cambios.append({
                'tipo_cambio': HistorialTicket.TipoCambio.CAMBIO_ESTADO,
                'campo_modificado': 'estado',
                'valor_anterior': instance.get_estado_display(),
                'valor_nuevo': dict(Ticket.Estado.choices)[validated_data['estado']],
                'comentario': f'Estado cambiado de {instance.get_estado_display()} a {dict(Ticket.Estado.choices)[validated_data["estado"]]}'
            })
        
        # Cambio de prioridad
        if 'prioridad' in validated_data and validated_data['prioridad'] != instance.prioridad:
            cambios.append({
                'tipo_cambio': HistorialTicket.TipoCambio.CAMBIO_PRIORIDAD,
                'campo_modificado': 'prioridad',
                'valor_anterior': instance.get_prioridad_display(),
                'valor_nuevo': dict(Ticket.Prioridad.choices)[validated_data['prioridad']],
                'comentario': f'Prioridad cambiada de {instance.get_prioridad_display()} a {dict(Ticket.Prioridad.choices)[validated_data["prioridad"]]}'
            })
        
        # Cambio de técnico asignado
        if 'tecnico_asignado' in validated_data:
            tecnico_nuevo = validated_data['tecnico_asignado']
            if tecnico_nuevo != instance.tecnico_asignado:
                if instance.tecnico_asignado:
                    # Reasignación
                    cambios.append({
                        'tipo_cambio': HistorialTicket.TipoCambio.REASIGNACION,
                        'campo_modificado': 'tecnico_asignado',
                        'valor_anterior': str(instance.tecnico_asignado),
                        'valor_nuevo': str(tecnico_nuevo) if tecnico_nuevo else 'Sin asignar',
                        'comentario': f'Ticket reasignado a {tecnico_nuevo.get_full_name() if tecnico_nuevo else "sin asignar"}'
                    })
                else:
                    # Primera asignación
                    cambios.append({
                        'tipo_cambio': HistorialTicket.TipoCambio.ASIGNACION,
                        'campo_modificado': 'tecnico_asignado',
                        'valor_nuevo': str(tecnico_nuevo),
                        'comentario': f'Ticket asignado a {tecnico_nuevo.get_full_name()}'
                    })
        
        # Actualizar el ticket
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        # Crear registros en el historial
        for cambio in cambios:
            HistorialTicket.objects.create(
                ticket=instance,
                usuario=usuario,
                **cambio
            )
        
        # Si no hubo cambios importantes, registrar actualización genérica
        if not cambios:
            HistorialTicket.objects.create(
                ticket=instance,
                usuario=usuario,
                tipo_cambio=HistorialTicket.TipoCambio.ACTUALIZACION,
                comentario='Ticket actualizado'
            )
        
        return instance
