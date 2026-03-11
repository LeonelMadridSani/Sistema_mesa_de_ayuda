/**
 * Componente PrivateRoute
 * Protege rutas que requieren autenticación
 */
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AIChat from './AIChat';

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <p>Cargando...</p>
      </div>
    );
  }

  return isAuthenticated ? (
    <>
      {children}
      <AIChat />
    </>
  ) : <Navigate to="/login" replace />;
};

export default PrivateRoute;
