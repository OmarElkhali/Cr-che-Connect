
const API_BASE_URL = 'http://localhost:5000'; // URL de votre backend Python Flask

// Types pour l'API
export interface Child {
  _id?: string;
  nom_enfant: string;
  chat_id: string;
  photo?: string;
  photos?: string[];
  statut?: 'actif' | 'inactif';
  date_ajout?: string;
}

export interface LogEntry {
  _id?: string;
  timestamp: string;
  type: 'image_received' | 'match_found' | 'message_sent' | 'error';
  message: string;
  childName?: string;
  chatId?: string;
  status: 'success' | 'error' | 'warning';
  details?: string;
}

export interface SystemStats {
  totalChildren: number;
  imagesProcessedToday: number;
  successRate: number;
  botStatus: 'online' | 'offline';
  lastActivity: string;
}

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Gestion des enfants
  async getChildren(): Promise<Child[]> {
    return this.request<Child[]>('/api/children');
  }

  async addChild(childData: FormData): Promise<Child> {
    const response = await fetch(`${API_BASE_URL}/api/children`, {
      method: 'POST',
      body: childData, // FormData pour upload de fichiers
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  async updateChild(id: string, data: Partial<Child>): Promise<Child> {
    return this.request<Child>(`/api/children/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteChild(id: string): Promise<void> {
    return this.request<void>(`/api/children/${id}`, {
      method: 'DELETE',
    });
  }

  // Gestion des logs
  async getLogs(): Promise<LogEntry[]> {
    return this.request<LogEntry[]>('/api/logs');
  }

  // Statistiques système
  async getStats(): Promise<SystemStats> {
    return this.request<SystemStats>('/api/stats');
  }

  // Test de connexion
  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      return await this.request<{ success: boolean; message: string }>('/api/health');
    } catch (error) {
      return { success: false, message: 'Connexion impossible au backend' };
    }
  }

  // Redémarrer le bot
  async restartBot(): Promise<{ success: boolean; message: string }> {
    return this.request<{ success: boolean; message: string }>('/api/bot/restart', {
      method: 'POST',
    });
  }

  // Traitement manuel d'images
  async processImages(images: FormData): Promise<{ success: boolean; results: any }> {
    const response = await fetch(`${API_BASE_URL}/api/process-images`, {
      method: 'POST',
      body: images,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }
}

export const apiService = new ApiService();
