"""
Vista para el chatbot de IA con OpenAI
"""
import os
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
import openai
from openai import OpenAI


class AIChatView(APIView):
    """
    Endpoint para chatear con IA usando OpenAI API
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """
        Recibe un mensaje del usuario y retorna la respuesta de la IA
        
        Body esperado:
        {
            "message": "¿Cómo creo un ticket?",
            "conversation_history": [...]  # Opcional
        }
        """
        try:
            # Obtener el mensaje del usuario
            user_message = request.data.get('message', '').strip()
            
            if not user_message:
                return Response(
                    {'error': 'El mensaje no puede estar vacío'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Obtener historial de conversación (opcional)
            conversation_history = request.data.get('conversation_history', [])
            
            # Configurar OpenAI
            api_key = os.getenv('OPENAI_API_KEY')
            
            if not api_key:
                return Response(
                    {'error': 'API Key de OpenAI no configurada'},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
            
            client = OpenAI(api_key=api_key)
            
            # Construir el contexto del sistema
            system_context = """Eres un asistente virtual del sistema Helpdesk de soporte técnico.
Tu función es ayudar a los usuarios con:

1. CREAR SOLICITUDES/TICKETS:
   - Los usuarios pueden crear tickets desde la opción "Crear Solicitud" en el dashboard
   - Deben llenar: título, descripción, y prioridad
   - Los tickets se asignan automáticamente a técnicos disponibles

2. VER ESTADO DE TICKETS:
   - En "Mis Tickets" pueden ver todos sus tickets
   - Los estados son: PENDIENTE (amarillo), EN_PROCESO (azul), RESUELTO (verde), CERRADO (gris)
   - Pueden ver comentarios del técnico asignado

3. ROLES DEL SISTEMA:
   - CLIENTE: Crea tickets y ve sus propias solicitudes
   - TECNICO: Gestiona y resuelve tickets asignados
   - ADMIN: Administra usuarios, técnicos y todo el sistema

4. FUNCIONALIDADES:
   - Dashboard con resumen de tickets
   - Sistema de prioridades (BAJA, MEDIA, ALTA, URGENTE)
   - Comentarios en tiempo real
   - Notificaciones por correo
   - Perfil de usuario editable

5. CONTACTO:
   - Email de soporte: soporte@helpdesk.com
   - Para problemas urgentes, marcar prioridad URGENTE en el ticket

Responde de manera clara, amigable y concisa. Si no sabes algo, sugiere contactar al administrador."""

            # Construir mensajes para la API
            messages = [
                {"role": "system", "content": system_context}
            ]
            
            # Agregar historial si existe
            if conversation_history:
                messages.extend(conversation_history)
            
            # Agregar mensaje actual del usuario
            messages.append({"role": "user", "content": user_message})
            
            # Llamar a OpenAI API
            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=messages,
                max_tokens=500,
                temperature=0.7,
            )
            
            # Extraer la respuesta
            ai_message = response.choices[0].message.content
            
            return Response({
                'success': True,
                'message': ai_message,
                'user': request.user.username,
                'tokens_used': response.usage.total_tokens
            }, status=status.HTTP_200_OK)
            
        except openai.AuthenticationError:
            return Response(
                {'error': 'Error de autenticación con OpenAI. Verifica tu API Key.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except openai.RateLimitError:
            return Response(
                {'error': 'Límite de solicitudes excedido. Intenta más tarde.'},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )
        except openai.APIError as e:
            return Response(
                {'error': f'Error de OpenAI API: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except Exception as e:
            return Response(
                {'error': f'Error interno: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
