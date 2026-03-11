"""
Permisos personalizados para la aplicación de Tickets.
Control de acceso basado en roles: ADMIN, TECNICO, CLIENTE.
"""
from rest_framework import permissions


class TicketPermission(permissions.BasePermission):
    """
    Permisos personalizados para Tickets basados en roles.
    
    Reglas:
    - CLIENTE: Solo puede ver sus propios tickets y crear tickets
    - TECNICO: Puede ver tickets asignados a él y cambiar estados
    - ADMIN: Puede ver y gestionar todos los tickets
    """
    
    def has_permission(self, request, view):
        """
        Determina si el usuario tiene permiso para acceder a la vista.
        """
        # Usuario debe estar autenticado
        if not request.user or not request.user.is_authenticated:
            return False
        
        # ADMIN tiene acceso de lectura, creación y eliminación
        if request.user.rol == 'ADMIN':
            # ADMIN NO puede cerrar/reabrir tickets (solo TECNICO asignado)
            if view.action in ['cerrar', 'reabrir']:
                return False
            # Puede ver, crear, eliminar y asignar/reasignar técnicos
            if view.action in ['list', 'retrieve', 'create', 'asignar', 'sin_asignar', 
                               'mis_tickets', 'estadisticas', 'agregar_comentario', 'destroy']:
                return True
            return False
        
        # TECNICO puede acceder a la mayoría de vistas
        if request.user.rol == 'TECNICO':
            # Técnicos pueden listar, ver detalles, actualizar y usar acciones
            if view.action in ['list', 'retrieve', 'update', 'partial_update', 
                               'mis_tickets', 'asignados', 'asignar', 'cerrar', 
                               'reabrir', 'en_proceso', 'agregar_comentario']:
                return True
            # No pueden crear, eliminar, ver sin_asignar, ni estadísticas generales
            return False
        
        # CLIENTE puede crear y ver sus propios tickets (NO eliminar)
        if request.user.rol == 'CLIENTE':
            if view.action in ['create', 'list', 'retrieve', 'mis_tickets']:
                return True
            # No pueden actualizar, eliminar ni acciones de gestión
            return False
        
        return False
    
    def has_object_permission(self, request, view, obj):
        """
        Determina si el usuario tiene permiso sobre un objeto específico.
        """
        # ADMIN puede ver, eliminar y asignar/reasignar, NO cerrar/reabrir
        if request.user.rol == 'ADMIN':
            # Puede ver, eliminar y asignar técnicos
            if view.action in ['retrieve', 'list', 'asignar', 'agregar_comentario', 'destroy']:
                return True
            # No puede cerrar/reabrir
            return False
        
        # TECNICO puede ver y modificar tickets asignados a él
        if request.user.rol == 'TECNICO':
            # Verificar que el ticket esté asignado al técnico
            is_assigned = obj.tecnico_asignado and obj.tecnico_asignado.id == request.user.id
            
            # Para acciones de gestión, debe estar asignado
            if view.action in ['retrieve', 'update', 'partial_update', 
                               'cerrar', 'reabrir', 'en_proceso', 'agregar_comentario']:
                return is_assigned
            return False
        
        # CLIENTE solo puede ver sus propios tickets (NO eliminar)
        if request.user.rol == 'CLIENTE':
            if view.action == 'retrieve':
                return obj.usuario_creador.id == request.user.id
            # No pueden modificar ni eliminar tickets
            return False
        
        return False


class UsuarioPermission(permissions.BasePermission):
    """
    Permisos personalizados para Usuarios basados en roles.
    
    Reglas:
    - ADMIN: Acceso completo a todos los usuarios
    - TECNICO: Solo puede ver lista de técnicos y su propio perfil
    - CLIENTE: Solo puede ver su propio perfil
    """
    
    def has_permission(self, request, view):
        """
        Determina si el usuario tiene permiso para acceder a la vista.
        """
        if not request.user or not request.user.is_authenticated:
            return False
        
        # ADMIN tiene acceso completo
        if request.user.rol == 'ADMIN':
            return True
        
        # TECNICO y CLIENTE pueden ver listas y su perfil
        if view.action in ['list', 'retrieve', 'perfil', 'tecnicos']:
            return True
        
        # Solo ADMIN puede crear, actualizar, eliminar
        return False
    
    def has_object_permission(self, request, view, obj):
        """
        Determina si el usuario tiene permiso sobre un usuario específico.
        """
        # ADMIN tiene acceso completo
        if request.user.rol == 'ADMIN':
            return True
        
        # Usuarios pueden ver su propio perfil
        if view.action == 'retrieve':
            return obj == request.user
        
        # Solo ADMIN puede modificar
        return False
