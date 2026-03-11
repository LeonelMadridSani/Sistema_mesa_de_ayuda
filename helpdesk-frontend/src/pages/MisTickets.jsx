/**
 * Página Mis Tickets
 * Lista de tickets del usuario autenticado según rol
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMisTickets, deleteTicket } from '../services/ticketService';
import Header from '../components/Header';
import '../styles/MisTickets.css';

const MisTickets = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('TODOS');
  const [priorityFilter, setPriorityFilter] = useState('TODAS');
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [confirmDialog, setConfirmDialog] = useState({ show: false, ticketId: null, ticketTitle: '' });

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await getMisTickets();
      setTickets(data.results || data);
    } catch (err) {
      setError('Error al cargar las solicitudes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredTickets = () => {
    let filtered = tickets;
    
    // Filtrar por estado
    if (filter !== 'TODOS') {
      filtered = filtered.filter(ticket => ticket.estado === filter);
    }
    
    // Filtrar por prioridad
    if (priorityFilter !== 'TODAS') {
      filtered = filtered.filter(ticket => ticket.prioridad === priorityFilter);
    }
    
    return filtered;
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

  const getPageTitle = () => {
    if (user?.rol === 'CLIENTE') return '📋 Mis Solicitudes de Soporte';
    if (user?.rol === 'TECNICO') return '👨‍💻 Solicitudes Asignadas';
    return '📊 Todas las Solicitudes';
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
  };

  const showConfirmDelete = (ticketId, ticketTitle) => {
    setConfirmDialog({ show: true, ticketId, ticketTitle });
  };

  const handleDeleteTicket = async () => {
    const { ticketId } = confirmDialog;
    try {
      await deleteTicket(ticketId);
      showNotification('Solicitud eliminada exitosamente', 'success');
      setConfirmDialog({ show: false, ticketId: null, ticketTitle: '' });
      loadTickets(); // Recargar la lista
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Error al eliminar la solicitud';
      showNotification(errorMsg, 'error');
      setConfirmDialog({ show: false, ticketId: null, ticketTitle: '' });
    }
  };

  const canDeleteTicket = (ticket) => {
    // Solo los administradores pueden eliminar tickets
    return user?.rol === 'ADMIN';
  };

  if (loading) {
    return (
      <div className="mis-tickets-container">
        <div className="loading">Cargando tickets...</div>
      </div>
    );
  }

  const filteredTickets = getFilteredTickets();

  return (
    <div className="mis-tickets-container">
      <Header title={getPageTitle()} />

      {/* Notificación */}
      {notification.show && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Diálogo de confirmación */}
      {confirmDialog.show && (
        <div className="modal-overlay" onClick={() => setConfirmDialog({ show: false, ticketId: null, ticketTitle: '' })}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>⚠️ Confirmar Eliminación</h3>
            <p>¿Estás seguro de que deseas eliminar la solicitud?</p>
            <p className="modal-ticket-title">"<strong>{confirmDialog.ticketTitle}</strong>"</p>
            <p className="modal-warning">Esta acción no se puede deshacer.</p>
            <div className="modal-buttons">
              <button
                onClick={() => setConfirmDialog({ show: false, ticketId: null, ticketTitle: '' })}
                className="btn-cancel"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteTicket}
                className="btn-delete"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="page-main">
        {/* Filtros y Acciones */}
        <div className="page-actions">
          <div className="filters-container">
            <div className="filters-section">
              <label className="filter-label">Estado:</label>
              <div className="filters">
                <button
                  className={filter === 'TODOS' ? 'filter-button active' : 'filter-button'}
                  onClick={() => setFilter('TODOS')}
                >
                  Todos ({tickets.length})
                </button>
                <button
                  className={filter === 'ABIERTO' ? 'filter-button active' : 'filter-button'}
                  onClick={() => setFilter('ABIERTO')}
                >
                  Abiertos ({tickets.filter(t => t.estado === 'ABIERTO').length})
                </button>
                <button
                  className={filter === 'EN_PROCESO' ? 'filter-button active' : 'filter-button'}
                  onClick={() => setFilter('EN_PROCESO')}
                >
                  En Proceso ({tickets.filter(t => t.estado === 'EN_PROCESO').length})
                </button>
                <button
                  className={filter === 'CERRADO' ? 'filter-button active' : 'filter-button'}
                  onClick={() => setFilter('CERRADO')}
                >
                  Cerrados ({tickets.filter(t => t.estado === 'CERRADO').length})
                </button>
              </div>
            </div>
            
            <div className="filters-section">
              <label className="filter-label">Prioridad:</label>
              <div className="filters filters-priority">
                <button
                  className={priorityFilter === 'TODAS' ? 'filter-button active' : 'filter-button'}
                  onClick={() => setPriorityFilter('TODAS')}
                >
                  Todas ({tickets.length})
                </button>
                <button
                  className={`filter-button priority-high ${priorityFilter === 'ALTA' ? 'active' : ''}`}
                  onClick={() => setPriorityFilter('ALTA')}
                >
                  🔴 Alta ({tickets.filter(t => t.prioridad === 'ALTA').length})
                </button>
                <button
                  className={`filter-button priority-medium ${priorityFilter === 'MEDIA' ? 'active' : ''}`}
                  onClick={() => setPriorityFilter('MEDIA')}
                >
                  🟠 Media ({tickets.filter(t => t.prioridad === 'MEDIA').length})
                </button>
                <button
                  className={`filter-button priority-low ${priorityFilter === 'BAJA' ? 'active' : ''}`}
                  onClick={() => setPriorityFilter('BAJA')}
                >
                  🟢 Baja ({tickets.filter(t => t.prioridad === 'BAJA').length})
                </button>
              </div>
            </div>
          </div>
          
          {/* Botón de crear ticket solo para CLIENTES */}
          {user?.rol === 'CLIENTE' && (
            <button 
              onClick={() => navigate('/crear-ticket')} 
              className="btn-create-ticket"
            >
              ➕ Nueva Solicitud
            </button>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}

        {/* Lista de tickets */}
        {filteredTickets.length === 0 ? (
          <div className="empty-state">
            <p>
              {tickets.length === 0 
                ? (user?.rol === 'CLIENTE' 
                    ? 'No tienes solicitudes' 
                    : 'No hay solicitudes asignadas')
                : (
                    <>
                      No hay solicitudes
                      {filter !== 'TODOS' && ` en estado ${filter}`}
                      {priorityFilter !== 'TODAS' && ` con prioridad ${priorityFilter}`}
                    </>
                  )
              }
            </p>
            {user?.rol === 'CLIENTE' && tickets.length === 0 && (
              <button 
                onClick={() => navigate('/crear-ticket')} 
                className="create-button-large"
              >
                Crear mi primera solicitud
              </button>
            )}
          </div>
        ) : (
          <div className="tickets-grid">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="ticket-card"
              >
                <div className="ticket-header">
                  <div className="ticket-header-left">
                    <span className="ticket-id">#{ticket.id}</span>
                    <span 
                      className="ticket-priority"
                      style={{ backgroundColor: getPrioridadColor(ticket.prioridad) }}
                    >
                      {ticket.prioridad}
                    </span>
                  </div>
                  {canDeleteTicket(ticket) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        showConfirmDelete(ticket.id, ticket.titulo);
                      }}
                      className="btn-delete-small"
                      title="Eliminar solicitud"
                    >
                      🗑️
                    </button>
                  )}
                </div>
                
                <div onClick={() => navigate(`/tickets/${ticket.id}`)} style={{ cursor: 'pointer', flex: 1 }}>
                  <h3 className="ticket-title">{ticket.titulo}</h3>
                
                <p className="ticket-description">
                  {ticket.descripcion?.substring(0, 100)}
                  {ticket.descripcion?.length > 100 ? '...' : ''}
                </p>
                
                <div className="ticket-footer">
                  <span 
                    className="ticket-status"
                    style={{ backgroundColor: getEstadoColor(ticket.estado) }}
                  >
                    {ticket.estado.replace('_', ' ')}
                  </span>
                  <span className="ticket-category">
                    {ticket.categoria}
                  </span>
                </div>
                
                  <div className="ticket-meta">
                    <small>
                      Creado: {new Date(ticket.fecha_creacion).toLocaleDateString('es-ES')}
                    </small>
                    {ticket.tecnico_nombre && (
                      <small className="ticket-tecnico">
                        👨‍💻 {ticket.tecnico_nombre}
                      </small>
                    )}
                    {!ticket.tecnico_nombre && (
                      <small className="ticket-sin-tecnico">
                        ⚠️ Sin asignar
                      </small>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default MisTickets;
