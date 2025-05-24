
import { realFaceRecognitionService } from './realFaceRecognitionService';
import { realWhatsAppService } from './realWhatsAppService';

interface Child {
  id: string;
  name: string;
  parentPhone: string;
  photos: string[];
  addedAt: string;
}

interface ProcessingResult {
  success: boolean;
  processedPhotos: number;
  messagesSent: number;
  detectedChildren: Array<{
    childName: string;
    confidence: number;
    parentPhone: string;
  }>;
  errors: string[];
  processingTime: number;
}

interface SystemStats {
  totalChildren: number;
  photosProcessedToday: number;
  messagesSentToday: number;
  aiAccuracy: number;
  botStatus: 'online' | 'offline' | 'error';
  botNumber: string;
  lastProcessing?: string;
}

export class RealCrecheService {
  private children: Child[] = [];
  private dailyStats = {
    photosProcessed: 0,
    messagesSent: 0,
    successRate: 0
  };

  async initializeServices(): Promise<boolean> {
    try {
      console.log('Initialisation des services IA et WhatsApp...');
      
      // Initialiser le service de reconnaissance faciale
      const aiInitialized = await realFaceRecognitionService.initialize();
      
      if (!aiInitialized) {
        console.error('Échec initialisation IA');
        return false;
      }

      console.log('Services initialisés avec succès');
      console.log('Bot WhatsApp actif:', realWhatsAppService.getBotNumber());
      
      return true;
    } catch (error) {
      console.error('Erreur initialisation services:', error);
      return false;
    }
  }

  async processPhotos(photos: File[]): Promise<ProcessingResult> {
    const startTime = Date.now();
    const result: ProcessingResult = {
      success: false,
      processedPhotos: 0,
      messagesSent: 0,
      detectedChildren: [],
      errors: [],
      processingTime: 0
    };

    console.log('🚀 Début traitement avec IA réelle:', photos.length, 'photos');

    try {
      // Obtenir les profils des enfants connus
      const knownChildren = realFaceRecognitionService.getChildrenProfiles();
      
      if (knownChildren.length === 0) {
        result.errors.push('Aucun enfant enregistré dans la base de données');
        return result;
      }

      for (const photo of photos) {
        console.log('📸 Analyse photo:', photo.name);
        
        // Reconnaissance faciale avec IA réelle
        const recognitionResult = await realFaceRecognitionService.analyzeImage(
          photo, 
          knownChildren
        );

        if (!recognitionResult.success) {
          result.errors.push(`Erreur IA pour ${photo.name}: ${recognitionResult.error}`);
          continue;
        }

        console.log('👥 Visages détectés:', recognitionResult.detectedFaces.length);

        if (recognitionResult.detectedFaces.length > 0) {
          // Préparer les données pour WhatsApp
          const childrenForWhatsApp = recognitionResult.detectedFaces.map(face => {
            const child = knownChildren.find(c => c.id === face.childId);
            return {
              childName: face.childName,
              parentPhone: child?.parentPhone || ''
            };
          }).filter(c => c.parentPhone);

          // Ajouter aux résultats
          result.detectedChildren.push(
            ...recognitionResult.detectedFaces.map(face => {
              const child = knownChildren.find(c => c.id === face.childId);
              return {
                childName: face.childName,
                confidence: face.confidence,
                parentPhone: child?.parentPhone || ''
              };
            })
          );

          if (childrenForWhatsApp.length > 0) {
            console.log('📱 Envoi WhatsApp via', realWhatsAppService.getBotNumber());
            
            // Envoi réel via WhatsApp
            const sendResults = await realWhatsAppService.sendPhotoToParents(
              photo,
              childrenForWhatsApp
            );

            const successfulSends = sendResults.filter(r => r.success).length;
            result.messagesSent += successfulSends;
            this.dailyStats.messagesSent += successfulSends;

            const failedSends = sendResults.filter(r => !r.success);
            if (failedSends.length > 0) {
              result.errors.push(
                `${failedSends.length} échecs WhatsApp pour ${photo.name}`
              );
            }

            // Log détaillé des envois
            sendResults.forEach(sendResult => {
              if (sendResult.success) {
                console.log('✅ Message envoyé:', sendResult.messageId, 'vers', sendResult.recipient);
              } else {
                console.error('❌ Échec envoi vers', sendResult.recipient, ':', sendResult.error);
              }
            });
          }
        }

        result.processedPhotos++;
        this.dailyStats.photosProcessed++;
      }

      result.processingTime = Date.now() - startTime;
      result.success = result.processedPhotos > 0;
      
      // Calculer le taux de succès
      const totalAttempts = result.detectedChildren.length;
      const successfulSends = result.messagesSent;
      this.dailyStats.successRate = totalAttempts > 0 ? (successfulSends / totalAttempts) * 100 : 0;

      console.log('✨ Traitement terminé:', {
        photos: result.processedPhotos,
        enfants: result.detectedChildren.length,
        messages: result.messagesSent,
        temps: result.processingTime + 'ms'
      });

      return result;

    } catch (error) {
      console.error('💥 Erreur traitement:', error);
      result.errors.push('Erreur système: ' + (error instanceof Error ? error.message : 'Inconnue'));
      result.processingTime = Date.now() - startTime;
      return result;
    }
  }

  async addChild(childData: {
    name: string;
    parentPhone: string;
    photos: File[];
  }): Promise<boolean> {
    try {
      const childId = `child_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      console.log('👶 Ajout nouvel enfant:', childData.name);
      console.log('📞 Téléphone parent:', childData.parentPhone);
      console.log('📷 Photos fournies:', childData.photos.length);

      // Ajouter le profil à l'IA de reconnaissance faciale
      const aiSuccess = await realFaceRecognitionService.addChildProfile({
        id: childId,
        name: childData.name,
        parentPhone: childData.parentPhone,
        photos: childData.photos
      });

      if (!aiSuccess) {
        console.error('❌ Échec ajout profil IA pour', childData.name);
        return false;
      }

      // Ajouter à notre base locale
      const child: Child = {
        id: childId,
        name: childData.name,
        parentPhone: childData.parentPhone,
        photos: childData.photos.map(f => f.name),
        addedAt: new Date().toISOString()
      };

      this.children.push(child);
      
      console.log('✅ Enfant ajouté avec succès. Total enfants:', this.children.length);
      return true;

    } catch (error) {
      console.error('💥 Erreur ajout enfant:', error);
      return false;
    }
  }

  async getStats(): Promise<SystemStats> {
    const aiStatus = realFaceRecognitionService.getStatus();
    
    // Test de connexion WhatsApp
    const whatsappTest = await realWhatsAppService.testConnection();
    
    return {
      totalChildren: this.children.length,
      photosProcessedToday: this.dailyStats.photosProcessed,
      messagesSentToday: this.dailyStats.messagesSent,
      aiAccuracy: this.dailyStats.successRate,
      botStatus: whatsappTest.success ? 'online' : 'offline',
      botNumber: realWhatsAppService.getBotNumber(),
      lastProcessing: this.dailyStats.photosProcessed > 0 ? new Date().toISOString() : undefined
    };
  }

  async testSystem(): Promise<{
    aiWorking: boolean;
    whatsappWorking: boolean;
    errors: string[];
    details: {
      aiStatus: any;
      whatsappStatus: any;
    };
  }> {
    const errors: string[] = [];
    
    console.log('🔧 Test système complet...');

    // Test IA
    const aiStatus = realFaceRecognitionService.getStatus();
    const aiWorking = aiStatus.initialized && aiStatus.modelLoaded;
    
    if (!aiWorking) {
      errors.push('Système IA non opérationnel');
    }

    // Test WhatsApp
    const whatsappTest = await realWhatsAppService.testConnection();
    const whatsappWorking = whatsappTest.success;
    
    if (!whatsappWorking) {
      errors.push(`WhatsApp Bot (${realWhatsAppService.getBotNumber()}) non connecté: ${whatsappTest.message}`);
    }

    console.log('📊 Résultats test:', {
      IA: aiWorking ? '✅' : '❌',
      WhatsApp: whatsappWorking ? '✅' : '❌',
      Erreurs: errors.length
    });

    return {
      aiWorking,
      whatsappWorking,
      errors,
      details: {
        aiStatus,
        whatsappStatus: whatsappTest
      }
    };
  }

  getChildren(): Child[] {
    return this.children;
  }

  async configureWhatsApp(config: {
    apiKey: string;
    webhookUrl?: string;
    apiEndpoint?: string;
  }): Promise<boolean> {
    try {
      realWhatsAppService.updateConfig(config);
      
      const testResult = await realWhatsAppService.testConnection();
      return testResult.success;
    } catch (error) {
      console.error('Erreur configuration WhatsApp:', error);
      return false;
    }
  }

  async configureAI(config: {
    confidenceThreshold?: number;
    model?: string;
  }): Promise<boolean> {
    try {
      realFaceRecognitionService.updateConfig(config);
      return true;
    } catch (error) {
      console.error('Erreur configuration IA:', error);
      return false;
    }
  }
}

// Instance globale du service réel
export const realCrecheService = new RealCrecheService();
