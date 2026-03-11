# 🎫 Helpdesk - Sistema de Gestión de Tickets de Soporte

Sistema profesional de gestión de tickets de soporte técnico desarrollado con Django REST Framework.

## 📋 Estructura del Proyecto

```
backend/
├── apps/                          # Aplicaciones del proyecto
│   ├── usuarios/                  # App de gestión de usuarios
│   │   ├── __init__.py
│   │   ├── admin.py              # Registro en Django Admin
│   │   ├── apps.py               # Configuración de la app
│   │   ├── models.py             # Modelos de datos (pendiente)
│   │   ├── serializers.py        # Serializadores DRF (pendiente)
│   │   ├── views.py              # ViewSets y vistas API (pendiente)
│   │   ├── urls.py               # Rutas de la API
│   │   └── tests.py              # Tests unitarios
│   │
│   └── tickets/                   # App de gestión de tickets
│       ├── __init__.py
│       ├── admin.py
│       ├── apps.py
│       ├── models.py             # Modelos de datos (pendiente)
│       ├── serializers.py        # Serializadores DRF (pendiente)
│       ├── views.py              # ViewSets y vistas API (pendiente)
│       ├── urls.py               # Rutas de la API
│       └── tests.py              # Tests unitarios
│
├── config/                        # Configuración del proyecto
│   ├── settings/                  # Settings modularizados por entorno
│   │   ├── __init__.py
│   │   ├── base.py               # Configuración base compartida
│   │   ├── development.py        # Configuración de desarrollo
│   │   └── production.py         # Configuración de producción
│   │
│   ├── __init__.py
│   ├── asgi.py                   # Configuración ASGI
│   ├── wsgi.py                   # Configuración WSGI
│   └── urls.py                   # URLs principales del proyecto
│
├── .env.example                   # Ejemplo de variables de entorno
├── .gitignore                     # Archivos ignorados por Git
├── manage.py                      # Script de gestión de Django
└── requirements.txt               # Dependencias del proyecto
```

## 🚀 Configuración Inicial

### 1. Requisitos Previos

- Python 3.10 o superior
- PostgreSQL 14 o superior
- pip (gestor de paquetes de Python)

### 2. Instalación

#### Crear entorno virtual

```powershell
# Navegar al directorio backend
cd backend

# Crear entorno virtual
python -m venv venv

# Activar entorno virtual
.\venv\Scripts\Activate.ps1
```

#### Instalar dependencias

```powershell
pip install -r requirements.txt
```

### 3. Configurar Base de Datos

#### Crear base de datos en PostgreSQL

```sql
-- Conectar a PostgreSQL y ejecutar:
CREATE DATABASE helpdesk_db;
CREATE USER postgres WITH PASSWORD 'postgres';
GRANT ALL PRIVILEGES ON DATABASE helpdesk_db TO postgres;
```

### 4. Configurar Variables de Entorno

```powershell
# Copiar archivo de ejemplo
copy .env.example .env

# Editar .env con tus configuraciones
# Asegúrate de cambiar SECRET_KEY en producción
```

### 5. Ejecutar Migraciones

```powershell
# Crear migraciones iniciales
python manage.py makemigrations

# Aplicar migraciones
python manage.py migrate
```

### 6. Crear Superusuario

```powershell
python manage.py createsuperuser
```

### 7. Ejecutar Servidor de Desarrollo

```powershell
python manage.py runserver
```

El servidor estará disponible en: `http://localhost:8000`

## 🔧 Configuración Técnica

### Django REST Framework

El proyecto está configurado con:

- **Autenticación**: JWT (JSON Web Tokens) usando `djangorestframework-simplejwt`
- **Paginación**: 20 elementos por página
- **Filtrado**: DjangoFilterBackend, SearchFilter, OrderingFilter
- **Permisos**: IsAuthenticated por defecto

### JWT Configuration

- **Access Token**: 1 hora de validez
- **Refresh Token**: 7 días de validez
- **Rotación de tokens**: Habilitada
- **Blacklist**: Habilitada después de rotación

### Base de Datos

- **Motor**: PostgreSQL
- **Transacciones atómicas**: Habilitadas por defecto
- **Conexiones persistentes**: 10 minutos (CONN_MAX_AGE)

### CORS

- **Desarrollo**: Todos los orígenes permitidos
- **Producción**: Configurar dominios específicos en `.env`

## 📦 Dependencias Principales

```
Django 4.2.10                      # Framework web
djangorestframework 3.14.0         # API REST
djangorestframework-simplejwt      # Autenticación JWT
psycopg2-binary                    # Driver PostgreSQL
django-cors-headers                # Manejo de CORS
django-filter                      # Filtrado avanzado
```

## 🎯 Estado Actual del Proyecto

✅ **Modelos Implementados**
- Usuario personalizado con roles (ADMIN, TECNICO, CLIENTE)
- Ticket con categorías, prioridades y estados
- HistorialTicket para auditoría completa

✅ **Django Admin Configurado**
- Interfaces profesionales para todos los modelos
- Filtros, búsquedas y ordenamiento optimizados
- Inline de historial en tickets

📖 **Guías de Validación Disponibles:**
- [INICIO_RAPIDO.md](INICIO_RAPIDO.md) - Comandos rápidos para empezar
- [VALIDACION_MODELOS.md](VALIDACION_MODELOS.md) - Guía completa de validación
- [scripts/validar_modelos.py](scripts/validar_modelos.py) - Script automatizado de validación
- [scripts/validar.ps1](scripts/validar.ps1) - Script PowerShell interactivo

## 🎯 Próximos Pasos

1. ✅ ~~Crear modelos~~ - **COMPLETADO**
2. ✅ ~~Configurar Django Admin~~ - **COMPLETADO**
3. **Validar modelos** - Ver [INICIO_RAPIDO.md](INICIO_RAPIDO.md)
4. **Implementar serializadores** para conversión de datos
5. **Desarrollar ViewSets** para los endpoints de la API
6. **Configurar permisos** personalizados según roles
7. **Implementar tests** unitarios y de integración
8. **Documentar API** con Swagger/OpenAPI

## 🔐 Seguridad

### Desarrollo
- DEBUG = True
- CORS abierto para facilitar desarrollo
- Logs en consola

### Producción
- DEBUG = False
- HTTPS obligatorio (SECURE_SSL_REDIRECT)
- Cookies seguras
- HSTS habilitado
- CORS restringido a dominios específicos
- Logs en archivos rotativos

## 📝 Comandos Útiles

```powershell
# Crear migraciones
python manage.py makemigrations

# Aplicar migraciones
python manage.py migrate

# Crear superusuario
python manage.py createsuperuser

# Ejecutar tests
pytest

# Acceder al shell de Django
python manage.py shell

# Recolectar archivos estáticos
python manage.py collectstatic
```

## 🌍 Entornos

El proyecto soporta múltiples entornos configurados en `config/settings/`:

- **development.py**: Entorno de desarrollo local
- **production.py**: Entorno de producción

Cambiar entre entornos modificando la variable `DJANGO_SETTINGS_MODULE` en `.env` o `manage.py`.

## 📄 Licencia

Proyecto privado - Todos los derechos reservados

---

**Desarrollado con ❤️ usando Django REST Framework**
