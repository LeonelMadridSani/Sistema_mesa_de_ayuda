"""
Router centralizado de la API.
Configura y registra todos los ViewSets del proyecto.
"""
from rest_framework.routers import DefaultRouter
from apps.usuarios.views import UsuarioViewSet
from apps.tickets.views import TicketViewSet, HistorialTicketViewSet

# Crear router principal
api_router = DefaultRouter()

# Registrar ViewSets
api_router.register(r'usuarios', UsuarioViewSet, basename='usuario')
api_router.register(r'tickets', TicketViewSet, basename='ticket')
api_router.register(r'historial', HistorialTicketViewSet, basename='historial')

# URLs disponibles:
# /api/usuarios/                     - Gestión de usuarios
# /api/tickets/                      - Gestión de tickets
# /api/historial/                    - Consulta de historial
