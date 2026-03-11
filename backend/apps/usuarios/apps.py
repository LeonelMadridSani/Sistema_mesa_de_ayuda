from django.apps import AppConfig


class UsuariosConfig(AppConfig):
    """
    Configuración de la aplicación de Usuarios.
    Gestiona la autenticación, perfiles y permisos de usuarios del sistema.
    """
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.usuarios'
    verbose_name = 'Usuarios'
    
    def ready(self):
        """
        Importar signals cuando la app esté lista.
        Aquí se importarán señales de Django para personalización de usuarios.
        """
        # import apps.usuarios.signals
        pass
