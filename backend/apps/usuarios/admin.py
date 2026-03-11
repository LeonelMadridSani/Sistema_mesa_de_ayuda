from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Usuario


@admin.register(Usuario)
class UsuarioAdmin(UserAdmin):
    """Configuración del admin para el modelo Usuario."""
    
    list_display = ('username', 'email', 'get_full_name', 'rol', 'departamento', 'activo', 'fecha_creacion')
    list_filter = ('rol', 'activo', 'is_staff', 'is_superuser', 'departamento')
    search_fields = ('username', 'email', 'first_name', 'last_name', 'telefono')
    ordering = ('-fecha_creacion',)
    
    fieldsets = UserAdmin.fieldsets + (
        ('Información Adicional', {
            'fields': ('rol', 'telefono', 'departamento', 'activo')
        }),
        ('Timestamps', {
            'fields': ('fecha_creacion', 'fecha_actualizacion')
        }),
    )
    
    readonly_fields = ('fecha_creacion', 'fecha_actualizacion')
    
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Información Adicional', {
            'fields': ('rol', 'telefono', 'departamento', 'activo', 'email', 'first_name', 'last_name')
        }),
    )
