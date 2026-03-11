"""
Modelos de la aplicación de Tickets.
Define los modelos para la gestión de tickets de soporte y su historial.
"""
from django.db import models
from django.conf import settings
from django.core.validators import MinLengthValidator


class Ticket(models.Model):
    """
    Modelo principal de Ticket.
    Representa una solicitud de soporte técnico.
    """
    
    # Choices para categorías
    class Categoria(models.TextChoices):
        HARDWARE = 'HARDWARE', 'Hardware'
        SOFTWARE = 'SOFTWARE', 'Software'
        RED = 'RED', 'Red'
    
    # Choices para prioridades
    class Prioridad(models.TextChoices):
        BAJA = 'BAJA', 'Baja'
        MEDIA = 'MEDIA', 'Media'
        ALTA = 'ALTA', 'Alta'
    
    # Choices para estados
    class Estado(models.TextChoices):
        ABIERTO = 'ABIERTO', 'Abierto'
        EN_PROCESO = 'EN_PROCESO', 'En Proceso'
        CERRADO = 'CERRADO', 'Cerrado'
    
    # Campos principales
    titulo = models.CharField(
        max_length=200,
        validators=[MinLengthValidator(5)],
        help_text='Título descriptivo del ticket'
    )
    
    descripcion = models.TextField(
        validators=[MinLengthValidator(10)],
        help_text='Descripción detallada del problema'
    )
    
    imagen = models.ImageField(
        upload_to='tickets/',
        null=True,
        blank=True,
        help_text='Imagen adjunta del problema'
    )
    
    categoria = models.CharField(
        max_length=10,
        choices=Categoria.choices,
        help_text='Categoría del ticket'
    )
    
    prioridad = models.CharField(
        max_length=10,
        choices=Prioridad.choices,
        default=Prioridad.MEDIA,
        help_text='Prioridad del ticket'
    )
    
    estado = models.CharField(
        max_length=15,
        choices=Estado.choices,
        default=Estado.ABIERTO,
        help_text='Estado actual del ticket'
    )
    
    # Relaciones con usuarios
    usuario_creador = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='tickets_creados',
        help_text='Usuario que creó el ticket'
    )
    
    tecnico_asignado = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='tickets_asignados',
        limit_choices_to={'rol__in': ['ADMIN', 'TECNICO']},
        help_text='Técnico asignado para resolver el ticket'
    )
    
    # Timestamps
    fecha_creacion = models.DateTimeField(
        auto_now_add=True,
        help_text='Fecha de creación del ticket'
    )
    
    fecha_actualizacion = models.DateTimeField(
        auto_now=True,
        help_text='Última actualización del ticket'
    )
    
    fecha_cierre = models.DateTimeField(
        null=True,
        blank=True,
        help_text='Fecha de cierre del ticket'
    )
    
    solucion = models.TextField(
        blank=True,
        default='',
        help_text='Descripción de la solución proporcionada por el técnico'
    )
    
    class Meta:
        db_table = 'solicitudes'
        verbose_name = 'Ticket'
        verbose_name_plural = 'Tickets'
        ordering = ['-fecha_creacion']
        indexes = [
            models.Index(fields=['estado', '-fecha_creacion'], name='idx_ticket_estado_fecha'),
            models.Index(fields=['prioridad', '-fecha_creacion'], name='idx_ticket_prioridad'),
            models.Index(fields=['categoria'], name='idx_ticket_categoria'),
            models.Index(fields=['usuario_creador'], name='idx_ticket_creador'),
            models.Index(fields=['tecnico_asignado'], name='idx_ticket_tecnico'),
        ]
    
    def __str__(self):
        return f"#{self.pk} - {self.titulo[:50]} ({self.get_estado_display()})"
    
    def save(self, *args, **kwargs):
        """
        Override del método save para manejar lógica adicional.
        Actualiza fecha_cierre cuando el estado cambia a CERRADO.
        """
        # Si el ticket se está cerrando, registrar fecha de cierre
        if self.estado == self.Estado.CERRADO and not self.fecha_cierre:
            from django.utils import timezone
            self.fecha_cierre = timezone.now()
        
        # Si el ticket se reabre, limpiar fecha de cierre
        if self.estado != self.Estado.CERRADO and self.fecha_cierre:
            self.fecha_cierre = None
        
        super().save(*args, **kwargs)
    
    @property
    def esta_abierto(self):
        """Verifica si el ticket está abierto."""
        return self.estado == self.Estado.ABIERTO
    
    @property
    def esta_cerrado(self):
        """Verifica si el ticket está cerrado."""
        return self.estado == self.Estado.CERRADO
    
    @property
    def tiene_tecnico_asignado(self):
        """Verifica si el ticket tiene un técnico asignado."""
        return self.tecnico_asignado is not None
    
    @property
    def tiempo_resolucion(self):
        """Calcula el tiempo de resolución del ticket si está cerrado."""
        if self.fecha_cierre:
            return self.fecha_cierre - self.fecha_creacion
        return None


class HistorialTicket(models.Model):
    """
    Modelo para auditoría de cambios en tickets.
    Registra todos los cambios de estado y asignaciones.
    """
    
    # Tipos de cambio
    class TipoCambio(models.TextChoices):
        CREACION = 'CREACION', 'Creación'
        CAMBIO_ESTADO = 'CAMBIO_ESTADO', 'Cambio de Estado'
        ASIGNACION = 'ASIGNACION', 'Asignación de Técnico'
        REASIGNACION = 'REASIGNACION', 'Reasignación'
        CAMBIO_PRIORIDAD = 'CAMBIO_PRIORIDAD', 'Cambio de Prioridad'
        ACTUALIZACION = 'ACTUALIZACION', 'Actualización'
    
    # Relación con ticket
    ticket = models.ForeignKey(
        Ticket,
        on_delete=models.CASCADE,
        related_name='historial',
        help_text='Ticket relacionado'
    )
    
    # Usuario que realizó el cambio
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='cambios_realizados',
        help_text='Usuario que realizó el cambio'
    )
    
    # Información del cambio
    tipo_cambio = models.CharField(
        max_length=20,
        choices=TipoCambio.choices,
        help_text='Tipo de cambio realizado'
    )
    
    campo_modificado = models.CharField(
        max_length=50,
        blank=True,
        help_text='Campo que fue modificado'
    )
    
    valor_anterior = models.CharField(
        max_length=255,
        blank=True,
        help_text='Valor anterior del campo'
    )
    
    valor_nuevo = models.CharField(
        max_length=255,
        blank=True,
        help_text='Valor nuevo del campo'
    )
    
    comentario = models.TextField(
        blank=True,
        help_text='Comentario adicional sobre el cambio'
    )
    
    # Timestamp
    fecha_cambio = models.DateTimeField(
        auto_now_add=True,
        help_text='Fecha del cambio'
    )
    
    class Meta:
        db_table = 'historial_solicitudes'
        verbose_name = 'Historial de Ticket'
        verbose_name_plural = 'Historial de Tickets'
        ordering = ['-fecha_cambio']
        indexes = [
            models.Index(fields=['ticket', '-fecha_cambio'], name='idx_historial_ticket'),
            models.Index(fields=['tipo_cambio'], name='idx_historial_tipo'),
            models.Index(fields=['usuario'], name='idx_historial_usuario'),
        ]
    
    def __str__(self):
        return f"Historial #{self.pk} - Ticket #{self.ticket.pk} - {self.get_tipo_cambio_display()}"
