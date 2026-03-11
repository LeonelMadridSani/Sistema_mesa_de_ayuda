/**
 * Servicio de Autenticación
 * Maneja login, logout y verificación de tokens
 */
import api from './api';
import axios from 'axios';

const API_URL = 'http://localhost:8000/api/auth';

/**
 * Login con email y password
 * @param {string} email - Email del usuario
 * @param {string} password - Contraseña del usuario
 * @returns {Promise} Datos del usuario y tokens
 */
export const login = async (email, password) => {
  try {
    // Hacer petición sin interceptor (endpoint público)
    const response = await axios.post(`${API_URL}/login/`, {
      email,
      password,
    });
    
    const { access, refresh, user } = response.data;
    
    // Guardar tokens y datos de usuario en localStorage
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('user', JSON.stringify(user));
    
    return response.data;
  } catch (error) {
    // Extraer mensaje de error
    const message = error.response?.data?.detail 
      || error.response?.data?.message
      || 'Error al iniciar sesión';
    
    throw new Error(Array.isArray(message) ? message[0] : message);
  }
};

/**
 * Logout - Invalidar refresh token
 * @returns {Promise}
 */
export const logout = async () => {
  try {
    const refreshToken = localStorage.getItem('refresh_token');
    
    if (refreshToken) {
      // Llamar al endpoint de logout con el token de acceso
      await api.post('/auth/logout/', {
        refresh: refreshToken,
      });
    }
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  } finally {
    // Siempre limpiar el localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }
};

/**
 * Verificar si el usuario está autenticado
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  const token = localStorage.getItem('access_token');
  return !!token;
};

/**
 * Obtener usuario actual del localStorage
 * @returns {Object|null}
 */
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      return JSON.parse(userStr);
    } catch (error) {
      return null;
    }
  }
  return null;
};

/**
 * Verificar token con el backend
 * @returns {Promise}
 */
export const verifyToken = async () => {
  try {
    const response = await api.get('/auth/verify/');
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Refresh token manualmente
 * @returns {Promise}
 */
export const refreshToken = async () => {
  try {
    const refresh = localStorage.getItem('refresh_token');
    
    if (!refresh) {
      throw new Error('No refresh token available');
    }
    
    const response = await axios.post(`${API_URL}/refresh/`, {
      refresh,
    });
    
    const { access, refresh: newRefresh } = response.data;
    
    localStorage.setItem('access_token', access);
    if (newRefresh) {
      localStorage.setItem('refresh_token', newRefresh);
    }
    
    return response.data;
  } catch (error) {
    // Si falla el refresh, limpiar tokens
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    throw error;
  }
};

export default {
  login,
  logout,
  isAuthenticated,
  getCurrentUser,
  verifyToken,
  refreshToken,
};
