"""
ASGI config para el proyecto helpdesk.
Expone el callable ASGI como una variable a nivel de módulo llamada "application".
"""

import os

from django.core.asgi import get_asgi_application

# Configuración del entorno de settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')

application = get_asgi_application()
