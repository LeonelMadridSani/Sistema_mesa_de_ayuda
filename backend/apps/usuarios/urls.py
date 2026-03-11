"""
URLs de la aplicación de Usuarios.
Configuración del router para el ViewSet de usuarios.
"""
from rest_framework.routers import DefaultRouter
from .views import UsuarioViewSet

# Crear router
router = DefaultRouter()

# Registrar ViewSet
router.register(r'', UsuarioViewSet, basename='usuario')

# URLs generadas automáticamente:
# GET    /                           - Listar usuarios
# POST   /                           - Crear usuario
# GET    /{id}/                      - Detalle de usuario
# PUT    /{id}/                      - Actualizar completo
# PATCH  /{id}/                      - Actualizar parcial
# DELETE /{id}/                      - Eliminar usuario
# GET    /me/                        - Usuario actual
# PATCH  /me/                        - Actualizar perfil del usuario actual
# PUT    /me/                        - Actualizar perfil del usuario actual (completo)
# GET    /tecnicos/                  - Listar técnicos
# GET    /estadisticas/              - Estadísticas
# POST   /{id}/cambiar_password/    - Cambiar contraseña
# POST   /{id}/activar/              - Activar usuario
# POST   /{id}/desactivar/           - Desactivar usuario

app_name = 'usuarios'
urlpatterns = router.urls
