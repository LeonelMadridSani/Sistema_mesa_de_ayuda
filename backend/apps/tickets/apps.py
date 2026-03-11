from django.apps import AppConfig


class TicketsConfig(AppConfig):
    """
    Configuración de la aplicación de Tickets.
    Gestiona tickets de soporte, categorías, prioridades y estados.
    """
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.tickets'
    verbose_name = 'Tickets'
    
    def ready(self):
        """
        Importar signals cuando la app esté lista.
        Aquí se importarán señales para notificaciones y cambios de estado.
        """
        # import apps.tickets.signals
        pass
