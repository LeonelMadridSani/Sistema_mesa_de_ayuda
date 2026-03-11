"""
URLs de Autenticación.
Rutas para login, register, refresh, logout y verificación de tokens JWT.
"""
from django.urls import path
from .views_auth import (
    LoginView,
    RegisterView,
    CustomTokenRefreshView,
    LogoutView,
    VerifyTokenView,
    SolicitarRecuperacionView,
    VerificarCodigoView,
    RestablecerPasswordView,
)

app_name = 'auth'

urlpatterns = [
    # Login con email
    path('login/', LoginView.as_view(), name='login'),
    
    # Registro público de clientes
    path('register/', RegisterView.as_view(), name='register'),
    
    # Refresh token
    path('refresh/', CustomTokenRefreshView.as_view(), name='token_refresh'),
    
    # Logout (blacklist refresh token)
    path('logout/', LogoutView.as_view(), name='logout'),
    
    # Verificar token
    path('verify/', VerifyTokenView.as_view(), name='verify'),
    
    # Recuperación de contraseña
    path('password-reset/request/', SolicitarRecuperacionView.as_view(), name='password_reset_request'),
    path('password-reset/verify/', VerificarCodigoView.as_view(), name='password_reset_verify'),
    path('password-reset/confirm/', RestablecerPasswordView.as_view(), name='password_reset_confirm'),
]
