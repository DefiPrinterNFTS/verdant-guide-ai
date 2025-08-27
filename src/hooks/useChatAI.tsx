import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

export interface ChatMessage {
  id: string;
  type: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  actions?: ChatAction[];
}

export interface ChatAction {
  id: string;
  type: 'plant_watered' | 'reminder_added' | 'plant_identified' | 'search_completed';
  description: string;
  data?: unknown;
}

export const useChatAI = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Bonjour ! Je suis votre assistant IA pour les plantes. Je peux vous aider à identifier vos plantes, gérer l\'arrosage, ajouter des rappels, faire des recherches et bien plus encore. Comment puis-je vous aider aujourd\'hui ?',
      timestamp: new Date(),
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const userId = user?.id || 'anonymous';

  // Charger la conversation sauvegardée au démarrage
  useEffect(() => {
    const saved = localStorage.getItem(`chat_${userId}`);
    if (saved) {
      try {
        const savedMessages = JSON.parse(saved);
        // Convertir les timestamps en objets Date valides
        const parsedMessages = savedMessages.map((msg: ChatMessage & { timestamp: string | Date }) => ({
          ...msg,
          timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date()
        }));
        setMessages(parsedMessages);
      } catch (error) {
        console.error('Erreur lors du chargement de la conversation:', error);
      }
    }
  }, [userId]);

  // Sauvegarder la conversation à chaque changement (limite à 50 messages)
  useEffect(() => {
    if (messages.length > 1) { // Ne pas sauvegarder juste le message d'accueil
      // Garder seulement les 50 derniers messages pour éviter localStorage trop gros
      const limitedMessages = messages.slice(-50);
      localStorage.setItem(`chat_${userId}`, JSON.stringify(limitedMessages));
    }
  }, [messages, userId]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;

    // Ajouter le message utilisateur
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      console.log('🤖 Envoi au webhook chatbot:', {
        message: content.trim(),
        userId: userId,
        timestamp: new Date().toISOString()
      });

      // Appel au webhook N8N
      const response = await fetch('https://malzer.app.n8n.cloud/webhook/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: content.trim(),
          userId: userId,
          timestamp: new Date().toISOString()
        })
      });

      console.log('📡 Statut de la réponse:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Erreur inconnue');
        console.error('❌ Erreur HTTP:', response.status, errorText);
        throw new Error(`Erreur serveur (${response.status}): ${errorText}`);
      }

      let result;
      try {
        result = await response.json();
        console.log('✅ Réponse du webhook parsée:', result);
      } catch (parseError) {
        console.error('❌ Erreur parsing JSON:', parseError);
        throw new Error('Réponse invalide du serveur (JSON malformé)');
      }

      // Vérifier la structure de la réponse
      if (!result) {
        throw new Error('Réponse vide du webhook');
      }

      // Vérifier si la réponse contient des templates non résolus
      if (result.message && typeof result.message === 'string' && result.message.includes('{{')) {
        console.error('❌ Templates non résolus détectés:', result.message);
        throw new Error('Le workflow N8N n\'a pas résolu tous les templates');
      }

      // Traitement de la réponse
      if (result.message && typeof result.message === 'string' && result.message.trim()) {
        console.log('✨ Message IA valide reçu');
        
        // Ajouter la réponse du bot
        const aiResponse: ChatMessage = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: result.message.trim(),
          timestamp: result.timestamp && !result.timestamp.includes('{{') 
            ? new Date(result.timestamp) 
            : new Date(),
        };

        setMessages(prev => [...prev, aiResponse]);
      } else {
        console.error('❌ Réponse invalide:', result);
        
        // Afficher un message d'erreur informatif
        const errorContent = result.error || result.message || 'Le chatbot n\'a pas pu traiter votre demande';
        const errorMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          type: 'system',
          content: `Erreur: ${errorContent}`,
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, errorMessage]);
      }

    } catch (error) {
      console.error('Erreur chatbot:', error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'system',
        content: 'Impossible de contacter le chatbot. Vérifiez votre connexion.',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, userId]);

  const addQuickAction = useCallback((actionType: string, description: string) => {
    const quickMessage = {
      'water_plant': 'J\'ai arrosé ma plante',
      'add_reminder': 'Ajouter un rappel d\'arrosage',
      'identify_plant': 'Identifier une plante',
      'search_help': 'Rechercher des conseils'
    }[actionType] || description;

    sendMessage(quickMessage);
  }, [sendMessage]);

  // Auto-scroll vers le bas
  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      const chatContainer = document.querySelector('.chat-messages');
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }, 100);
  }, []);

  // Scroll automatique quand de nouveaux messages arrivent
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const clearConversation = useCallback(() => {
    // Vider l'historique de conversation
    setMessages([{
      id: '1',
      type: 'ai',
      content: 'Conversation réinitialisée ! Comment puis-je vous aider avec vos plantes aujourd\'hui ?',
      timestamp: new Date(),
    }]);
    
    // Nettoyer localStorage
    localStorage.removeItem(`chat_${userId}`);
  }, [userId]);

  return {
    messages,
    isLoading,
    sendMessage,
    addQuickAction,
    scrollToBottom,
    clearConversation,
  };
};