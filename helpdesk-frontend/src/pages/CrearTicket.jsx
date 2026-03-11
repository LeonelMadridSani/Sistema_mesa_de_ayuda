/**
 * Página Crear Ticket
 * Formulario para reportar un nuevo ticket
 * Solo accesible para CLIENTES y ADMIN
 */
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createTicket } from '../services/ticketService';
import Header from '../components/Header';
import '../styles/CrearTicket.css';

const CrearTicket = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [imagenFile, setImagenFile] = useState(null);
  const [imagenPreview, setImagenPreview] = useState(null);
  const imagenInputRef = useRef(null);

  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    categoria: 'SOFTWARE',
    prioridad: 'MEDIA',
  });

  // Verificar permisos
  useEffect(() => {
    if (user?.rol === 'TECNICO') {
      // Técnicos no pueden crear tickets
      navigate('/dashboard');
    }
  }, [user, navigate]);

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
    setLoading(true);

    try {
      // Construir FormData para soportar imagen opcional
      const form = new FormData();
      form.append('titulo', formData.titulo);
      form.append('descripcion', formData.descripcion);
      form.append('categoria', formData.categoria);
      form.append('prioridad', formData.prioridad);
      if (imagenFile) form.append('imagen', imagenFile);

      const newTicket = await createTicket(form);
      setSuccess(true);
      setTimeout(() => {
        navigate(`/tickets/${newTicket.id}`);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la solicitud');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="crear-ticket-container">
        <div className="success-message-card">
          <div className="success-icon">✅</div>
          <h2>¡Solicitud Creada Exitosamente!</h2>
          <p>Redirigiendo al detalle de la solicitud...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="crear-ticket-container">
      <Header title="➕ Crear Nueva Solicitud" showBackButton={true} />

      <main className="page-main">
        <div className="form-container">
          <form onSubmit={handleSubmit} className="ticket-form">
            <div className="form-group">
              <label htmlFor="titulo">
                Título <span className="required">*</span>
              </label>
              <input
                type="text"
                id="titulo"
                name="titulo"
                value={formData.titulo}
                onChange={handleChange}
                placeholder="Describe brevemente el problema"
                required
                disabled={loading}
                maxLength={200}
              />
              <small>{formData.titulo.length}/200 caracteres</small>
            </div>

            <div className="form-group">
              <label htmlFor="descripcion">
                Descripción <span className="required">*</span>
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                placeholder="Describe el problema en detalle. Incluye pasos para reproducirlo, mensajes de error, etc."
                required
                disabled={loading}
                rows={8}
              />
            </div>

            {/* Imagen adjunta */}
            <div className="form-group">
              <label>Imagen del problema <span className="optional-label">(opcional)</span></label>
              <div
                className="imagen-upload-area"
                onClick={() => imagenInputRef.current?.click()}
              >
                {imagenPreview ? (
                  <div className="imagen-preview-wrapper">
                    <img src={imagenPreview} alt="Preview" className="imagen-preview" />
                    <button
                      type="button"
                      className="imagen-remove-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setImagenFile(null);
                        setImagenPreview(null);
                        if (imagenInputRef.current) imagenInputRef.current.value = '';
                      }}
                    >
                      ✕ Quitar imagen
                    </button>
                  </div>
                ) : (
                  <div className="imagen-placeholder">
                    <span className="imagen-icon">📷</span>
                    <span>Haz clic para adjuntar una captura de pantalla o foto del problema</span>
                    <span className="imagen-hint">PNG, JPG, WEBP hasta 5MB</span>
                  </div>
                )}
              </div>
              <input
                ref={imagenInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  if (file.size > 5 * 1024 * 1024) {
                    setError('La imagen no puede superar los 5MB.');
                    return;
                  }
                  setImagenFile(file);
                  setImagenPreview(URL.createObjectURL(file));
                }}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="categoria">
                  Categoría <span className="required">*</span>
                </label>
                <select
                  id="categoria"
                  name="categoria"
                  value={formData.categoria}
                  onChange={handleChange}
                  required
                  disabled={loading}
                >
                  <option value="HARDWARE">🖥️ Hardware</option>
                  <option value="SOFTWARE">💻 Software</option>
                  <option value="RED">🌐 Red</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="prioridad">
                  Prioridad <span className="required">*</span>
                </label>
                <select
                  id="prioridad"
                  name="prioridad"
                  value={formData.prioridad}
                  onChange={handleChange}
                  required
                  disabled={loading}
                >
                  <option value="BAJA">🟢 Baja</option>
                  <option value="MEDIA">🟡 Media</option>
                  <option value="ALTA">🔴 Alta</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="error-message">
                ⚠️ {error}
              </div>
            )}

            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="cancel-button"
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="submit-button"
                disabled={loading}
              >
                {loading ? 'Creando...' : 'Crear Solicitud'}
              </button>
            </div>
          </form>

          <div className="help-section">
            <h3>💡 Consejos para una buena solicitud</h3>
            <ul>
              <li>Usa un título descriptivo y específico</li>
              <li>Describe el problema con el mayor detalle posible</li>
              <li>Incluye pasos para reproducir el problema</li>
              <li>Agrega mensajes de error si los hay</li>
              <li>Menciona qué has intentado para resolverlo</li>
              <li>📷 <strong>Adjunta una captura de pantalla</strong> del error para agilizar el procesamiento de tu solicitud</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CrearTicket;
