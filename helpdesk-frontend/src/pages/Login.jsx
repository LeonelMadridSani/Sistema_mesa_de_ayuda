/**
 * Página de Login
 * Formulario de autenticación con email y password
 */
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import '../styles/Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { loginUser } = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  
  const [recordarme, setRecordarme] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Cargar email guardado si existe
  useEffect(() => {
    const emailGuardado = localStorage.getItem('recordar_email');
    if (emailGuardado) {
      setFormData(prev => ({ ...prev, email: emailGuardado }));
      setRecordarme(true);
    }
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Limpiar error al escribir
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login(formData.email, formData.password);
      
      // Guardar o eliminar email según checkbox
      if (recordarme) {
        localStorage.setItem('recordar_email', formData.email);
      } else {
        localStorage.removeItem('recordar_email');
      }
      
      // Actualizar contexto con los datos del usuario
      loginUser(response.user);
      
      // Redirigir al dashboard
      navigate('/dashboard');
      
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
      console.error('Error de login:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Columna izquierda - Formulario */}
        <div className="login-left">
          <div className="login-logo">
            <h1>🎫 Helpdesk</h1>
          </div>

          <div className="login-content">
            <div className="login-header">
              <h2>Bienvenido de nuevo</h2>
              <p>Ingresa tus credenciales para acceder</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              {error && (
                <div className="error-message">
                  ⚠️ {error}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="email">Gmail</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="usuario@gmail.com"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Contraseña</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-options">
                <label className="checkbox-recordar">
                  <input
                    type="checkbox"
                    checked={recordarme}
                    onChange={(e) => setRecordarme(e.target.checked)}
                    disabled={loading}
                  />
                  <span>Recordar mi correo</span>
                </label>
                <Link to="/recuperar-password" className="link-recuperar">
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>

              <button 
                type="submit" 
                className="login-button"
                disabled={loading}
              >
                {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
              </button>

              <div className="login-footer">
                <p>
                  ¿No tienes cuenta?{' '}
                  <Link to="/register" className="link-register">
                    Regístrate aquí
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>

        {/* Columna derecha - Ilustración */}
        <div className="login-right">
          <div className="illustration-container">
            <div className="illustration-icons">
              <div className="icon-bubble icon-1">💬</div>
              <div className="icon-bubble icon-2">📧</div>
              <div className="icon-bubble icon-3">🌐</div>
              <div className="icon-bubble icon-4">📱</div>
              <div className="icon-bubble icon-5">✓</div>
            </div>
            <div className="illustration-main">
              <div className="person-silhouette"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
