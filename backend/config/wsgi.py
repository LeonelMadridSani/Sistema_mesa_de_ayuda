"""
WSGI config para el proyecto helpdesk.
Expone el callable WSGI como una variable a nivel de módulo llamada "application".
"""

import os

from django.core.wsgi import get_wsgi_application

# Configuración del entorno de settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')

application = get_wsgi_application()
