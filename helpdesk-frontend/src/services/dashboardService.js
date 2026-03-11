/**
 * Servicio para el Dashboard de métricas del ADMIN
 */
import api from './api';

/**
 * Obtiene las métricas del dashboard para el rol ADMIN
 * @returns {Promise<Object>} Métricas del sistema
 */
export const getDashboardMetricas = async () => {
  const response = await api.get('/dashboard/metricas/');
  return response.data;
};
