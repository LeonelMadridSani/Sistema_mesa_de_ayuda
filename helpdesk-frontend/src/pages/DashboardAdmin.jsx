/**
 * Dashboard de Métricas - Solo para ADMIN
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { getDashboardMetricas } from '../services/dashboardService';
import '../styles/DashboardAdmin.css';

const COLORES_CATEGORIA = {
  Hardware: '#f59e0b',
  Software: '#6366f1',
  Red: '#10b981',
};

const MetricCard = ({ icon, label, value, sublabel, color }) => (
  <div className="metric-card" style={{ borderTopColor: color }}>
    <div className="metric-icon" style={{ backgroundColor: color + '20', color }}>
      {icon}
    </div>
    <div className="metric-body">
      <p className="metric-label">{label}</p>
      <h3 className="metric-value" style={{ color }}>
        {value ?? '—'}
      </h3>
      {sublabel && <p className="metric-sublabel">{sublabel}</p>}
    </div>
  </div>
);

const DashboardAdmin = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [metricas, setMetricas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.rol !== 'ADMIN') {
      navigate('/dashboard');
      return;
    }
    cargarMetricas();
  }, [user]);

  const cargarMetricas = async () => {
    try {
      setLoading(true);
      const data = await getDashboardMetricas();
      setMetricas(data);
    } catch (err) {
      setError('Error al cargar las métricas. Asegúrate de que el servidor esté activo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="da-container">
        <div className="da-loading">
          <div className="da-spinner"></div>
          <p>Cargando métricas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="da-container">
        <div className="da-error">
          <span>⚠️</span>
          <p>{error}</p>
          <button onClick={cargarMetricas}>Reintentar</button>
        </div>
      </div>
    );
  }

  const { resumen, tickets_abiertos_hoy, tiempo_promedio_resolucion, tecnico_mas_rapido, tickets_por_categoria } = metricas;

  // Añadir color a cada categoría para el gráfico
  const dataGrafico = (tickets_por_categoria || []).map(item => ({
    ...item,
    color: COLORES_CATEGORIA[item.categoria] || '#667eea',
  }));

  return (
    <div className="da-container">
      {/* Header */}
      <header className="da-header">
        <div className="da-header-content">
          <h1>📊 Panel de Métricas</h1>
          <div className="da-header-actions">
            <button onClick={cargarMetricas} className="da-btn-refresh" title="Actualizar datos">
              🔄 Actualizar
            </button>
            <button onClick={() => navigate('/dashboard')} className="da-btn-back">
              ← Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="da-main">

        {/* ── Fila 1: Resumen general ── */}
        <section className="da-section">
          <h2 className="da-section-title">Resumen General</h2>
          <div className="da-cards-grid">
            <MetricCard
              icon="📋"
              label="Total Solicitudes"
              value={resumen.total_tickets}
              sublabel="en todo el sistema"
              color="#6366f1"
            />
            <MetricCard
              icon="🔵"
              label="Abiertas"
              value={resumen.abiertos}
              sublabel="pendientes de atención"
              color="#3b82f6"
            />
            <MetricCard
              icon="🟠"
              label="En Proceso"
              value={resumen.en_proceso}
              sublabel="siendo atendidas"
              color="#f59e0b"
            />
            <MetricCard
              icon="✅"
              label="Resueltas"
              value={resumen.cerrados}
              sublabel="solicitudes cerradas"
              color="#10b981"
            />
            <MetricCard
              icon="👤"
              label="Clientes"
              value={resumen.total_clientes}
              sublabel="usuarios activos"
              color="#8b5cf6"
            />
            <MetricCard
              icon="🔧"
              label="Técnicos"
              value={resumen.total_tecnicos}
              sublabel="técnicos activos"
              color="#ec4899"
            />
          </div>
        </section>

        {/* ── Fila 2: Métricas clave ── */}
        <section className="da-section">
          <h2 className="da-section-title">Métricas Clave</h2>
          <div className="da-cards-grid da-cards-grid--3">
            <MetricCard
              icon="📅"
              label="Nuevas Solicitudes Hoy"
              value={tickets_abiertos_hoy}
              sublabel="creadas hoy (abiertas o en proceso)"
              color="#6366f1"
            />
            <MetricCard
              icon="⏱️"
              label="Tiempo Promedio de Resolución"
              value={
                tiempo_promedio_resolucion !== null
                  ? `${tiempo_promedio_resolucion} h`
                  : 'Sin datos'
              }
              sublabel="horas desde creación a cierre"
              color="#f59e0b"
            />
            <div className="metric-card metric-card--tecnico" style={{ borderTopColor: '#10b981' }}>
              <div className="metric-icon" style={{ backgroundColor: '#10b98120', color: '#10b981' }}>
                🏆
              </div>
              <div className="metric-body">
                <p className="metric-label">Técnico Más Rápido</p>
                {tecnico_mas_rapido ? (
                  <>
                    <h3 className="metric-value" style={{ color: '#10b981' }}>
                      {tecnico_mas_rapido.nombre}
                    </h3>
                    <p className="metric-sublabel">
                      Promedio: {tecnico_mas_rapido.tiempo_promedio_horas} h &nbsp;·&nbsp;
                      {tecnico_mas_rapido.tickets_resueltos} solicitudes resueltas
                    </p>
                  </>
                ) : (
                  <h3 className="metric-value" style={{ color: '#999' }}>Sin datos</h3>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ── Fila 3: Gráfico por categoría ── */}
        <section className="da-section">
          <h2 className="da-section-title">Solicitudes por Categoría</h2>
          {dataGrafico.length === 0 ? (
            <div className="da-empty">No hay solicitudes registradas aún.</div>
          ) : (
            <div className="da-chart-card">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={dataGrafico}
                  margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                  barSize={52}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="categoria"
                    tick={{ fill: '#555', fontWeight: 600, fontSize: 14 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#999', fontSize: 13 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(102,126,234,0.06)' }}
                    formatter={(value) => [`${value} solicitudes`, 'Total']}
                    contentStyle={{
                      borderRadius: 10,
                      border: 'none',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    }}
                  />
                  <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                    {dataGrafico.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>

              {/* Leyenda */}
              <div className="da-chart-legend">
                {dataGrafico.map((item) => (
                  <div key={item.categoria} className="da-legend-item">
                    <span className="da-legend-dot" style={{ backgroundColor: item.color }} />
                    <span className="da-legend-label">{item.categoria}</span>
                    <span className="da-legend-value">{item.total}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default DashboardAdmin;
