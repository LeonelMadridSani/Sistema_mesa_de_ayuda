/**
 * Componente FAQ (Preguntas Frecuentes)
 * Muestra preguntas específicas según el rol del usuario
 */
import { useState } from 'react';
import '../styles/FAQ.css';

const FAQ = ({ userRole }) => {
  const [expandedIndex, setExpandedIndex] = useState(null);

  // Preguntas organizadas por rol
  const faqByRole = {
    CLIENTE: [
      {
        question: '¿Cómo creo una nueva solicitud de soporte?',
        answer: 'Desde el Dashboard, haz clic en "Crear Solicitud" o ve a "Mis Solicitudes" y presiona el botón "Nueva Solicitud". Completa el formulario con el título, descripción, categoría y prioridad. También puedes adjuntar una imagen si es necesario.'
      },
      {
        question: '¿Cuánto tiempo tarda en responderse mi solicitud?',
        answer: 'El tiempo de respuesta depende de la prioridad asignada: las solicitudes de prioridad ALTA se atienden en menos de 4 horas, MEDIA en 24 horas, y BAJA en 48 horas. Recibirás una notificación por email cuando un técnico sea asignado.'
      },
      {
        question: '¿Puedo editar o eliminar una solicitud?',
        answer: 'Puedes eliminar solicitudes que estén en estado ABIERTO o CERRADO. No es posible eliminar solicitudes EN_PROCESO ya que están siendo atendidas. No se permite editar solicitudes una vez creadas para mantener el historial completo.'
      },
      {
        question: '¿Cómo sé el estado de mi solicitud?',
        answer: 'Puedes ver el estado en "Mis Solicitudes". Los estados son: ABIERTO (recién creada), EN_PROCESO (siendo atendida por un técnico), y CERRADO (resuelta). Recibirás notificaciones por email cuando cambie el estado.'
      },
      {
        question: '¿Qué hago si mi problema no se resolvió?',
        answer: 'Si tu solicitud fue cerrada pero el problema persiste, puedes reabrirla haciendo clic en el botón "Reabrir Solicitud" en el detalle de la solicitud. El técnico y los administradores recibirán una notificación automática.'
      },
      {
        question: '¿Puedo adjuntar archivos a mi solicitud?',
        answer: 'Actualmente puedes adjuntar una imagen al crear la solicitud. Asegúrate de que la imagen sea clara y muestre el problema. Los formatos soportados son JPG, PNG y GIF con un tamaño máximo de 5MB.'
      }
    ],
    TECNICO: [
      {
        question: '¿Cómo veo las solicitudes asignadas a mí?',
        answer: 'En el Dashboard encontrarás la tarjeta "Solicitudes Asignadas" que te llevará directamente a tus solicitudes. También puedes usar los filtros por estado (Abierto, En Proceso, Cerrado) y prioridad para organizar tu trabajo.'
      },
      {
        question: '¿Cómo cambio el estado de una solicitud?',
        answer: 'En el detalle de la solicitud encontrarás botones de acción: "Comenzar a Trabajar" (cambia a EN_PROCESO) y "Marcar como Resuelto" (cambia a CERRADO). El cliente recibirá una notificación automática cuando cierres la solicitud.'
      },
      {
        question: '¿Puedo reasignar solicitudes a otros técnicos?',
        answer: 'Solo los administradores pueden reasignar solicitudes. Si necesitas ayuda o la solicitud no corresponde a tu área, contacta a un administrador para que lo reasigne al técnico apropiado.'
      },
      {
        question: '¿Qué hago si un cliente reabre una solicitud?',
        answer: 'Recibirás una notificación por email cuando una solicitud sea reabierta. Revisa los detalles, comunícate con el cliente si es necesario, y trabaja en la resolución. El historial completo de la solicitud estará disponible.'
      },
      {
        question: '¿Cómo priorizo mi trabajo?',
        answer: 'Usa los filtros de prioridad: primero atiende solicitudes ALTA (🔴), luego MEDIA (🟠), y finalmente BAJA (🟢). También considera el tiempo que lleva abierta la solicitud. Las solicitudes más antigas de prioridad alta requieren atención inmediata.'
      },
      {
        question: '¿Puedo ver el historial de cambios de una solicitud?',
        answer: 'Sí, en el detalle de cada solicitud encontrarás la sección "Historial de Cambios" que muestra todos los eventos: creación, asignaciones, cambios de estado, reaperturas y cierres con fecha, hora y usuario responsable.'
      }
    ],
    ADMIN: [
      {
        question: '¿Cómo gestiono los usuarios del sistema?',
        answer: 'Desde "Gestión de Técnicos" puedes ver todos los usuarios, crear nuevos técnicos, editar sus datos, y cambiar sus roles. También puedes activar/desactivar cuentas según sea necesario.'
      },
      {
        question: '¿Cómo asigno o reasigno solicitudes?',
        answer: 'En el detalle de cualquier solicitud encontrarás la opción "Asignar Técnico". Puedes asignar solicitudes nuevas o reasignar solicitudes existentes a otros técnicos. El técnico asignado recibirá una notificación por email automáticamente.'
      },
      {
        question: '¿Qué métricas puedo consultar?',
        answer: 'En "Panel de Métricas" encontrarás estadísticas completas: total de solicitudes por estado, distribución por prioridad, tiempos promedio de resolución, rendimiento por técnico, y tendencias temporales. Puedes filtrar por fechas y exportar reportes.'
      },
      {
        question: '¿Cómo funcionan las notificaciones por email?',
        answer: 'El sistema envía notificaciones automáticas en estos casos: nuevo usuario (bienvenida), nueva solicitud (a admins), asignación de técnico (al técnico), solicitud cerrada (al cliente), y solicitud reabierta (al técnico y admins). Configurado con Gmail SMTP.'
      },
      {
        question: '¿Puedo eliminar solicitudes del sistema?',
        answer: 'Como administrador tienes permisos completos, pero se recomienda NO eliminar solicitudes para mantener el historial. Los clientes pueden eliminar sus propias solicitudes cuando están ABIERTOS o CERRADOS, pero no EN_PROCESO.'
      },
      {
        question: '¿Cómo mantengo organizado el sistema?',
        answer: 'Revisa regularmente solicitudes sin asignar, asegúrate de que los técnicos tengan carga balanceada, cierra solicitudes obsoletas, y usa las métricas para identificar áreas de mejora. Mantén los datos de usuarios actualizados y elimina cuentas inactivas.'
      }
    ]
  };

  // Obtener las preguntas según el rol
  const faqs = faqByRole[userRole] || faqByRole.CLIENTE;

  const toggleQuestion = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  const getRoleTitle = () => {
    const titles = {
      CLIENTE: '👤 Preguntas Frecuentes para Clientes',
      TECNICO: '👨‍💻 Preguntas Frecuentes para Técnicos',
      ADMIN: '⚙️ Preguntas Frecuentes para Administradores'
    };
    return titles[userRole] || '❓ Preguntas Frecuentes';
  };

  return (
    <div className="faq-section">
      <div className="faq-header">
        <h2>{getRoleTitle()}</h2>
        <p className="faq-subtitle">
          Encuentra respuestas rápidas a las dudas más comunes
        </p>
      </div>

      <div className="faq-container">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className={`faq-item ${expandedIndex === index ? 'expanded' : ''}`}
          >
            <button
              className="faq-question"
              onClick={() => toggleQuestion(index)}
              aria-expanded={expandedIndex === index}
            >
              <span className="faq-question-text">{faq.question}</span>
              <span className="faq-icon">
                {expandedIndex === index ? '−' : '+'}
              </span>
            </button>
            
            <div className={`faq-answer ${expandedIndex === index ? 'show' : ''}`}>
              <div className="faq-answer-content">
                {faq.answer}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="faq-footer">
        <p>
          ¿No encuentras lo que buscas? 
          {userRole === 'CLIENTE' && ' Crea una solicitud de soporte y te ayudaremos.'}
          {userRole === 'TECNICO' && ' Contacta a un administrador para más ayuda.'}
          {userRole === 'ADMIN' && ' Revisa la documentación técnica del sistema.'}
        </p>
      </div>
    </div>
  );
};

export default FAQ;
