
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { MessageCircle, Bot, Send, Smartphone, Settings, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const WhatsAppSettings = () => {
  const { toast } = useToast();
  const [botStatus, setBotStatus] = useState(true);
  const [autoSend, setAutoSend] = useState(true);
  const [botConfig, setBotConfig] = useState({
    phoneNumber: "",
    apiKey: "",
    webhookUrl: "",
    messageTemplate: "Bonjour ! Voici une nouvelle photo de {childName} prise aujourd'hui à la crèche. 📸"
  });

  const handleTestBot = async () => {
    toast({
      title: "Test du bot en cours",
      description: "Envoi d'un message de test via WhatsApp...",
    });

    // Simulation du test
    setTimeout(() => {
      toast({
        title: "Test réussi",
        description: "Le bot WhatsApp fonctionne correctement",
      });
    }, 2000);
  };

  const handleSaveConfig = () => {
    toast({
      title: "Configuration sauvegardée",
      description: "Paramètres du bot WhatsApp mis à jour",
    });
  };

  const connectWebhook = async () => {
    toast({
      title: "Connexion webhook",
      description: "Configuration du webhook WhatsApp en cours...",
    });
  };

  return (
    <div className="space-y-6">
      {/* Bot Status */}
      <Card className="border-l-4 border-l-green-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-green-600" />
            État du Bot WhatsApp
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Bot Status</p>
                <p className="font-semibold text-green-700">Connecté</p>
              </div>
              <Badge className="bg-green-100 text-green-800">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                Actif
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Messages aujourd'hui</p>
                <p className="font-semibold text-blue-700">47</p>
              </div>
              <Send className="h-8 w-8 text-blue-500" />
            </div>
            
            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Taux de succès</p>
                <p className="font-semibold text-purple-700">98.5%</p>
              </div>
              <Zap className="h-8 w-8 text-purple-500" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* WhatsApp Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            Configuration WhatsApp
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="bot-status">Bot actif</Label>
              <p className="text-sm text-gray-500">Active/désactive l'envoi automatique de messages</p>
            </div>
            <Switch 
              id="bot-status"
              checked={botStatus} 
              onCheckedChange={setBotStatus}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="auto-send">Envoi automatique</Label>
              <p className="text-sm text-gray-500">Envoie les photos dès qu'elles sont analysées</p>
            </div>
            <Switch 
              id="auto-send"
              checked={autoSend} 
              onCheckedChange={setAutoSend}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Numéro de téléphone du bot</Label>
              <Input
                id="phone"
                placeholder="+33123456789"
                value={botConfig.phoneNumber}
                onChange={(e) => setBotConfig(prev => ({ 
                  ...prev, 
                  phoneNumber: e.target.value 
                }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="api-key">Clé API WhatsApp</Label>
              <Input
                id="api-key"
                placeholder="Votre clé API"
                type="password"
                value={botConfig.apiKey}
                onChange={(e) => setBotConfig(prev => ({ 
                  ...prev, 
                  apiKey: e.target.value 
                }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="webhook">URL Webhook</Label>
            <Input
              id="webhook"
              placeholder="https://your-webhook-url.com/whatsapp"
              value={botConfig.webhookUrl}
              onChange={(e) => setBotConfig(prev => ({ 
                ...prev, 
                webhookUrl: e.target.value 
              }))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Message Template */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Modèle de Message
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="template">Template de message</Label>
            <Textarea
              id="template"
              placeholder="Votre message personnalisé..."
              value={botConfig.messageTemplate}
              onChange={(e) => setBotConfig(prev => ({ 
                ...prev, 
                messageTemplate: e.target.value 
              }))}
              rows={4}
            />
            <p className="text-sm text-gray-500">
              Variables disponibles: {"{childName}"}, {"{date}"}, {"{time}"}, {"{crecheName}"}
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-2">Aperçu du message:</p>
            <p className="text-sm text-gray-600 italic">
              {botConfig.messageTemplate.replace("{childName}", "Emma")}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Integration Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Intégrations API
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button onClick={connectWebhook} variant="outline" className="w-full">
              Configurer Webhook
            </Button>
            <Button onClick={handleTestBot} variant="outline" className="w-full">
              Tester la Connexion
            </Button>
          </div>
          
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">APIs Supportées</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• WhatsApp Business API</li>
              <li>• Twilio WhatsApp</li>
              <li>• UltraMsg API</li>
              <li>• ChatAPI</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        <Button onClick={handleTestBot} variant="outline" className="flex items-center gap-2">
          <Send className="h-4 w-4" />
          Tester le Bot
        </Button>
        <Button onClick={handleSaveConfig} className="flex items-center gap-2">
          <Bot className="h-4 w-4" />
          Sauvegarder
        </Button>
      </div>
    </div>
  );
};
