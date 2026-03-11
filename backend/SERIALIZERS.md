# 📦 Documentación de Serializers - Helpdesk

## ✅ Serializers Creados

### 📁 apps/usuarios/serializers.py

#### 1. **UsuarioSerializer** (Básico)
Serializer para listados y operaciones simples.

**Campos incluidos:**
- `id`, `username`, `email`
- `first_name`, `last_name`, `nombre_completo`
- `rol`, `rol_display`
- `departamento`, `telefono`, `activo`
- `fecha_creacion`

**Características:**
- ✅ Nombre completo calculado automáticamente
- ✅ Rol en formato legible (rol_display)
- ✅ Campos de solo lectura: id, fecha_creacion

---

#### 2. **UsuarioDetalleSerializer** (Completo)
Serializer con información detallada y estadísticas.

**Campos adicionales:**
- Propiedades: `es_admin`, `es_tecnico`, `es_cliente`, `puede_gestionar`
- Estadísticas: `total_tickets_creados`, `total_tickets_asignados`, `tickets_activos`
- Permisos: `is_staff`, `is_superuser`
- Fechas: `fecha_actualizacion`, `last_login`

**Uso ideal:** Perfil de usuario, detalles completos

---

#### 3. **UsuarioCreacionSerializer**
Para crear nuevos usuarios con validación de contraseña.

**Campos:**
- `username`, `email`, `password`, `password_confirm`
- `first_name`, `last_name`, `rol`
- `departamento`, `telefono`

**Validaciones:**
- ✅ Contraseñas deben coincidir
- ✅ Email único en el sistema
- ✅ Contraseña cumple requisitos de Django
- ✅ Password se hashea automáticamente

---

#### 4. **UsuarioActualizacionSerializer**
Para actualizar datos de usuarios (sin contraseña).

**Campos editables:**
- `email`, `first_name`, `last_name`
- `departamento`, `telefono`, `activo`

**Validaciones:**
- ✅ Email único (excepto usuario actual)

---

#### 5. **CambioPasswordSerializer**
Para cambiar contraseña de forma segura.

**Campos:**
- `password_actual`, `password_nueva`, `password_nueva_confirm`

**Validaciones:**
- ✅ Contraseña actual correcta
- ✅ Nuevas contraseñas coinciden
- ✅ Nueva contraseña cumple requisitos

---

### 📁 apps/tickets/serializers.py

#### 1. **HistorialTicketSerializer**
Muestra el historial de cambios de un ticket.

**Campos incluidos:**
- `id`, `ticket`, `usuario`
- `usuario_username`, `usuario_nombre` (legibles)
- `tipo_cambio`, `tipo_cambio_display`
- `campo_modificado`, `valor_anterior`, `valor_nuevo`
- `comentario`
- `fecha_cambio`, `fecha_cambio_formateada`

**Características:**
- ✅ Usuario en formato legible
- ✅ Fecha formateada (dd/mm/yyyy hh:mm:ss)
- ✅ Tipo de cambio legible

---

#### 2. **TicketSerializer** (Básico)
Para listados de tickets.

**Campos incluidos:**
- `id`, `titulo`, `descripcion`
- `categoria`, `categoria_display`
- `prioridad`, `prioridad_display`
- `estado`, `estado_display`
- Usuario creador: `usuario_creador`, `creador_username`, `creador_nombre`
- Técnico asignado: `tecnico_asignado`, `tecnico_username`, `tecnico_nombre`
- Propiedades: `esta_abierto`, `esta_cerrado`, `tiene_tecnico_asignado`
- `fecha_creacion`, `fecha_creacion_formateada`, `fecha_actualizacion`

**Características:**
- ✅ Todos los campos en formato legible (display)
- ✅ Nombres de usuarios en vez de IDs
- ✅ Propiedades calculadas del ticket
- ✅ Fecha formateada (dd/mm/yyyy hh:mm)

---

#### 3. **TicketDetalleSerializer** (Completo)
Incluye TODA la información del ticket + historial completo.

**Campos adicionales:**
- Información completa del creador: `creador_email`, `creador_departamento`
- Información completa del técnico: `tecnico_email`
- `tiempo_resolucion` (en formato legible: "2 días, 3 horas")
- `historial` (lista completa de cambios)
- `total_cambios`
- Todas las fechas formateadas: `fecha_cierre_formateada`, etc.

**Uso ideal:** Vista detallada de un ticket específico

---

#### 4. **TicketCreacionSerializer**
Para crear nuevos tickets.

**Campos:**
- `titulo`, `descripcion`, `categoria`, `prioridad`

**Validaciones:**
- ✅ Título mínimo 5 caracteres
- ✅ Descripción mínimo 10 caracteres
- ✅ Usuario creador automático (desde request.user)

**Funcionalidad automática:**
- ✅ Crea registro en historial
- ✅ Estado inicial: ABIERTO
- ✅ Usuario creador desde el contexto

---

#### 5. **TicketActualizacionSerializer**
Para actualizar tickets con registro de cambios.

**Campos editables:**
- `titulo`, `descripcion`, `categoria`, `prioridad`
- `estado`, `tecnico_asignado`

**Validaciones:**
- ✅ Técnico debe tener rol correcto

**Funcionalidad automática:**
- ✅ Registra cambios en historial automáticamente
- ✅ Detecta cambios de estado, prioridad, asignación
- ✅ Crea comentarios descriptivos
- ✅ Diferencia entre asignación y reasignación

---

## 🎯 Casos de Uso

### Listar todos los usuarios
```python
usuarios = Usuario.objects.all()
serializer = UsuarioSerializer(usuarios, many=True)
# serializer.data contiene JSON listo para enviar
```

### Ver detalle de un usuario
```python
usuario = Usuario.objects.get(id=1)
serializer = UsuarioDetalleSerializer(usuario)
# Incluye estadísticas de tickets
```

### Crear un nuevo usuario
```python
data = {
    'username': 'nuevo.usuario',
    'email': 'nuevo@test.com',
    'password': 'MiPassword123!',
    'password_confirm': 'MiPassword123!',
    'first_name': 'Nuevo',
    'last_name': 'Usuario',
    'rol': 'CLIENTE'
}
serializer = UsuarioCreacionSerializer(data=data)
if serializer.is_valid():
    usuario = serializer.save()
```

### Listar tickets
```python
tickets = Ticket.objects.all()
serializer = TicketSerializer(tickets, many=True)
# Incluye nombres de usuarios legibles
```

### Ver detalle completo de un ticket
```python
ticket = Ticket.objects.get(id=1)
serializer = TicketDetalleSerializer(ticket)
# Incluye historial completo de cambios
```

### Crear un ticket
```python
# En una vista con request disponible
data = {
    'titulo': 'Problema con impresora',
    'descripcion': 'La impresora no funciona correctamente',
    'categoria': 'HARDWARE',
    'prioridad': 'MEDIA'
}
serializer = TicketCreacionSerializer(data=data, context={'request': request})
if serializer.is_valid():
    ticket = serializer.save()
    # Automáticamente crea entrada en historial
```

### Actualizar un ticket
```python
ticket = Ticket.objects.get(id=1)
data = {'estado': 'CERRADO'}
serializer = TicketActualizacionSerializer(
    ticket, 
    data=data, 
    context={'request': request},
    partial=True
)
if serializer.is_valid():
    ticket = serializer.save()
    # Automáticamente registra el cambio en historial
```

---

## ✨ Características Principales

### 🔐 Validaciones
- ✅ Validación de contraseñas con requisitos de Django
- ✅ Validación de emails únicos
- ✅ Validación de longitudes mínimas
- ✅ Validación de roles (técnicos deben poder gestionar)

### 📊 Campos Calculados
- Nombre completo automático
- Estadísticas de tickets por usuario
- Tiempo de resolución en formato legible
- Contadores de cambios en historial

### 🔄 Relaciones Legibles
- Usernames en vez de IDs
- Nombres completos de usuarios
- Estados y opciones en texto legible (display)

### 📅 Fechas Formateadas
- Formato español: dd/mm/yyyy hh:mm:ss
- Timestamps automáticos en campos read-only

### 📝 Auditoría Automática
- Registro automático en historial al crear tickets
- Detección de cambios importantes al actualizar
- Comentarios descriptivos generados automáticamente

### 🔒 Seguridad
- Contraseñas hasheadas automáticamente
- Campos sensibles como write_only
- Validación de permisos en asignaciones

---

## 🧪 Cómo Probar

### Desde Django Shell
```powershell
cd backend
.\venv\Scripts\Activate.ps1
Get-Content scripts\probar_serializers.py | python manage.py shell
```

### Resultado esperado
```
✅ RESUMEN DE PRUEBAS
✓ UsuarioSerializer - Funcionando correctamente
✓ UsuarioDetalleSerializer - Funcionando correctamente
✓ TicketSerializer - Funcionando correctamente
✓ TicketDetalleSerializer - Funcionando correctamente
✓ HistorialTicketSerializer - Funcionando correctamente
```

---

## 📚 Próximos Pasos

1. ✅ **Serializers creados** (COMPLETO)
2. ⬜ Crear **ViewSets** en `apps/usuarios/views.py`
3. ⬜ Crear **ViewSets** en `apps/tickets/views.py`
4. ⬜ Configurar **URLs** para los endpoints
5. ⬜ Configurar **Permisos** personalizados
6. ⬜ Implementar **Autenticación JWT**
7. ⬜ Probar con **Postman/Thunder Client**

---

## 💡 Notas Importantes

- Los serializers están diseñados para ser usados con **ViewSets** de DRF
- Incluyen contexto del request cuando es necesario (`request.user`)
- Usan `partial=True` para permitir actualizaciones parciales
- El historial se registra automáticamente en creación y actualización
- Las fechas de cierre se manejan automáticamente en el modelo
