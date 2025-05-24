
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChildrenManager } from "@/components/ChildrenManager";
import { DailyPhotos } from "@/components/DailyPhotos";
import { CommunicationHistory } from "@/components/CommunicationHistory";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Users, Camera, MessageCircle, Bot, Brain, Activity } from "lucide-react";
import { realCrecheService } from "@/services/realCrecheService";

const Dashboard = () => {
  const { toast } = useToast();
  const [stats, setStats] = useState({
    totalChildren: 0,
    photosToday: 0,
    messagesSent: 0,
    botStatus: 'initializing' as 'online' | 'offline' | 'initializing' | 'error'
  });

  useEffect(() => {
    // Initialiser les services au chargement
    const initializeServices = async () => {
      console.log('🚀 Initialisation des services...');
      
      try {
        const initialized = await realCrecheService.initializeServices();
        const systemStats = await realCrecheService.getStats();
        
        setStats(prev => ({
          ...prev,
          totalChildren: systemStats.totalChildren,
          photosToday: systemStats.photosProcessedToday,
          messagesSent: systemStats.messagesSentToday,
          botStatus: systemStats.botStatus === 'error' ? 'offline' : systemStats.botStatus
        }));

        if (initialized) {
          toast({
            title: "Système initialisé",
            description: `IA et Bot WhatsApp (+212719626942) prêts`
          });
        } else {
          toast({
            title: "Erreur d'initialisation",
            description: "Problème avec les services IA ou WhatsApp",
            variant: "destructive"
          });
        }
      } catch (error) {
        console.error('Erreur initialisation:', error);
        toast({
          title: "Erreur système",
          description: "Impossible d'initialiser les services",
          variant: "destructive"
        });
      }
    };

    initializeServices();
  }, [toast]);

  const testSystem = async () => {
    try {
      console.log('🔧 Test du système...');
      const testResult = await realCrecheService.testSystem();
      
      if (testResult.aiWorking && testResult.whatsappWorking) {
        toast({
          title: "Test réussi",
          description: "IA et Bot WhatsApp fonctionnent correctement"
        });
      } else {
        toast({
          title: "Test échoué",
          description: testResult.errors.join(', '),
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Erreur de test",
        description: "Impossible de tester le système",
        variant: "destructive"
      });
    }
  };

  const getBotStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-100 text-green-800';
      case 'offline': return 'bg-red-100 text-red-800';
      case 'initializing': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getBotStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'En ligne';
      case 'offline': return 'Hors ligne';
      case 'initializing': return 'Initialisation...';
      case 'error': return 'Erreur';
      default: return 'Inconnu';
    }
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
                  Crèche Connect Pro
                </h1>
                <p className="text-gray-600 mt-1">Reconnaissance faciale IA + Bot WhatsApp +212719626942</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${getBotStatusColor(stats.botStatus)}`}>
                <div className={`w-2 h-2 rounded-full ${stats.botStatus === 'online' ? 'bg-green-500 animate-pulse' : stats.botStatus === 'offline' || stats.botStatus === 'error' ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                <span className="text-sm font-medium">Bot {getBotStatusText(stats.botStatus)}</span>
              </div>
              <Button 
                variant="outline" 
                onClick={testSystem}
                className="flex items-center gap-2 border-gray-300 hover:border-gray-400"
              >
                <Activity className="h-4 w-4" />
                Test Système
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Real Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Enfants dans l'IA</CardTitle>
              <div className="bg-white/20 p-2 rounded-lg">
                <Users className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalChildren}</div>
              <p className="text-blue-100 text-xs mt-1">Profils actifs pour reconnaissance</p>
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
              <p className="text-green-100 text-xs mt-1">Traitement IA aujourd'hui</p>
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
              <p className="text-purple-100 text-xs mt-1">Via Bot +212719626942</p>
            </CardContent>
          </Card>
        </div>

        {/* Simplified User Tabs */}
        <Tabs defaultValue="children" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white shadow-lg border border-gray-200 p-1 rounded-xl">
            <TabsTrigger value="children" className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white rounded-lg">
              <Users className="h-4 w-4" />
              Gestion Enfants
            </TabsTrigger>
            <TabsTrigger value="photos" className="flex items-center gap-2 data-[state=active]:bg-green-500 data-[state=active]:text-white rounded-lg">
              <Camera className="h-4 w-4" />
              Photos & IA
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2 data-[state=active]:bg-purple-500 data-[state=active]:text-white rounded-lg">
              <MessageCircle className="h-4 w-4" />
              Historique
            </TabsTrigger>
          </TabsList>

          <TabsContent value="children">
            <ChildrenManager onStatsUpdate={setStats} />
          </TabsContent>

          <TabsContent value="photos">
            <DailyPhotos onStatsUpdate={setStats} />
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
