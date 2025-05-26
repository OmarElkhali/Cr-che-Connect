
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Image, MessageCircle, Activity, TrendingUp, Bot, FileText, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService, SystemStats, LogEntry } from "@/services/apiService";
import { useToast } from "@/hooks/use-toast";

export const AdminDashboard = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Récupération des statistiques système
  const { data: stats, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ['stats'],
    queryFn: () => apiService.getStats(),
    refetchInterval: 30000, // Actualisation toutes les 30 secondes
  });

  // Récupération des logs récents
  const { data: logs, isLoading: logsLoading } = useQuery({
    queryKey: ['logs'],
    queryFn: () => apiService.getLogs(),
    select: (data) => data?.slice(0, 5) || [], // 5 derniers logs
  });

  // Mutation pour redémarrer le bot
  const restartBotMutation = useMutation({
    mutationFn: () => apiService.restartBot(),
    onSuccess: (data) => {
      toast({
        title: "Bot redémarré",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: "Impossible de redémarrer le bot",
        variant: "destructive",
      });
    },
  });

  // Test de connexion au backend
  const { data: connectionTest } = useQuery({
    queryKey: ['connection'],
    queryFn: () => apiService.testConnection(),
    refetchInterval: 60000, // Test toutes les minutes
  });

  if (statsError) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card className="p-6">
          <CardContent>
            <div className="text-center">
              <Bot className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Connexion échouée</h3>
              <p className="text-gray-600 mb-4">
                Impossible de se connecter au backend Python.
              </p>
              <p className="text-sm text-gray-500">
                Vérifiez que le serveur Flask est démarré sur http://localhost:5000
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Indicateur de connexion */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${connectionTest?.success ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-sm font-medium">
                {connectionTest?.success ? 'Backend connecté' : 'Backend déconnecté'}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => queryClient.invalidateQueries({ queryKey: ['connection', 'stats'] })}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Actualiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Cartes de statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Enfants enregistrés</p>
                <p className="text-2xl font-bold">
                  {statsLoading ? "..." : stats?.totalChildren || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-full">
                <Image className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Images traitées aujourd'hui</p>
                <p className="text-2xl font-bold">
                  {statsLoading ? "..." : stats?.imagesProcessedToday || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-full">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Taux de succès</p>
                <p className="text-2xl font-bold">
                  {statsLoading ? "..." : `${stats?.successRate || 0}%`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-full">
                <Bot className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Statut du Bot</p>
                <div className="flex items-center gap-2">
                  <Badge variant={stats?.botStatus === 'online' ? 'default' : 'destructive'}>
                    {statsLoading ? "..." : (stats?.botStatus === 'online' ? 'En ligne' : 'Hors ligne')}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activité récente */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Activité récente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {logsLoading ? (
              <div className="text-center py-4">
                <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
                <p className="text-gray-500">Chargement des logs...</p>
              </div>
            ) : logs && logs.length > 0 ? (
              logs.map((log: LogEntry, index: number) => (
                <div key={log._id || index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {log.childName ? log.childName.charAt(0) : '?'}
                    </div>
                    <div>
                      <p className="font-medium">{log.message}</p>
                      <p className="text-sm text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                    {log.status === 'success' ? 'Succès' : 'Échec'}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Aucune activité récente</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Actions rapides */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              className="h-16" 
              variant="outline"
              onClick={() => window.location.hash = '#children'}
            >
              <div className="text-center">
                <Users className="h-6 w-6 mx-auto mb-2" />
                <span>Gérer les enfants</span>
              </div>
            </Button>
            <Button 
              className="h-16" 
              variant="outline"
              onClick={() => window.location.hash = '#logs'}
            >
              <div className="text-center">
                <FileText className="h-6 w-6 mx-auto mb-2" />
                <span>Voir les logs</span>
              </div>
            </Button>
            <Button 
              className="h-16" 
              variant="outline"
              onClick={() => restartBotMutation.mutate()}
              disabled={restartBotMutation.isPending}
            >
              <div className="text-center">
                {restartBotMutation.isPending ? (
                  <RefreshCw className="h-6 w-6 mx-auto mb-2 animate-spin" />
                ) : (
                  <Bot className="h-6 w-6 mx-auto mb-2" />
                )}
                <span>Redémarrer le bot</span>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
