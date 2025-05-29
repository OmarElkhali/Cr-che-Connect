
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { LogOut, Settings, Users, FileText, BarChart3, Upload, Globe, Terminal, UserCog } from "lucide-react";
import { UserAuth } from "@/components/auth/UserAuth";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { ChildrenManagement } from "@/components/admin/ChildrenManagement";
import { AdvancedLogsManager } from "@/components/admin/AdvancedLogsManager";
import { AdminSettings } from "@/components/admin/AdminSettings";
import { FolderUpload } from "@/components/admin/FolderUpload";
import { NgrokManager } from "@/components/admin/NgrokManager";
import { ProjectManager } from "@/components/admin/ProjectManager";
import { AccountManager } from "@/components/admin/AccountManager";
import { UserDashboard } from "@/pages/UserDashboard";
import { NotificationSystem, useNotifications } from "@/components/ui/notification-system";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userType, setUserType] = useState<'user' | 'admin'>('user');
  const [activeTab, setActiveTab] = useState("dashboard");
  const { notifications, addNotification, removeNotification } = useNotifications();

  useEffect(() => {
    // Vérifier si l'utilisateur est déjà connecté
    const token = localStorage.getItem('user_token');
    if (token) {
      try {
        const decoded = JSON.parse(atob(token));
        if (decoded.expires > Date.now()) {
          setIsAuthenticated(true);
          setUserType(decoded.userType || 'user');
          addNotification({
            type: 'info',
            title: 'Session restaurée',
            message: `Bienvenue dans l'interface ${decoded.userType === 'admin' ? 'd\'administration' : 'utilisateur'}`,
            duration: 3000
          });
        } else {
          localStorage.removeItem('user_token');
        }
      } catch (error) {
        localStorage.removeItem('user_token');
      }
    }
  }, []);

  const handleLogin = (type: 'user' | 'admin', token: string) => {
    setIsAuthenticated(true);
    setUserType(type);
    addNotification({
      type: 'success',
      title: 'Connexion réussie',
      message: `Accès accordé à l'interface ${type === 'admin' ? 'd\'administration' : 'utilisateur'}`,
      duration: 5000,
      sound: true
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('user_token');
    setIsAuthenticated(false);
    setUserType('user');
    addNotification({
      type: 'info',
      title: 'Déconnexion',
      message: 'Vous avez été déconnecté avec succès',
      duration: 3000
    });
  };

  if (!isAuthenticated) {
    return <UserAuth onLogin={handleLogin} />;
  }

  // Interface utilisateur normale (simplifiée)
  if (userType === 'user') {
    return (
      <>
        <NotificationSystem 
          notifications={notifications} 
          onRemove={removeNotification} 
        />
        <UserDashboard onLogout={handleLogout} />
      </>
    );
  }

  // Interface admin complète
  return (
    <div className="min-h-screen bg-gray-50">
      <NotificationSystem 
        notifications={notifications} 
        onRemove={removeNotification} 
      />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Interface Admin - Bot Crèche
            </h1>
            <p className="text-gray-600">
              Gestion complète du système de reconnaissance faciale et bot Telegram
            </p>
          </div>
          
          <Button onClick={handleLogout} variant="outline">
            <LogOut className="h-4 w-4 mr-2" />
            Déconnexion
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Tableau de bord
            </TabsTrigger>
            <TabsTrigger value="children" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Enfants
            </TabsTrigger>
            <TabsTrigger value="upload" className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Upload Dossier
            </TabsTrigger>
            <TabsTrigger value="accounts" className="flex items-center gap-2">
              <UserCog className="h-4 w-4" />
              Comptes
            </TabsTrigger>
            <TabsTrigger value="logs" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Logs
            </TabsTrigger>
            <TabsTrigger value="project" className="flex items-center gap-2">
              <Terminal className="h-4 w-4" />
              Projet
            </TabsTrigger>
            <TabsTrigger value="ngrok" className="flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Ngrok
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Paramètres
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <AdminDashboard />
          </TabsContent>

          <TabsContent value="children">
            <ChildrenManagement />
          </TabsContent>

          <TabsContent value="upload">
            <FolderUpload />
          </TabsContent>

          <TabsContent value="accounts">
            <AccountManager />
          </TabsContent>

          <TabsContent value="logs">
            <AdvancedLogsManager />
          </TabsContent>

          <TabsContent value="project">
            <ProjectManager />
          </TabsContent>

          <TabsContent value="ngrok">
            <NgrokManager />
          </TabsContent>

          <TabsContent value="settings">
            <AdminSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
