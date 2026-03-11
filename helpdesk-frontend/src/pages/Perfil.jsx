/**
 * Página de Perfil de Usuario
 * Muestra y permite editar la información del usuario
 */
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/authService';
import '../styles/Perfil.css';

const API_BASE = 'http://localhost:8000';

const Perfil = () => {
  const navigate = useNavigate();
  const { user, logoutUser, loginUser } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    telefono: '',
    departamento: '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        telefono: user.telefono || '',
        departamento: user.departamento || '',
      });
      if (user.avatar) {
        setAvatarPreview(
          user.avatar.startsWith('http') ? user.avatar : `${API_BASE}${user.avatar}`
        );
      }
    }
  }, [user]);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Solo se permiten archivos de imagen.');
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;
    setAvatarLoading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('avatar', avatarFile);
      const response = await api.patch('/usuarios/me/', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const updatedUser = response.data;
      localStorage.setItem('user', JSON.stringify(updatedUser));
      loginUser(updatedUser);
      setAvatarFile(null);
      setSuccess('✅ Foto de perfil actualizada');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error actualizando avatar:', err);
      setError('⚠️ Error al subir la foto. Intenta de nuevo.');
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      logoutUser();
      navigate('/login');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.patch('/usuarios/me/', {
        first_name: formData.first_name,
        last_name: formData.last_name,
        telefono: formData.telefono,
        departamento: formData.departamento,
      });

      if (response.data) {
        const updatedUser = response.data;
        localStorage.setItem('user', JSON.stringify(updatedUser));
        loginUser(updatedUser);
      }

      setEditMode(false);
      setSuccess('✅ Perfil actualizado exitosamente');
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (err) {
      console.error('❌ Error al actualizar perfil:', err);
      const errorMessage = err.response?.data?.error || 
                           err.response?.data?.detail ||
                           'Error al actualizar el perfil. Por favor intenta nuevamente.';
      setError('⚠️ ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      telefono: user.telefono || '',
      departamento: user.departamento || '',
    });
    setError('');
    setSuccess('');
    setEditMode(false);
  };


  return (
    <div className="perfil-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1>🎫 Helpdesk</h1>
          <div className="user-info">
            <button 
              onClick={() => navigate('/dashboard')} 
              className="btn-back"
              title="Volver al Dashboard"
            >
              ← Dashboard
            </button>
            <span>👤 {user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : user?.username}</span>
            <span className="user-role">{user?.rol}</span>
            <button onClick={handleLogout} className="logout-button">
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      {/* Contenido del Perfil */}
      <main className="perfil-main">
        <div className="perfil-header">
          <div className="perfil-avatar">
            <div className="avatar-wrapper" onClick={handleAvatarClick} title="Cambiar foto de perfil">
              <div className="avatar-circle">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="avatar-img" />
                ) : (
                  user?.first_name ? user.first_name.charAt(0).toUpperCase() : user?.username.charAt(0).toUpperCase()
                )}
              </div>
              <div className="avatar-overlay">
                <span className="avatar-overlay-icon">📷</span>
                <span className="avatar-overlay-text">Cambiar foto</span>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAvatarChange}
            />
            {avatarFile && (
              <button
                className="btn-avatar-save"
                onClick={handleAvatarUpload}
                disabled={avatarLoading}
              >
                {avatarLoading ? 'Subiendo...' : '✅ Guardar foto'}
              </button>
            )}
          </div>
          <div className="perfil-title">
            <h2>{user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : user?.username}</h2>
            <p className={`role-badge role-${user?.rol?.toLowerCase()}`}>
              {user?.rol === 'ADMIN' ? 'Administrador' : user?.rol === 'TECNICO' ? 'Técnico' : 'Cliente'}
            </p>
          </div>
        </div>

        <div className="perfil-content">
          {/* Información General */}
          <div className="perfil-section">
            <div className="section-header">
              <h3>📋 Información General</h3>
              {!editMode && (
                <button 
                  onClick={() => setEditMode(true)} 
                  className="btn-edit"
                >
                  ✏️ Editar
                </button>
              )}
            </div>

            <div className="info-cards">
              <div className="info-card">
                <div className="info-label">Usuario</div>
                <div className="info-value">{user?.username}</div>
              </div>

              <div className="info-card">
                <div className="info-label">Email</div>
                <div className="info-value">{user?.email}</div>
              </div>

              {editMode ? (
                <>
                  <div className="info-card">
                    <div className="info-label">Nombre</div>
                    <input
                      type="text"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      placeholder="Ingrese su nombre"
                      className="form-input"
                    />
                  </div>

                  <div className="info-card">
                    <div className="info-label">Apellido</div>
                    <input
                      type="text"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      placeholder="Ingrese su apellido"
                      className="form-input"
                    />
                  </div>
                </>
              ) : (
                <div className="info-card">
                  <div className="info-label">Nombre Completo</div>
                  <div className="info-value">
                    {user?.first_name && user?.last_name 
                      ? `${user.first_name} ${user.last_name}` 
                      : 'No especificado'}
                  </div>
                </div>
              )}

              <div className="info-card">
                <div className="info-label">Rol en el Sistema</div>
                <div className="info-value">
                  <span className={`role-badge role-${user?.rol?.toLowerCase()}`}>
                    {user?.rol === 'ADMIN' ? 'Administrador' : user?.rol === 'TECNICO' ? 'Técnico' : 'Cliente'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Información de Contacto */}
          <div className="perfil-section">
            <h3>📞 Información de Contacto</h3>

            {editMode ? (
              <form onSubmit={handleSubmit} className="edit-form">
                <div className="form-group">
                  <label htmlFor="telefono">Teléfono</label>
                  <input
                    type="tel"
                    id="telefono"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    placeholder="Ingrese su número de teléfono"
                    className="form-input"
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
                    placeholder="Ingrese su departamento"
                    className="form-input"
                  />
                </div>

                {error && (
                  <div className="error-message" style={{
                    padding: '10px',
                    backgroundColor: '#fee',
                    color: '#c33',
                    borderRadius: '4px',
                    marginTop: '10px',
                    fontSize: '14px'
                  }}>
                    {error}
                  </div>
                )}

                {success && (
                  <div className="success-message" style={{
                    padding: '10px',
                    backgroundColor: '#efe',
                    color: '#3c3',
                    borderRadius: '4px',
                    marginTop: '10px',
                    fontSize: '14px'
                  }}>
                    {success}
                  </div>
                )}

                <div className="form-actions">
                  <button 
                    type="button" 
                    onClick={handleCancel} 
                    className="btn-cancel"
                    disabled={loading}
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    className="btn-save"
                    disabled={loading}
                  >
                    {loading ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="info-cards">
                <div className="info-card">
                  <div className="info-label">Teléfono</div>
                  <div className="info-value">{user?.telefono || 'No especificado'}</div>
                </div>

                <div className="info-card">
                  <div className="info-label">Departamento</div>
                  <div className="info-value">{user?.departamento || 'No especificado'}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Perfil;

