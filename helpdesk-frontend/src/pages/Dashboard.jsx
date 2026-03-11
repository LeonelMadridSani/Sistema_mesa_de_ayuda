/**
 * Página Dashboard
 * Panel principal con resumen y navegación
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/authService';
import FAQ from '../components/FAQ';
import '../styles/Dashboard.css';

const API_BASE = 'http://localhost:8000';

// Mini avatar reutilizable
const Avatar = ({ user, size = 36 }) => {
  const src = user?.avatar
    ? (user.avatar.startsWith('http') ? user.avatar : `${API_BASE}${user.avatar}`)
    : null;
  const initial = user?.first_name?.charAt(0)?.toUpperCase() || user?.username?.charAt(0)?.toUpperCase() || '?';
  return (
    <div className="dash-avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {src
        ? <img src={src} alt="avatar" className="dash-avatar-img" />
        : initial
      }
    </div>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logoutUser } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);

  // 4 slides para el carrusel de soporte técnico
  const slides = [
    {
      id: 1,
      title: 'Soporte 24/7',
      icon: '🎧',
      image: 'https://images.unsplash.com/photo-1423666639041-f56000c27a9a?w=800&h=400&fit=crop',
    },
    {
      id: 2,
      title: 'Gestión de Tickets',
      icon: '🎫',
      image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&h=400&fit=crop',
    },
    {
      id: 3,
      title: 'Equipo Técnico',
      icon: '👨‍💻',
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=400&fit=crop',
    },
    {
      id: 4,
      title: 'Reportes y Análisis',
      icon: '📊',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
    }
  ];

  // Cambio automático del carrusel cada 4 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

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
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1>🎫 Helpdesk</h1>
          <div className="user-info">
            <button 
              onClick={() => navigate('/perfil')} 
              className="profile-button"
              title="Ver mi perfil"
            >
              <Avatar user={user} size={28} />
              Mi Perfil
            </button>
            <span className="user-role">{user?.rol}</span>
            <button onClick={handleLogout} className="logout-button">
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        <div className="welcome-section">
          <Avatar user={user} size={72} />
          <div className="welcome-text">
            <h2>Bienvenido, {user?.nombre_completo || user?.username}!</h2>
            <p>Sistema de Gestión de Solicitudes de Soporte</p>
          </div>
        </div>

        {/* Menu de navegación */}
        <div className="dashboard-grid">
          {/* Mis Tickets - Todos los roles */}
          <div 
            className="dashboard-card"
            onClick={() => navigate('/mis-tickets')}
          >
            <div className="card-icon">📋</div>
            <h3>Mis Solicitudes</h3>
            <p>
              {user?.rol === 'ADMIN' 
                ? 'Ver todas las solicitudes del sistema'
                : user?.rol === 'CLIENTE'
                  ? 'Ver todas mis solicitudes de soporte' 
                  : 'Ver solicitudes asignadas a mí'}
            </p>
          </div>

          {/* Crear Solicitud - Solo CLIENTES */}
          {user?.rol === 'CLIENTE' && (
            <div 
              className="dashboard-card"
              onClick={() => navigate('/crear-ticket')}
            >
              <div className="card-icon">➕</div>
              <h3>Crear Solicitud</h3>
              <p>Reportar un nuevo problema</p>
            </div>
          )}

          {/* Carrusel de Soporte Técnico - Todos los roles */}
          <div className="dashboard-carousel-card">
            <div className="carousel-wrapper-dashboard">
              {slides.map((slide, index) => (
                <div 
                  key={slide.id}
                  className={`carousel-slide-dashboard ${index === currentSlide ? 'active' : ''}`}
                  style={{ 
                    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${slide.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                >
                  <div className="slide-content-dashboard">
                    <div className="slide-icon-dashboard">{slide.icon}</div>
                    <h3 className="slide-title-dashboard">{slide.title}</h3>
                  </div>
                </div>
              ))}
            </div>

            {/* Indicadores */}
            <div className="carousel-indicators-dashboard">
              {slides.map((_, index) => (
                <button
                  key={index}
                  className={`indicator-dashboard ${index === currentSlide ? 'active' : ''}`}
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Ir a slide ${index + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Gestión de Técnicos - Solo ADMIN */}
          {user?.rol === 'ADMIN' && (
            <div 
              className="dashboard-card dashboard-card-admin"
              onClick={() => navigate('/gestion-tecnicos')}
            >
              <div className="card-icon">👥</div>
              <h3>Gestionar Usuarios</h3>
              <p>Crear y gestionar técnicos y administradores</p>
            </div>
          )}

          {/* Métricas - Solo ADMIN */}
          {user?.rol === 'ADMIN' && (
            <div
              className="dashboard-card dashboard-card-metrics"
              onClick={() => navigate('/dashboard-admin')}
            >
              <div className="card-icon">📊</div>
              <h3>Panel de Métricas</h3>
              <p>Estadísticas, tiempos de resolución y rendimiento</p>
            </div>
          )}

        </div>

        {/* Información Rápida */}
        <div className="quick-info-section">
          <h3>✨ Accesos Rápidos</h3>
          <div className="quick-info-grid">
            <div className="quick-info-card">
              <div className="quick-icon">📊</div>
              <div className="quick-content">
                <h4>Estado del Sistema</h4>
                <p className="status-active">🟢 Operativo</p>
              </div>
            </div>

            <div className="quick-info-card">
              <div className="quick-icon">🎯</div>
              <div className="quick-content">
                <h4>Tu Rol</h4>
                <p>
                  {user?.rol === 'ADMIN' && 'Administrador - Acceso completo'}
                  {user?.rol === 'TECNICO' && `Técnico${user?.departamento ? ` - ${user.departamento}` : ''}`}
                  {user?.rol === 'CLIENTE' && `Cliente${user?.departamento ? ` - ${user.departamento}` : ''}`}
                </p>
              </div>
            </div>

            <div className="quick-info-card">
              <div className="quick-icon">📧</div>
              <div className="quick-content">
                <h4>Contacto</h4>
                <p>{user?.email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sección de Preguntas Frecuentes */}
        <FAQ userRole={user?.rol} />
      </main>
    </div>
  );
};

export default Dashboard;
