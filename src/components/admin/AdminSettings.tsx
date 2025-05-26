
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { Settings, Bot, Brain, Database, Save, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface SystemSettings {
  faceRecognition: {
    threshold: number;
    autoSend: boolean;
    model: string;
  };
  telegram: {
    token: string;
    webhookUrl: string;
    autoRestart: boolean;
  };
  database: {
    mongoUrl: string;
    backupEnabled: boolean;
    backupInterval: number;
  };
  general: {
    maxImagesPerDay: number;
    logLevel: string;
    debugMode: boolean;
  };
}

export const AdminSettings = () => {
  const [settings, setSettings] = useState<SystemSettings>({
    faceRecognition: {
      threshold: 0.85,
      autoSend: true,
      model: "dlib"
    },
    telegram: {
      token: "8027350723:AAFqeG2zIm_hi3lUinA1tQC2VhggWIUG1eI",
      webhookUrl: "https://0b10-105-155-232-200.ngrok-free.app/",
      autoRestart: false
    },
    database: {
      mongoUrl: "mongodb://localhost:27017/",
      backupEnabled: true,
      backupInterval: 24
    },
    general: {
      maxImagesPerDay: 1000,
      logLevel: "INFO",
      debugMode: false
    }
  });

  const [botStatus, setBotStatus] = useState<'online' | 'offline' | 'restarting'>('online');
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      // Simulation de sauvegarde
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Paramètres sauvegardés",
        description: "Tous les paramètres ont été mis à jour avec succès"
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder les paramètres",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestartBot = async () => {
    setBotStatus('restarting');
    try {
      await new Promise(resolve => setTimeout(resolve, 3000));
      setBotStatus('online');
      
      toast({
        title: "Bot redémarré",
        description: "Le bot Telegram a été redémarré avec succès"
      });
    } catch (error) {
      setBotStatus('offline');
      toast({
        title: "Erreur",
        description: "Impossible de redémarrer le bot",
        variant: "destructive"
      });
    }
  };

  const handleBackupDatabase = async () => {
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Sauvegarde créée",
        description: "La base de données a été sauvegardée avec succès"
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de créer la sauvegarde",
        variant: "destructive"
      });
    }
  };

  const updateSettings = (section: keyof SystemSettings, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
  };

  return (
    <div className="space-y-6">
      {/* Statut du système */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            État du système
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Bot className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="font-medium">Bot Telegram</p>
                  <p className="text-sm text-gray-500">État actuel</p>
                </div>
              </div>
              <Badge variant={botStatus === 'online' ? 'default' : botStatus === 'offline' ? 'destructive' : 'secondary'}>
                {botStatus === 'online' ? 'En ligne' : botStatus === 'offline' ? 'Hors ligne' : 'Redémarrage...'}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Brain className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="font-medium">IA Reconnaissance</p>
                  <p className="text-sm text-gray-500">Modèle chargé</p>
                </div>
              </div>
              <Badge variant="default">Actif</Badge>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Database className="h-8 w-8 text-green-600" />
                <div>
                  <p className="font-medium">Base de données</p>
                  <p className="text-sm text-gray-500">MongoDB</p>
                </div>
              </div>
              <Badge variant="default">Connectée</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Paramètres de reconnaissance faciale */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Reconnaissance faciale
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label>Seuil de similarité: {settings.faceRecognition.threshold}</Label>
            <div className="mt-2">
              <Slider
                value={[settings.faceRecognition.threshold]}
                onValueChange={(value) => updateSettings('faceRecognition', 'threshold', value[0])}
                max={1}
                min={0.5}
                step={0.05}
                className="w-full"
              />
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Plus élevé = plus strict (moins de faux positifs)
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Envoi automatique des images</Label>
              <p className="text-sm text-gray-500">Envoyer automatiquement les photos identifiées</p>
            </div>
            <Switch
              checked={settings.faceRecognition.autoSend}
              onCheckedChange={(checked) => updateSettings('faceRecognition', 'autoSend', checked)}
            />
          </div>

          <div>
            <Label htmlFor="model">Modèle de reconnaissance</Label>
            <Input
              id="model"
              value={settings.faceRecognition.model}
              onChange={(e) => updateSettings('faceRecognition', 'model', e.target.value)}
              placeholder="dlib, opencv, custom"
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Paramètres Telegram */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            Configuration Telegram
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="token">Token du bot</Label>
            <Input
              id="token"
              type="password"
              value={settings.telegram.token}
              onChange={(e) => updateSettings('telegram', 'token', e.target.value)}
              placeholder="Bot token from @BotFather"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="webhook">URL Webhook</Label>
            <Input
              id="webhook"
              value={settings.telegram.webhookUrl}
              onChange={(e) => updateSettings('telegram', 'webhookUrl', e.target.value)}
              placeholder="https://yourserver.com/webhook"
              className="mt-1"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Redémarrage automatique</Label>
              <p className="text-sm text-gray-500">Redémarrer le bot en cas d'erreur</p>
            </div>
            <Switch
              checked={settings.telegram.autoRestart}
              onCheckedChange={(checked) => updateSettings('telegram', 'autoRestart', checked)}
            />
          </div>

          <Button 
            onClick={handleRestartBot}
            disabled={botStatus === 'restarting'}
            variant="outline"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            {botStatus === 'restarting' ? 'Redémarrage...' : 'Redémarrer le bot'}
          </Button>
        </CardContent>
      </Card>

      {/* Paramètres base de données */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Base de données
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="mongoUrl">URL MongoDB</Label>
            <Input
              id="mongoUrl"
              value={settings.database.mongoUrl}
              onChange={(e) => updateSettings('database', 'mongoUrl', e.target.value)}
              placeholder="mongodb://localhost:27017/"
              className="mt-1"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Sauvegarde automatique</Label>
              <p className="text-sm text-gray-500">Sauvegarde quotidienne de la base</p>
            </div>
            <Switch
              checked={settings.database.backupEnabled}
              onCheckedChange={(checked) => updateSettings('database', 'backupEnabled', checked)}
            />
          </div>

          <div>
            <Label>Intervalle de sauvegarde (heures): {settings.database.backupInterval}</Label>
            <div className="mt-2">
              <Slider
                value={[settings.database.backupInterval]}
                onValueChange={(value) => updateSettings('database', 'backupInterval', value[0])}
                max={168}
                min={1}
                step={1}
                className="w-full"
              />
            </div>
          </div>

          <Button onClick={handleBackupDatabase} variant="outline">
            <Database className="h-4 w-4 mr-2" />
            Créer une sauvegarde maintenant
          </Button>
        </CardContent>
      </Card>

      {/* Actions de sauvegarde */}
      <Card>
        <CardHeader>
          <CardTitle>Sauvegarder les modifications</CardTitle>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="w-full"
          >
            {isSaving ? (
              <>
                <Save className="h-4 w-4 mr-2 animate-spin" />
                Sauvegarde en cours...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Sauvegarder tous les paramètres
              </>
            )}
          </Button>
          <p className="text-sm text-gray-500 mt-2 text-center">
            Les modifications seront appliquées immédiatement
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
