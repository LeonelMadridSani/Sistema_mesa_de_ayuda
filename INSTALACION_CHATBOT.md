# 🤖 Instalación Rápida del Chatbot de IA

## ✅ Pasos de Instalación (5 minutos)

### 1. Instalar la librería de OpenAI

Abre la terminal en la carpeta `backend` y ejecuta:

```bash
cd backend
pip install openai
```

### 2. Obtener tu API Key de OpenAI

1. Ve a: **https://platform.openai.com/**
2. Crea una cuenta (si no tienes una)
3. Ve a: **https://platform.openai.com/api-keys**
4. Haz clic en **"Create new secret key"**
5. Dale un nombre (ejemplo: "Helpdesk Chatbot")
6. **Copia la clave** (empieza con `sk-proj-` o `sk-`)
   
   ⚠️ **IMPORTANTE**: La clave solo se muestra UNA VEZ

### 3. Configurar la API Key en tu proyecto

#### Si ya tienes un archivo `.env`:
Abre `backend/.env` y agrega esta línea:

```env
OPENAI_API_KEY=sk-proj-XXXXXXXXXXXXXXXXXXXXXX
```
*(Reemplaza con tu clave real)*

#### Si NO tienes un archivo `.env`:
1. Crea el archivo `backend/.env` (copia desde `.env.example`)
2. Agrega la línea anterior

### 4. Reiniciar el servidor

```bash
# Detén el servidor Django (Ctrl+C)
# Vuelve a iniciarlo
python manage.py runserver
```

### 5. ¡Probar el Chatbot!

1. Abre el frontend: http://localhost:3000
2. Inicia sesión con tu usuario
3. Busca el **botón flotante** en la esquina inferior derecha 💬
4. Haz clic y escribe: **"Hola, ¿cómo puedo crear un ticket?"**

---

## 🎯 Características del Chatbot

✅ **Responde preguntas sobre:**
- Cómo crear tickets
- Cómo asignar tickets
- Explicación de estados (Abierto, En Proceso, Resuelto, Cerrado)
- Prioridades de tickets
- Roles del sistema (Admin, Técnico, Usuario)
- Cambio de contraseña
- Actualización de perfil

✅ **Funcionalidades:**
- 💬 Conversación natural con contexto
- ⚡ Respuestas en tiempo real
- 🔄 Historial de la conversación
- 💡 Preguntas sugeridas
- 📱 Diseño responsive

---

## 💰 Costos (OpenAI)

**Para empezar:**
- OpenAI ofrece **$5 USD de crédito gratis** en nuevas cuentas
- Suficiente para **miles de mensajes** de prueba

**Precios:**
- GPT-3.5 Turbo: **~$0.002 por cada 100 mensajes**
- 1000 mensajes ≈ $2 USD

**Recomendación**: Establece un límite de gasto mensual en tu cuenta de OpenAI

---

## 🐛 Solución de Problemas

### ❌ Error: "Module openai not found"
**Solución**: Ejecuta `pip install openai` en la carpeta backend

### ❌ Error: "API Key de OpenAI no configurada"
**Solución**: Verifica que agregaste `OPENAI_API_KEY=...` en el archivo `.env`

### ❌ Error: "Error de autenticación con OpenAI"
**Soluciones**:
1. Verifica que copiaste la clave completa (sin espacios)
2. Verifica que la clave sea válida en https://platform.openai.com/api-keys
3. Verifica que tengas créditos disponibles

### ❌ El botón del chat no aparece
**Soluciones**:
1. Asegúrate de haber iniciado sesión
2. Recarga la página (F5)
3. Revisa la consola del navegador (F12) para errores

### ❌ Error: "Límite de solicitudes excedido"
**Solución**: Espera 1-2 minutos. Has alcanzado el rate limit gratuito de OpenAI

---

## 📚 Documentación Completa

Para más detalles, consulta: [backend/AI_CHAT_README.md](backend/AI_CHAT_README.md)

---

## 🎉 ¡Listo!

Una vez completados estos pasos, tu chatbot estará **100% funcional**.

**¿Necesitas ayuda?** Pregúntale al mismo chatbot: *"¿Qué puedes hacer?"*
