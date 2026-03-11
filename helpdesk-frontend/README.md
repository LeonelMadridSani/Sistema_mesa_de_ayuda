# Helpdesk Frontend

Frontend en React para el Sistema de Gestión de Tickets de Soporte.

## 🚀 Tecnologías

- **React 18** - Librería de UI
- **Vite** - Build tool y dev server
- **React Router 6** - Navegación
- **Axios** - Cliente HTTP con interceptores JWT

## 📁 Estructura del Proyecto

```
helpdesk-frontend/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   └── PrivateRoute.jsx # Componente de rutas protegidas
│   ├── context/             # Context API de React
│   │   └── AuthContext.jsx  # Estado global de autenticación
│   ├── pages/               # Páginas principales
│   │   ├── Login.jsx        # Página de login
│   │   ├── Dashboard.jsx    # Panel principal
│   │   ├── MisTickets.jsx   # Lista de tickets del usuario
│   │   ├── CrearTicket.jsx  # Formulario crear ticket
│   │   └── TicketDetalle.jsx # Detalle de un ticket
│   ├── services/            # Servicios de API
│   │   ├── api.js           # Configuración Axios + interceptores
│   │   ├── authService.js   # Servicio de autenticación
│   │   └── ticketService.js # Servicio de tickets
│   ├── styles/              # Estilos CSS
│   │   ├── index.css        # Estilos globales
│   │   ├── Login.css
│   │   ├── Dashboard.css
│   │   ├── MisTickets.css
│   │   ├── CrearTicket.css
│   │   └── TicketDetalle.css
│   ├── App.jsx              # Componente principal con rutas
│   └── main.jsx             # Punto de entrada
├── index.html               # HTML base
├── vite.config.js           # Configuración de Vite
└── package.json             # Dependencias
```

## 📦 Instalación

1. **Instalar dependencias:**
```bash
npm install
```

2. **Iniciar servidor de desarrollo:**
```bash
npm run dev
```

La aplicación estará disponible en: `http://localhost:3000`

## 🔐 Autenticación JWT

### Flujo de Autenticación

1. **Login** - Usuario ingresa email y password
2. **Tokens** - Backend retorna `access_token` y `refresh_token`
3. **Almacenamiento** - Tokens se guardan en `localStorage`
4. **Interceptor** - Axios agrega automáticamente `Authorization: Bearer token` a todas las peticiones
5. **Refresh automático** - Si el access token expira (401), el interceptor intenta renovarlo con el refresh token

### Archivos Clave

- **`src/services/api.js`** - Configuración de Axios con interceptores
- **`src/services/authService.js`** - Funciones de login, logout, verificación
- **`src/context/AuthContext.jsx`** - Estado global de autenticación
- **`src/components/PrivateRoute.jsx`** - Protección de rutas

## 🛣️ Rutas

| Ruta | Componente | Protegida | Descripción |
|------|-----------|-----------|-------------|
| `/login` | Login | No | Página de inicio de sesión |
| `/dashboard` | Dashboard | Sí | Panel principal |
| `/mis-tickets` | MisTickets | Sí | Lista de tickets del usuario |
| `/crear-ticket` | CrearTicket | Sí | Formulario para crear ticket |
| `/tickets/:id` | TicketDetalle | Sí | Detalle de un ticket |
| `/` | - | - | Redirige a `/dashboard` |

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

Esto permite hacer peticiones a `/api/...` y serán redirigidas a `http://localhost:8000/api/...`

### Variables de Entorno (opcional)

Crear `.env` en la raíz:

```env
VITE_API_URL=http://localhost:8000/api
```

Usar en el código:
```javascript
const API_URL = import.meta.env.VITE_API_URL;
```

## 👤 Usuarios de Prueba

| Email | Password | Rol |
|-------|----------|-----|
| admin@test.com | admin123 | ADMIN |
| tecnico1@test.com | tecnico123 | TECNICO |
| cliente1@test.com | cliente123 | CLIENTE |

## 🎨 Características de UI

- ✅ Diseño moderno con gradientes
- ✅ Responsive (mobile-first)
- ✅ Animaciones suaves
- ✅ Iconos emoji para mejor UX
- ✅ Estados de carga y error
- ✅ Feedback visual (colores por prioridad/estado)

## 📝 Scripts Disponibles

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build para producción
npm run preview  # Preview del build
```

## 🔄 Flujo de Uso

1. **Login:**
   - Usuario ingresa email y password
   - Se validan credenciales con `/api/auth/login/`
   - Se guardan tokens y se redirige a Dashboard

2. **Dashboard:**
   - Muestra información del usuario
   - Menú de navegación a diferentes secciones

3. **Mis Tickets:**
   - Lista todos los tickets del usuario
   - Filtros por estado (Todos, Abiertos, En Proceso, Cerrados)
   - Click en un ticket para ver detalle

4. **Crear Ticket:**
   - Formulario con validaciones
   - Campos: título, descripción, categoría, prioridad
   - Al crear, redirige al detalle del nuevo ticket

5. **Detalle de Ticket:**
   - Información completa del ticket
   - Badges visuales para estado, prioridad, categoría
   - Información de fechas y personas involucradas

## 🚀 Deploy

### Build para producción

```bash
npm run build
```

Esto genera la carpeta `dist/` con los archivos optimizados.

### Servir con servidor web

```bash
npm run preview
```

O usar cualquier servidor estático (Nginx, Apache, Vercel, Netlify, etc.)

## 🔐 Seguridad

- ✅ Tokens JWT con expiración
- ✅ Refresh automático de tokens
- ✅ Rutas protegidas con `PrivateRoute`
- ✅ Logout limpia tokens del localStorage
- ✅ Interceptor maneja errores 401 automáticamente

## 📚 Dependencias Principales

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.21.0",
  "axios": "^1.6.0"
}
```

## 🐛 Troubleshooting

### Error: Cannot connect to backend

- Verificar que el backend esté corriendo en `http://localhost:8000`
- Verificar configuración de proxy en `vite.config.js`

### Error: 401 Unauthorized

- El token expiró o es inválido
- El interceptor debería renovarlo automáticamente
- Si persiste, hacer logout y login nuevamente

### Tokens no se guardan

- Verificar que localStorage esté habilitado en el navegador
- Revisar la consola del navegador para errores

## 📞 Contacto

Sistema desarrollado para la gestión de tickets de soporte técnico.

---

**Estado:** ✅ Funcional - Login y navegación implementados
**Versión:** 1.0.0
**Fecha:** Febrero 2026
