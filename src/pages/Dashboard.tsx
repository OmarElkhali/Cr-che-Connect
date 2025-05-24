
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChildrenManager } from "@/components/ChildrenManager";
import { DailyPhotos } from "@/components/DailyPhotos";
import { CommunicationHistory } from "@/components/CommunicationHistory";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Users, Camera, MessageCircle, Settings } from "lucide-react";

const Dashboard = () => {
  const { toast } = useToast();
  const [stats, setStats] = useState({
    totalChildren: 0,
    photosToday: 0,
    messagesSent: 0
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Crèche Connect</h1>
              <p className="text-gray-600 mt-1">Plateforme de gestion avec reconnaissance faciale</p>
            </div>
            <Button variant="outline" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Paramètres
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Enfants Enregistrés</CardTitle>
              <Users className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalChildren}</div>
              <p className="text-blue-100 text-xs">Total dans la base</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Photos Aujourd'hui</CardTitle>
              <Camera className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.photosToday}</div>
              <p className="text-green-100 text-xs">Prêtes à être envoyées</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Messages Envoyés</CardTitle>
              <MessageCircle className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.messagesSent}</div>
              <p className="text-purple-100 text-xs">Via WhatsApp</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="children" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white shadow-sm">
            <TabsTrigger value="children" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Gestion Enfants
            </TabsTrigger>
            <TabsTrigger value="photos" className="flex items-center gap-2">
              <Camera className="h-4 w-4" />
              Photos du Jour
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              Historique
            </TabsTrigger>
          </TabsList>

          <TabsContent value="children">
            <ChildrenManager onStatsUpdate={setStats} />
          </TabsContent>

          <TabsContent value="photos">
            <DailyPhotos />
          </TabsContent>

          <TabsContent value="history">
            <CommunicationHistory />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Dashboard;
