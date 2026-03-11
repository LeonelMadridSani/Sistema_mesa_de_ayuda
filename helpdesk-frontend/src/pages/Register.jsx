/**
 * Página de Registro de Usuarios
 * Permite a nuevos usuarios crear una cuenta como CLIENTE
 */
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import '../styles/Register.css';

const Register = () => {
  const navigate = useNavigate();
  const { loginUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    telefono: '',
    departamento: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validaciones
    if (!formData.username || !formData.email || !formData.password || 
        !formData.first_name || !formData.last_name) {
      setError('Todos los campos marcados con * son obligatorios');
      return;
    }

    if (formData.password !== formData.password_confirm) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (formData.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('El formato del email no es válido');
      return;
    }

    setLoading(true);

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      
      console.log('📝 Enviando datos de registro:', {
        ...formData,
        password: '***',
        password_confirm: '***'
      });
      
      // Preparar datos sin password_confirm
      const { password_confirm, ...registerData } = formData;
      
      const response = await axios.post(
        `${API_URL}/api/auth/register/`,
        registerData
      );

      console.log('✅ Registro exitoso:', response.data);

      // Guardar tokens con los nombres correctos (access_token y refresh_token)
      if (response.data.access && response.data.refresh) {
        localStorage.setItem('access_token', response.data.access);
        localStorage.setItem('refresh_token', response.data.refresh);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        loginUser(response.data.user);
        navigate('/dashboard');
      }
      
    } catch (err) {
      console.error('❌ Error en registro:', err);
      console.error('Respuesta del servidor:', err.response?.data);
      console.error('Status code:', err.response?.status);
      
      const errorMsg = err.response?.data?.error || 
                       err.response?.data?.message ||
                       err.response?.data?.detail ||
                       'Error al registrar usuario. Por favor intenta nuevamente.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        {/* Columna izquierda - Formulario */}
        <div className="register-left">
          <div className="register-logo">
            <h1>🎫 Helpdesk</h1>
          </div>

          <div className="register-content">
            <div className="register-header">
              <h2>Crear Nueva Cuenta</h2>
              <p>Regístrate para gestionar tus solicitudes de soporte</p>
            </div>

            <form onSubmit={handleSubmit} className="register-form">
              {error && (
                <div className="error-alert">
                  <span>⚠️</span>
                  <p>{error}</p>
                </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="first_name">
                    Nombre <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="first_name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    placeholder="Tu nombre"
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="last_name">
                    Apellido <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="last_name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    placeholder="Tu apellido"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="username">
                  Nombre de Usuario <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="usuario123"
                  required
                  disabled={loading}
                  autoComplete="username"
                />
                <small>Será usado para iniciar sesión</small>
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  Gmail <span className="required">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="usuario@gmail.com"
                  required
                  disabled={loading}
                  autoComplete="email"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="password">
                    Contraseña <span className="required">*</span>
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Mínimo 8 caracteres"
                    required
                    disabled={loading}
                    autoComplete="new-password"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password_confirm">
                    Confirmar Contraseña <span className="required">*</span>
                  </label>
                  <input
                    type="password"
                    id="password_confirm"
                    name="password_confirm"
                    value={formData.password_confirm}
                    onChange={handleChange}
                    placeholder="Repite la contraseña"
                    required
                    disabled={loading}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="telefono">Teléfono</label>
                  <input
                    type="tel"
                    id="telefono"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    placeholder="1234567890"
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="departamento">Departamento</label>
                  <input
                    type="text"
                    id="departamento"
                    name="departamento"
                    value={formData.departamento}
                    onChange={handleChange}
                    placeholder="Ej: IT, Ventas, etc."
                    disabled={loading}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn-register" 
                disabled={loading}
              >
                {loading ? 'Registrando...' : 'Crear Cuenta'}
              </button>

              <div className="register-footer">
                <p>
                  ¿Ya tienes una cuenta?{' '}
                  <Link to="/login" className="link-login">
                    Inicia Sesión
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>

        {/* Columna derecha - Ilustración */}
        <div className="register-right">
          <div className="illustration-container">
            <div className="illustration-icons">
              <div className="icon-bubble icon-1">📝</div>
              <div className="icon-bubble icon-2">✉️</div>
              <div className="icon-bubble icon-3">👥</div>
              <div className="icon-bubble icon-4">🔒</div>
              <div className="icon-bubble icon-5">🎯</div>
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

export default Register;
