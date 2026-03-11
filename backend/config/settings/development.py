"""
Configuración para entorno de DESARROLLO.
Hereda de la configuración base y añade configuraciones específicas de desarrollo.
"""

from .base import *

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = True

# Hosts permitidos en desarrollo
ALLOWED_HOSTS = ['localhost', '127.0.0.1', '[::1]']

# ========================================
# CONFIGURACIÓN DE CORS PARA DESARROLLO
# ========================================
# Permitir todas las origins en desarrollo para facilitar el desarrollo del frontend
CORS_ALLOW_ALL_ORIGINS = True

# ========================================
# CONFIGURACIÓN DE BASE DE DATOS (Desarrollo)
# ========================================
# Se usa la configuración base de PostgreSQL
# Asegúrate de tener PostgreSQL corriendo localmente
# O modifica estos valores según tu entorno local

# ========================================
# DJANGO DEBUG TOOLBAR (Opcional - descomentar si se necesita)
# ========================================
# INSTALLED_APPS += ['debug_toolbar']
# MIDDLEWARE += ['debug_toolbar.middleware.DebugToolbarMiddleware']
# INTERNAL_IPS = ['127.0.0.1']

# ========================================
# CONFIGURACIÓN DE EMAIL PARA DESARROLLO
# ========================================
# Cambiado a SMTP para probar notificaciones reales
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = os.environ.get('EMAIL_HOST', 'smtp.gmail.com')
EMAIL_PORT = int(os.environ.get('EMAIL_PORT', '587'))
EMAIL_USE_TLS = True
EMAIL_HOST_USER = os.environ.get('EMAIL_HOST_USER', '')
EMAIL_HOST_PASSWORD = os.environ.get('EMAIL_HOST_PASSWORD', '')
DEFAULT_FROM_EMAIL = os.environ.get('DEFAULT_FROM_EMAIL', 'noreply@helpdesk.com')

# ========================================
# LOGGING PARA DESARROLLO
# ========================================
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {message}',
            'style': '{',
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'formatter': 'verbose',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': 'INFO',
    },
    'loggers': {
        'django': {
            'handlers': ['console'],
            'level': 'INFO',
            'propagate': False,
        },
        'apps': {
            'handlers': ['console'],
            'level': 'DEBUG',
            'propagate': False,
        },
    },
}

# ========================================
# REST FRAMEWORK - Configuración adicional para desarrollo
# ========================================
REST_FRAMEWORK['DEFAULT_RENDERER_CLASSES'] = (
    'rest_framework.renderers.JSONRenderer',
    'rest_framework.renderers.BrowsableAPIRenderer',  # Interfaz web de DRF
)
