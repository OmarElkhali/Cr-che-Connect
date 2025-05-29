
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Play, Square, RefreshCw, Terminal, FileText, Database, Bot } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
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

  // Vérification du statut des services réels
  const { data: projectStatus, isLoading, refetch } = useQuery({
    queryKey: ['project-status'],
    queryFn: () => apiService.getProjectStatus(),
    refetchInterval: 10000,
    retry: false
  });

  // Test de connexion au backend
  const { data: backendStatus } = useQuery({
    queryKey: ['backend-status'],
    queryFn: () => apiService.testConnection(),
    refetchInterval: 10000,
    retry: false
  });

  useEffect(() => {
    if (projectStatus?.services) {
      setServices(prev => prev.map(service => {
        const serviceKey = service.name.toLowerCase().replace(/\s+/g, '').replace('flask', '').replace('react', '');
        const realStatus = projectStatus.services[serviceKey] || 
                          projectStatus.services[service.name.toLowerCase().replace(/\s+/g, '')] ||
                          service.status;
        
        return {
          ...service,
          status: realStatus
        };
      }));
    }
  }, [projectStatus]);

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

  const refreshStatus = () => {
    refetch();
    toast({
      title: "Statut actualisé",
      description: "Le statut des services a été mis à jour"
    });
  };

  const handleServiceAction = (serviceName: string, action: 'start' | 'stop' | 'restart') => {
    toast({
      title: `${action === 'start' ? 'Démarrage' : action === 'stop' ? 'Arrêt' : 'Redémarrage'}`,
      description: `${action === 'start' ? 'Démarrage' : action === 'stop' ? 'Arrêt' : 'Redémarrage'} de ${serviceName}...`,
      variant: "default"
    });
  };

  return (
    <div className="space-y-6">
      {/* Contrôles principaux */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Terminal className="h-5 w-5" />
            Gestionnaire de Projet - Statut Réel
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Button onClick={refreshStatus} className="flex-1">
              <RefreshCw className="h-4 w-4 mr-2" />
              Actualiser le statut
            </Button>
            <Button 
              onClick={() => handleServiceAction('Tous', 'restart')} 
              variant="outline" 
              className="flex-1"
            >
              <Play className="h-4 w-4 mr-2" />
              Redémarrer tous les services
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
          <CardTitle>État des Services (Temps Réel)</CardTitle>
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
                    onClick={() => handleServiceAction(service.name, 'restart')}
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
