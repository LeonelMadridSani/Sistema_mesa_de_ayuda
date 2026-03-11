# 🚀 Guía de Inicio Rápido - Helpdesk Frontend

## ✅ Estructura Creada

El proyecto React está completamente configurado con la siguiente estructura:

```
helpdesk-frontend/
├── src/
│   ├── components/
│   │   └── PrivateRoute.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── MisTickets.jsx
│   │   ├── CrearTicket.jsx
│   │   └── TicketDetalle.jsx
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   └── ticketService.js
│   ├── styles/
│   │   ├── index.css
│   │   ├── Login.css
│   │   ├── Dashboard.css
│   │   ├── MisTickets.css
│   │   ├── CrearTicket.css
│   │   └── TicketDetalle.css
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

---

## 🎯 Características Implementadas

### ✅ Autenticación JWT Completa

- **Login con email y password**
- **Tokens guardados en localStorage**
- **Interceptor de Axios** que agrega automáticamente `Authorization: Bearer token`
- **Refresh automático** de tokens cuando expiran
- **Context API** para estado global de autenticación
- **Rutas protegidas** con redirección a login

### ✅ Páginas Funcionales

1. **Login** - Formulario responsive con validación
2. **Dashboard** - Panel principal con navegación
3. **Mis Tickets** - Lista con filtros por estado
4. **Crear Ticket** - Formulario completo con validaciones
5. **Detalle Ticket** - Vista completa de un ticket

### ✅ Servicios de API

- **`api.js`** - Configuración de Axios con interceptores JWT
- **`authService.js`** - Login, logout, verificación de tokens
- **`ticketService.js`** - CRUD completo de tickets

---

## 🚀 Cómo Iniciar

### Paso 1: Asegúrate de que el Backend esté corriendo

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py runserver
```

El backend debe estar en: `http://localhost:8000`

### Paso 2: Abrir nueva terminal para el Frontend

```powershell
cd helpdesk-frontend
npm run dev
```

El frontend estará disponible en: `http://localhost:3000`

### Paso 3: Abrir en el navegador

```
http://localhost:3000
```

---

## 🔐 Credenciales de Prueba

| Email | Password | Rol |
|-------|----------|-----|
| admin@test.com | admin123 | ADMIN |
| tecnico1@test.com | tecnico123 | TECNICO |
| cliente1@test.com | cliente123 | CLIENTE |

---

## 🎨 Características de UI

### Diseño Moderno

- ✅ Gradientes púrpura/violeta
- ✅ Animaciones suaves
- ✅ Tarjetas con sombras
- ✅ Iconos emoji
- ✅ Badges de colores para estados y prioridades

### Responsive

- ✅ Mobile-first
- ✅ Grid adaptativo
- ✅ Menús colapsables
- ✅ Tamaños de fuente adaptativos

### Estados Visuales

- ✅ Estados de carga
- ✅ Mensajes de error
- ✅ Feedback de éxito
- ✅ Empty states

---

## 🔄 Flujo de Autenticación

### 1. Login

```javascript
// Usuario ingresa email y password
POST /api/auth/login/
{
  "email": "admin@test.com",
  "password": "admin123"
}

// Respuesta
{
  "access": "token_jwt_acceso",
  "refresh": "token_jwt_refresh",
  "user": {
    "id": 3,
    "username": "admin_test",
    "email": "admin@test.com",
    "nombre_completo": "Administrador Principal",
    "rol": "ADMIN"
  }
}
```

### 2. Almacenamiento

Los tokens se guardan automáticamente en `localStorage`:

```javascript
localStorage.setItem('access_token', access);
localStorage.setItem('refresh_token', refresh);
localStorage.setItem('user', JSON.stringify(user));
```

### 3. Peticiones Autenticadas

El interceptor de Axios agrega el token automáticamente:

```javascript
// En cada petición
headers: {
  Authorization: `Bearer ${access_token}`
}
```

### 4. Refresh Automático

Si el access token expira (401), el interceptor intenta renovarlo:

```javascript
// Automático en api.js
POST /api/auth/refresh/
{
  "refresh": "refresh_token"
}

// Respuesta
{
  "access": "nuevo_access_token",
  "refresh": "nuevo_refresh_token"
}
```

### 5. Logout

```javascript
// Invalida el refresh token
POST /api/auth/logout/
Authorization: Bearer access_token
{
  "refresh": "refresh_token"
}

// Limpia localStorage
localStorage.removeItem('access_token');
localStorage.removeItem('refresh_token');
localStorage.removeItem('user');
```

---

## 📋 Componentes Principales

### AuthContext

```javascript
// Estado global de autenticación
const { user, loginUser, logoutUser, isAuthenticated } = useAuth();
```

### PrivateRoute

```javascript
// Protege rutas que requieren autenticación
<PrivateRoute>
  <Dashboard />
</PrivateRoute>
```

### Interceptor de Axios

```javascript
// Agrega token automáticamente
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Maneja refresh automático en 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Intentar refresh
    }
  }
);
```

---

## 🎯 Rutas Disponibles

| URL | Componente | Protegida | Descripción |
|-----|-----------|-----------|-------------|
| `/login` | Login | ❌ | Inicio de sesión |
| `/dashboard` | Dashboard | ✅ | Panel principal |
| `/mis-tickets` | MisTickets | ✅ | Mis tickets |
| `/crear-ticket` | CrearTicket | ✅ | Crear ticket |
| `/tickets/:id` | TicketDetalle | ✅ | Ver ticket |
| `/` | - | - | → `/dashboard` |

---

## 🔧 Configuración

### Proxy API (vite.config.js)

```javascript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    }
  }
}
```

Esto permite hacer peticiones relativas como `/api/tickets/` y serán redirigidas al backend.

---

## 🐛 Troubleshooting

### ❌ Error: Cannot connect to backend

**Solución:**
- Verifica que el backend esté corriendo en `http://localhost:8000`
- Verifica que el Django server no tenga errores
- Revisa la configuración de CORS en el backend

### ❌ Error: 401 Unauthorized

**Solución:**
- Haz logout y login nuevamente
- Verifica que los tokens no hayan expirado manualmente
- Revisa la consola del navegador para más detalles

### ❌ Tokens no se guardan

**Solución:**
- Verifica que localStorage esté habilitado
- Revisa la consola para errores de JavaScript
- Intenta en modo incógnito

### ❌ Página en blanco

**Solución:**
- Abre la consola del navegador (F12)
- Revisa errores de JavaScript
- Verifica que todas las dependencias estén instaladas

---

## 📦 Dependencias

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.21.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.0.8"
  }
}
```

---

## 🚀 Próximos Pasos (Opcional)

### Mejoras Sugeridas

1. **Gestión de Estado Avanzada**
   - Implementar Redux o Zustand
   - Manejar cache de tickets

2. **UI/UX**
   - Agregar Tailwind CSS o Material-UI
   - Implementar tema claro/oscuro
   - Agregar notificaciones toast

3. **Funcionalidades**
   - Upload de archivos adjuntos
   - Chat en tiempo real (WebSockets)
   - Notificaciones push

4. **Testing**
   - Jest para unit tests
   - React Testing Library
   - Cypress para E2E

5. **Performance**
   - Lazy loading de rutas
   - Optimización de bundle
   - Service Workers (PWA)

---

## 📞 Resumen

✅ **Proyecto React creado** con Vite  
✅ **Estructura profesional** por carpetas  
✅ **Login funcional** conectado a `/api/auth/login/`  
✅ **Tokens guardados** en localStorage  
✅ **Interceptor Axios** con Authorization Bearer  
✅ **Refresh automático** de tokens  
✅ **5 páginas implementadas** (Login, Dashboard, Mis Tickets, Crear, Detalle)  
✅ **Rutas protegidas** con PrivateRoute  
✅ **Context API** para estado global  
✅ **Diseño moderno** y responsive  

**Todo listo para usar. ¡Solo ejecuta `npm run dev`!** 🎉
