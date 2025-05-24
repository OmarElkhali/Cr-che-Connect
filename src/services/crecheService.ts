
import { realCrecheService } from './realCrecheService';

// Réexporter le service réel pour maintenir la compatibilité
export const crecheService = realCrecheService;

// Types pour la compatibilité
export interface Child {
  id: string;
  name: string;
  parentPhone: string;
  photo: string;
}

export interface ProcessingResult {
  success: boolean;
  processedPhotos: number;
  messagesSent: number;
  detectedChildren: Array<{
    childName: string;
    confidence: number;
  }>;
  errors: string[];
}

export { realCrecheService as CrecheService };
