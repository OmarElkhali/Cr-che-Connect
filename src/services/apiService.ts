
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
  updatedAt?: string;
}

export interface LogEntry {
  _id?: string;
  timestamp: string;
  type: 'image_received' | 'match_found' | 'message_sent' | 'error' | 'user_login' | 'user_registered' | 'system_setup' | 'bot_restarted' | 'webhook_updated';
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

export interface User {
  _id: string;
  username: string;
  email: string;
  userType: 'user' | 'admin';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt?: string;
}

export interface NgrokStatus {
  success: boolean;
  url?: string;
  webhook?: string;
  status: 'active' | 'inactive' | 'error';
  message?: string;
}

export interface ProjectStatus {
  services: {
    mongodb: 'running' | 'stopped';
    backend: 'running' | 'stopped';
    ngrok: 'running' | 'stopped';
    telegram_bot: 'running' | 'stopped';
  };
  timestamp: string;
  database_connected: boolean;
}

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      console.log(`🌐 API Request: ${API_BASE_URL}${endpoint}`);
      
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.text();
        let errorMessage = `HTTP ${response.status}`;
        
        try {
          const errorJson = JSON.parse(errorData);
          errorMessage = errorJson.error || errorMessage;
        } catch {
          errorMessage = errorData || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log(`✅ API Response: ${endpoint}`, data);
      return data;
    } catch (error) {
      console.error('❌ API Error:', error);
      
      if (error instanceof Error) {
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
          throw new Error('Impossible de se connecter au backend. Vérifiez que le serveur est démarré.');
        }
        throw error;
      }
      
      throw new Error('Erreur de connexion inconnue');
    }
  }

  // Test de connexion
  async testConnection(): Promise<{ success: boolean; message: string; mongodb?: string; timestamp?: string }> {
    try {
      const result = await this.request<{ success: boolean; message: string; mongodb?: string; timestamp?: string }>('/api/health');
      return result;
    } catch (error) {
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Connexion impossible au backend' 
      };
    }
  }

  // Authentification
  async login(username: string, password: string): Promise<{
    success: boolean;
    user: {
      id: string;
      username: string;
      email: string;
      userType: 'user' | 'admin';
    };
    token: string;
  }> {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async register(userData: { username: string; email: string; password: string }): Promise<{
    success: boolean;
    message: string;
  }> {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Gestion des utilisateurs
  async getUsers(): Promise<User[]> {
    return this.request('/api/users');
  }

  async updateUserStatus(userId: string, status: string): Promise<{ success: boolean }> {
    return this.request(`/api/users/${userId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async updateUser(userId: string, userData: Partial<User>): Promise<{ success: boolean }> {
    return this.request(`/api/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(userId: string): Promise<{ success: boolean }> {
    return this.request(`/api/users/${userId}`, {
      method: 'DELETE',
    });
  }

  // Statut ngrok
  async getNgrokStatus(): Promise<NgrokStatus> {
    return this.request('/api/ngrok/status');
  }

  // Statut projet
  async getProjectStatus(): Promise<ProjectStatus> {
    return this.request('/api/project/status');
  }

  // Traitement de dossiers
  async processFolderImages(formData: FormData): Promise<{
    success: boolean;
    results: Array<{
      file: string;
      child?: string;
      status: 'sent' | 'no_match' | 'no_face' | 'no_parent' | 'error' | 'no_reference';
      error?: string;
    }>;
    processed_count: number;
    total_files: number;
  }> {
    try {
      console.log('📤 Upload dossier images...');
      const response = await fetch(`${API_BASE_URL}/api/folders/process`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.text();
        let errorMessage = `HTTP ${response.status}`;
        
        try {
          const errorJson = JSON.parse(errorData);
          errorMessage = errorJson.error || errorMessage;
        } catch {
          errorMessage = errorData || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ Dossier traité:', data);
      return data;
    } catch (error) {
      console.error('❌ Erreur traitement dossier:', error);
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
        const errorData = await response.text();
        let errorMessage = `HTTP ${response.status}`;
        
        try {
          const errorJson = JSON.parse(errorData);
          errorMessage = errorJson.error || errorMessage;
        } catch {
          errorMessage = errorData || errorMessage;
        }
        
        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (error) {
      console.error('❌ Erreur ajout enfant:', error);
      throw error;
    }
  }

  async updateChild(id: string, data: Partial<Child>): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/children/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteChild(id: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/children/${id}`, {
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

  // Redémarrer le bot
  async restartBot(): Promise<{ success: boolean; message: string; images_loaded?: number }> {
    return this.request<{ success: boolean; message: string; images_loaded?: number }>('/api/bot/restart', {
      method: 'POST',
    });
  }
}

export const apiService = new ApiService();
