"""
Servicio de envío de correos electrónicos del sistema.
Centraliza toda la lógica de notificaciones por email.
"""
import logging
from django.core.mail import send_mail
from django.conf import settings
from django.contrib.auth import get_user_model

logger = logging.getLogger(__name__)
Usuario = get_user_model()


def enviar_email_seguro(subject, message, recipient_list):
    """
    Función auxiliar para enviar emails con manejo de errores.
    
    Args:
        subject: Asunto del correo
        message: Cuerpo del mensaje
        recipient_list: Lista de destinatarios
    
    Returns:
        bool: True si se envió correctamente, False en caso de error
    """
    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=recipient_list,
            fail_silently=False,
        )
        logger.info(f'Email enviado exitosamente a: {", ".join(recipient_list)}')
        return True
    except Exception as e:
        logger.error(f'Error al enviar email a {recipient_list}: {str(e)}')
        return False


def enviar_correo_bienvenida(usuario):
    """
    Envía un correo de bienvenida cuando se crea un nuevo usuario.
    
    Args:
        usuario: Instancia del modelo Usuario
    
    Returns:
        bool: True si se envió correctamente
    """
    if not usuario.email:
        logger.warning(f'Usuario {usuario.username} no tiene email configurado')
        return False
    
    subject = '¡Bienvenido al Sistema de Helpdesk!'
    
    message = f"""
Hola {usuario.first_name or usuario.username},

¡Bienvenido/a al Sistema de Gestión de Solicitudes de Soporte!

Tu cuenta ha sido creada exitosamente con los siguientes datos:
- Usuario: {usuario.username}
- Email: {usuario.email}
- Rol: {usuario.get_rol_display()}
- Departamento: {usuario.departamento or 'No asignado'}

Ahora puedes acceder al sistema para:
{'- Crear y gestionar solicitudes de soporte' if usuario.rol == 'CLIENTE' else ''}
{'- Gestionar solicitudes asignadas y dar soporte a clientes' if usuario.rol == 'TECNICO' else ''}
{'- Administrar usuarios, técnicos y todas las solicitudes del sistema' if usuario.rol == 'ADMIN' else ''}

Si tienes alguna duda, no dudes en contactar con el equipo de soporte.

¡Gracias por usar nuestro sistema!

---
Este es un mensaje automático, por favor no responder.
Sistema de Helpdesk
    """.strip()
    
    return enviar_email_seguro(subject, message, [usuario.email])


def enviar_correo_nuevo_ticket_admin(ticket):
    """
    Envía un correo al administrador cuando se crea un nuevo ticket.
    Notifica a todos los usuarios con rol ADMIN.
    
    Args:
        ticket: Instancia del modelo Ticket
    
    Returns:
        bool: True si se envió al menos un correo correctamente
    """
    # Obtener todos los administradores activos
    administradores = Usuario.objects.filter(
        rol='ADMIN',
        activo=True,
        email__isnull=False
    ).exclude(email='')
    
    if not administradores.exists():
        logger.warning('No hay administradores con email configurado')
        return False
    
    emails_admins = [admin.email for admin in administradores]
    
    subject = f'🎫 Nueva Solicitud Creada - #{ticket.id}'
    
    message = f"""
Nueva Solicitud de Soporte Creada

Se ha creado una nueva solicitud en el sistema que requiere asignación:

INFORMACIÓN DE LA SOLICITUD:
- Solicitud ID: #{ticket.id}
- Título: {ticket.titulo}
- Categoría: {ticket.get_categoria_display()}
- Prioridad: {ticket.get_prioridad_display()}
- Estado: {ticket.get_estado_display()}

DESCRIPCIÓN:
{ticket.descripcion}

INFORMACIÓN DEL CLIENTE:
- Usuario: {ticket.usuario_creador.username}
- Nombre: {ticket.usuario_creador.get_full_name() or 'No especificado'}
- Email: {ticket.usuario_creador.email or 'No especificado'}
- Departamento: {ticket.usuario_creador.departamento or 'No especificado'}

FECHA DE CREACIÓN:
{ticket.fecha_creacion.strftime('%d/%m/%Y %H:%M')}

Por favor, asigna un técnico a esta solicitud lo antes posible.

---
Este es un mensaje automático, por favor no responder.
Sistema de Helpdesk
    """.strip()
    
    return enviar_email_seguro(subject, message, emails_admins)


def enviar_correo_asignacion_tecnico(ticket, tecnico):
    """
    Envía un correo al técnico cuando se le asigna un ticket.
    
    Args:
        ticket: Instancia del modelo Ticket
        tecnico: Instancia del modelo Usuario (técnico asignado)
    
    Returns:
        bool: True si se envió correctamente
    """
    if not tecnico.email:
        logger.warning(f'Técnico {tecnico.username} no tiene email configurado')
        return False
    
    subject = f'🔧 Solicitud Asignada - #{ticket.id}: {ticket.titulo}'
    
    message = f"""
Hola {tecnico.first_name or tecnico.username},

Se te ha asignado una nueva solicitud de soporte para gestionar:

INFORMACIÓN DE LA SOLICITUD:
- Solicitud ID: #{ticket.id}
- Título: {ticket.titulo}
- Categoría: {ticket.get_categoria_display()}
- Prioridad: {ticket.get_prioridad_display()}
- Estado: {ticket.get_estado_display()}

DESCRIPCIÓN DEL PROBLEMA:
{ticket.descripcion}

INFORMACIÓN DEL CLIENTE:
- Usuario: {ticket.usuario_creador.username}
- Nombre: {ticket.usuario_creador.get_full_name() or 'No especificado'}
- Email: {ticket.usuario_creador.email or 'No especificado'}
- Teléfono: {ticket.usuario_creador.telefono or 'No especificado'}
- Departamento: {ticket.usuario_creador.departamento or 'No especificado'}

FECHA DE CREACIÓN:
{ticket.fecha_creacion.strftime('%d/%m/%Y %H:%M')}

Por favor, revisa la solicitud y comienza a trabajar en su resolución.

---
Este es un mensaje automático, por favor no responder.
Sistema de Helpdesk
    """.strip()
    
    return enviar_email_seguro(subject, message, [tecnico.email])


def enviar_correo_ticket_cerrado(ticket):
    """
    Envía un correo al cliente cuando su ticket ha sido cerrado.
    Incluye la solución proporcionada por el técnico.
    
    Args:
        ticket: Instancia del modelo Ticket
    
    Returns:
        bool: True si se envió correctamente
    """
    cliente = ticket.usuario_creador
    
    if not cliente.email:
        logger.warning(f'Cliente {cliente.username} no tiene email configurado')
        return False
    
    subject = f'✅ Solicitud Resuelta - #{ticket.id}: {ticket.titulo}'
    
    tecnico_info = ''
    if ticket.tecnico_asignado:
        tecnico_info = f"""
ATENDIDO POR:
- Técnico: {ticket.tecnico_asignado.get_full_name() or ticket.tecnico_asignado.username}
- Email: {ticket.tecnico_asignado.email or 'No especificado'}
"""
    
    solucion_info = ''
    if ticket.solucion:
        solucion_info = f"""
SOLUCIÓN APLICADA:
{ticket.solucion}
"""
    
    message = f"""
Hola {cliente.first_name or cliente.username},

Tu solicitud de soporte ha sido resuelta y cerrada:

INFORMACIÓN DE LA SOLICITUD:
- Solicitud ID: #{ticket.id}
- Título: {ticket.titulo}
- Categoría: {ticket.get_categoria_display()}
- Prioridad: {ticket.get_prioridad_display()}
- Estado: ✅ {ticket.get_estado_display()}

DESCRIPCIÓN ORIGINAL:
{ticket.descripcion}
{tecnico_info}{solucion_info}
FECHAS:
- Creado: {ticket.fecha_creacion.strftime('%d/%m/%Y %H:%M')}
- Cerrado: {ticket.fecha_cierre.strftime('%d/%m/%Y %H:%M') if ticket.fecha_cierre else 'Ahora'}

Tu solicitud ha sido resuelta satisfactoriamente. Si el problema persiste o tienes 
alguna consulta adicional, no dudes en crear una nueva solicitud o contactar con el 
equipo de soporte.

¡Gracias por usar nuestro sistema de soporte!

---
Este es un mensaje automático, por favor no responder.
Sistema de Helpdesk
    """.strip()
    
    return enviar_email_seguro(subject, message, [cliente.email])


def enviar_correo_ticket_reabierto(ticket):
    """
    Envía un correo cuando se reabre un ticket cerrado.
    Notifica al técnico asignado (si hay) y a los administradores.
    
    Args:
        ticket: Instancia del modelo Ticket
    
    Returns:
        bool: True si se envió correctamente
    """
    destinatarios = []
    
    # Agregar técnico asignado si existe
    if ticket.tecnico_asignado and ticket.tecnico_asignado.email:
        destinatarios.append(ticket.tecnico_asignado.email)
    
    # Agregar administradores
    admins = Usuario.objects.filter(rol='ADMIN', email__isnull=False).exclude(email='')
    for admin in admins:
        if admin.email and admin.email not in destinatarios:
            destinatarios.append(admin.email)
    
    if not destinatarios:
        logger.warning('No hay destinatarios válidos para notificar reapertura de ticket')
        return False
    
    cliente = ticket.usuario_creador
    subject = f'🔄 Solicitud Reabierta - #{ticket.id}: {ticket.titulo}'
    
    tecnico_info = ''
    if ticket.tecnico_asignado:
        tecnico_info = f"""
TÉCNICO ASIGNADO:
- Nombre: {ticket.tecnico_asignado.get_full_name() or ticket.tecnico_asignado.username}
- Email: {ticket.tecnico_asignado.email or 'No especificado'}
"""
    
    message = f"""
UNA SOLICITUD CERRADA HA SIDO REABIERTA:

INFORMACIÓN DE LA SOLICITUD:
- Solicitud ID: #{ticket.id}
- Título: {ticket.titulo}
- Categoría: {ticket.get_categoria_display()}
- Prioridad: {ticket.get_prioridad_display()}
- Estado: 🔄 {ticket.get_estado_display()}

CLIENTE:
- Nombre: {cliente.get_full_name() or cliente.username}
- Email: {cliente.email or 'No especificado'}
- Teléfono: {cliente.telefono or 'No especificado'}
- Departamento: {cliente.departamento or 'No especificado'}
{tecnico_info}
DESCRIPCIÓN ORIGINAL:
{ticket.descripcion}

FECHAS:
- Creado: {ticket.fecha_creacion.strftime('%d/%m/%Y %H:%M')}
- Reabierto: {ticket.fecha_actualizacion.strftime('%d/%m/%Y %H:%M')}

La solicitud requiere atención nuevamente. Por favor, revisa los detalles y proporciona 
soporte al cliente.

---
Este es un mensaje automático, por favor no responder.
Sistema de Helpdesk
    """.strip()
    
    return enviar_email_seguro(subject, message, destinatarios)


def enviar_correo_personalizado(destinatarios, asunto, mensaje):
    """
    Función genérica para enviar correos personalizados.
    
    Args:
        destinatarios: Lista de emails o QuerySet de usuarios
        asunto: Asunto del correo
        mensaje: Cuerpo del mensaje
    
    Returns:
        bool: True si se envió correctamente
    """
    # Si se pasa un QuerySet de usuarios, extraer los emails
    if hasattr(destinatarios, 'model') and destinatarios.model == Usuario:
        destinatarios = [user.email for user in destinatarios if user.email]
    
    if not destinatarios:
        logger.warning('No hay destinatarios válidos')
        return False
    
    return enviar_email_seguro(asunto, mensaje, destinatarios)


def enviar_codigo_recuperacion(usuario, codigo):
    """
    Envía un código de recuperación de contraseña al usuario.
    
    Args:
        usuario: Instancia del modelo Usuario
        codigo: Código de 6 dígitos para recuperación
    
    Returns:
        bool: True si se envió correctamente
    """
    if not usuario.email:
        logger.warning(f'Usuario {usuario.username} no tiene email configurado')
        return False
    
    subject = '🔐 Código de Recuperación de Contraseña - Helpdesk'
    
    message = f"""
Hola {usuario.first_name or usuario.username},

Hemos recibido una solicitud para restablecer la contraseña de tu cuenta.

TU CÓDIGO DE RECUPERACIÓN:
┌─────────────────┐
│   {codigo}      │
└─────────────────┘

Este código es válido por 15 minutos y solo puede usarse una vez.

INFORMACIÓN DE SEGURIDAD:
- Usuario: {usuario.username}
- Email: {usuario.email}
- Fecha de solicitud: Ahora

Si NO solicitaste este cambio, ignora este correo y tu contraseña permanecerá sin cambios.
Por seguridad, te recomendamos cambiar tu contraseña si crees que alguien más tiene acceso a tu cuenta.

PASOS PARA RESTABLECER:
1. Ingresa el código en la página de recuperación
2. Ingresa tu nueva contraseña
3. Confirma la nueva contraseña
4. ¡Listo! Podrás iniciar sesión con tu nueva contraseña

¿Necesitas ayuda? Contacta con el equipo de soporte.

---
Este es un mensaje automático, por favor no responder.
Sistema de Helpdesk
    """.strip()
    
    return enviar_email_seguro(subject, message, [usuario.email])

