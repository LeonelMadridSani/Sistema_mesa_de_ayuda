from django.contrib import admin
from .models import Ticket, HistorialTicket


class HistorialTicketInline(admin.TabularInline):
    """Inline para mostrar historial de tickets."""
    model = HistorialTicket
    extra = 0
    readonly_fields = ('tipo_cambio', 'campo_modificado', 'valor_anterior', 'valor_nuevo', 'usuario', 'fecha_cambio', 'comentario')
    can_delete = False
    
    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    """Configuración del admin para el modelo Ticket."""
    
    list_display = ('id', 'titulo', 'categoria', 'prioridad', 'estado', 'usuario_creador', 'tecnico_asignado', 'fecha_creacion')
    list_filter = ('estado', 'prioridad', 'categoria', 'tecnico_asignado', 'fecha_creacion')
    search_fields = ('titulo', 'descripcion', 'usuario_creador__username', 'tecnico_asignado__username')
    ordering = ('-fecha_creacion',)
    date_hierarchy = 'fecha_creacion'
    list_per_page = 25
    list_select_related = ('usuario_creador', 'tecnico_asignado')
    
    fieldsets = (
        ('Información del Ticket', {
            'fields': ('titulo', 'descripcion', 'categoria')
        }),
        ('Gestión', {
            'fields': ('prioridad', 'estado', 'tecnico_asignado')
        }),
        ('Usuarios', {
            'fields': ('usuario_creador',)
        }),
        ('Fechas', {
            'fields': ('fecha_creacion', 'fecha_actualizacion', 'fecha_cierre'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('fecha_creacion', 'fecha_actualizacion', 'fecha_cierre')
    inlines = [HistorialTicketInline]
    
    def save_model(self, request, obj, form, change):
        """Override para crear historial automático desde el admin."""
        if not change:  # Si es nuevo
            obj.save()
            HistorialTicket.objects.create(
                ticket=obj,
                usuario=request.user,
                tipo_cambio=HistorialTicket.TipoCambio.CREACION,
                comentario='Ticket creado desde el admin'
            )
        else:
            super().save_model(request, obj, form, change)


@admin.register(HistorialTicket)
class HistorialTicketAdmin(admin.ModelAdmin):
    """Configuración del admin para el modelo HistorialTicket."""
    
    list_display = ('id', 'ticket', 'tipo_cambio', 'campo_modificado', 'usuario', 'fecha_cambio')
    list_filter = ('tipo_cambio', 'fecha_cambio')
    search_fields = ('ticket__titulo', 'usuario__username', 'comentario')
    ordering = ('-fecha_cambio',)
    date_hierarchy = 'fecha_cambio'
    
    readonly_fields = ('ticket', 'usuario', 'tipo_cambio', 'campo_modificado', 'valor_anterior', 'valor_nuevo', 'comentario', 'fecha_cambio')
    
    def has_add_permission(self, request):
        """No permitir creación manual de historial."""
        return False
    
    def has_delete_permission(self, request, obj=None):
        """No permitir eliminación de historial."""
        return False
