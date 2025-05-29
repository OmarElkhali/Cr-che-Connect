
const API_BASE_URL = 'http://localhost:5000';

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
      console.log(`API Request: ${API_BASE_URL}${endpoint}`);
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

      const data = await response.json();
      console.log(`API Response: ${endpoint}`, data);
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Authentification
  async login(username: string, password: string): Promise<any> {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async register(userData: { username: string; email: string; password: string }): Promise<any> {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Gestion des utilisateurs
  async getUsers(): Promise<any[]> {
    return this.request('/api/users');
  }

  async updateUserStatus(userId: string, status: string): Promise<any> {
    return this.request(`/api/users/${userId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async updateUser(userId: string, userData: any): Promise<any> {
    return this.request(`/api/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(userId: string): Promise<any> {
    return this.request(`/api/users/${userId}`, {
      method: 'DELETE',
    });
  }

  // Statut ngrok
  async getNgrokStatus(): Promise<any> {
    return this.request('/api/ngrok/status');
  }

  // Statut projet
  async getProjectStatus(): Promise<any> {
    return this.request('/api/project/status');
  }

  // Traitement de dossiers
  async processFolderImages(formData: FormData): Promise<any> {
    try {
      console.log('Uploading folder images...');
      const response = await fetch(`${API_BASE_URL}/api/folders/process`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Folder process response:', data);
      return data;
    } catch (error) {
      console.error('Folder process error:', error);
      throw error;
    }
  }

  // Gestion des enfants
  async getChildren(): Promise<Child[]> {
    return this.request<Child[]>('/api/children');
  }

  async addChild(childData: FormData): Promise<Child> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/children`, {
        method: 'POST',
        body: childData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Add child error:', error);
      throw error;
    }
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
}

export const apiService = new ApiService();
