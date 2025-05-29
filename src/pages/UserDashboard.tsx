
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Users, Camera, Upload, LogOut } from "lucide-react";
import { ChildrenManager } from "@/components/ChildrenManager";
import { FolderUpload } from "@/components/admin/FolderUpload";
import { useState, useEffect } from "react";

interface UserDashboardProps {
  onLogout: () => void;
}

export const UserDashboard = ({ onLogout }: UserDashboardProps) => {
  const { toast } = useToast();
  const [stats, setStats] = useState({
    totalChildren: 0,
    photosToday: 0,
    messagesSent: 0
  });

  useEffect(() => {
    // Charger les statistiques utilisateur
    loadUserStats();
  }, []);

  const loadUserStats = () => {
    // Simulation des stats - à remplacer par vraie API
    setStats({
      totalChildren: 12,
      photosToday: 34,
      messagesSent: 28
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('user_token');
    onLogout();
    toast({
      title: "Déconnexion",
      description: "Vous avez été déconnecté avec succès",
      duration: 3000
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <header className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-xl">
                <Camera className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Crèche Connect
                </h1>
                <p className="text-gray-600 mt-1">Interface utilisateur - Gestion photos</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="outline">
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Enfants Gérés</CardTitle>
              <Users className="h-5 w-5" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalChildren}</div>
              <p className="text-blue-100 text-xs mt-1">Profils actifs</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Photos Traitées</CardTitle>
              <Camera className="h-5 w-5" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.photosToday}</div>
              <p className="text-green-100 text-xs mt-1">Aujourd'hui</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Messages Envoyés</CardTitle>
              <Upload className="h-5 w-5" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.messagesSent}</div>
              <p className="text-purple-100 text-xs mt-1">Aux parents</p>
            </CardContent>
          </Card>
        </div>

        {/* User Tabs - Interface simplifiée */}
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white shadow-lg border border-gray-200 p-1 rounded-xl">
            <TabsTrigger value="dashboard" className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white rounded-lg">
              <Camera className="h-4 w-4" />
              Tableau de bord
            </TabsTrigger>
            <TabsTrigger value="children" className="flex items-center gap-2 data-[state=active]:bg-green-500 data-[state=active]:text-white rounded-lg">
              <Users className="h-4 w-4" />
              Enfants
            </TabsTrigger>
            <TabsTrigger value="upload" className="flex items-center gap-2 data-[state=active]:bg-purple-500 data-[state=active]:text-white rounded-lg">
              <Upload className="h-4 w-4" />
              Upload Dossier
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <Card>
              <CardHeader>
                <CardTitle>Tableau de bord - Activité récente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Camera className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">Interface simplifiée</h3>
                  <p className="text-gray-600">
                    Utilisez les onglets pour gérer les enfants et uploader des photos.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="children">
            <ChildrenManager onStatsUpdate={setStats} />
          </TabsContent>

          <TabsContent value="upload">
            <FolderUpload />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};
