# 🎫 Sistema de Gestión de solicitudes de Soporte técnico 

Sistema completo de Mesa de Ayuda (Helpdesk) para gestión de tickets de soporte técnico con autenticación JWT, roles de usuario y panel administrativo.

## 🚀 Características

- ✅ **Sistema de Tickets**: Crear, editar, asignar y cerrar solicitudes de soporte
- 👥 **Gestión de Usuarios**: Roles (Admin, Técnico, Cliente) con permisos específicos
- 🔐 **Autenticación JWT**: Login seguro con tokens
- 📊 **Dashboard Administrativo**: Métricas y estadísticas en tiempo real
- 🤖 **Chatbot con IA**: Asistente virtual para soporte automatizado
- 📱 **Interfaz Responsive**: Diseño moderno y adaptable
- 📧 **Recuperación de Contraseña**: Sistema de recuperación por email
- 📸 **Adjuntar Imágenes**: Soporte para capturas de pantalla en tickets
- 📜 **Historial de Cambios**: Auditoría completa de todas las acciones

## 🛠️ Tecnologías

### Backend
- **Django 5.0** - Framework web de Python
- **Django REST Framework** - API REST
- **PostgreSQL** - Base de datos
- **JWT** - Autenticación con tokens
- **OpenAI API** - Integración de chatbot con IA

### Frontend
- **React 18** - Librería de UI
- **Vite** - Build tool
- **React Router** - Navegación
- **Axios** - Cliente HTTP

## 📋 Requisitos Previos

- Python 3.12+
- Node.js 18+
- PostgreSQL 14+
- Cuenta de OpenAI (para chatbot)

## 🔧 Instalación

### 1. Clonar el repositorio
```bash
git clone https://github.com/LeonelMadridSani/Sistema_mesa_de_ayuda.git
cd Sistema_mesa_de_ayuda
```

### 2. Configurar Backend

```bash
cd backend

# Crear entorno virtual
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
# Copiar .env.example a .env y configurar:
# - DATABASE_URL (PostgreSQL)
# - SECRET_KEY
# - OPENAI_API_KEY
# - EMAIL_HOST_USER / EMAIL_HOST_PASSWORD

# Crear base de datos PostgreSQL
# Ejecutar migraciones
python manage.py migrate

# Crear superusuario
python manage.py createsuperuser

# Iniciar servidor
python manage.py runserver
```

### 3. Configurar Frontend

```bash
cd helpdesk-frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

### 4. Acceder a la aplicación

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Admin Django**: http://localhost:8000/admin

## 👤 Usuarios de Prueba

```
Admin:
- Email: leonelmadrid876@gmail.com
- Password: leo12345678

Técnico:
- Email: ben.riveros@tecnico.com
- Password: benja123

Cliente:
- Email: ga.rojas@gmail.com
- Password: gabi123
```

## 📊 Estructura del Proyecto

```
Sistema_mesa_de_ayuda/
├── backend/
│   ├── apps/
│   │   ├── tickets/        # Gestión de tickets
│   │   ├── usuarios/       # Gestión de usuarios
│   │   └── ai_chat/        # Chatbot con IA
│   ├── config/             # Configuración Django
│   ├── services/           # Servicios (emails, etc.)
│   └── requirements.txt
│
├── helpdesk-frontend/
│   ├── src/
│   │   ├── components/     # Componentes reutilizables
│   │   ├── pages/          # Páginas de la aplicación
│   │   ├── services/       # Servicios API
│   │   ├── context/        # Context API (Auth)
│   │   └── styles/         # Estilos CSS
│   └── package.json
│
└── README.md
```

## 🔑 Variables de Entorno

### Backend (.env)

```env
# Django
SECRET_KEY=tu-secret-key-aqui
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Base de datos
DATABASE_URL=postgresql://usuario:password@localhost:5432/helpdesk_db

# Email (para recuperación de contraseña)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=tu-email@gmail.com
EMAIL_HOST_PASSWORD=tu-app-password

# OpenAI (para chatbot)
OPENAI_API_KEY=sk-tu-api-key-aqui
```

## 📱 Funcionalidades por Rol

### 🔴 Cliente
- Crear tickets de soporte
- Ver y editar sus propios tickets
- Ver historial de cambios
- Actualizar perfil
- Usar chatbot de ayuda

### 🟡 Técnico
- Ver tickets asignados
- Cambiar estado de tickets
- Agregar soluciones
- Ver todos los tickets
- Usar chatbot de ayuda

### 🟢 Admin
- Todas las funciones de Técnico
- Crear/editar usuarios
- Asignar técnicos a tickets
- Ver dashboard con métricas
- Gestionar todos los usuarios

## 📊 API Endpoints

### Autenticación
- `POST /api/auth/login/` - Login
- `POST /api/auth/register/` - Registro
- `POST /api/auth/logout/` - Logout
- `POST /api/auth/token/refresh/` - Refresh token

### Usuarios
- `GET /api/usuarios/` - Listar usuarios
- `GET /api/usuarios/{id}/` - Detalle de usuario
- `PUT /api/usuarios/{id}/` - Actualizar usuario
- `GET /api/usuarios/me/` - Usuario actual

### Tickets
- `GET /api/tickets/` - Listar tickets
- `POST /api/tickets/` - Crear ticket
- `GET /api/tickets/{id}/` - Detalle de ticket
- `PUT /api/tickets/{id}/` - Actualizar ticket
- `DELETE /api/tickets/{id}/` - Eliminar ticket (Admin)
- `POST /api/tickets/{id}/asignar/` - Asignar técnico

### Dashboard
- `GET /api/dashboard/metricas/` - Métricas y estadísticas (Admin)

### AI Chat
- `POST /api/ai/chat/` - Enviar mensaje al chatbot

## 🚀 Deployment

### Backend (Ejemplo con Railway/Render)
1. Configurar variables de entorno
2. Configurar PostgreSQL
3. Ejecutar migraciones
4. Configurar archivos estáticos
5. Usar Gunicorn como servidor WSGI

### Frontend (Ejemplo con Vercel/Netlify)
1. Build: `npm run build`
2. Configurar variable `VITE_API_URL`
3. Deploy carpeta `dist/`

## 📝 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 👨‍💻 Autor

**Leonel Madrid Sani**
- GitHub: [@LeonelMadridSani](https://github.com/LeonelMadridSani)
- Email: leonelmadrid876@gmail.com

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add: nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Si tienes alguna pregunta o problema, por favor abre un issue en GitHub.

---

⭐ Si este proyecto te fue útil, considera darle una estrella en GitHub!
