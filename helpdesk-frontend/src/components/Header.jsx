/**
 * Componente Header Reutilizable
 * Header común para todas las páginas de la aplicación
 */
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/authService';
import '../styles/Header.css';

const Header = ({ title, showBackButton = false }) => {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      logoutUser();
      navigate('/login');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  return (
    <header className="app-header">
      <div className="header-content">
        <div className="header-left">
          <h1 onClick={() => navigate('/dashboard')} className="header-logo">
            🎫 Helpdesk
          </h1>
          {title && <span className="header-title">{title}</span>}
        </div>
        <div className="header-right">
          {showBackButton && (
            <button 
              onClick={() => navigate(-1)} 
              className="btn-header btn-back"
              title="Volver"
            >
              ← Atrás
            </button>
          )}
          <button 
            onClick={() => navigate('/dashboard')} 
            className="btn-header btn-dashboard"
            title="Ir al Dashboard"
          >
            🏠 Dashboard
          </button>
          <button 
            onClick={() => navigate('/perfil')} 
            className="btn-header btn-profile"
            title="Ver mi perfil"
          >
            👤 Perfil
          </button>
          <span className="user-role-badge">{user?.rol}</span>
          <button onClick={handleLogout} className="btn-header btn-logout">
            Cerrar Sesión
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
