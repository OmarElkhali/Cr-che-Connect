
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChildrenManager } from "@/components/ChildrenManager";
import { DailyPhotos } from "@/components/DailyPhotos";
import { CommunicationHistory } from "@/components/CommunicationHistory";
import { AISettings } from "@/components/AISettings";
import { WhatsAppSettings } from "@/components/WhatsAppSettings";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Users, Camera, MessageCircle, Settings, Bot, Brain } from "lucide-react";

const Dashboard = () => {
  const { toast } = useToast();
  const [stats, setStats] = useState({
    totalChildren: 0,
    photosToday: 0,
    messagesSent: 0
  });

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
                  Crèche Connect Pro
                </h1>
                <p className="text-gray-600 mt-1">Plateforme intelligente avec reconnaissance faciale et bot WhatsApp</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-green-100 px-3 py-2 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-700 text-sm font-medium">Bot Actif</span>
              </div>
              <Button variant="outline" className="flex items-center gap-2 border-gray-300 hover:border-gray-400">
                <Settings className="h-4 w-4" />
                Paramètres
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Enfants Enregistrés</CardTitle>
              <div className="bg-white/20 p-2 rounded-lg">
                <Users className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalChildren}</div>
              <p className="text-blue-100 text-xs mt-1">Profils dans la base IA</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Photos Analysées</CardTitle>
              <div className="bg-white/20 p-2 rounded-lg">
                <Brain className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.photosToday}</div>
              <p className="text-green-100 text-xs mt-1">Reconnaissance faciale active</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Messages Envoyés</CardTitle>
              <div className="bg-white/20 p-2 rounded-lg">
                <Bot className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.messagesSent}</div>
              <p className="text-purple-100 text-xs mt-1">Via Bot WhatsApp</p>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Tabs */}
        <Tabs defaultValue="children" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-white shadow-lg border border-gray-200 p-1 rounded-xl">
            <TabsTrigger value="children" className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white rounded-lg">
              <Users className="h-4 w-4" />
              Enfants
            </TabsTrigger>
            <TabsTrigger value="photos" className="flex items-center gap-2 data-[state=active]:bg-green-500 data-[state=active]:text-white rounded-lg">
              <Camera className="h-4 w-4" />
              Photos IA
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2 data-[state=active]:bg-purple-500 data-[state=active]:text-white rounded-lg">
              <MessageCircle className="h-4 w-4" />
              Historique
            </TabsTrigger>
            <TabsTrigger value="ai" className="flex items-center gap-2 data-[state=active]:bg-orange-500 data-[state=active]:text-white rounded-lg">
              <Brain className="h-4 w-4" />
              IA Config
            </TabsTrigger>
            <TabsTrigger value="bot" className="flex items-center gap-2 data-[state=active]:bg-indigo-500 data-[state=active]:text-white rounded-lg">
              <Bot className="h-4 w-4" />
              Bot WhatsApp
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

          <TabsContent value="ai">
            <AISettings />
          </TabsContent>

          <TabsContent value="bot">
            <WhatsAppSettings />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Dashboard;
