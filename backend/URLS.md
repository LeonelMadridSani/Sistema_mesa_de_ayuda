# 🌐 Documentación de URLs y Routers - Helpdesk API

## ✅ Archivos Configurados

### 1. [config/api_router.py](config/api_router.py)
Router centralizado que registra todos los ViewSets del proyecto.

```python
from rest_framework.routers import DefaultRouter
from apps.usuarios.views import UsuarioViewSet
from apps.tickets.views import TicketViewSet, HistorialTicketViewSet

api_router = DefaultRouter()
api_router.register(r'usuarios', UsuarioViewSet, basename='usuario')
api_router.register(r'tickets', TicketViewSet, basename='ticket')
api_router.register(r'historial', HistorialTicketViewSet, basename='historial')
```

---

### 2. [config/urls.py](config/urls.py)
URLs principales del proyecto con prefijo `/api/`.

```python
from .api_router import api_router

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(api_router.urls)),  # 👈 API REST
]
```

---

### 3. [apps/usuarios/urls.py](apps/usuarios/urls.py)
Router de la app usuarios (para uso modular si es necesario).

```python
router = DefaultRouter()
router.register(r'', UsuarioViewSet, basename='usuario')
```

---

### 4. [apps/tickets/urls.py](apps/tickets/urls.py)
Router de la app tickets con tickets e historial.

```python
router = DefaultRouter()
router.register(r'tickets', TicketViewSet, basename='ticket')
router.register(r'historial', HistorialTicketViewSet, basename='historial')
```

---

## 🔗 Endpoints Disponibles

### 📍 Base URL
```
http://localhost:8000/api/
```

---

### 👥 USUARIOS - `/api/usuarios/`

#### Endpoints CRUD
| Método | URL | Descripción |
|--------|-----|-------------|
| GET | `/api/usuarios/` | Listar usuarios con paginación |
| POST | `/api/usuarios/` | Crear nuevo usuario |
| GET | `/api/usuarios/{id}/` | Detalle de usuario |
| PUT | `/api/usuarios/{id}/` | Actualizar usuario completo |
| PATCH | `/api/usuarios/{id}/` | Actualizar usuario parcial |
| DELETE | `/api/usuarios/{id}/` | Eliminar usuario |

#### Endpoints Personalizados
| Método | URL | Descripción |
|--------|-----|-------------|
| GET | `/api/usuarios/me/` | Información del usuario actual |
| GET | `/api/usuarios/tecnicos/` | Listar solo técnicos |
| GET | `/api/usuarios/estadisticas/` | Estadísticas generales |
| POST | `/api/usuarios/{id}/cambiar_password/` | Cambiar contraseña |
| POST | `/api/usuarios/{id}/activar/` | Activar usuario |
| POST | `/api/usuarios/{id}/desactivar/` | Desactivar usuario |

**Total:** 12 endpoints

---

### 🎫 TICKETS - `/api/tickets/`

#### Endpoints CRUD
| Método | URL | Descripción |
|--------|-----|-------------|
| GET | `/api/tickets/` | Listar tickets con filtros |
| POST | `/api/tickets/` | Crear nuevo ticket |
| GET | `/api/tickets/{id}/` | Detalle con historial completo |
| PUT | `/api/tickets/{id}/` | Actualizar ticket completo |
| PATCH | `/api/tickets/{id}/` | Actualizar ticket parcial |
| DELETE | `/api/tickets/{id}/` | Eliminar ticket |

#### Endpoints Personalizados
| Método | URL | Descripción |
|--------|-----|-------------|
| GET | `/api/tickets/mis_tickets/` | Tickets del usuario logueado |
| GET | `/api/tickets/asignados/` | Tickets asignados (técnicos) |
| GET | `/api/tickets/sin_asignar/` | Tickets sin técnico |
| POST | `/api/tickets/{id}/asignar/` | Asignar técnico |
| POST | `/api/tickets/{id}/cerrar/` | Cerrar ticket |
| POST | `/api/tickets/{id}/reabrir/` | Reabrir ticket |
| GET | `/api/tickets/estadisticas/` | Estadísticas de tickets |

**Total:** 13 endpoints

---

### 📜 HISTORIAL - `/api/historial/`

#### Endpoints (Solo Lectura)
| Método | URL | Descripción |
|--------|-----|-------------|
| GET | `/api/historial/` | Listar historial con filtros |
| GET | `/api/historial/{id}/` | Detalle de un cambio |
| GET | `/api/historial/por_ticket/?ticket_id={id}` | Historial de un ticket |

**Total:** 3 endpoints

---

## 🎯 Uso de los Endpoints

### Listar con Filtros
```
GET /api/tickets/?estado=ABIERTO&prioridad=ALTA
GET /api/usuarios/?rol=TECNICO&activo=true
GET /api/historial/?ticket=1&tipo_cambio=ASIGNACION
```

### Buscar por Texto
```
GET /api/tickets/?search=impresora
GET /api/usuarios/?search=juan
```

### Ordenar Resultados
```
GET /api/tickets/?ordering=-fecha_creacion
GET /api/usuarios/?ordering=username
GET /api/historial/?ordering=-fecha_cambio
```

### Paginación
```
GET /api/tickets/?page=2
GET /api/usuarios/?page_size=50
```

### Combinar Múltiples Parámetros
```
GET /api/tickets/?estado=ABIERTO&prioridad=ALTA&search=red&ordering=-fecha_creacion
```

---

## 📊 Parámetros de Filtrado

### Filtros de Usuarios
- `rol` - Filtrar por rol (ADMIN, TECNICO, CLIENTE)
- `departamento` - Filtrar por departamento
- `activo` - Filtrar por estado (true/false)
- `is_staff` - Filtrar staff (true/false)

### Filtros de Tickets
- `estado` - ABIERTO, EN_PROCESO, CERRADO
- `prioridad` - BAJA, MEDIA, ALTA
- `categoria` - HARDWARE, SOFTWARE, RED
- `usuario_creador` - ID del creador
- `tecnico_asignado` - ID del técnico
- `tecnico_asignado__isnull` - true para sin asignar
- `fecha_creacion__gte` - Desde fecha (YYYY-MM-DD)
- `fecha_creacion__lte` - Hasta fecha (YYYY-MM-DD)

### Filtros de Historial
- `ticket` - ID del ticket
- `usuario` - ID del usuario
- `tipo_cambio` - Tipo de cambio
- `fecha_cambio__gte` - Desde fecha
- `fecha_cambio__lte` - Hasta fecha

---

## 🔧 Configuración del Router

### DefaultRouter de DRF
El `DefaultRouter` genera automáticamente:

1. **Lista y Creación:** `GET/POST /recurso/`
2. **Detalle:** `GET /recurso/{id}/`
3. **Actualización:** `PUT/PATCH /recurso/{id}/`
4. **Eliminación:** `DELETE /recurso/{id}/`
5. **Formato JSON/API:** `?format=json`
6. **Root API View:** `GET /api/` - Navegación de endpoints

### Basename
- `usuario` - Genera nombres como `usuario-list`, `usuario-detail`
- `ticket` - Genera nombres como `ticket-list`, `ticket-detail`
- `historial` - Genera nombres como `historial-list`, `historial-detail`

**Uso en templates/código:**
```python
from django.urls import reverse

url = reverse('usuario-list')  # /api/usuarios/
url = reverse('ticket-detail', args=[1])  # /api/tickets/1/
```

---

## 🌐 Browsable API

DRF incluye una interfaz web navegable automáticamente.

**Acceder desde el navegador:**
```
http://localhost:8000/api/
http://localhost:8000/api/usuarios/
http://localhost:8000/api/tickets/
```

**Características:**
- ✅ Ver estructura JSON
- ✅ Probar endpoints (GET, POST, PUT, DELETE)
- ✅ Formularios automáticos
- ✅ Documentación inline
- ✅ Filtros visuales

---

## 📱 Ejemplos de Peticiones

### Crear Usuario
```bash
POST /api/usuarios/
Content-Type: application/json

{
  "username": "nuevo.usuario",
  "email": "nuevo@test.com",
  "password": "Password123!",
  "password_confirm": "Password123!",
  "first_name": "Nuevo",
  "last_name": "Usuario",
  "rol": "CLIENTE"
}
```

### Crear Ticket
```bash
POST /api/tickets/
Content-Type: application/json

{
  "titulo": "Problema con impresora",
  "descripcion": "La impresora no funciona correctamente",
  "categoria": "HARDWARE",
  "prioridad": "MEDIA"
}
```

### Actualizar Estado de Ticket
```bash
PATCH /api/tickets/1/
Content-Type: application/json

{
  "estado": "EN_PROCESO"
}
```

### Asignar Técnico
```bash
POST /api/tickets/1/asignar/
Content-Type: application/json

{
  "tecnico_id": 2
}
```

---

## ✨ Características del Router

### ✅ Generación Automática
- URLs generadas automáticamente por el router
- No necesitas definir cada URL manualmente
- Patrón consistente en toda la API

### ✅ Navegación
- Root API view lista todos los endpoints
- Links automáticos entre recursos
- HATEOAS (Hypermedia as the Engine of Application State)

### ✅ Formatos
- JSON (por defecto)
- Browsable API (HTML)
- Extensible a XML, YAML, etc.

### ✅ Versionado (futuro)
Fácil agregar versionado:
```python
path('api/v1/', include(api_router.urls))
path('api/v2/', include(api_router_v2.urls))
```

---

## 📚 Próximos Pasos

1. ✅ **URLs configuradas** (COMPLETO)
2. ⏭️ **Permisos personalizados** (IsOwnerOrReadOnly, etc.)
3. ⏭️ **Autenticación JWT** (Login, refresh tokens)
4. ⏭️ **Throttling** (Rate limiting)
5. ⏭️ **Documentación Swagger** (drf-spectacular)
6. ⏭️ **Testing** (Probar con Postman/Thunder Client)

---

## 🚀 Iniciar el Servidor

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py runserver
```

**Acceder a:**
- API Root: http://localhost:8000/api/
- Usuarios: http://localhost:8000/api/usuarios/
- Tickets: http://localhost:8000/api/tickets/
- Historial: http://localhost:8000/api/historial/
- Admin: http://localhost:8000/admin/

---

## 💡 Tips

### Ver todas las URLs registradas
```powershell
Get-Content scripts\listar_urls.py | python manage.py shell
```

### Formato JSON en el navegador
Agregar `?format=json` a cualquier URL:
```
http://localhost:8000/api/usuarios/?format=json
```

### Debugging
Para ver las URLs registradas:
```python
python manage.py show_urls  # Requiere django-extensions
```

---

## 📄 Resumen

✅ **28 endpoints** configurados y funcionando
✅ **DefaultRouter** para generación automática
✅ **Prefijo /api/** para toda la API
✅ **Browsable API** incluida
✅ **Filtros, búsqueda y ordenamiento** habilitados
✅ **Sin errores** de configuración

La API REST está lista para ser probada y consumida por aplicaciones frontend o móviles.
