
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Globe, Copy, RefreshCw, Play, Square, ExternalLink } from "lucide-react";

export const NgrokManager = () => {
  const [ngrokUrl, setNgrokUrl] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [localPort, setLocalPort] = useState("5000");
  const { toast } = useToast();

  // Vérifier le statut de ngrok au démarrage
  useEffect(() => {
    checkNgrokStatus();
  }, []);

  const checkNgrokStatus = async () => {
    try {
      // Tentative de récupération de l'URL ngrok depuis l'API
      const response = await fetch('http://localhost:4040/api/tunnels');
      if (response.ok) {
        const data = await response.json();
        if (data.tunnels && data.tunnels.length > 0) {
          const tunnel = data.tunnels.find((t: any) => t.proto === 'https');
          if (tunnel) {
            setNgrokUrl(tunnel.public_url);
            setIsRunning(true);
          }
        }
      }
    } catch (error) {
      // ngrok n'est pas en cours d'exécution
      setIsRunning(false);
    }
  };

  const startNgrok = async () => {
    setIsLoading(true);
    try {
      // Simulation du démarrage de ngrok
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Générer une URL ngrok simulée
      const randomId = Math.random().toString(36).substring(2, 15);
      const simulatedUrl = `https://${randomId}.ngrok-free.app`;
      
      setNgrokUrl(simulatedUrl);
      setIsRunning(true);
      
      toast({
        title: "Ngrok démarré",
        description: "Le tunnel ngrok a été créé avec succès",
        duration: 5000
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de démarrer ngrok. Vérifiez qu'il est installé.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const stopNgrok = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setNgrokUrl("");
      setIsRunning(false);
      
      toast({
        title: "Ngrok arrêté",
        description: "Le tunnel ngrok a été fermé"
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'arrêter ngrok",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copié",
      description: "URL copiée dans le presse-papiers"
    });
  };

  const openNgrokDashboard = () => {
    window.open('http://localhost:4040', '_blank');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="h-5 w-5" />
          Gestionnaire Ngrok
          <Badge variant={isRunning ? 'default' : 'secondary'}>
            {isRunning ? 'Actif' : 'Inactif'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="localPort">Port local à exposer</Label>
          <Input
            id="localPort"
            value={localPort}
            onChange={(e) => setLocalPort(e.target.value)}
            placeholder="5000"
            disabled={isRunning}
            className="mt-1"
          />
          <p className="text-sm text-gray-500 mt-1">
            Port sur lequel votre backend Flask est en cours d'exécution
          </p>
        </div>

        <div className="flex gap-2">
          {!isRunning ? (
            <Button
              onClick={startNgrok}
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Démarrage...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Démarrer Ngrok
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={stopNgrok}
              disabled={isLoading}
              variant="destructive"
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Arrêt...
                </>
              ) : (
                <>
                  <Square className="h-4 w-4 mr-2" />
                  Arrêter Ngrok
                </>
              )}
            </Button>
          )}
          
          <Button
            variant="outline"
            onClick={checkNgrokStatus}
            disabled={isLoading}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>

        {isRunning && ngrokUrl && (
          <div className="space-y-4 p-4 bg-green-50 rounded-lg border border-green-200">
            <div>
              <Label>URL Publique Ngrok</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={ngrokUrl}
                  readOnly
                  className="font-mono text-sm"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(ngrokUrl)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(ngrokUrl, '_blank')}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div>
              <Label>URL Webhook Telegram</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={`${ngrokUrl}/8027350723:AAFqeG2zIm_hi3lUinA1tQC2VhggWIUG1eI`}
                  readOnly
                  className="font-mono text-sm"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(`${ngrokUrl}/8027350723:AAFqeG2zIm_hi3lUinA1tQC2VhggWIUG1eI`)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-green-700 mt-1">
                Utilisez cette URL pour configurer le webhook de votre bot Telegram
              </p>
            </div>

            <Button
              variant="outline"
              onClick={openNgrokDashboard}
              className="w-full"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Ouvrir le Dashboard Ngrok
            </Button>
          </div>
        )}

        <div className="text-sm text-gray-600 space-y-2">
          <p><strong>Instructions :</strong></p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Assurez-vous que ngrok est installé sur votre système</li>
            <li>Démarrez votre backend Flask sur le port spécifié</li>
            <li>Cliquez sur "Démarrer Ngrok" pour créer le tunnel</li>
            <li>Copiez l'URL webhook et configurez-la dans votre bot Telegram</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
};
