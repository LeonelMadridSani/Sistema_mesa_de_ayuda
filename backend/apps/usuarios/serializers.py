"""
Serializers de la aplicación de Usuarios.
Transforman los modelos de Usuario a JSON y viceversa.
"""
from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import Usuario


class UsuarioSerializer(serializers.ModelSerializer):
    """
    Serializer básico de Usuario para listados y operaciones simples.
    Muestra información esencial del usuario.
    """
    
    # Campos calculados
    rol_display = serializers.CharField(source='get_rol_display', read_only=True)
    nombre_completo = serializers.SerializerMethodField()
    
    class Meta:
        model = Usuario
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'nombre_completo',
            'rol',
            'rol_display',
            'departamento',
            'telefono',
            'activo',
            'avatar',
            'fecha_creacion',
        ]
        read_only_fields = ['id', 'fecha_creacion']
    
    def get_nombre_completo(self, obj):
        """Retorna el nombre completo del usuario."""
        return obj.get_full_name() or obj.username


class UsuarioDetalleSerializer(serializers.ModelSerializer):
    """
    Serializer detallado de Usuario con información completa.
    Incluye estadísticas y tickets relacionados.
    """
    
    # Campos calculados
    rol_display = serializers.CharField(source='get_rol_display', read_only=True)
    nombre_completo = serializers.SerializerMethodField()
    es_admin = serializers.BooleanField(read_only=True)
    es_tecnico = serializers.BooleanField(read_only=True)
    es_cliente = serializers.BooleanField(read_only=True)
    puede_gestionar = serializers.SerializerMethodField()
    
    # Estadísticas
    total_tickets_creados = serializers.SerializerMethodField()
    total_tickets_asignados = serializers.SerializerMethodField()
    tickets_activos = serializers.SerializerMethodField()
    
    class Meta:
        model = Usuario
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'nombre_completo',
            'rol',
            'rol_display',
            'departamento',
            'telefono',
            'activo',
            'is_staff',
            'is_superuser',
            'fecha_creacion',
            'fecha_actualizacion',
            'last_login',
            # Propiedades
            'es_admin',
            'es_tecnico',
            'es_cliente',
            'puede_gestionar',
            # Estadísticas
            'total_tickets_creados',
            'total_tickets_asignados',
            'tickets_activos',
        ]
        read_only_fields = [
            'id',
            'fecha_creacion',
            'fecha_actualizacion',
            'last_login',
            'is_staff',
            'is_superuser',
        ]
    
    def get_nombre_completo(self, obj):
        """Retorna el nombre completo del usuario."""
        return obj.get_full_name() or obj.username
    
    def get_puede_gestionar(self, obj):
        """Indica si el usuario puede gestionar tickets."""
        return obj.puede_gestionar_tickets()
    
    def get_total_tickets_creados(self, obj):
        """Cuenta total de tickets creados por el usuario."""
        return obj.tickets_creados.count()
    
    def get_total_tickets_asignados(self, obj):
        """Cuenta total de tickets asignados al usuario."""
        if obj.es_tecnico or obj.es_admin:
            return obj.tickets_asignados.count()
        return 0
    
    def get_tickets_activos(self, obj):
        """Cuenta de tickets activos (no cerrados)."""
        if obj.es_tecnico or obj.es_admin:
            return obj.tickets_asignados.exclude(estado='CERRADO').count()
        return obj.tickets_creados.exclude(estado='CERRADO').count()


class UsuarioCreacionSerializer(serializers.ModelSerializer):
    """
    Serializer para creación de nuevos usuarios.
    Incluye validación de contraseña.
    """
    
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password_confirm = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'}
    )
    
    class Meta:
        model = Usuario
        fields = [
            'username',
            'email',
            'password',
            'password_confirm',
            'first_name',
            'last_name',
            'rol',
            'departamento',
            'telefono',
        ]
    
    def validate(self, attrs):
        """Valida que las contraseñas coincidan."""
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({
                'password_confirm': 'Las contraseñas no coinciden.'
            })
        return attrs
    
    def validate_email(self, value):
        """Valida que el email sea único."""
        if Usuario.objects.filter(email=value).exists():
            raise serializers.ValidationError('Este email ya está registrado.')
        return value
    
    def create(self, validated_data):
        """Crea un nuevo usuario con contraseña hasheada."""
        # Remover password_confirm antes de crear
        validated_data.pop('password_confirm')
        
        # Extraer la contraseña
        password = validated_data.pop('password')
        
        # Crear el usuario
        usuario = Usuario.objects.create(**validated_data)
        
        # Establecer la contraseña de forma segura
        usuario.set_password(password)
        usuario.save()
        
        return usuario


class UsuarioActualizacionSerializer(serializers.ModelSerializer):
    """
    Serializer para actualización de usuarios existentes.
    No incluye contraseña (usar endpoint separado).
    """
    
    class Meta:
        model = Usuario
        fields = [
            'email',
            'first_name',
            'last_name',
            'departamento',
            'telefono',
            'activo',
            'avatar',
        ]
    
    def validate_email(self, value):
        """Valida que el email sea único (excepto para el usuario actual)."""
        usuario = self.instance
        if Usuario.objects.filter(email=value).exclude(pk=usuario.pk).exists():
            raise serializers.ValidationError('Este email ya está registrado.')
        return value


class CambioPasswordSerializer(serializers.Serializer):
    """
    Serializer para cambio de contraseña.
    """
    
    password_actual = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )
    password_nueva = serializers.CharField(
        required=True,
        write_only=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password_nueva_confirm = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )
    
    def validate(self, attrs):
        """Valida que las contraseñas nuevas coincidan."""
        if attrs['password_nueva'] != attrs['password_nueva_confirm']:
            raise serializers.ValidationError({
                'password_nueva_confirm': 'Las contraseñas no coinciden.'
            })
        return attrs
    
    def validate_password_actual(self, value):
        """Valida que la contraseña actual sea correcta."""
        usuario = self.context['request'].user
        if not usuario.check_password(value):
            raise serializers.ValidationError('La contraseña actual es incorrecta.')
        return value
    
    def save(self):
        """Actualiza la contraseña del usuario."""
        usuario = self.context['request'].user
        usuario.set_password(self.validated_data['password_nueva'])
        usuario.save()
        return usuario
