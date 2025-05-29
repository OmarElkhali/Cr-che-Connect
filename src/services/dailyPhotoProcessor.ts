
import { realFaceRecognitionService } from './realFaceRecognitionService';
import { realWhatsAppService } from './realWhatsAppService';

interface ProcessingResult {
  success: boolean;
  processedCount: number;
  sentCount: number;
  errors: string[];
}

export class DailyPhotoProcessor {
  private processingQueue: File[] = [];
  private isProcessing = false;

  async processPhotoFolder(photos: File[]): Promise<ProcessingResult> {
    console.log('📁 Démarrage traitement dossier photos:', photos.length);
    
    const result: ProcessingResult = {
      success: false,
      processedCount: 0,
      sentCount: 0,
      errors: []
    };

    this.processingQueue = [...photos];
    this.isProcessing = true;

    try {
      // Traiter chaque image individuellement
      for (let i = 0; i < this.processingQueue.length; i++) {
        const photo = this.processingQueue[i];
        console.log(`🔍 Traitement image ${i + 1}/${this.processingQueue.length}: ${photo.name}`);

        const imageResult = await this.processIndividualPhoto(photo);
        
        if (imageResult.success) {
          result.processedCount++;
          result.sentCount += imageResult.messagesSent;
        } else {
          result.errors.push(`Erreur image ${photo.name}: ${imageResult.error}`);
        }

        // Délai entre chaque traitement pour éviter la surcharge
        await this.delay(1000);
      }

      result.success = result.processedCount > 0;
      console.log('✅ Traitement terminé:', result);

    } catch (error) {
      console.error('💥 Erreur traitement dossier:', error);
      result.errors.push('Erreur système: ' + (error instanceof Error ? error.message : 'Inconnue'));
    } finally {
      this.isProcessing = false;
      this.processingQueue = [];
    }

    return result;
  }

  private async processIndividualPhoto(photo: File): Promise<{
    success: boolean;
    messagesSent: number;
    error?: string;
  }> {
    try {
      // 1. Reconnaissance faciale
      const knownChildren = realFaceRecognitionService.getChildrenProfiles();
      const recognitionResult = await realFaceRecognitionService.analyzeImage(photo, knownChildren);

      if (!recognitionResult.success) {
        return { success: false, messagesSent: 0, error: recognitionResult.error };
      }

      if (recognitionResult.detectedFaces.length === 0) {
        return { success: true, messagesSent: 0, error: 'Aucun visage reconnu' };
      }

      // 2. Préparer les données pour l'envoi
      const childrenToNotify = recognitionResult.detectedFaces.map(face => {
        const child = knownChildren.find(c => c.id === face.childId);
        return {
          childName: face.childName,
          parentPhone: child?.parentPhone || ''
        };
      }).filter(c => c.parentPhone);

      if (childrenToNotify.length === 0) {
        return { success: true, messagesSent: 0, error: 'Aucun parent à notifier' };
      }

      // 3. Envoi via WhatsApp/Telegram (une image à la fois)
      console.log(`📱 Envoi photo de ${childrenToNotify.map(c => c.childName).join(', ')}`);
      
      const sendResults = await realWhatsAppService.sendPhotoToParents(photo, childrenToNotify);
      const successfulSends = sendResults.filter(r => r.success).length;

      return {
        success: true,
        messagesSent: successfulSends
      };

    } catch (error) {
      console.error('💥 Erreur traitement photo:', error);
      return {
        success: false,
        messagesSent: 0,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  isCurrentlyProcessing(): boolean {
    return this.isProcessing;
  }

  getQueueLength(): number {
    return this.processingQueue.length;
  }
}

export const dailyPhotoProcessor = new DailyPhotoProcessor();
