
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Play, Square, RefreshCw, Terminal, FileText, Database, Bot } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiService } from "@/services/apiService";

interface ServiceStatus {
  name: string;
  status: 'running' | 'stopped' | 'error';
  port?: number;
  description: string;
}

export const ProjectManager = () => {
  const [services, setServices] = useState<ServiceStatus[]>([
    {
      name: 'Backend Flask',
      status: 'stopped',
      port: 5000,
      description: 'Serveur Python Flask avec reconnaissance faciale'
    },
    {
      name: 'MongoDB',
      status: 'stopped',
      port: 27017,
      description: 'Base de données MongoDB'
    },
    {
      name: 'Bot Telegram',
      status: 'stopped',
      description: 'Bot Telegram pour reconnaissance faciale'
    },
    {
      name: 'Frontend React',
      status: 'running',
      port: 3000,
      description: 'Interface d\'administration React'
    }
  ]);
  
  const { toast } = useToast();

  // Test de connexion au backend
  const { data: backendStatus, isLoading } = useQuery({
    queryKey: ['backend-status'],
    queryFn: () => apiService.testConnection(),
    refetchInterval: 10000,
    retry: false
  });

  // Mutation pour redémarrer le bot
  const restartBotMutation = useMutation({
    mutationFn: () => apiService.restartBot(),
    onSuccess: (data) => {
      toast({
        title: data.success ? "Bot redémarré" : "Erreur",
        description: data.message,
        variant: data.success ? "default" : "destructive"
      });
      updateServiceStatus('Bot Telegram', data.success ? 'running' : 'error');
    }
  });

  const updateServiceStatus = (serviceName: string, status: ServiceStatus['status']) => {
    setServices(prev => prev.map(service => 
      service.name === serviceName ? { ...service, status } : service
    ));
  };

  const getStatusBadge = (status: ServiceStatus['status']) => {
    const variants = {
      running: { variant: 'default' as const, label: 'En cours' },
      stopped: { variant: 'secondary' as const, label: 'Arrêté' },
      error: { variant: 'destructive' as const, label: 'Erreur' }
    };
    
    const config = variants[status];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getServiceIcon = (serviceName: string) => {
    switch (serviceName) {
      case 'Backend Flask':
        return <Terminal className="h-5 w-5 text-green-600" />;
      case 'MongoDB':
        return <Database className="h-5 w-5 text-blue-600" />;
      case 'Bot Telegram':
        return <Bot className="h-5 w-5 text-purple-600" />;
      case 'Frontend React':
        return <RefreshCw className="h-5 w-5 text-orange-600" />;
      default:
        return <Terminal className="h-5 w-5" />;
    }
  };

  const startAllServices = async () => {
    toast({
      title: "Démarrage des services",
      description: "Démarrage de tous les services du projet..."
    });

    // Simulation du démarrage des services
    const serviceOrder = ['MongoDB', 'Backend Flask', 'Bot Telegram'];
    
    for (const serviceName of serviceOrder) {
      updateServiceStatus(serviceName, 'running');
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    toast({
      title: "Services démarrés",
      description: "Tous les services sont maintenant en cours d'exécution"
    });
  };

  const stopAllServices = async () => {
    toast({
      title: "Arrêt des services",
      description: "Arrêt de tous les services du projet..."
    });

    // Simulation de l'arrêt des services
    const serviceOrder = ['Bot Telegram', 'Backend Flask', 'MongoDB'];
    
    for (const serviceName of serviceOrder) {
      updateServiceStatus(serviceName, 'stopped');
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    toast({
      title: "Services arrêtés",
      description: "Tous les services ont été arrêtés"
    });
  };

  const restartService = async (serviceName: string) => {
    updateServiceStatus(serviceName, 'stopped');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (serviceName === 'Bot Telegram') {
      restartBotMutation.mutate();
    } else {
      updateServiceStatus(serviceName, 'running');
      toast({
        title: "Service redémarré",
        description: `${serviceName} a été redémarré avec succès`
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Contrôles principaux */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Terminal className="h-5 w-5" />
            Gestionnaire de Projet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Button onClick={startAllServices} className="flex-1">
              <Play className="h-4 w-4 mr-2" />
              Démarrer tous les services
            </Button>
            <Button onClick={stopAllServices} variant="destructive" className="flex-1">
              <Square className="h-4 w-4 mr-2" />
              Arrêter tous les services
            </Button>
          </div>

          {/* Statut de connexion au backend */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="h-5 w-5" />
                <span className="font-medium">Connexion Backend</span>
              </div>
              {isLoading ? (
                <Badge variant="secondary">Test...</Badge>
              ) : (
                <Badge variant={backendStatus?.success ? 'default' : 'destructive'}>
                  {backendStatus?.success ? 'Connecté' : 'Déconnecté'}
                </Badge>
              )}
            </div>
            {backendStatus && (
              <p className="text-sm text-gray-600 mt-2">{backendStatus.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* État des services */}
      <Card>
        <CardHeader>
          <CardTitle>État des Services</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {services.map((service) => (
              <div key={service.name} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getServiceIcon(service.name)}
                  <div>
                    <h4 className="font-medium">{service.name}</h4>
                    <p className="text-sm text-gray-600">{service.description}</p>
                    {service.port && (
                      <p className="text-xs text-gray-500">Port: {service.port}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {getStatusBadge(service.status)}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => restartService(service.name)}
                    disabled={restartBotMutation.isPending && service.name === 'Bot Telegram'}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Scripts de build et test */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Scripts Build & Test
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button variant="outline" className="h-auto p-4 flex-col gap-2">
              <Terminal className="h-6 w-6" />
              <span className="font-medium">Build Frontend</span>
              <span className="text-sm text-gray-600">npm run build</span>
            </Button>
            
            <Button variant="outline" className="h-auto p-4 flex-col gap-2">
              <Terminal className="h-6 w-6" />
              <span className="font-medium">Test Backend</span>
              <span className="text-sm text-gray-600">python -m pytest</span>
            </Button>
            
            <Button variant="outline" className="h-auto p-4 flex-col gap-2">
              <Database className="h-6 w-6" />
              <span className="font-medium">Setup Database</span>
              <span className="text-sm text-gray-600">python setup_database.py</span>
            </Button>
            
            <Button variant="outline" className="h-auto p-4 flex-col gap-2">
              <Bot className="h-6 w-6" />
              <span className="font-medium">Test Bot</span>
              <span className="text-sm text-gray-600">Test Telegram Bot</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
