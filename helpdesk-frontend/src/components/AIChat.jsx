/**
 * Componente AIChat - Chatbot flotante con IA
 * Chat tipo burbuja en la esquina inferior derecha
 */
import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import '../styles/AIChat.css';

const AIChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  // Mensaje de bienvenida inicial
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          role: 'assistant',
          content: '¡Hola! 👋 Soy tu asistente virtual del Helpdesk. ¿En qué puedo ayudarte hoy?',
          timestamp: new Date()
        }
      ]);
    }
  }, []);

  // Scroll automático al último mensaje
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
    setError('');
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim()) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setError('');

    // Agregar mensaje del usuario
    const newUserMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, newUserMessage]);
    setIsTyping(true);

    try {
      // Preparar historial de conversación para contexto
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      // Enviar al backend
      const response = await api.post('/ai/chat/', {
        message: userMessage,
        conversation_history: conversationHistory
      });

      // Agregar respuesta de la IA
      const aiMessage = {
        role: 'assistant',
        content: response.data.message,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);

    } catch (err) {
      console.error('Error al enviar mensaje:', err);
      
      let errorMessage = 'Lo siento, hubo un error al procesar tu mensaje.';
      
      if (err.response?.status === 401) {
        errorMessage = 'Por favor, inicia sesión para usar el chat.';
      } else if (err.response?.status === 429) {
        errorMessage = 'Demasiadas solicitudes. Por favor, espera un momento.';
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      }

      setError(errorMessage);
      
      // Agregar mensaje de error
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: errorMessage,
        timestamp: new Date(),
        isError: true
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const suggestedQuestions = [
    '¿Cómo creo un ticket?',
    '¿Cómo veo el estado de mi solicitud?',
    '¿Qué significan las prioridades?',
    '¿Cómo contacto a soporte?'
  ];

  const handleSuggestedQuestion = (question) => {
    setInputMessage(question);
  };

  return (
    <>
      {/* Botón flotante */}
      <button 
        className={`ai-chat-button ${isOpen ? 'open' : ''}`}
        onClick={toggleChat}
        aria-label="Chat de IA"
      >
        {isOpen ? '✕' : '💬'}
        {!isOpen && <span className="chat-badge">AI</span>}
      </button>

      {/* Ventana de chat */}
      {isOpen && (
        <div className="ai-chat-container">
          {/* Header */}
          <div className="ai-chat-header">
            <div className="header-info">
              <div className="ai-avatar">🤖</div>
              <div className="header-text">
                <h3>Asistente Virtual</h3>
                <span className="status">
                  <span className="status-dot"></span>
                  En línea
                </span>
              </div>
            </div>
            <button 
              className="close-button"
              onClick={toggleChat}
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>

          {/* Mensajes */}
          <div className="ai-chat-messages">
            {messages.map((msg, index) => (
              <div 
                key={index}
                className={`message ${msg.role} ${msg.isError ? 'error' : ''}`}
              >
                <div className="message-content">
                  {msg.content}
                </div>
                <div className="message-time">
                  {formatTime(msg.timestamp)}
                </div>
              </div>
            ))}

            {/* Indicador "escribiendo..." */}
            {isTyping && (
              <div className="message assistant typing">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Preguntas sugeridas */}
          {messages.length <= 1 && (
            <div className="suggested-questions">
              <p className="suggested-title">Preguntas frecuentes:</p>
              {suggestedQuestions.map((question, index) => (
                <button
                  key={index}
                  className="suggested-question"
                  onClick={() => handleSuggestedQuestion(question)}
                >
                  {question}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form className="ai-chat-input" onSubmit={sendMessage}>
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Escribe tu pregunta..."
              disabled={isTyping}
            />
            <button 
              type="submit"
              disabled={!inputMessage.trim() || isTyping}
              aria-label="Enviar mensaje"
            >
              ➤
            </button>
          </form>

          {/* Footer */}
          <div className="ai-chat-footer">
            <span>Powered by OpenAI</span>
          </div>
        </div>
      )}
    </>
  );
};

export default AIChat;
