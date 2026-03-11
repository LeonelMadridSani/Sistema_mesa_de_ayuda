# 📡 Documentación de ViewSets - Helpdesk API

## ✅ ViewSets Creados

### 📁 apps/usuarios/views.py

#### **UsuarioViewSet** (CRUD Completo)

ViewSet para gestión completa de usuarios con endpoints personalizados.

---

### 🔗 Endpoints Estándar

#### **GET /usuarios/**
Lista todos los usuarios con paginación.

**Filtros disponibles:**
- `?rol=TECNICO` - Filtrar por rol
- `?departamento=Ventas` - Filtrar por departamento
- `?activo=true` - Filtrar activos/inactivos
- `?is_staff=true` - Filtrar staff

**Búsqueda:**
- `?search=juan` - Busca en username, nombre, apellido, email, departamento

**Ordenamiento:**
- `?ordering=-fecha_creacion` - Más recientes primero
- `?ordering=username` - Orden alfabético
- `?ordering=-last_login` - Por último login

**Ejemplo de respuesta:**
```json
{
  "count": 7,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 1,
      "username": "admin",
      "email": "admin@helpdesk.com",
      "nombre_completo": "Administrador Sistema",
      "rol": "ADMIN",
      "rol_display": "Administrador",
      "departamento": "IT",
      "telefono": "555-0001",
      "activo": true,
      "fecha_creacion": "2026-02-20T04:35:26.123456Z"
    }
  ]
}
```

---

#### **POST /usuarios/**
Crea un nuevo usuario.

**Body requerido:**
```json
{
  "username": "nuevo.usuario",
  "email": "nuevo@test.com",
  "password": "Password123!",
  "password_confirm": "Password123!",
  "first_name": "Nuevo",
  "last_name": "Usuario",
  "rol": "CLIENTE",
  "departamento": "Ventas",
  "telefono": "555-9999"
}
```

**Respuesta:** Usuario creado con detalle completo (UsuarioDetalleSerializer)

---

#### **GET /usuarios/{id}/**
Obtiene el detalle completo de un usuario.

**Respuesta incluye:**
- Información básica
- Propiedades (es_admin, es_tecnico, puede_gestionar)
- Estadísticas (total_tickets_creados, tickets_asignados, tickets_activos)

---

#### **PATCH /usuarios/{id}/**
Actualiza parcialmente un usuario.

**Body (campos opcionales):**
```json
{
  "email": "nuevo.email@test.com",
  "telefono": "555-1234",
  "departamento": "Marketing"
}
```

---

#### **DELETE /usuarios/{id}/**
Elimina un usuario.

---

### 🎯 Endpoints Personalizados

#### **GET /usuarios/me/**
Obtiene información del usuario autenticado actual.

**Uso:** Perfil del usuario logueado

**Respuesta:** UsuarioDetalleSerializer con toda la información

---

#### **GET /usuarios/tecnicos/**
Lista solo técnicos y administradores.

**Filtros:** Soporta todos los filtros estándar

**Uso:** Listar técnicos disponibles para asignar tickets

---

#### **GET /usuarios/estadisticas/**
Obtiene estadísticas generales de usuarios.

**Respuesta:**
```json
{
  "total_usuarios": 7,
  "usuarios_activos": 6,
  "usuarios_inactivos": 1,
  "por_rol": {
    "ADMIN": {"nombre": "Administrador", "count": 1},
    "TECNICO": {"nombre": "Técnico", "count": 2},
    "CLIENTE": {"nombre": "Cliente", "count": 4}
  },
  "top_creadores": [...],
  "top_tecnicos": [...]
}
```

---

#### **POST /usuarios/{id}/cambiar_password/**
Cambia la contraseña de un usuario.

**Body:**
```json
{
  "password_actual": "Password123!",
  "password_nueva": "NewPassword456!",
  "password_nueva_confirm": "NewPassword456!"
}
```

**Validaciones:**
- Contraseña actual correcta
- Nuevas contraseñas coinciden
- Cumple requisitos de Django

---

#### **POST /usuarios/{id}/activar/**
Activa un usuario desactivado.

**Respuesta:**
```json
{
  "mensaje": "Usuario juan.perez activado exitosamente.",
  "usuario": {...}
}
```

---

#### **POST /usuarios/{id}/desactivar/**
Desactiva un usuario activo.

---

### 📁 apps/tickets/views.py

#### **TicketViewSet** (CRUD Completo)

ViewSet para gestión completa de tickets con funcionalidades avanzadas.

---

### 🔗 Endpoints Estándar

#### **GET /tickets/**
Lista todos los tickets con paginación.

**Filtros disponibles:**
- `?estado=ABIERTO` - Por estado
- `?prioridad=ALTA` - Por prioridad
- `?categoria=HARDWARE` - Por categoría
- `?usuario_creador=1` - Por creador
- `?tecnico_asignado=2` - Por técnico
- `?tecnico_asignado__isnull=true` - Sin asignar
- `?fecha_creacion__gte=2026-02-20` - Desde fecha

**Búsqueda:**
- `?search=impresora` - Busca en título, descripción, nombres de usuarios

**Ordenamiento:**
- `?ordering=-fecha_creacion` - Más recientes primero
- `?ordering=prioridad` - Por prioridad
- `?ordering=-fecha_actualizacion` - Por última actualización

**Ejemplo:**
```json
{
  "count": 5,
  "results": [
    {
      "id": 1,
      "titulo": "Problema con impresora",
      "descripcion": "La impresora no funciona...",
      "categoria": "HARDWARE",
      "categoria_display": "Hardware",
      "prioridad": "MEDIA",
      "prioridad_display": "Media",
      "estado": "ABIERTO",
      "estado_display": "Abierto",
      "usuario_creador": 3,
      "creador_username": "carlos.lopez",
      "creador_nombre": "Carlos López",
      "tecnico_asignado": 2,
      "tecnico_username": "juan.perez",
      "tecnico_nombre": "Juan Pérez",
      "esta_abierto": true,
      "esta_cerrado": false,
      "tiene_tecnico_asignado": true,
      "fecha_creacion": "2026-02-20T04:35:26.123456Z",
      "fecha_creacion_formateada": "20/02/2026 04:35",
      "fecha_actualizacion": "2026-02-20T04:35:26.123456Z"
    }
  ]
}
```

---

#### **POST /tickets/**
Crea un nuevo ticket.

**Body:**
```json
{
  "titulo": "Monitor no enciende",
  "descripcion": "El monitor de mi estación no enciende. El LED está en ámbar.",
  "categoria": "HARDWARE",
  "prioridad": "ALTA"
}
```

**Notas:**
- Usuario creador se establece automáticamente (request.user)
- Estado inicial: ABIERTO
- Se crea automáticamente entrada en historial
- Respuesta: TicketDetalleSerializer completo

---

#### **GET /tickets/{id}/**
Obtiene el detalle completo de un ticket.

**Incluye:**
- Toda la información del ticket
- Información completa del creador y técnico
- Propiedades calculadas
- Tiempo de resolución (si está cerrado)
- Historial completo de cambios
- Total de cambios

---

#### **PATCH /tickets/{id}/**
Actualiza parcialmente un ticket.

**Body (campos opcionales):**
```json
{
  "titulo": "Nuevo título",
  "prioridad": "ALTA",
  "estado": "EN_PROCESO",
  "tecnico_asignado": 2
}
```

**Funcionalidad automática:**
- Detecta cambios importantes (estado, prioridad, asignación)
- Registra automáticamente en historial
- Genera comentarios descriptivos
- Diferencia entre asignación y reasignación

---

### 🎯 Endpoints Personalizados

#### **GET /tickets/mis_tickets/**
Lista tickets creados por el usuario autenticado.

**Filtros:** Soporta todos los filtros estándar

**Uso:** Ver mis propios tickets

---

#### **GET /tickets/asignados/**
Lista tickets asignados al usuario autenticado.

**Requiere:** Usuario técnico o administrador

**Filtros:** Soporta todos los filtros estándar

**Uso:** Técnico ve sus tickets pendientes

---

#### **GET /tickets/sin_asignar/**
Lista tickets sin técnico asignado (excluyendo cerrados).

**Uso:** Ver tickets que necesitan asignación

---

#### **POST /tickets/{id}/asignar/**
Asigna un técnico a un ticket.

**Body:**
```json
{
  "tecnico_id": 2
}
```

**Validaciones:**
- Técnico existe
- Técnico tiene rol correcto (TECNICO o ADMIN)

**Funcionalidad:**
- Asigna el técnico
- Registra en historial (ASIGNACION o REASIGNACION)
- Retorna ticket actualizado

**Respuesta:**
```json
{
  "mensaje": "Ticket asignado exitosamente a Juan Pérez",
  "ticket": {...}
}
```

---

#### **POST /tickets/{id}/cerrar/**
Cierra un ticket.

**Body (opcional):**
```json
{
  "comentario": "Problema resuelto. Se reemplazó el cable de red."
}
```

**Funcionalidad:**
- Cambia estado a CERRADO
- Establece fecha_cierre automáticamente
- Registra en historial
- Retorna ticket cerrado

---

#### **POST /tickets/{id}/reabrir/**
Reabre un ticket cerrado.

**Body (opcional):**
```json
{
  "comentario": "El problema persiste. Reabriendo para revisión."
}
```

**Funcionalidad:**
- Cambia estado a ABIERTO
- Limpia fecha_cierre automáticamente
- Registra en historial
- Retorna ticket reabierto

---

#### **GET /tickets/estadisticas/**
Obtiene estadísticas generales de tickets.

**Respuesta:**
```json
{
  "total_tickets": 5,
  "por_estado": {
    "ABIERTO": {"nombre": "Abierto", "count": 2},
    "EN_PROCESO": {"nombre": "En Proceso", "count": 1},
    "CERRADO": {"nombre": "Cerrado", "count": 2}
  },
  "por_prioridad": {
    "BAJA": {"nombre": "Baja", "count": 1},
    "MEDIA": {"nombre": "Media", "count": 2},
    "ALTA": {"nombre": "Alta", "count": 2}
  },
  "por_categoria": {
    "HARDWARE": {"nombre": "Hardware", "count": 2},
    "SOFTWARE": {"nombre": "Software", "count": 2},
    "RED": {"nombre": "Red", "count": 1}
  },
  "sin_asignar": 1,
  "ultimos_tickets": [...]
}
```

---

#### **HistorialTicketViewSet** (Solo Lectura)

ViewSet de solo lectura para consultar el historial.

---

### 🔗 Endpoints

#### **GET /historial/**
Lista todo el historial de cambios.

**Filtros:**
- `?ticket=1` - Historial de un ticket específico
- `?usuario=2` - Cambios de un usuario
- `?tipo_cambio=ASIGNACION` - Por tipo de cambio
- `?fecha_cambio__gte=2026-02-20` - Desde fecha

**Ordenamiento:**
- `?ordering=-fecha_cambio` - Más recientes primero

---

#### **GET /historial/{id}/**
Detalle de un registro de historial.

---

#### **GET /historial/por_ticket/?ticket_id={id}**
Obtiene todo el historial de un ticket específico.

**Parámetro requerido:** `ticket_id`

**Uso:** Ver la línea de tiempo completa de un ticket

---

## 🎨 Características Implementadas

### ✅ CRUD Completo
- Crear, Leer, Actualizar, Eliminar usuarios y tickets
- Validaciones en cada operación

### ✅ Filtros Avanzados
- Filtros por múltiples campos
- Búsqueda por texto en múltiples campos
- Ordenamiento configurable

### ✅ Endpoints Personalizados
- `mis_tickets` - Tickets del usuario logueado
- `asignados` - Tickets asignados a técnicos
- `sin_asignar` - Tickets pendientes de asignación
- `tecnicos` - Lista de técnicos disponibles
- `estadisticas` - Métricas del sistema

### ✅ Acciones Especiales
- Asignar técnico a ticket
- Cerrar/reabrir tickets
- Cambiar contraseña
- Activar/desactivar usuarios

### ✅ Auditoría Automática
- Registro automático en historial al crear tickets
- Detección de cambios importantes al actualizar
- Comentarios descriptivos generados automáticamente

### ✅ Optimizaciones
- `select_related()` para relaciones ForeignKey
- `prefetch_related()` para historial
- Anotaciones con `Count()` para estadísticas
- Paginación automática

### ✅ Validaciones
- Técnicos válidos al asignar
- Solo cerrados se pueden reabrir
- Solo el usuario puede cambiar su contraseña
- Emails únicos

---

## 📊 Flujo de Trabajo Típico

### Cliente crea un ticket
1. `POST /tickets/` - Cliente crea ticket
2. Sistema registra en historial automáticamente
3. Estado inicial: ABIERTO

### Admin asigna técnico
1. `GET /tickets/sin_asignar/` - Ver tickets sin asignar
2. `POST /tickets/{id}/asignar/` - Asignar técnico
3. Sistema registra asignación en historial

### Técnico trabaja en el ticket
1. `GET /tickets/asignados/` - Ver mis tickets
2. `PATCH /tickets/{id}/` - Cambiar estado a EN_PROCESO
3. Sistema registra cambio en historial

### Técnico cierra el ticket
1. `POST /tickets/{id}/cerrar/` - Cerrar con comentario
2. Sistema establece fecha_cierre automáticamente
3. Sistema registra cierre en historial

### Cliente consulta su ticket
1. `GET /tickets/mis_tickets/` - Ver mis tickets
2. `GET /tickets/{id}/` - Ver detalle completo con historial

---

## 🧪 Próximos Pasos

1. ✅ **ViewSets creados** (COMPLETO)
2. ⬜ Configurar **URLs** (routers de DRF)
3. ⬜ Crear **permisos personalizados**
4. ⬜ Implementar **autenticación JWT**
5. ⬜ Configurar **throttling** (límites de tasa)
6. ⬜ Agregar **tests unitarios**
7. ⬜ Documentar API con **Swagger/ReDoc**
8. ⬜ Probar con **Postman/Thunder Client**

---

## 💡 Notas Importantes

- Los ViewSets usan serializers diferentes según la acción
- La paginación está configurada globalmente en settings
- Los filtros usan `django-filter` para mayor flexibilidad
- El historial es de solo lectura (ReadOnlyModelViewSet)
- Los endpoints personalizados usan `@action` decorator
- Las validaciones están en los serializers y ViewSets
- No hay autenticación/permisos aún (próximo paso)
