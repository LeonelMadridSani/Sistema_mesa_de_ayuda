/**
 * Página de Recuperación de Contraseña
 * Proceso de 2 pasos: solicitar código y cambiar contraseña
 */
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/RecuperarPassword.css';

const RecuperarPassword = () => {
  const navigate = useNavigate();
  const [paso, setPaso] = useState(1); // 1: solicitar código, 2: ingresar código y nueva contraseña
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    email: '',
    codigo: '',
    nueva_password: '',
    confirmar_password: '',
  });

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError('');
    if (success) setSuccess('');
  };

  // Paso 1: Solicitar código
  const handleSolicitarCodigo = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!formData.email) {
      setError('El email es requerido');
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
      const response = await axios.post(
        `${API_URL}/api/auth/password-reset/request/`,
        { email: formData.email }
      );

      setSuccess(response.data.message);
      setTimeout(() => {
        setPaso(2);
        setSuccess('');
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.error || 'Error al enviar el código');
    } finally {
      setLoading(false);
    }
  };

  // Paso 2: Cambiar contraseña con código
  const handleCambiarPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.codigo || !formData.nueva_password || !formData.confirmar_password) {
      setError('Todos los campos son requeridos');
      return;
    }

    if (formData.codigo.length !== 6) {
      setError('El código debe tener 6 dígitos');
      return;
    }

    if (formData.nueva_password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    if (formData.nueva_password !== formData.confirmar_password) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/api/auth/password-reset/confirm/`,
        {
          email: formData.email,
          codigo: formData.codigo,
          nueva_password: formData.nueva_password,
        }
      );

      setSuccess(response.data.message);
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (err) {
      setError(err.response?.data?.error || 'Error al cambiar la contraseña');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="recuperar-container">
      <div className="recuperar-card">
        {/* Columna izquierda - Formulario */}
        <div className="recuperar-left">
          <div className="recuperar-logo">
            <h1>🎫 Helpdesk</h1>
          </div>

          <div className="recuperar-content">
            <div className="recuperar-header">
              <h2>Recuperar Contraseña</h2>
              <p>
                {paso === 1 
                  ? 'Ingresa tu email para recibir un código de recuperación'
                  : 'Ingresa el código y tu nueva contraseña'}
              </p>
            </div>

            {/* Paso 1: Solicitar código */}
            {paso === 1 && (
              <form onSubmit={handleSolicitarCodigo} className="recuperar-form">
                {error && (
                  <div className="alert alert-error">
                    <span>⚠️</span>
                    <p>{error}</p>
                  </div>
                )}

                {success && (
                  <div className="alert alert-success">
                    <span>✅</span>
                    <p>{success}</p>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="tu@email.com"
                    required
                    disabled={loading}
                  />
                  <small>Recibirás un código de 6 dígitos a este email</small>
                </div>

                <button 
                  type="submit" 
                  className="btn-recuperar"
                  disabled={loading}
                >
                  {loading ? 'Enviando...' : 'Enviar Código'}
                </button>

                <div className="recuperar-footer">
                  <Link to="/login" className="link-volver">
                    ← Volver al Login
                  </Link>
                </div>
              </form>
            )}

            {/* Paso 2: Ingresar código y nueva contraseña */}
            {paso === 2 && (
              <form onSubmit={handleCambiarPassword} className="recuperar-form">
                {error && (
                  <div className="alert alert-error">
                    <span>⚠️</span>
                    <p>{error}</p>
                  </div>
                )}

                {success && (
                  <div className="alert alert-success">
                    <span>✅</span>
                    <p>{success}</p>
                  </div>
                )}

                <div className="email-info">
                  <p>📧 Código enviado a: <strong>{formData.email}</strong></p>
                </div>

                <div className="form-group">
                  <label htmlFor="codigo">Código de Recuperación</label>
                  <input
                    type="text"
                    id="codigo"
                    name="codigo"
                    value={formData.codigo}
                    onChange={handleChange}
                    placeholder="123456"
                    maxLength="6"
                    required
                    disabled={loading}
                    className="input-codigo"
                  />
                  <small>Ingresa el código de 6 dígitos que recibiste por email</small>
                </div>

                <div className="form-group">
                  <label htmlFor="nueva_password">Nueva Contraseña</label>
                  <input
                    type="password"
                    id="nueva_password"
                    name="nueva_password"
                    value={formData.nueva_password}
                    onChange={handleChange}
                    placeholder="Mínimo 8 caracteres"
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmar_password">Confirmar Contraseña</label>
                  <input
                    type="password"
                    id="confirmar_password"
                    name="confirmar_password"
                    value={formData.confirmar_password}
                    onChange={handleChange}
                    placeholder="Repite la contraseña"
                    required
                    disabled={loading}
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn-recuperar"
                  disabled={loading}
                >
                  {loading ? 'Cambiando...' : 'Cambiar Contraseña'}
                </button>

                <div className="recuperar-footer">
                  <button
                    type="button"
                    onClick={() => {
                      setPaso(1);
                      setFormData({ ...formData, codigo: '', nueva_password: '', confirmar_password: '' });
                      setError('');
                    }}
                    className="link-volver"
                    disabled={loading}
                  >
                    ← Solicitar nuevo código
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Columna derecha - Ilustración */}
        <div className="recuperar-right">
          <div className="illustration-container">
            <div className="illustration-icons">
              <div className="icon-bubble icon-1">🔐</div>
              <div className="icon-bubble icon-2">🔑</div>
              <div className="icon-bubble icon-3">✉️</div>
              <div className="icon-bubble icon-4">🛡️</div>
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

export default RecuperarPassword;
