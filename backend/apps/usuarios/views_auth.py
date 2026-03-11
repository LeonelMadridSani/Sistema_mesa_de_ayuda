"""
Vistas de Autenticación.
Endpoints para login, refresh token y logout con JWT.
"""
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError, InvalidToken
from django.utils import timezone
from datetime import timedelta

from .serializers_auth import (
    LoginSerializer,
    CustomTokenObtainPairSerializer,
    LogoutSerializer,
)
from .models import PasswordResetToken
from services.email_service import enviar_codigo_recuperacion


class LoginView(APIView):
    """
    Vista para login con email y password.
    
    POST /api/auth/login/
    {
        "email": "usuario@example.com",
        "password": "contraseña"
    }
    
    Respuesta exitosa:
    {
        "access": "token_de_acceso",
        "refresh": "token_de_refresco",
        "user": {
            "id": 1,
            "username": "usuario",
            "email": "usuario@example.com",
            "nombre_completo": "Usuario Ejemplo",
            "rol": "CLIENTE"
        }
    }
    """
    permission_classes = [AllowAny]
    serializer_class = LoginSerializer
    
    def post(self, request):
        """Autenticar usuario y retornar tokens JWT."""
        serializer = self.serializer_class(data=request.data)
        
        if serializer.is_valid():
            return Response(
                {
                    'access': serializer.validated_data['access'],
                    'refresh': serializer.validated_data['refresh'],
                    'user': serializer.data['user'],
                },
                status=status.HTTP_200_OK
            )
        
        return Response(
            serializer.errors,
            status=status.HTTP_401_UNAUTHORIZED
        )


class CustomTokenObtainPairView(TokenObtainPairView):
    """
    Vista alternativa para obtener tokens con claims personalizados.
    Usa username en lugar de email (para compatibilidad con otros sistemas).
    
    POST /api/auth/token/
    {
        "username": "usuario",
        "password": "contraseña"
    }
    """
    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = [AllowAny]


class CustomTokenRefreshView(TokenRefreshView):
    """
    Vista para refrescar el access token usando el refresh token.
    
    POST /api/auth/refresh/
    {
        "refresh": "refresh_token_aqui"
    }
    
    Respuesta exitosa:
    {
        "access": "nuevo_access_token",
        "refresh": "nuevo_refresh_token"  # Si ROTATE_REFRESH_TOKENS está habilitado
    }
    """
    permission_classes = [AllowAny]
    
    def post(self, request, *args, **kwargs):
        """Refrescar access token."""
        serializer = self.get_serializer(data=request.data)
        
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError as e:
            raise InvalidToken(e.args[0])
        
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class LogoutView(APIView):
    """
    Vista para logout (blacklist del refresh token).
    
    POST /api/auth/logout/
    {
        "refresh": "refresh_token_aqui"
    }
    
    Respuesta exitosa:
    {
        "detail": "Sesión cerrada exitosamente."
    }
    
    Nota: Requiere autenticación (token de acceso válido en el header).
    """
    permission_classes = [IsAuthenticated]
    serializer_class = LogoutSerializer
    
    def post(self, request):
        """Cerrar sesión invalidando el refresh token."""
        serializer = self.serializer_class(data=request.data)
        
        if serializer.is_valid():
            return Response(
                {'detail': 'Sesión cerrada exitosamente.'},
                status=status.HTTP_200_OK
            )
        
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class VerifyTokenView(APIView):
    """
    Vista para verificar si un token es válido.
    
    GET /api/auth/verify/
    Header: Authorization: Bearer <access_token>
    
    Respuesta exitosa:
    {
        "valid": true,
        "user": {
            "id": 1,
            "username": "usuario",
            "email": "usuario@example.com",
            "nombre_completo": "Usuario Ejemplo",
            "rol": "CLIENTE"
        }
    }
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Verificar que el token sea válido y retornar info del usuario."""
        user = request.user
        return Response(
            {
                'valid': True,
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'nombre_completo': user.get_full_name(),
                    'rol': user.rol,
                    'is_staff': user.is_staff,
                    'is_active': user.is_active,
                }
            },
            status=status.HTTP_200_OK
        )


class RegisterView(APIView):
    """
    Vista para registro público de nuevos usuarios CLIENTES.
    
    POST /api/auth/register/
    {
        "username": "nuevo_usuario",
        "email": "usuario@example.com",
        "password": "contraseña_segura",
        "first_name": "Nombre",
        "last_name": "Apellido",
        "telefono": "1234567890",  # Opcional
        "departamento": "IT"  # Opcional
    }
    
    Respuesta exitosa:
    {
        "message": "Usuario registrado exitosamente",
        "user": {
            "id": 1,
            "username": "nuevo_usuario",
            "email": "usuario@example.com",
            "nombre_completo": "Nombre Apellido",
            "rol": "CLIENTE"
        },
        "access": "token_de_acceso",
        "refresh": "token_de_refresco"
    }
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        """Registrar nuevo usuario cliente y retornar tokens JWT."""
        from .serializers import UsuarioCreacionSerializer
        from django.contrib.auth.password_validation import validate_password
        from django.core.exceptions import ValidationError
        
        # Validar datos requeridos
        required_fields = ['username', 'email', 'password', 'first_name', 'last_name']
        for field in required_fields:
            if field not in request.data or not request.data[field]:
                return Response(
                    {'error': f'El campo {field} es requerido'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # Validar que username no exista
        from .models import Usuario
        if Usuario.objects.filter(username=request.data['username']).exists():
            return Response(
                {'error': 'El nombre de usuario ya está en uso'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validar que email no exista
        if Usuario.objects.filter(email=request.data['email']).exists():
            return Response(
                {'error': 'El correo electrónico ya está registrado'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validar contraseña
        try:
            validate_password(request.data['password'])
        except ValidationError as e:
            return Response(
                {'error': ', '.join(e.messages)},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Preparar datos para crear usuario CLIENTE
        user_data = {
            'username': request.data['username'],
            'email': request.data['email'],
            'password': request.data['password'],
            'password_confirm': request.data['password'],  # Agregar para el serializer
            'first_name': request.data['first_name'],
            'last_name': request.data['last_name'],
            'telefono': request.data.get('telefono', ''),
            'departamento': request.data.get('departamento', ''),
            'rol': 'CLIENTE',  # Siempre CLIENTE en registro público
        }
        
        # Crear usuario usando el serializer
        serializer = UsuarioCreacionSerializer(data=user_data)
        
        if serializer.is_valid():
            usuario = serializer.save()
            
            # Generar tokens JWT para login automático
            refresh = RefreshToken.for_user(usuario)
            
            # Retornar todos los campos del usuario para que el frontend pueda guardarlos
            from .serializers import UsuarioSerializer
            user_data = UsuarioSerializer(usuario).data
            
            return Response(
                {
                    'message': 'Usuario registrado exitosamente',
                    'user': user_data,
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                },
                status=status.HTTP_201_CREATED
            )
        
        # Retornar errores del serializer de forma más clara
        error_messages = []
        for field, errors in serializer.errors.items():
            for error in errors:
                error_messages.append(f"{field}: {error}")
        
        return Response(
            {'error': '; '.join(error_messages) if error_messages else 'Error al crear usuario'},
            status=status.HTTP_400_BAD_REQUEST
        )


class SolicitarRecuperacionView(APIView):
    """
    Vista para solicitar recuperación de contraseña.
    Genera un código de 6 dígitos y lo envía por email.
    
    POST /api/auth/password-reset/request/
    {
        "email": "usuario@example.com"
    }
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        """Generar y enviar código de recuperación."""
        email = request.data.get('email', '').strip().lower()
        
        if not email:
            return Response(
                {'error': 'El email es requerido'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Buscar usuario por email
        from django.contrib.auth import get_user_model
        Usuario = get_user_model()
        
        try:
            usuario = Usuario.objects.get(email=email, activo=True)
        except Usuario.DoesNotExist:
            # Por seguridad, no revelamos si el email existe o no
            return Response(
                {'message': 'Si el email existe, recibirás un código de recuperación'},
                status=status.HTTP_200_OK
            )
        
        # Invalidar tokens anteriores del usuario
        PasswordResetToken.objects.filter(
            usuario=usuario,
            usado=False
        ).update(usado=True)
        
        # Generar nuevo código
        codigo = PasswordResetToken.generar_codigo()
        
        # Crear token con expiración de 15 minutos
        token = PasswordResetToken.objects.create(
            usuario=usuario,
            codigo=codigo,
            fecha_expiracion=timezone.now() + timedelta(minutes=15)
        )
        
        # Enviar código por email
        email_enviado = enviar_codigo_recuperacion(usuario, codigo)
        
        if email_enviado:
            return Response(
                {
                    'message': 'Código de recuperación enviado a tu email',
                    'email': usuario.email
                },
                status=status.HTTP_200_OK
            )
        else:
            return Response(
                {'error': 'Error al enviar el email. Por favor intenta nuevamente'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class VerificarCodigoView(APIView):
    """
    Vista para verificar el código de recuperación.
    
    POST /api/auth/password-reset/verify/
    {
        "email": "usuario@example.com",
        "codigo": "123456"
    }
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        """Verificar si el código es válido."""
        email = request.data.get('email', '').strip().lower()
        codigo = request.data.get('codigo', '').strip()
        
        if not email or not codigo:
            return Response(
                {'error': 'Email y código son requeridos'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Buscar usuario
        from django.contrib.auth import get_user_model
        Usuario = get_user_model()
        
        try:
            usuario = Usuario.objects.get(email=email, activo=True)
        except Usuario.DoesNotExist:
            return Response(
                {'error': 'Código inválido o expirado'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Buscar token válido
        try:
            token = PasswordResetToken.objects.get(
                usuario=usuario,
                codigo=codigo,
                usado=False
            )
            
            if not token.es_valido():
                return Response(
                    {'error': 'El código ha expirado. Solicita uno nuevo'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            return Response(
                {'message': 'Código verificado correctamente'},
                status=status.HTTP_200_OK
            )
            
        except PasswordResetToken.DoesNotExist:
            return Response(
                {'error': 'Código inválido o expirado'},
                status=status.HTTP_400_BAD_REQUEST
            )


class RestablecerPasswordView(APIView):
    """
    Vista para restablecer la contraseña con el código.
    
    POST /api/auth/password-reset/confirm/
    {
        "email": "usuario@example.com",
        "codigo": "123456",
        "nueva_password": "nuevaContraseña123"
    }
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        """Cambiar contraseña usando el código válido."""
        email = request.data.get('email', '').strip().lower()
        codigo = request.data.get('codigo', '').strip()
        nueva_password = request.data.get('nueva_password', '')
        
        if not email or not codigo or not nueva_password:
            return Response(
                {'error': 'Email, código y nueva contraseña son requeridos'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validar longitud de contraseña
        if len(nueva_password) < 8:
            return Response(
                {'error': 'La contraseña debe tener al menos 8 caracteres'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Buscar usuario
        from django.contrib.auth import get_user_model
        Usuario = get_user_model()
        
        try:
            usuario = Usuario.objects.get(email=email, activo=True)
        except Usuario.DoesNotExist:
            return Response(
                {'error': 'Código inválido o expirado'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Buscar token válido
        try:
            token = PasswordResetToken.objects.get(
                usuario=usuario,
                codigo=codigo,
                usado=False
            )
            
            if not token.es_valido():
                return Response(
                    {'error': 'El código ha expirado. Solicita uno nuevo'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Cambiar contraseña
            usuario.set_password(nueva_password)
            usuario.save()
            
            # Marcar token como usado
            token.marcar_como_usado()
            
            return Response(
                {'message': 'Contraseña restablecida exitosamente. Ahora puedes iniciar sesión'},
                status=status.HTTP_200_OK
            )
            
        except PasswordResetToken.DoesNotExist:
            return Response(
                {'error': 'Código inválido o expirado'},
                status=status.HTTP_400_BAD_REQUEST
            )

