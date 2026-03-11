"""
Configuración de URLs del proyecto helpdesk.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from .api_router import api_router
from apps.tickets.views_dashboard import DashboardMetricasView

urlpatterns = [
    # Panel de administración de Django
    path('admin/', admin.site.urls),

    # API REST - Router centralizado con prefijo /api/
    path('api/', include(api_router.urls)),

    # Autenticación JWT
    path('api/auth/', include('apps.usuarios.urls_auth')),

    # AI Chat
    path('api/ai/', include('apps.ai_chat.urls')),

    # Dashboard métricas (solo ADMIN)
    path('api/dashboard/metricas/', DashboardMetricasView.as_view(), name='dashboard-metricas'),
]

# Servir archivos media en desarrollo
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# Configuración del título del admin
admin.site.site_header = "Helpdesk Admin"
admin.site.site_title = "Helpdesk Admin Portal"
admin.site.index_title = "Bienvenido al Panel de Administración"
