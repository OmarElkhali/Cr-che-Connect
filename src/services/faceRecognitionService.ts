
import { realFaceRecognitionService, RealFaceRecognitionService } from './realFaceRecognitionService';

// Réexporter le service réel pour maintenir la compatibilité
export const faceRecognitionService = realFaceRecognitionService;
export { RealFaceRecognitionService as FaceRecognitionService };

// Types pour la compatibilité
export interface FaceRecognitionConfig {
  apiKey: string;
  confidenceThreshold: number;
  mode: 'fast' | 'balanced' | 'accurate';
}

export interface DetectedFace {
  childId: string;
  childName: string;
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface RecognitionResult {
  success: boolean;
  detectedFaces: DetectedFace[];
  processingTime: number;
  error?: string;
}
