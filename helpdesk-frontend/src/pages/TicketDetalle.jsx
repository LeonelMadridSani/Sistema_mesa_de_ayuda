/**
 * Página Detalle de Ticket
 * Muestra información completa de un ticket
 * Acciones según rol:
 * - CLIENTE: Solo puede ver sus propios tickets
 * - TECNICO: Puede cambiar estado de tickets asignados
 * - ADMIN: Puede gestionar cualquier ticket
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTicket, cerrarTicket, reabrirTicket, asignarTecnico, ponerEnProceso, deleteTicket } from '../services/ticketService';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Header from '../components/Header';
import '../styles/TicketDetalle.css';

const TicketDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [tecnicos, setTecnicos] = useState([]);
  const [showAsignarModal, setShowAsignarModal] = useState(false);
  const [tecnicoSeleccionado, setTecnicoSeleccionado] = useState('');
  
  // Modal para cerrar ticket con solución
  const [showCerrarModal, setShowCerrarModal] = useState(false);
  const [solucion, setSolucion] = useState('');
  
  // Sistema de notificaciones
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [confirmDialog, setConfirmDialog] = useState({ show: false, message: '', onConfirm: null });

  useEffect(() => {
    loadTicket();
    if (user?.rol === 'ADMIN') {
      console.log('Usuario es ADMIN, cargando técnicos...');
      loadTecnicos();
    }
  }, [id, user]);

  const loadTicket = async () => {
    try {
      setLoading(true);
      const data = await getTicket(id);
      setTicket(data);
    } catch (err) {
      setError('Error al cargar la solicitud');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadTecnicos = async () => {
    try {
      console.log('🔄 Cargando técnicos desde API...');
      
      // Usar api service que ya tiene el token configurado
      const response = await api.get('/usuarios/tecnicos/');
      
      console.log('📦 Respuesta completa:', response.data);
      const tecnicosData = response.data.results || response.data;
      console.log('👥 Técnicos extraídos:', tecnicosData);
      console.log('📊 Cantidad:', tecnicosData?.length || 0);
      
      if (tecnicosData && Array.isArray(tecnicosData)) {
        const soloTecnicos = tecnicosData.filter(t => t.rol === 'TECNICO');
        console.log('✅ Solo TECNICO (sin admin):', soloTecnicos.length, 'técnicos');
        setTecnicos(tecnicosData);
      } else {
        console.error('❌ La respuesta no es un array:', tecnicosData);
        setTecnicos([]);
      }
    } catch (err) {
      console.error('❌ Error al cargar técnicos:', err);
      console.error('Status:', err.response?.status);
      console.error('Detalles:', err.response?.data);
      showNotification('Error al cargar técnicos: ' + (err.response?.data?.detail || err.message), 'error');
      setTecnicos([]);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
  };

  const showConfirm = (message, onConfirm) => {
    setConfirmDialog({ show: true, message, onConfirm });
  };

  const handleAsignarTecnico = async () => {
    if (!tecnicoSeleccionado) {
      showNotification('Por favor selecciona un técnico', 'error');
      return;
    }

    try {
      setActionLoading(true);
      await asignarTecnico(id, tecnicoSeleccionado);
      await loadTicket();
      setShowAsignarModal(false);
      setTecnicoSeleccionado('');
      showNotification('Técnico asignado exitosamente', 'success');
    } catch (err) {
      showNotification('Error al asignar técnico: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCerrarTicket = async () => {
    // Validar que se haya ingresado una solución
    if (!solucion.trim()) {
      showNotification('Debe ingresar una descripción de la solución aplicada', 'error');
      return;
    }

    try {
      setActionLoading(true);
      await cerrarTicket(id, solucion);
      await loadTicket();
      setShowCerrarModal(false);
      setSolucion('');
      showNotification('Solicitud cerrada exitosamente. El cliente recibirá un email con la solución.', 'success');
    } catch (err) {
      showNotification('Error al cerrar la solicitud: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReabrirTicket = async () => {
    showConfirm('¿Estás seguro de reabrir esta solicitud?', async () => {
      try {
        setActionLoading(true);
        await reabrirTicket(id);
        await loadTicket();
        showNotification('Solicitud reabierta exitosamente', 'success');
      } catch (err) {
        showNotification('Error al reabrir la solicitud: ' + (err.response?.data?.error || err.message), 'error');
      } finally {
        setActionLoading(false);
      }
    });
  };

  const handlePonerEnProceso = async () => {
    showConfirm('¿Comenzar a trabajar en esta solicitud?', async () => {
      try {
        setActionLoading(true);
        await ponerEnProceso(id, 'Técnico comenzó a trabajar en la solicitud');
        await loadTicket();
        showNotification('Solicitud puesta en proceso exitosamente', 'success');
      } catch (err) {
        showNotification('Error al cambiar estado: ' + (err.response?.data?.error || err.message), 'error');
      } finally {
        setActionLoading(false);
      }
    });
  };

  const canManageTicket = () => {
    if (!user || !ticket) return false;
    
    // Solo el TECNICO asignado puede cerrar/reabrir tickets
    if (user.rol === 'TECNICO') {
      // Convertir ambos a números para comparación segura
      const tecnicoId = Number(ticket.tecnico_asignado);
      const userId = Number(user.id);
      return tecnicoId === userId && tecnicoId > 0;
    }
    
    // ADMIN y CLIENTE no pueden gestionar tickets (solo ver)
    return false;
  };

  const canDeleteTicket = () => {
    if (!user || !ticket) return false;
    
    // Solo los administradores pueden eliminar tickets
    return user.rol === 'ADMIN';
  };

  const handleDeleteTicket = () => {
    showConfirm(
      `¿Estás seguro de que deseas eliminar esta solicitud? Esta acción no se puede deshacer.`,
      async () => {
        try {
          setActionLoading(true);
          await deleteTicket(id);
          showNotification('Solicitud eliminada exitosamente', 'success');
          setTimeout(() => {
            navigate('/mis-tickets');
          }, 1500);
        } catch (err) {
          const errorMsg = err.response?.data?.error || 'Error al eliminar la solicitud';
          showNotification(errorMsg, 'error');
        } finally {
          setActionLoading(false);
          setConfirmDialog({ show: false, message: '', onConfirm: null });
        }
      }
    );
  };

  const getPrioridadColor = (prioridad) => {
    const colors = {
      ALTA: '#f44336',
      MEDIA: '#ff9800',
      BAJA: '#4caf50',
    };
    return colors[prioridad] || '#999';
  };

  const getEstadoColor = (estado) => {
    const colors = {
      ABIERTO: '#2196f3',
      EN_PROCESO: '#ff9800',
      CERRADO: '#4caf50',
    };
    return colors[estado] || '#999';
  };

  if (loading) {
    return (
      <div className="ticket-detalle-container">
        <div className="loading">Cargando solicitud...</div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="ticket-detalle-container">
        <div className="error-state">
          <h2>❌ Error</h2>
          <p>{error || 'Solicitud no encontrada'}</p>
          <button onClick={() => navigate(-1)} className="back-button-large">
            Volver
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ticket-detalle-container">
      <Header title={`📋 Solicitud #${ticket.id}`} showBackButton={true} />

      <main className="page-main">
        <div className="ticket-content">
          {/* Información principal */}
          <div className="ticket-main-info">
            <div className="ticket-title-section">
              <h2>{ticket.titulo}</h2>
              <div className="ticket-badges">
                <span
                  className="badge badge-estado"
                  style={{ backgroundColor: getEstadoColor(ticket.estado) }}
                >
                  {ticket.estado.replace('_', ' ')}
                </span>
                <span
                  className="badge badge-prioridad"
                  style={{ backgroundColor: getPrioridadColor(ticket.prioridad) }}
                >
                  {ticket.prioridad}
                </span>
                <span className="badge badge-categoria">
                  {ticket.categoria}
                </span>
              </div>
            </div>

            <div className="ticket-description-section">
              <h3>Descripción</h3>
              <p>{ticket.descripcion}</p>
            </div>

            {/* Solución aplicada - Solo si el ticket está cerrado */}
            {ticket.estado === 'CERRADO' && ticket.solucion && (
              <div className="ticket-solucion-section">
                <h3>✅ Solución Aplicada</h3>
                <div className="solucion-content">
                  <p>{ticket.solucion}</p>
                </div>
                {ticket.tecnico_nombre && (
                  <p className="solucion-autor">
                    Solucionado por: <strong>{ticket.tecnico_nombre}</strong>
                  </p>
                )}
              </div>
            )}

            {/* Imagen adjunta */}
            {ticket.imagen && (
              <div className="ticket-imagen-section">
                <h3>📷 Imagen adjunta</h3>
                <a href={ticket.imagen.startsWith('http') ? ticket.imagen : `http://localhost:8000${ticket.imagen}`} target="_blank" rel="noopener noreferrer">
                  <img
                    src={ticket.imagen.startsWith('http') ? ticket.imagen : `http://localhost:8000${ticket.imagen}`}
                    alt="Imagen del problema"
                    className="ticket-imagen"
                  />
                </a>
                <p className="ticket-imagen-hint">Haz clic en la imagen para verla en tamaño completo</p>
              </div>
            )}

            {/* Acciones del ticket - Solo para TECNICO y ADMIN */}
            {canManageTicket() && (
              <div className="ticket-actions-section">
                <h3>⚙️ Acciones</h3>
                <div className="actions-buttons">
                  {ticket.estado === 'ABIERTO' && (
                    <button
                      onClick={handlePonerEnProceso}
                      disabled={actionLoading}
                      className="action-button action-en-proceso"
                    >
                      🚀 Poner en Proceso
                    </button>
                  )}
                  {ticket.estado !== 'CERRADO' && (
                    <button
                      onClick={() => setShowCerrarModal(true)}
                      disabled={actionLoading}
                      className="action-button action-cerrar"
                    >
                      ✅ Cerrar Solicitud
                    </button>
                  )}
                  {ticket.estado === 'CERRADO' && (
                    <button
                      onClick={handleReabrirTicket}
                      disabled={actionLoading}
                      className="action-button action-reabrir"
                    >
                      🔄 Reabrir Solicitud
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Acción de eliminar - Para CLIENTES con tickets ABIERTOS */}
            {canDeleteTicket() && ticket.estado === 'ABIERTO' && (
              <div className="ticket-actions-section ticket-delete-section">
                <h3>🗑️ Eliminar Solicitud</h3>
                <p className="delete-warning">
                  Puedes eliminar esta solicitud ya que aún no ha sido procesada por un técnico.
                </p>
                <div className="actions-buttons">
                  <button
                    onClick={handleDeleteTicket}
                    disabled={actionLoading}
                    className="action-button action-delete"
                  >
                    🗑️ Eliminar Solicitud
                  </button>
                </div>
              </div>
            )}

            {/* Acciones para tickets CERRADOS - Mostrar Reabrir y Eliminar juntos */}
            {!canManageTicket() && canDeleteTicket() && ticket.estado === 'CERRADO' && (
              <div className="ticket-actions-section">
                <h3>⚙️ Acciones</h3>
                <div className="actions-buttons">
                  <button
                    onClick={handleReabrirTicket}
                    disabled={actionLoading}
                    className="action-button action-reabrir"
                  >
                    🔄 Reabrir Solicitud
                  </button>
                  <button
                    onClick={handleDeleteTicket}
                    disabled={actionLoading}
                    className="action-button action-delete"
                  >
                    🗑️ Eliminar Solicitud
                  </button>
                </div>
                <p className="delete-warning" style={{marginTop: '12px'}}>
                  Puedes reabrir la solicitud si el problema persiste, o eliminarla si ya no es necesaria.
                </p>
              </div>
            )}

            {ticket.resolucion && (
              <div className="ticket-resolucion-section">
                <h3>✅ Resolución</h3>
                <p>{ticket.resolucion}</p>
              </div>
            )}
          </div>

          {/* Sidebar con información adicional */}
          <div className="ticket-sidebar">
            <div className="info-card">
              <h3>📋 Información</h3>
              
              <div className="info-item">
                <strong>ID:</strong>
                <span>#{ticket.id}</span>
              </div>

              <div className="info-item">
                <strong>Estado:</strong>
                <span
                  className="badge-small"
                  style={{ backgroundColor: getEstadoColor(ticket.estado) }}
                >
                  {ticket.estado.replace('_', ' ')}
                </span>
              </div>

              <div className="info-item">
                <strong>Prioridad:</strong>
                <span
                  className="badge-small"
                  style={{ backgroundColor: getPrioridadColor(ticket.prioridad) }}
                >
                  {ticket.prioridad}
                </span>
              </div>

              <div className="info-item">
                <strong>Categoría:</strong>
                <span>{ticket.categoria}</span>
              </div>

              <div className="info-item">
                <strong>Creado:</strong>
                <span>
                  {new Date(ticket.fecha_creacion).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>

              {ticket.fecha_actualizacion && (
                <div className="info-item">
                  <strong>Actualizado:</strong>
                  <span>
                    {new Date(ticket.fecha_actualizacion).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              )}

              {ticket.fecha_cierre && (
                <div className="info-item">
                  <strong>Cerrado:</strong>
                  <span>
                    {new Date(ticket.fecha_cierre).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              )}
            </div>

            <div className="info-card">
              <h3>👥 Personas</h3>
              
              <div className="info-item">
                <strong>Creado por:</strong>
                <span>{ticket.creador_nombre || ticket.creador_username || 'N/A'}</span>
              </div>

              <div className="info-item">
                <strong>Técnico:</strong>
                <span>
                  {ticket.tecnico_nombre || ticket.tecnico_username || 'Sin asignar'}
                </span>
              </div>

              {/* Botón de asignación para ADMIN */}
              {user?.rol === 'ADMIN' && (
                <button
                  onClick={async () => {
                    console.log('=== ABRIENDO MODAL DE ASIGNACIÓN ===');
                    
                    // Siempre recargar técnicos antes de abrir el modal
                    console.log('🔄 Recargando lista de técnicos...');
                    await loadTecnicos();
                    
                    // Pequeña espera para que el estado se actualice
                    setTimeout(() => {
                      setShowAsignarModal(true);
                      console.log('✅ Modal abierto');
                    }, 100);
                  }}
                  className="btn-asignar-tecnico"
                  style={{
                    marginTop: '10px',
                    padding: '8px 16px',
                    backgroundColor: '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    width: '100%'
                  }}
                >
                  {ticket.tecnico_asignado ? '🔄 Reasignar Técnico' : '➕ Asignar Técnico'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Modal de Asignación */}
        {showAsignarModal && user?.rol === 'ADMIN' && (
          <div className="modal-overlay" onClick={() => setShowAsignarModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3>Asignar Técnico</h3>
              <p style={{ color: '#666', marginBottom: '15px' }}>
                Selecciona un técnico para {ticket.tecnico_asignado ? 'reasignar' : 'asignar'} esta solicitud
              </p>
              
              <select
                value={tecnicoSeleccionado}
                onChange={(e) => {
                  console.log('Técnico seleccionado ID:', e.target.value);
                  setTecnicoSeleccionado(e.target.value);
                }}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '6px',
                  border: '1px solid #ddd',
                  marginBottom: '15px',
                  fontSize: '1rem'
                }}
              >
                <option value="">-- Selecciona un técnico --</option>
                {tecnicos && tecnicos.length > 0 && 
                  tecnicos
                    .filter(t => {
                      console.log('Filtrando técnico:', t.username, 'Rol:', t.rol);
                      return t.rol === 'TECNICO';
                    })
                    .map(tecnico => (
                      <option key={tecnico.id} value={tecnico.id}>
                        {tecnico.nombre_completo} ({tecnico.email})
                      </option>
                    ))
                }
              </select>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setShowAsignarModal(false)}
                  disabled={actionLoading}
                  style={{
                    flex: 1,
                    padding: '10px',
                    backgroundColor: '#e0e0e0',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAsignarTecnico}
                  disabled={actionLoading}
                  style={{
                    flex: 1,
                    padding: '10px',
                    backgroundColor: '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  {actionLoading ? 'Asignando...' : 'Asignar'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal para Cerrar Ticket con Solución */}
        {showCerrarModal && (
          <div className="modal-overlay" onClick={() => setShowCerrarModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>✅ Cerrar Solicitud</h3>
                <button 
                  onClick={() => setShowCerrarModal(false)}
                  className="modal-close-btn"
                >
                  ✕
                </button>
              </div>
              
              <div className="modal-body">
                <p style={{ marginBottom: '15px', color: '#666' }}>
                  Por favor, describe la solución que aplicaste para resolver el problema del cliente. 
                  Esta información será enviada automáticamente por email al cliente.
                </p>
                
                <label htmlFor="solucion" style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '500',
                  color: '#333'
                }}>
                  Descripción de la Solución <span style={{ color: 'red' }}>*</span>
                </label>
                
                <textarea
                  id="solucion"
                  value={solucion}
                  onChange={(e) => setSolucion(e.target.value)}
                  placeholder="Ej: Se reinició el servicio de red, se actualizó el driver, se reparó el archivo corrupto..."
                  rows="6"
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '6px',
                    border: '1px solid #ddd',
                    fontSize: '0.95rem',
                    fontFamily: 'inherit',
                    resize: 'vertical',
                    minHeight: '120px'
                  }}
                  required
                />
                
                <div style={{ 
                  marginTop: '10px', 
                  fontSize: '0.85rem', 
                  color: '#666' 
                }}>
                  {solucion.length} caracteres | Mínimo recomendado: 50 caracteres
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button
                  onClick={() => {
                    setShowCerrarModal(false);
                    setSolucion('');
                  }}
                  disabled={actionLoading}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#e0e0e0',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    fontWeight: '500'
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCerrarTicket}
                  disabled={actionLoading || !solucion.trim()}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: solucion.trim() ? '#4CAF50' : '#ccc',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: solucion.trim() ? 'pointer' : 'not-allowed',
                    fontSize: '1rem',
                    fontWeight: '500'
                  }}
                >
                  {actionLoading ? 'Cerrando...' : '✅ Cerrar y Enviar'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Notificaciones */}
        {notification.show && (
          <div className={`notification notification-${notification.type}`}>
            <span>{notification.message}</span>
            <button onClick={() => setNotification({ show: false, message: '', type: '' })}>✕</button>
          </div>
        )}

        {/* Modal de Confirmación */}
        {confirmDialog.show && (
          <div className="modal-overlay" onClick={() => setConfirmDialog({ show: false, message: '', onConfirm: null })}>
            <div className="modal-content confirm-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="confirm-icon">⚠️</div>
              <h3>Confirmar Acción</h3>
              <p>{confirmDialog.message}</p>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button
                  onClick={() => setConfirmDialog({ show: false, message: '', onConfirm: null })}
                  style={{
                    flex: 1,
                    padding: '10px',
                    backgroundColor: '#e0e0e0',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    fontWeight: '500'
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    confirmDialog.onConfirm();
                    setConfirmDialog({ show: false, message: '', onConfirm: null });
                  }}
                  style={{
                    flex: 1,
                    padding: '10px',
                    backgroundColor: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    fontWeight: '500'
                  }}
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default TicketDetalle;
