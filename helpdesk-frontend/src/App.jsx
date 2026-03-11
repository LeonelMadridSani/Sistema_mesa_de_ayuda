/**
 * Componente principal de la aplicación
 * Configura las rutas y el contexto de autenticación
 */
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

// Páginas
import Login from './pages/Login';
import Register from './pages/Register';
import RecuperarPassword from './pages/RecuperarPassword';
import Dashboard from './pages/Dashboard';
import MisTickets from './pages/MisTickets';
import CrearTicket from './pages/CrearTicket';
import TicketDetalle from './pages/TicketDetalle';
import Perfil from './pages/Perfil';
import GestionTecnicos from './pages/GestionTecnicos';
import DashboardAdmin from './pages/DashboardAdmin';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/recuperar-password" element={<RecuperarPassword />} />

          {/* Rutas protegidas */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />

          <Route
            path="/mis-tickets"
            element={
              <PrivateRoute>
                <MisTickets />
              </PrivateRoute>
            }
          />

          <Route
            path="/crear-ticket"
            element={
              <PrivateRoute>
                <CrearTicket />
              </PrivateRoute>
            }
          />

          <Route
            path="/tickets/:id"
            element={
              <PrivateRoute>
                <TicketDetalle />
              </PrivateRoute>
            }
          />

          <Route
            path="/perfil"
            element={
              <PrivateRoute>
                <Perfil />
              </PrivateRoute>
            }
          />

          <Route
            path="/gestion-tecnicos"
            element={
              <PrivateRoute>
                <GestionTecnicos />
              </PrivateRoute>
            }
          />

          {/* Ruta por defecto */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Dashboard Admin - Solo ADMIN */}
          <Route
            path="/dashboard-admin"
            element={
              <PrivateRoute>
                <DashboardAdmin />
              </PrivateRoute>
            }
          />

          {/* Ruta 404 */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
