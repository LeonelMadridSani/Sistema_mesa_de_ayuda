/**
 * Context de Autenticación
 * Provee el estado de autenticación global a toda la aplicación
 */
import { createContext, useState, useEffect, useContext } from 'react';
import { getCurrentUser, isAuthenticated } from '../services/authService';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (isAuthenticated()) {
        // Cargar datos básicos del localStorage primero (rápido)
        const currentUser = getCurrentUser();
        setUser(currentUser);
        
        // Luego obtener perfil completo desde la API (con todos los campos)
        try {
          const response = await api.get('/usuarios/me/');
          const fullUser = response.data;
          // Actualizar localStorage y contexto con datos completos
          localStorage.setItem('user', JSON.stringify(fullUser));
          setUser(fullUser);
        } catch (err) {
          console.error('Error al cargar perfil completo:', err);
          // Si falla, seguir con los datos del localStorage
        }
      }
      setLoading(false);
    };
    
    initAuth();
  }, []);

  const loginUser = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logoutUser = () => {
    setUser(null);
  };

  const value = {
    user,
    loginUser,
    logoutUser,
    isAuthenticated: !!user,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider');
  }
  return context;
};

export default AuthContext;
