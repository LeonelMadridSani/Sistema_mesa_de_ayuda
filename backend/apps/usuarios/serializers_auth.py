"""
Serializers de Autenticación.
Serializers personalizados para login y gestión de tokens JWT.
"""
from rest_framework import serializers
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Usuario


class LoginSerializer(serializers.Serializer):
    """
    Serializer para login con email en lugar de username.
    
    Acepta email y password, retorna access y refresh tokens.
    """
    email = serializers.EmailField(
        required=True,
        write_only=True,
        help_text="Email del usuario"
    )
    password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'},
        help_text="Contraseña del usuario"
    )
    
    # Campos de salida (solo lectura)
    access = serializers.CharField(read_only=True)
    refresh = serializers.CharField(read_only=True)
    user = serializers.SerializerMethodField(read_only=True)
    
    def get_user(self, obj):
        """Retorna información completa del usuario autenticado."""
        user = obj.get('user')
        if user:
            from .serializers import UsuarioSerializer
            return UsuarioSerializer(user).data
        return None
    
    def validate(self, attrs):
        """
        Valida las credenciales del usuario.
        Autentica por email en lugar de username.
        """
        email = attrs.get('email')
        password = attrs.get('password')
        
        # Buscar usuario por email
        try:
            user = Usuario.objects.get(email=email)
        except Usuario.DoesNotExist:
            raise serializers.ValidationError({
                'detail': 'Credenciales inválidas. Por favor verifica tu email y contraseña.'
            })
        
        # Verificar que el usuario esté activo
        if not user.is_active:
            raise serializers.ValidationError({
                'detail': 'Esta cuenta ha sido desactivada.'
            })
        
        # Autenticar con username (Django requiere username para authenticate)
        user_authenticated = authenticate(
            username=user.username,
            password=password
        )
        
        if user_authenticated is None:
            raise serializers.ValidationError({
                'detail': 'Credenciales inválidas. Por favor verifica tu email y contraseña.'
            })
        
        # Generar tokens JWT
        refresh = RefreshToken.for_user(user_authenticated)
        
        return {
            'user': user_authenticated,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Serializer personalizado para obtener tokens con claims adicionales.
    Extiende el serializer por defecto de Simple JWT.
    """
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        
        # Agregar claims personalizados al token
        token['username'] = user.username
        token['email'] = user.email
        token['rol'] = user.rol
        token['nombre_completo'] = user.get_full_name()
        
        return token


class LogoutSerializer(serializers.Serializer):
    """
    Serializer para logout (blacklist del refresh token).
    """
    refresh = serializers.CharField(
        required=True,
        write_only=True,
        help_text="Refresh token a invalidar"
    )
    
    def validate(self, attrs):
        """Valida y agrega el refresh token a la blacklist."""
        refresh_token = attrs.get('refresh')
        
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except Exception as e:
            raise serializers.ValidationError({
                'detail': 'Token inválido o ya ha sido revocado.'
            })
        
        return attrs
