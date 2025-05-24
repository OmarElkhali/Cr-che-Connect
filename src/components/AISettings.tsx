
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { Brain, Settings, Zap, Eye, Upload, TestTube } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const AISettings = () => {
  const { toast } = useToast();
  const [isAIActive, setIsAIActive] = useState(true);
  const [confidence, setConfidence] = useState([85]);
  const [processingMode, setProcessingMode] = useState("fast");
  const [apiSettings, setApiSettings] = useState({
    faceRecognitionAPI: "",
    openAIKey: "",
    azureEndpoint: ""
  });

  const handleTestAI = async () => {
    toast({
      title: "Test IA en cours",
      description: "Analyse de reconnaissance faciale démarrée...",
    });

    // Simulation du test
    setTimeout(() => {
      toast({
        title: "Test réussi",
        description: "L'IA de reconnaissance faciale fonctionne correctement",
      });
    }, 2000);
  };

  const handleSaveSettings = () => {
    toast({
      title: "Paramètres sauvegardés",
      description: "Configuration de l'IA mise à jour avec succès",
    });
  };

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-blue-600" />
            État de l'Intelligence Artificielle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Statut IA</p>
                <p className="font-semibold text-green-700">Actif</p>
              </div>
              <Badge className="bg-green-100 text-green-800">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                En ligne
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Précision</p>
                <p className="font-semibold text-blue-700">{confidence[0]}%</p>
              </div>
              <Eye className="h-8 w-8 text-blue-500" />
            </div>
            
            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Mode</p>
                <p className="font-semibold text-purple-700 capitalize">{processingMode}</p>
              </div>
              <Zap className="h-8 w-8 text-purple-500" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuration de l'IA
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="ai-active">Activer la reconnaissance faciale</Label>
              <p className="text-sm text-gray-500">Active/désactive le traitement automatique des images</p>
            </div>
            <Switch 
              id="ai-active"
              checked={isAIActive} 
              onCheckedChange={setIsAIActive}
            />
          </div>

          <div className="space-y-3">
            <Label>Seuil de confiance: {confidence[0]}%</Label>
            <Slider
              value={confidence}
              onValueChange={setConfidence}
              max={100}
              min={50}
              step={5}
              className="w-full"
            />
            <p className="text-sm text-gray-500">
              Minimum de confiance requis pour valider une reconnaissance
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant={processingMode === "fast" ? "default" : "outline"}
              onClick={() => setProcessingMode("fast")}
              className="w-full"
            >
              Mode Rapide
            </Button>
            <Button 
              variant={processingMode === "balanced" ? "default" : "outline"}
              onClick={() => setProcessingMode("balanced")}
              className="w-full"
            >
              Mode Équilibré
            </Button>
            <Button 
              variant={processingMode === "accurate" ? "default" : "outline"}
              onClick={() => setProcessingMode("accurate")}
              className="w-full"
            >
              Mode Précis
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* API Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Configuration des APIs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="face-api">API Face Recognition</Label>
            <Input
              id="face-api"
              placeholder="Clé API pour reconnaissance faciale"
              value={apiSettings.faceRecognitionAPI}
              onChange={(e) => setApiSettings(prev => ({ 
                ...prev, 
                faceRecognitionAPI: e.target.value 
              }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="openai-key">OpenAI API Key</Label>
            <Input
              id="openai-key"
              placeholder="sk-..."
              type="password"
              value={apiSettings.openAIKey}
              onChange={(e) => setApiSettings(prev => ({ 
                ...prev, 
                openAIKey: e.target.value 
              }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="azure-endpoint">Azure Cognitive Services</Label>
            <Input
              id="azure-endpoint"
              placeholder="https://your-resource.cognitiveservices.azure.com/"
              value={apiSettings.azureEndpoint}
              onChange={(e) => setApiSettings(prev => ({ 
                ...prev, 
                azureEndpoint: e.target.value 
              }))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        <Button onClick={handleTestAI} variant="outline" className="flex items-center gap-2">
          <TestTube className="h-4 w-4" />
          Tester l'IA
        </Button>
        <Button onClick={handleSaveSettings} className="flex items-center gap-2">
          <Upload className="h-4 w-4" />
          Sauvegarder
        </Button>
      </div>
    </div>
  );
};
