
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { LogOut, Settings, Users, FileText, BarChart3, Upload, Globe, Terminal } from "lucide-react";
import { AdminLogin } from "@/components/auth/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { ChildrenManagement } from "@/components/admin/ChildrenManagement";
import { AdvancedLogsManager } from "@/components/admin/AdvancedLogsManager";
import { AdminSettings } from "@/components/admin/AdminSettings";
import { FolderUpload } from "@/components/admin/FolderUpload";
import { NgrokManager } from "@/components/admin/NgrokManager";
import { ProjectManager } from "@/components/admin/ProjectManager";
import { NotificationSystem, useNotifications } from "@/components/ui/notification-system";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const { notifications, addNotification, removeNotification } = useNotifications();

  useEffect(() => {
    // Vérifier si l'utilisateur est déjà connecté
    const token = localStorage.getItem('admin_token');
    if (token) {
      try {
        const decoded = JSON.parse(atob(token));
        if (decoded.expires > Date.now()) {
          setIsAuthenticated(true);
          addNotification({
            type: 'info',
            title: 'Session restaurée',
            message: 'Bienvenue dans l\'interface d\'administration',
            duration: 3000
          });
        } else {
          localStorage.removeItem('admin_token');
        }
      } catch (error) {
        localStorage.removeItem('admin_token');
      }
    }
  }, []);

  const handleLogin = (token: string) => {
    setIsAuthenticated(true);
    addNotification({
      type: 'success',
      title: 'Connexion réussie',
      message: 'Accès accordé à l\'interface d\'administration',
      duration: 5000,
      sound: true
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setIsAuthenticated(false);
    addNotification({
      type: 'info',
      title: 'Déconnexion',
      message: 'Vous avez été déconnecté avec succès',
      duration: 3000
    });
  };

  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleLogin} />;
  }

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
          <TabsList className="grid w-full grid-cols-7">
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
