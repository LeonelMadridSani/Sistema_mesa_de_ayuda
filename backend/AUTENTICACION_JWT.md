# 🔐 Autenticación JWT - Helpdesk API

## ✅ Implementación Completa

La autenticación JWT está completamente configurada y funcional usando **djangorestframework-simplejwt**.

---

## 📋 Características Implementadas

### ✅ Endpoints de Autenticación

1. **POST /api/auth/login/** - Login con email y password
2. **POST /api/auth/refresh/** - Renovar access token
3. **POST /api/auth/logout/** - Cerrar sesión (blacklist)
4. **GET /api/auth/verify/** - Verificar token válido

### ✅ Configuración

- ✅ **Autenticación por email** en lugar de username
- ✅ **Tokens JWT** con firma HS256
- ✅ **Access token:** 60 minutos de vida
- ✅ **Refresh token:** 7 días de vida
- ✅ **Token blacklist** para logout seguro
- ✅ **Rotación de refresh tokens** habilitada
- ✅ **Protección por defecto:** Todos los endpoints requieren autenticación
- ✅ **Endpoints públicos:** Solo login, refresh y verify

---

## 🚀 Ejemplos de Uso

### 1. Login (Obtener Tokens)

**Endpoint:** `POST /api/auth/login/`

**Request:**
```json
{
  "email": "admin@test.com",
  "password": "admin123"
}
```

**Response (200 OK):**
```json
{
  "access": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcyMDM4MjMxLCJpYXQiOjE3NzIwMzQ2MzEsImp0aSI6ImU0MjQ0YjUwNGRkYjQyNDI4MDA3YzBiZTNmN2UyNjQwIiwidXNlcl9pZCI6M30.u0lPEA8C0TajCq9n4JdLdhYzGQ5rRtlg3pA-pAgWy9Q",
  "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoicmVmcmVzaCIsImV4cCI6MTc3MjYzOTQzMSwiaWF0IjoxNzcyMDM0NjMxLCJqdGkiOiIxZmVkZDEwMzU4ZWQ0Y2JiOTY2ZWRmNTdmYzNjZjE3MyIsInVzZXJfaWQiOjN9.6Dgdqo_8IVbW5C2RobLK1iFQMEkpBGwYeo8eWS6B-Ak",
  "user": {
    "id": 3,
    "username": "admin_test",
    "email": "admin@test.com",
    "nombre_completo": "Administrador Principal",
    "rol": "ADMIN"
  }
}
```

**Errores:**
```json
// Credenciales inválidas (401)
{
  "detail": ["Credenciales inválidas. Por favor verifica tu email y contraseña."]
}

// Cuenta desactivada (401)
{
  "detail": ["Esta cuenta ha sido desactivada."]
}
```

---

### 2. Usar Token en Requests

**Todos los endpoints protegidos requieren el header Authorization:**

```http
GET /api/usuarios/
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Ejemplo con curl:**
```bash
curl -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     http://localhost:8000/api/usuarios/
```

**Ejemplo con JavaScript (Fetch):**
```javascript
fetch('http://localhost:8000/api/usuarios/', {
  headers: {
    'Authorization': 'Bearer ' + accessToken,
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => console.log(data));
```

**Ejemplo con Python (requests):**
```python
import requests

headers = {
    'Authorization': f'Bearer {access_token}',
    'Content-Type': 'application/json'
}

response = requests.get(
    'http://localhost:8000/api/usuarios/',
    headers=headers
)
```

**Error sin autenticación (401):**
```json
{
  "detail": "Las credenciales de autenticación no se proveyeron."
}
```

---

### 3. Refresh Token (Renovar Access Token)

**Endpoint:** `POST /api/auth/refresh/`

**Request:**
```json
{
  "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "access": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

> **Nota:** Como `ROTATE_REFRESH_TOKENS` está habilitado, se retorna un nuevo refresh token también.

**Cuándo usar:**
- Cuando el access token expire (cada 60 minutos)
- Antes de que expire para evitar interrupciones
- Implementar lógica de auto-refresh en el frontend

**Error (401):**
```json
{
  "detail": "Token is invalid or expired",
  "code": "token_not_valid"
}
```

---

### 4. Logout (Cerrar Sesión)

**Endpoint:** `POST /api/auth/logout/`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request:**
```json
{
  "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "detail": "Sesión cerrada exitosamente."
}
```

**¿Qué hace?**
1. Agrega el refresh token a la blacklist
2. El refresh token ya no puede ser usado para obtener nuevos access tokens
3. El access token actual sigue válido hasta que expire (máx 60 min)

**Error (400):**
```json
{
  "detail": ["Token inválido o ya ha sido revocado."]
}
```

---

### 5. Verificar Token

**Endpoint:** `GET /api/auth/verify/`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "valid": true,
  "user": {
    "id": 3,
    "username": "admin_test",
    "email": "admin@test.com",
    "nombre_completo": "Administrador Principal",
    "rol": "ADMIN",
    "is_staff": false,
    "is_active": true
  }
}
```

**Uso:**
- Verificar si un token es válido
- Obtener información del usuario autenticado
- Validar sesión al cargar la aplicación

---

## 🔧 Configuración Técnica

### Settings (config/settings/base.py)

```python
# Autenticación JWT
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',  # ✅ Protección por defecto
    ),
    # ... otras configuraciones
}

# Configuración de Simple JWT
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=1),      # 60 minutos
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),      # 7 días
    'ROTATE_REFRESH_TOKENS': True,                    # Rotar en cada refresh
    'BLACKLIST_AFTER_ROTATION': True,                 # Blacklist del token viejo
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
}
```

### Apps Instaladas

```python
INSTALLED_APPS = [
    # ...
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',  # ✅ Para logout
    # ...
]
```

---

## 📁 Archivos Creados

### 1. Serializers de Autenticación
[apps/usuarios/serializers_auth.py](apps/usuarios/serializers_auth.py)
- `LoginSerializer` - Login con email
- `CustomTokenObtainPairSerializer` - Tokens con claims personalizados
- `LogoutSerializer` - Blacklist de refresh token

### 2. Vistas de Autenticación
[apps/usuarios/views_auth.py](apps/usuarios/views_auth.py)
- `LoginView` - Login con email
- `CustomTokenRefreshView` - Refresh token
- `LogoutView` - Logout con blacklist
- `VerifyTokenView` - Verificar token

### 3. URLs de Autenticación
[apps/usuarios/urls_auth.py](apps/usuarios/urls_auth.py)
- `/api/auth/login/`
- `/api/auth/refresh/`
- `/api/auth/logout/`
- `/api/auth/verify/`

---

## 🛡️ Seguridad

### ✅ Implementado

1. **Autenticación obligatoria** - Todos los endpoints protegidos por defecto
2. **Tokens firmados** - Algoritmo HS256 con SECRET_KEY
3. **Tokens de corta duración** - Access token expira en 1 hora
4. **Blacklist de tokens** - Logout invalida permanentemente el refresh token
5. **Rotación de tokens** - Nuevo refresh token en cada renovación
6. **Validación de usuarios** - Solo usuarios activos pueden autenticarse
7. **Password hashing** - Django usa PBKDF2 con SHA256

### 🔒 Mejores Prácticas

1. **Almacenar tokens de forma segura en el cliente**
   - Access token: localStorage o memoria (más seguro)
   - Refresh token: httpOnly cookie (más seguro) o localStorage

2. **Implementar auto-refresh en el frontend**
   ```javascript
   // Interceptor para auto-refresh cuando expire el token
   axios.interceptors.response.use(
     response => response,
     async error => {
       if (error.response.status === 401) {
         // Intentar refresh
         const newToken = await refreshAccessToken();
         // Reintentar request original
       }
     }
   );
   ```

3. **Limpiar tokens al cerrar sesión**
   ```javascript
   // Llamar a /api/auth/logout/ y limpiar storage
   localStorage.removeItem('access_token');
   localStorage.removeItem('refresh_token');
   ```

4. **No exponer el SECRET_KEY**
   - Usar variables de entorno en producción
   - Rotar el SECRET_KEY periódicamente

---

## 🧪 Pruebas Realizadas

### ✅ Tests Exitosos

1. ✅ Login con email y password
2. ✅ Obtener access y refresh tokens
3. ✅ Usar access token en endpoints protegidos
4. ✅ Refresh token funcional
5. ✅ Logout con blacklist
6. ✅ Rechazo de requests sin autenticación
7. ✅ Verificación de tokens válidos

### Script de Pruebas

Ejecutar pruebas completas:
```bash
python scripts/probar_auth.py
```

---

## 📖 Usuarios de Prueba

| Email | Password | Rol | Descripción |
|-------|----------|-----|-------------|
| admin@test.com | admin123 | ADMIN | Administrador del sistema |
| tecnico1@test.com | tecnico123 | TECNICO | Técnico de soporte |
| tecnico2@test.com | tecnico123 | TECNICO | Técnico de soporte |
| cliente1@test.com | cliente123 | CLIENTE | Cliente estándar |

---

## 🔄 Flujo Típico de Autenticación

### Frontend (React/Vue/Angular)

```javascript
// 1. Login
const login = async (email, password) => {
  const response = await fetch('http://localhost:8000/api/auth/login/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  
  if (response.ok) {
    // Guardar tokens
    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  }
  
  throw new Error(data.detail);
};

// 2. Hacer requests autenticados
const fetchProtectedData = async () => {
  const token = localStorage.getItem('access_token');
  
  const response = await fetch('http://localhost:8000/api/usuarios/', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  return response.json();
};

// 3. Refresh token cuando expire
const refreshToken = async () => {
  const refresh = localStorage.getItem('refresh_token');
  
  const response = await fetch('http://localhost:8000/api/auth/refresh/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh })
  });
  
  const data = await response.json();
  
  if (response.ok) {
    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
    return data.access;
  }
  
  // Token refresh falló, hacer logout
  logout();
};

// 4. Logout
const logout = async () => {
  const token = localStorage.getItem('access_token');
  const refresh = localStorage.getItem('refresh_token');
  
  try {
    await fetch('http://localhost:8000/api/auth/logout/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ refresh })
    });
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    // Limpiar storage siempre
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }
};
```

---

## 🎯 Próximos Pasos

### Opcionales pero Recomendados

1. **Permisos Personalizados**
   - Crear clases de permisos específicas por rol
   - Ejemplo: `IsTecnicoOrAdmin`, `IsOwnerOrReadOnly`

2. **Rate Limiting (Throttling)**
   - Limitar intentos de login
   - Proteger contra ataques de fuerza bruta

3. **2FA (Two-Factor Authentication)**
   - OTP por email
   - Autenticación con código de teléfono

4. **Auditoría de Sesiones**
   - Registrar logins exitosos y fallidos
   - Mostrar sesiones activas al usuario

5. **Notificaciones de Seguridad**
   - Email al hacer login desde nuevo dispositivo
   - Alerta de cambio de contraseña

---

## 📚 Documentación de Referencia

- **Django REST Framework:** https://www.django-rest-framework.org/
- **Simple JWT:** https://django-rest-framework-simplejwt.readthedocs.io/
- **JWT.io:** https://jwt.io/ (para decodificar tokens)

---

## ✅ Resumen

La autenticación JWT está completamente funcional con:

✅ Login con email (no username)  
✅ Access token válido por 60 minutos  
✅ Refresh token válido por 7 días  
✅ Logout con blacklist  
✅ Protección automática de todos los endpoints  
✅ Endpoints públicos solo para auth  
✅ Serializers personalizados  
✅ Tests exitosos  

**Listo para usar en desarrollo y producción.**
