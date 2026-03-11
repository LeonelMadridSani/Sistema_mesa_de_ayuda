# Configuración del Chatbot de IA

## 📋 Descripción

Sistema de chatbot integrado con OpenAI GPT-3.5 Turbo para asistencia automatizada en el Helpdesk.

## 🔧 Instalación Backend

### 1. Instalar dependencia de OpenAI

```bash
cd backend
pip install openai
```

O actualiza tu `requirements.txt`:

```txt
openai==1.10.0
```

Y ejecuta:
```bash
pip install -r requirements.txt
```

### 2. Configurar API Key de OpenAI

#### Obtener tu API Key:
1. Ve a https://platform.openai.com/
2. Crea una cuenta o inicia sesión
3. Ve a API Keys: https://platform.openai.com/api-keys
4. Crea una nueva Secret Key
5. Copia la clave (solo se muestra una vez)

#### Configurar en tu proyecto:

Edita el archivo `backend/.env` y agrega:

```env
# OpenAI API Configuration
OPENAI_API_KEY=sk-proj-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

⚠️ **IMPORTANTE**: 
- Nunca subas tu API Key a GitHub
- Asegúrate de que `.env` esté en `.gitignore`
- La API Key comienza con `sk-proj-` o `sk-`

## 🚀 Uso

### Backend

El endpoint está disponible en:
```
POST /api/ai/chat/
```

**Headers requeridos:**
```
Authorization: Bearer <tu_jwt_token>
Content-Type: application/json
```

**Body:**
```json
{
  "message": "¿Cómo creo un ticket?",
  "conversation_history": [
    {"role": "user", "content": "Hola"},
    {"role": "assistant", "content": "¡Hola! ¿En qué puedo ayudarte?"}
  ]
}
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "message": "Para crear un ticket, ve al Dashboard y haz clic en...",
  "user": "username",
  "tokens_used": 150
}
```

### Frontend

El chat se muestra automáticamente en todas las rutas protegidas como un botón flotante en la esquina inferior derecha.

**Características:**
- Chat tipo burbuja flotante
- Historial de conversación
- Indicador "escribiendo..."
- Preguntas sugeridas
- Manejo de errores

## 📝 Personalización

### Modificar el contexto del sistema

Edita `backend/apps/ai_chat/views.py`, línea 38:

```python
system_context = """Tu contexto personalizado aquí..."""
```

### Cambiar el modelo de OpenAI

En `views.py`, línea 72:

```python
model="gpt-3.5-turbo",  # Cambia a "gpt-4" si tienes acceso
```

**Modelos disponibles:**
- `gpt-3.5-turbo` - Más rápido y económico (recomendado)
- `gpt-4` - Más inteligente pero más caro
- `gpt-4-turbo` - Mejor performance de GPT-4

### Ajustar límite de tokens

En `views.py`, línea 73:

```python
max_tokens=500,  # Ajusta según necesites
```

## 💰 Costos Estimados (OpenAI)

**GPT-3.5 Turbo:**
- Input: $0.0005 por 1K tokens
- Output: $0.0015 por 1K tokens

**Ejemplo:** 100 mensajes al día ≈ $0.50 USD/mes

**Recomendaciones:**
- Establece límites de uso mensuales en OpenAI
- Monitorea el uso en el dashboard de OpenAI
- Considera caché de respuestas frecuentes

## 🔒 Seguridad

✅ **Implementado:**
- Autenticación JWT requerida
- API Key en variables de entorno
- Validación de entrada
- Manejo de rate limiting

⚠️ **Recomendaciones adicionales:**
- Limitar número de mensajes por usuario/día
- Implementar caché de respuestas comunes
- Log de todas las interacciones
- Filtro de contenido sensible

## 🐛 Solución de Problemas

### Error: "API Key de OpenAI no configurada"
**Solución:** Verifica que `OPENAI_API_KEY` esté en tu archivo `.env`

### Error: "Error de autenticación con OpenAI"
**Solución:** Verifica que tu API Key sea válida y tenga créditos

### Error: "Límite de solicitudes excedido"
**Solución:** Has alcanzado el rate limit. Espera unos minutos o aumenta tu plan

### El chat no aparece en el frontend
**Solución:** 
1. Verifica que estés en una ruta protegida (con login)
2. Revisa la consola del navegador para errores
3. Asegúrate de que CORS esté configurado correctamente

## 📊 Monitoreo

Para ver el uso de tu API:
1. Ve a https://platform.openai.com/usage
2. Revisa tokens consumidos por día
3. Establece alertas de presupuesto

## 🔄 Actualizaciones

**Para actualizar OpenAI SDK:**
```bash
pip install --upgrade openai
```

**Para cambiar de modelo:**
- Edita el modelo en `views.py`
- Reinicia el servidor Django
- No requiere cambios en frontend

## 📞 Soporte

Si tienes problemas:
1. Revisa los logs del backend: `python manage.py runserver`
2. Revisa la consola del navegador
3. Verifica tu saldo en OpenAI
4. Revisa la documentación oficial: https://platform.openai.com/docs
