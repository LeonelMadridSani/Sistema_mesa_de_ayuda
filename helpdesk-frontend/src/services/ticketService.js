/**
 * Servicio de Tickets
 * Maneja todas las operaciones CRUD de tickets
 */
import api from './api';

/**
 * Obtener todos los tickets (paginado)
 * @param {Object} params - Parámetros de filtrado y paginación
 * @returns {Promise}
 */
export const getTickets = async (params = {}) => {
  const response = await api.get('/tickets/', { params });
  return response.data;
};

/**
 * Obtener mis tickets (del usuario autenticado)
 * @param {Object} params - Parámetros de filtrado
 * @returns {Promise}
 */
export const getMisTickets = async (params = {}) => {
  const response = await api.get('/tickets/mis_tickets/', { params });
  return response.data;
};

/**
 * Obtener detalle de un ticket
 * @param {number} id - ID del ticket
 * @returns {Promise}
 */
export const getTicket = async (id) => {
  const response = await api.get(`/tickets/${id}/`);
  return response.data;
};

/**
 * Crear un nuevo ticket
 * @param {Object} ticketData - Datos del ticket
 * @returns {Promise}
 */
export const createTicket = async (ticketData) => {
  // Si viene con imagen, enviar como FormData
  if (ticketData instanceof FormData) {
    const response = await api.post('/tickets/', ticketData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }
  const response = await api.post('/tickets/', ticketData);
  return response.data;
};

/**
 * Actualizar un ticket
 * @param {number} id - ID del ticket
 * @param {Object} ticketData - Datos a actualizar
 * @returns {Promise}
 */
export const updateTicket = async (id, ticketData) => {
  const response = await api.patch(`/tickets/${id}/`, ticketData);
  return response.data;
};

/**
 * Eliminar un ticket
 * @param {number} id - ID del ticket
 * @returns {Promise}
 */
export const deleteTicket = async (id) => {
  const response = await api.delete(`/tickets/${id}/`);
  return response.data;
};

/**
 * Asignar técnico a un ticket
 * @param {number} ticketId - ID del ticket
 * @param {number} tecnicoId - ID del técnico
 * @returns {Promise}
 */
export const asignarTecnico = async (ticketId, tecnicoId) => {
  const response = await api.post(`/tickets/${ticketId}/asignar/`, {
    tecnico_id: tecnicoId,
  });
  return response.data;
};

/**
 * Cerrar un ticket
 * @param {number} ticketId - ID del ticket
 * @param {string} solucion - Descripción de la solución aplicada
 * @returns {Promise}
 */
export const cerrarTicket = async (ticketId, solucion) => {
  const response = await api.post(`/tickets/${ticketId}/cerrar/`, {
    solucion,
  });
  return response.data;
};

/**
 * Reabrir un ticket
 * @param {number} ticketId - ID del ticket
 * @param {string} motivo - Motivo de reapertura
 * @returns {Promise}
 */
export const reabrirTicket = async (ticketId, motivo) => {
  const response = await api.post(`/tickets/${ticketId}/reabrir/`, {
    motivo,
  });
  return response.data;
};

/**
 * Cambiar ticket a estado EN_PROCESO
 * @param {number} ticketId - ID del ticket
 * @param {string} comentario - Comentario opcional
 * @returns {Promise}
 */
export const ponerEnProceso = async (ticketId, comentario) => {
  const response = await api.post(`/tickets/${ticketId}/en_proceso/`, {
    comentario,
  });
  return response.data;
};

/**
 * Obtener estadísticas de tickets
 * @returns {Promise}
 */
export const getEstadisticas = async () => {
  const response = await api.get('/tickets/estadisticas/');
  return response.data;
};

export default {
  getTickets,
  getMisTickets,
  getTicket,
  createTicket,
  updateTicket,
  deleteTicket,
  asignarTecnico,
  cerrarTicket,
  reabrirTicket,
  ponerEnProceso,
  getEstadisticas,
};
