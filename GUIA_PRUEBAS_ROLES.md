# 🧪 Guía Rápida de Pruebas - Control de Roles

## 🚀 Cómo Probar

### 1️⃣ Preparación

**⚠️ IMPORTANTE**: Después de implementar el control de roles, debes **reiniciar ambos servidores**:

**Terminal 1 - Backend:**
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py runserver
```
Backend en: http://localhost:8000

**Terminal 2 - Frontend:**
```powershell
cd helpdesk-frontend
npm run dev
```
Frontend en: http://localhost:3000

**💡 Tip**: Si ya estabas logueado, haz **Logout** y **Login** nuevamente para refrescar los tokens.

---

## 🧑‍💼 Probar como CLIENTE

### Credenciales:
```
Email: cliente1@test.com
Password: cliente123
```

### ✅ Deberías poder:
1. Ver solo tus propios tickets
2. Crear nuevos tickets
3. Ver el botón "Crear Ticket" en el Dashboard
4. Ver detalles de tus tickets (solo lectura)

### ❌ NO deberías poder:
1. Ver tickets de otros usuarios
2. Modificar el estado de tickets
3. Ver botones de "Cerrar" o "Reabrir"
4. Ver opciones de administración

### 🔍 Qué verificar:
- [ ] Dashboard muestra: "Mis Tickets" + "Crear Ticket"
- [ ] "Mis Tickets" muestra solo tickets creados por ti
- [ ] Puedes crear un ticket nuevo exitosamente
- [ ] Al ver detalle de ticket, NO hay botones de acción
- [ ] No puedes acceder a tickets de otros

---

## 👨‍💻 Probar como TECNICO

### Credenciales:
```
Email: tecnico1@test.com
Password: tecnico123
```

### ✅ Deberías poder:
1. Ver solo tickets asignados a ti
2. Cambiar estado de tus tickets
3. Cerrar tickets con resolución
4. Reabrir tickets cerrados
5. Ver botones de acción en tickets asignados

### ❌ NO deberías poder:
1. Crear nuevos tickets
2. Ver tickets de otros técnicos
3. Ver tickets sin asignar
4. Ver todos los tickets del sistema

### 🔍 Qué verificar:
- [ ] Dashboard muestra: "Mis Tickets" + "Tickets Asignados"
- [ ] NO hay botón "Crear Ticket" en el Dashboard
- [ ] "Mis Tickets" muestra solo tickets asignados a ti
- [ ] Al ver detalle, aparece sección "⚙️ Acciones"
- [ ] Puedes cerrar un ticket (botón "✅ Cerrar Ticket")
- [ ] Puedes reabrir un ticket cerrado (botón "🔄 Reabrir Ticket")
- [ ] Si intentas ir a /crear-ticket, te redirige al Dashboard

---

## 👑 Probar como ADMIN

### Credenciales:
```
Email: admin@test.com
Password: admin123
```

### ✅ Deberías poder:
1. Ver TODOS los tickets del sistema
2. Crear nuevos tickets
3. Cerrar cualquier ticket
4. Reabrir cualquier ticket
5. Asignar técnicos (si implementado)
6. Ver estadísticas completas

### ❌ NO hay restricciones:
Admin tiene acceso completo a todas las funcionalidades

### 🔍 Qué verificar:
- [ ] Dashboard muestra todas las opciones
- [ ] "Mis Tickets" o "Todos los Tickets" muestra TODOS los tickets
- [ ] Puedes crear tickets
- [ ] Puedes cerrar/reabrir cualquier ticket
- [ ] Ves botones de acción en cualquier ticket
- [ ] Tienes acceso completo a todas las páginas

---

## 📊 Matriz de Permisos Rápida

| Acción | CLIENTE | TECNICO | ADMIN |
|--------|---------|---------|-------|
| Ver propios tickets | ✅ | ✅ | ✅ |
| Ver tickets asignados | ❌ | ✅ | ✅ |
| Ver todos los tickets | ❌ | ❌ | ✅ |
| Crear ticket | ✅ | ❌ | ✅ |
| Cerrar ticket | ❌ | ✅ (asignados) | ✅ (todos) |
| Reabrir ticket | ❌ | ✅ (asignados) | ✅ (todos) |
| Botón "Crear Ticket" | ✅ | ❌ | ✅ |
| Sección "Acciones" | ❌ | ✅ (asignados) | ✅ (todos) |

---

## 🐛 Problemas Comunes

### Error: "No puedo ver tickets"
**Solución**: Verifica que:
- El backend esté corriendo (http://localhost:8000)
- El usuario tenga tickets creados o asignados
- Los tokens no hayan expirado (logout y login de nuevo)

### Error: "Puedo ver tickets que no debería"
**Solución**: 
- Limpia localStorage: `localStorage.clear()`
- Haz logout y login de nuevo
- Verifica que el backend tenga los permisos correctos

### Error: "Los botones no aparecen/desaparecen"
**Solución**:
- Verifica que `user.rol` esté definido en el contexto
- Abre la consola del navegador (F12) y verifica errores
- Recarga la página (Ctrl+R)

---

## 🧪 Script de Prueba Automática

Ejecuta este script en el backend para crear datos de prueba:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py shell < scripts/probar_control_roles.py
```

Este script:
✅ Verifica que los usuarios existan  
✅ Crea tickets de prueba  
✅ Asigna técnicos  
✅ Muestra estadísticas  

---

## 📸 Capturas Esperadas

### Dashboard CLIENTE
```
┌─────────────────────────────┐
│  🎫 Helpdesk                │
│  👤 Carlos López  [CLIENTE] │
└─────────────────────────────┘

┌─────────┐  ┌─────────┐
│ 📋 Mis  │  │ ➕ Crear│
│ Tickets │  │ Ticket  │
└─────────┘  └─────────┘
```

### Dashboard TECNICO
```
┌─────────────────────────────┐
│  🎫 Helpdesk                │
│  👤 Juan Pérez  [TECNICO]   │
└─────────────────────────────┘

┌─────────┐  ┌─────────────┐
│ 📋 Mis  │  │ 👨‍💻 Tickets │
│ Tickets │  │ Asignados   │
└─────────┘  └─────────────┘
```

### Dashboard ADMIN
```
┌─────────────────────────────┐
│  🎫 Helpdesk                │
│  👤 Admin  [ADMIN]          │
└─────────────────────────────┘

┌─────────┐  ┌─────────┐  ┌────────┐
│ 📋 Mis  │  │ ➕ Crear│  │ 📊 Todos│
│ Tickets │  │ Ticket  │  │ Tickets │
└─────────┘  └─────────┘  └────────┘
```

---

## ✅ Checklist Final

Antes de dar por completa la prueba, verifica:

- [ ] Los 3 roles pueden hacer login correctamente
- [ ] Cada rol ve solo lo que debería ver
- [ ] Los botones aparecen/desaparecen según rol
- [ ] TECNICO puede cerrar/reabrir tickets asignados
- [ ] CLIENTE no puede modificar tickets
- [ ] ADMIN tiene acceso completo
- [ ] No hay errores en consola del navegador
- [ ] La navegación funciona correctamente para cada rol
- [ ] Los permisos se respetan en el backend

---

## 🎉 ¡Listo!

Si todas las pruebas pasan, el control de roles está funcionando correctamente. 

**El sistema ahora está protegido y cada usuario solo puede acceder a lo permitido según su rol.**
