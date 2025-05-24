
interface WhatsAppConfig {
  phoneNumber: string;
  apiKey: string;
  webhookUrl: string;
  messageTemplate: string;
}

interface SendMessageData {
  to: string;
  message: string;
  image?: File;
  childName?: string;
}

interface MessageResult {
  success: boolean;
  messageId?: string;
  error?: string;
  timestamp: string;
}

interface WebhookData {
  type: 'message' | 'status';
  from: string;
  message?: string;
  status?: 'sent' | 'delivered' | 'read' | 'failed';
  timestamp: string;
}

export class WhatsAppBotService {
  private config: WhatsAppConfig;
  private messageQueue: SendMessageData[] = [];
  private isProcessing = false;

  constructor(config: WhatsAppConfig) {
    this.config = config;
  }

  async sendMessage(data: SendMessageData): Promise<MessageResult> {
    try {
      console.log('Envoi message WhatsApp à:', data.to);
      
      // Personnaliser le message avec le template
      const personalizedMessage = this.personalizeMessage(data.message, data.childName);
      
      // Simulation d'envoi via API WhatsApp
      const messageId = await this.sendViaAPI(data.to, personalizedMessage, data.image);
      
      return {
        success: true,
        messageId,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Erreur envoi WhatsApp:', error);
      return {
        success: false,
        error: 'Échec de l\'envoi du message',
        timestamp: new Date().toISOString()
      };
    }
  }

  async sendPhotoToParents(
    imageFile: File, 
    detectedChildren: Array<{childName: string, parentPhone: string}>
  ): Promise<MessageResult[]> {
    const results: MessageResult[] = [];
    
    console.log('Envoi photos à', detectedChildren.length, 'parents');
    
    for (const child of detectedChildren) {
      const result = await this.sendMessage({
        to: child.parentPhone,
        message: this.config.messageTemplate,
        image: imageFile,
        childName: child.childName
      });
      
      results.push(result);
      
      // Délai entre les envois pour éviter la limitation de taux
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return results;
  }

  private personalizeMessage(template: string, childName?: string): string {
    const now = new Date();
    const replacements = {
      '{childName}': childName || 'votre enfant',
      '{date}': now.toLocaleDateString('fr-FR'),
      '{time}': now.toLocaleTimeString('fr-FR'),
      '{crecheName}': 'Crèche Connect Pro'
    };
    
    let message = template;
    Object.entries(replacements).forEach(([key, value]) => {
      message = message.replace(new RegExp(key, 'g'), value);
    });
    
    return message;
  }

  private async sendViaAPI(
    phoneNumber: string, 
    message: string, 
    image?: File
  ): Promise<string> {
    // Simulation d'appel API WhatsApp Business
    console.log('API Call - To:', phoneNumber);
    console.log('API Call - Message:', message);
    console.log('API Call - Image:', image?.name || 'Aucune');
    
    // Simulation du délai réseau
    await new Promise(resolve => setTimeout(resolve, Math.random() * 2000 + 500));
    
    // Simulation de réponse API
    const messageId = 'wamid_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // Simulation d'échec occasionnel (5%)
    if (Math.random() < 0.05) {
      throw new Error('Échec de l\'envoi API');
    }
    
    return messageId;
  }

  async queueMessage(data: SendMessageData): Promise<void> {
    this.messageQueue.push(data);
    
    if (!this.isProcessing) {
      this.processQueue();
    }
  }

  private async processQueue(): Promise<void> {
    this.isProcessing = true;
    
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        await this.sendMessage(message);
        // Délai entre les messages
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    this.isProcessing = false;
  }

  async setupWebhook(): Promise<boolean> {
    try {
      console.log('Configuration webhook WhatsApp:', this.config.webhookUrl);
      
      // Simulation de configuration webhook
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Webhook configuré avec succès');
      return true;
    } catch (error) {
      console.error('Erreur configuration webhook:', error);
      return false;
    }
  }

  handleWebhook(data: WebhookData): void {
    console.log('Webhook reçu:', data);
    
    switch (data.type) {
      case 'message':
        this.handleIncomingMessage(data);
        break;
      case 'status':
        this.handleStatusUpdate(data);
        break;
    }
  }

  private handleIncomingMessage(data: WebhookData): void {
    console.log('Message reçu de:', data.from, '- Contenu:', data.message);
    // Traitement des messages entrants (commandes, réponses parents, etc.)
  }

  private handleStatusUpdate(data: WebhookData): void {
    console.log('Statut message:', data.status, 'de:', data.from);
    // Mise à jour statut des messages envoyés
  }

  updateConfig(newConfig: Partial<WhatsAppConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  getQueueStatus(): { pending: number; processing: boolean } {
    return {
      pending: this.messageQueue.length,
      processing: this.isProcessing
    };
  }
}

// Instance globale du service
export const whatsappBotService = new WhatsAppBotService({
  phoneNumber: '',
  apiKey: '',
  webhookUrl: '',
  messageTemplate: 'Bonjour ! Voici une nouvelle photo de {childName} prise aujourd\'hui à la crèche. 📸'
});
