/**
 * Página de Gestión de Técnicos
 * Permite al ADMIN crear y gestionar cuentas de técnicos
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import api from '../services/api';
import '../styles/GestionTecnicos.css';

const GestionTecnicos = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tecnicos, setTecnicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingTecnico, setEditingTecnico] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    telefono: '',
    departamento: '',
    rol: 'TECNICO',
  });

  const [editFormData, setEditFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    telefono: '',
    departamento: '',
    rol: 'TECNICO',
    activo: true,
  });

  // Verificar que el usuario es ADMIN
  useEffect(() => {
    if (user?.rol !== 'ADMIN') {
      navigate('/dashboard');
    } else {
      loadTecnicos();
    }
  }, [user, navigate]);

  const loadTecnicos = async () => {
    try {
      setLoading(true);
      const response = await api.get('/usuarios/tecnicos/');
      setTecnicos(response.data.results || response.data);
    } catch (err) {
      console.error('Error al cargar técnicos:', err);
      setError('Error al cargar la lista de técnicos');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleEditChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setEditFormData({
      ...editFormData,
      [e.target.name]: value,
    });
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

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

    try {
      // Enviar datos usando api service (token automático)
      await api.post('/usuarios/', formData);

      setSuccess(`${formData.rol === 'TECNICO' ? 'Técnico' : 'Administrador'} creado exitosamente`);
      
      // Resetear formulario
      setFormData({
        username: '',
        email: '',
        password: '',
        password_confirm: '',
        first_name: '',
        last_name: '',
        telefono: '',
        departamento: '',
        rol: 'TECNICO',
      });
      
      setShowForm(false);
      loadTecnicos(); // Recargar lista
      
    } catch (err) {
      console.error('Error al crear usuario:', err);
      console.error('Respuesta del servidor:', err.response?.data);
      
      // Extraer mensaje de error más específico
      let errorMessage = 'Error al crear el usuario. Por favor verifica los datos.';
      
      if (err.response?.data) {
        const data = err.response.data;
        
        // Errores de campo específicos
        if (data.username) {
          errorMessage = `Usuario: ${Array.isArray(data.username) ? data.username[0] : data.username}`;
        } else if (data.email) {
          errorMessage = `Email: ${Array.isArray(data.email) ? data.email[0] : data.email}`;
        } else if (data.password) {
          errorMessage = `Contraseña: ${Array.isArray(data.password) ? data.password[0] : data.password}`;
        } else if (data.password_confirm) {
          errorMessage = `Confirmación: ${Array.isArray(data.password_confirm) ? data.password_confirm[0] : data.password_confirm}`;
        } else if (data.error) {
          errorMessage = data.error;
        } else if (data.message) {
          errorMessage = data.message;
        }
      }
      
      setError(errorMessage);
    }
  };

  const handleEditTecnico = (tecnico) => {
    setEditingTecnico(tecnico);
    setEditFormData({
      username: tecnico.username,
      email: tecnico.email,
      password: '',
      password_confirm: '',
      first_name: tecnico.first_name || '',
      last_name: tecnico.last_name || '',
      telefono: tecnico.telefono || '',
      departamento: tecnico.departamento || '',
      rol: tecnico.rol,
      activo: tecnico.activo !== false,
    });
    setShowEditForm(true);
    setError('');
    setSuccess('');
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validaciones
    if (!editFormData.email || !editFormData.first_name || !editFormData.last_name) {
      setError('Email, nombre y apellido son obligatorios');
      return;
    }

    // Si se ingresó nueva contraseña, validarla
    if (editFormData.password) {
      if (editFormData.password !== editFormData.password_confirm) {
        setError('Las contraseñas no coinciden');
        return;
      }
      if (editFormData.password.length < 8) {
        setError('La contraseña debe tener al menos 8 caracteres');
        return;
      }
    }

    try {
      // Preparar datos (solo enviar password si se ingresó uno nuevo)
      const updateData = {
        email: editFormData.email,
        first_name: editFormData.first_name,
        last_name: editFormData.last_name,
        telefono: editFormData.telefono,
        departamento: editFormData.departamento,
        rol: editFormData.rol,
        activo: editFormData.activo,
      };

      if (editFormData.password) {
        updateData.password = editFormData.password;
        updateData.password_confirm = editFormData.password_confirm;
      }

      await api.patch(`/usuarios/${editingTecnico.id}/`, updateData);

      setSuccess(`Usuario ${editFormData.first_name} actualizado exitosamente`);
      setShowEditForm(false);
      setEditingTecnico(null);
      loadTecnicos();
      
    } catch (err) {
      console.error('Error al actualizar usuario:', err);
      
      let errorMessage = 'Error al actualizar el usuario. Por favor verifica los datos.';
      
      if (err.response?.data) {
        const data = err.response.data;
        if (data.email) {
          errorMessage = `Email: ${Array.isArray(data.email) ? data.email[0] : data.email}`;
        } else if (data.password) {
          errorMessage = `Contraseña: ${Array.isArray(data.password) ? data.password[0] : data.password}`;
        } else if (data.error) {
          errorMessage = data.error;
        } else if (data.message) {
          errorMessage = data.message;
        }
      }
      
      setError(errorMessage);
    }
  };

  const handleCancelEdit = () => {
    setShowEditForm(false);
    setEditingTecnico(null);
    setError('');
    setSuccess('');
    setEditFormData({
      username: '',
      email: '',
      password: '',
      password_confirm: '',
      first_name: '',
      last_name: '',
      telefono: '',
      departamento: '',
      rol: 'TECNICO',
      activo: true,
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setError('');
    setSuccess('');
    setFormData({
      username: '',
      email: '',
      password: '',
      password_confirm: '',
      first_name: '',
      last_name: '',
      telefono: '',
      departamento: '',
      rol: 'TECNICO',
    });
  };

  if (loading) {
    return (
      <div className="gestion-tecnicos-container">
        <Header title="👥 Gestión de Usuarios" showBackButton={true} />
        <main className="page-main">
          <div className="loading">Cargando usuarios...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="gestion-tecnicos-container">
      <Header title="👥 Gestión de Usuarios" showBackButton={true} />

      <main className="page-main">
        <div className="gestion-header">
          <div>
            <h2>Técnicos y Administradores</h2>
            <p>Gestiona las cuentas de los usuarios del equipo de soporte</p>
          </div>
          {!showForm && (
            <button 
              onClick={() => setShowForm(true)} 
              className="btn-add-tecnico"
            >
              ➕ Crear Usuario
            </button>
          )}
        </div>

        {/* Mensajes */}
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

        {/* Formulario de Creación */}
        {showForm && (
          <div className="form-card">
            <div className="form-card-header">
              <h3>Crear Nuevo Usuario</h3>
              <button onClick={handleCancel} className="btn-close">✕</button>
            </div>
            
            <form onSubmit={handleSubmit} className="tecnico-form">
              <div className="form-group">
                <label htmlFor="rol">
                  Tipo de Usuario <span className="required">*</span>
                </label>
                <select
                  id="rol"
                  name="rol"
                  value={formData.rol}
                  onChange={handleChange}
                  required
                >
                  <option value="TECNICO">Técnico</option>
                  <option value="ADMIN">Administrador</option>
                </select>
              </div>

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
                    placeholder="Nombre del usuario"
                    required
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
                    placeholder="Apellido del usuario"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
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
                  />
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
                  />
                </div>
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
                    placeholder="Ej: Soporte Técnico"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" onClick={handleCancel} className="btn-cancel">
                  Cancelar
                </button>
                <button type="submit" className="btn-submit">
                  Crear Usuario
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Formulario de Edición */}
        {showEditForm && editingTecnico && (
          <div className="form-card">
            <div className="form-card-header">
              <h3>Editar Usuario: {editingTecnico.username}</h3>
              <button onClick={handleCancelEdit} className="btn-close">✕</button>
            </div>
            
            <form onSubmit={handleUpdateSubmit} className="tecnico-form">
              <div className="form-group">
                <label htmlFor="edit_rol">
                  Tipo de Usuario <span className="required">*</span>
                </label>
                <select
                  id="edit_rol"
                  name="rol"
                  value={editFormData.rol}
                  onChange={handleEditChange}
                  required
                >
                  <option value="TECNICO">Técnico</option>
                  <option value="ADMIN">Administrador</option>
                  <option value="CLIENTE">Cliente</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edit_first_name">
                    Nombre <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="edit_first_name"
                    name="first_name"
                    value={editFormData.first_name}
                    onChange={handleEditChange}
                    placeholder="Nombre del usuario"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit_last_name">
                    Apellido <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    id="edit_last_name"
                    name="last_name"
                    value={editFormData.last_name}
                    onChange={handleEditChange}
                    placeholder="Apellido del usuario"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edit_username">
                    Usuario <span className="disabled-label">(no editable)</span>
                  </label>
                  <input
                    type="text"
                    id="edit_username"
                    name="username"
                    value={editFormData.username}
                    disabled
                    className="input-disabled"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit_email">
                    Gmail <span className="required">*</span>
                  </label>
                  <input
                    type="email"
                    id="edit_email"
                    name="email"
                    value={editFormData.email}
                    onChange={handleEditChange}
                    placeholder="usuario@gmail.com"
                    required
                  />
                </div>
              </div>

              <div className="form-section-divider">
                <span>Cambiar Contraseña (opcional)</span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edit_password">
                    Nueva Contraseña
                  </label>
                  <input
                    type="password"
                    id="edit_password"
                    name="password"
                    value={editFormData.password}
                    onChange={handleEditChange}
                    placeholder="Dejar vacío para mantener actual"
                  />
                  <small className="form-hint">Mínimo 8 caracteres si deseas cambiarla</small>
                </div>

                <div className="form-group">
                  <label htmlFor="edit_password_confirm">
                    Confirmar Nueva Contraseña
                  </label>
                  <input
                    type="password"
                    id="edit_password_confirm"
                    name="password_confirm"
                    value={editFormData.password_confirm}
                    onChange={handleEditChange}
                    placeholder="Repite la nueva contraseña"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edit_telefono">Teléfono</label>
                  <input
                    type="tel"
                    id="edit_telefono"
                    name="telefono"
                    value={editFormData.telefono}
                    onChange={handleEditChange}
                    placeholder="1234567890"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit_departamento">Departamento</label>
                  <input
                    type="text"
                    id="edit_departamento"
                    name="departamento"
                    value={editFormData.departamento}
                    onChange={handleEditChange}
                    placeholder="Ej: Soporte Técnico"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="activo"
                    checked={editFormData.activo}
                    onChange={handleEditChange}
                  />
                  <span>Usuario activo</span>
                </label>
                <small className="form-hint">Los usuarios inactivos no pueden iniciar sesión</small>
              </div>

              <div className="form-actions">
                <button type="button" onClick={handleCancelEdit} className="btn-cancel">
                  Cancelar
                </button>
                <button type="submit" className="btn-submit">
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Lista de Técnicos */}
        <div className="tecnicos-list">
          <h3>Lista de Usuarios ({tecnicos.length})</h3>
          
          {tecnicos.length === 0 ? (
            <div className="empty-state">
              <p>No hay técnicos o administradores registrados</p>
            </div>
          ) : (
            <div className="tecnicos-grid">
              {tecnicos.map((tecnico) => (
                <div key={tecnico.id} className="tecnico-card">
                  <div className="tecnico-avatar">
                    {tecnico.first_name ? tecnico.first_name.charAt(0) : tecnico.username.charAt(0)}
                  </div>
                  <div className="tecnico-info">
                    <h4>{tecnico.first_name && tecnico.last_name 
                      ? `${tecnico.first_name} ${tecnico.last_name}` 
                      : tecnico.username}
                    </h4>
                    <p className="tecnico-username">@{tecnico.username}</p>
                    <p className="tecnico-email">{tecnico.email}</p>
                    <div className="tecnico-badges">
                      <span className={`role-badge role-${tecnico.rol.toLowerCase()}`}>
                        {tecnico.rol_display || tecnico.rol}
                      </span>
                      {tecnico.activo ? (
                        <span className="status-badge status-active">Activo</span>
                      ) : (
                        <span className="status-badge status-inactive">Inactivo</span>
                      )}
                    </div>
                    {tecnico.departamento && (
                      <p className="tecnico-dept">📁 {tecnico.departamento}</p>
                    )}
                  </div>
                  <div className="tecnico-actions">
                    <button
                      onClick={() => handleEditTecnico(tecnico)}
                      className="btn-edit"
                      title="Editar usuario"
                    >
                      ✏️ Editar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default GestionTecnicos;
