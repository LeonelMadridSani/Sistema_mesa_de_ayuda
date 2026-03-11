"""
Modelos de la aplicación de Usuarios.
Define el modelo personalizado de Usuario extendiendo AbstractUser.
"""
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone
import random
import string


class Usuario(AbstractUser):
    """
    Modelo de usuario personalizado que extiende AbstractUser.
    Maneja la autenticación y roles del sistema.
    """
    
    # Choices para roles de usuario
    class Rol(models.TextChoices):
        ADMIN = 'ADMIN', 'Administrador'
        TECNICO = 'TECNICO', 'Técnico'
        CLIENTE = 'CLIENTE', 'Cliente'
    
    # Campos adicionales
    rol = models.CharField(
        max_length=10,
        choices=Rol.choices,
        default=Rol.CLIENTE,
        help_text='Rol del usuario en el sistema'
    )
    
    telefono = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        help_text='Número de teléfono de contacto'
    )
    
    departamento = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text='Departamento al que pertenece el usuario'
    )
    
    activo = models.BooleanField(
        default=True,
        help_text='Usuario activo en el sistema'
    )
    
    avatar = models.ImageField(
        upload_to='avatars/',
        null=True,
        blank=True,
        help_text='Foto de perfil del usuario'
    )
    
    # Timestamps
    fecha_creacion = models.DateTimeField(
        auto_now_add=True,
        help_text='Fecha de creación del usuario'
    )
    
    fecha_actualizacion = models.DateTimeField(
        auto_now=True,
        help_text='Última actualización del perfil'
    )
    
    class Meta:
        db_table = 'usuarios'
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'
        ordering = ['-fecha_creacion']
        indexes = [
            models.Index(fields=['email'], name='idx_usuario_email'),
            models.Index(fields=['rol'], name='idx_usuario_rol'),
            models.Index(fields=['departamento'], name='idx_usuario_depto'),
        ]
    
    def __str__(self):
        return f"{self.get_full_name()} ({self.get_rol_display()})"
    
    @property
    def es_admin(self):
        """Verifica si el usuario tiene rol de administrador."""
        return self.rol == self.Rol.ADMIN
    
    @property
    def es_tecnico(self):
        """Verifica si el usuario tiene rol de técnico."""
        return self.rol == self.Rol.TECNICO
    
    @property
    def es_cliente(self):
        """Verifica si el usuario tiene rol de cliente."""
        return self.rol == self.Rol.CLIENTE
    
    def puede_gestionar_tickets(self):
        """Determina si el usuario puede gestionar tickets."""
        return self.rol in [self.Rol.ADMIN, self.Rol.TECNICO]


class PasswordResetToken(models.Model):
    """
    Modelo para tokens de recuperación de contraseña.
    Almacena códigos de verificación temporales.
    """
    usuario = models.ForeignKey(
        Usuario,
        on_delete=models.CASCADE,
        related_name='tokens_recuperacion',
        help_text='Usuario que solicita la recuperación'
    )
    
    codigo = models.CharField(
        max_length=6,
        help_text='Código de 6 dígitos para verificación'
    )
    
    fecha_creacion = models.DateTimeField(
        auto_now_add=True,
        help_text='Fecha de creación del token'
    )
    
    fecha_expiracion = models.DateTimeField(
        help_text='Fecha de expiración del token (15 minutos)'
    )
    
    usado = models.BooleanField(
        default=False,
        help_text='Indica si el token ya fue usado'
    )
    
    class Meta:
        db_table = 'password_reset_tokens'
        verbose_name = 'Token de Recuperación'
        verbose_name_plural = 'Tokens de Recuperación'
        ordering = ['-fecha_creacion']
    
    def __str__(self):
        return f"Token para {self.usuario.username} - {self.codigo}"
    
    @classmethod
    def generar_codigo(cls):
        """Genera un código aleatorio de 6 dígitos."""
        return ''.join(random.choices(string.digits, k=6))
    
    def es_valido(self):
        """Verifica si el token es válido (no usado y no expirado)."""
        ahora = timezone.now()
        return not self.usado and ahora <= self.fecha_expiracion
    
    def marcar_como_usado(self):
        """Marca el token como usado."""
        self.usado = True
        self.save()

