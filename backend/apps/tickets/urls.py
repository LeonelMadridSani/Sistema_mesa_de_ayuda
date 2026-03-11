"""
URLs de la aplicación de Tickets.
Configuración del router para ViewSets de tickets e historial.
"""
from rest_framework.routers import DefaultRouter
from .views import TicketViewSet, HistorialTicketViewSet

# Crear router
router = DefaultRouter()

# Registrar ViewSets
router.register(r'tickets', TicketViewSet, basename='ticket')
router.register(r'historial', HistorialTicketViewSet, basename='historial')

# URLs generadas automáticamente para Tickets:
# GET    /tickets/                      - Listar tickets
# POST   /tickets/                      - Crear ticket
# GET    /tickets/{id}/                 - Detalle de ticket
# PUT    /tickets/{id}/                 - Actualizar completo
# PATCH  /tickets/{id}/                 - Actualizar parcial
# DELETE /tickets/{id}/                 - Eliminar ticket
# GET    /tickets/mis_tickets/          - Mis tickets
# GET    /tickets/asignados/            - Tickets asignados
# GET    /tickets/sin_asignar/          - Tickets sin asignar
# POST   /tickets/{id}/asignar/         - Asignar técnico
# POST   /tickets/{id}/cerrar/          - Cerrar ticket
# POST   /tickets/{id}/reabrir/         - Reabrir ticket
# GET    /tickets/estadisticas/         - Estadísticas

# URLs generadas automáticamente para Historial:
# GET    /historial/                    - Listar historial
# GET    /historial/{id}/               - Detalle de historial
# GET    /historial/por_ticket/         - Historial por ticket

app_name = 'tickets'
urlpatterns = router.urls
