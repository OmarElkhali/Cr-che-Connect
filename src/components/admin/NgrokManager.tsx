
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Globe, Copy, RefreshCw, ExternalLink, CheckCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiService } from "@/services/apiService";

export const NgrokManager = () => {
  const [lastWebhookUpdate, setLastWebhookUpdate] = useState<string | null>(null);
  const { toast } = useToast();

  // Vérification du statut ngrok en temps réel
  const { data: ngrokStatus, isLoading, refetch } = useQuery({
    queryKey: ['ngrok-status'],
    queryFn: () => apiService.getNgrokStatus(),
    refetchInterval: 5000, // Vérifier toutes les 5 secondes
    retry: false
  });

  useEffect(() => {
    if (ngrokStatus?.success && ngrokStatus.url) {
      const currentTime = new Date().toLocaleTimeString();
      if (lastWebhookUpdate !== ngrokStatus.url) {
        setLastWebhookUpdate(ngrokStatus.url);
        if (lastWebhookUpdate) { // Pas de notification au premier chargement
          toast({
            title: "Webhook mis à jour automatiquement",
            description: `Nouvelle URL: ${ngrokStatus.url}`,
            duration: 5000
          });
        }
      }
    }
  }, [ngrokStatus, lastWebhookUpdate, toast]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copié",
      description: "URL copiée dans le presse-papiers",
      duration: 2000
    });
  };

  const openNgrokDashboard = () => {
    window.open('http://localhost:4040', '_blank');
  };

  const manualRefresh = () => {
    refetch();
    toast({
      title: "Actualisation",
      description: "Vérification du statut ngrok..."
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="h-5 w-5" />
          Gestionnaire Ngrok - Auto-Webhook
          <Badge variant={ngrokStatus?.success ? 'default' : 'secondary'}>
            {ngrokStatus?.success ? 'Actif' : 'Inactif'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={manualRefresh}
            disabled={isLoading}
            className="flex-1"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Actualiser le statut
          </Button>
          
          <Button
            variant="outline"
            onClick={openNgrokDashboard}
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Dashboard Ngrok
          </Button>
        </div>

        {/* Statut ngrok */}
        <div className={`p-4 rounded-lg border ${ngrokStatus?.success ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
          <div className="flex items-center gap-2 mb-2">
            <div className={`h-3 w-3 rounded-full ${ngrokStatus?.success ? 'bg-green-500' : 'bg-gray-400'}`}></div>
            <span className="font-medium">
              {ngrokStatus?.success ? 'Ngrok Connecté' : 'Ngrok Déconnecté'}
            </span>
          </div>
          
          {isLoading ? (
            <p className="text-sm text-gray-600">Vérification en cours...</p>
          ) : (
            <p className="text-sm text-gray-600">
              {ngrokStatus?.success 
                ? "Auto-mise à jour du webhook activée" 
                : ngrokStatus?.message || "Ngrok non disponible"}
            </p>
          )}
        </div>

        {/* URLs actives */}
        {ngrokStatus?.success && ngrokStatus.url && (
          <div className="space-y-4 p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="font-medium text-green-800">Webhook configuré automatiquement</span>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL Publique Ngrok
                </label>
                <div className="flex gap-2">
                  <input
                    value={ngrokStatus.url}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-white font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(ngrokStatus.url)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(ngrokStatus.url, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL Webhook Telegram (Auto-configurée)
                </label>
                <div className="flex gap-2">
                  <input
                    value={ngrokStatus.webhook}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-white font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(ngrokStatus.webhook)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-green-700 mt-1">
                  ✅ Cette URL est automatiquement configurée sur votre bot Telegram
                </p>
              </div>
            </div>

            {lastWebhookUpdate && (
              <div className="text-xs text-green-600 border-t border-green-200 pt-2">
                Dernière mise à jour automatique: {new Date().toLocaleString()}
              </div>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="text-sm text-gray-600 space-y-2 p-4 bg-blue-50 rounded-lg">
          <p><strong>Fonctionnement automatique :</strong></p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Le système surveille ngrok toutes les 5 secondes</li>
            <li>Quand une nouvelle URL ngrok est détectée, le webhook Telegram est automatiquement mis à jour</li>
            <li>Aucune intervention manuelle requise</li>
            <li>Les notifications vous informent des changements d'URL</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
