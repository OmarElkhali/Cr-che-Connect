
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Upload, Send, Camera, CheckCircle, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Photo {
  id: string;
  url: string;
  uploadedAt: string;
  detectedChildren: string[];
  status: 'uploaded' | 'processing' | 'sent';
}

export const DailyPhotos = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const photo: Photo = {
          id: Date.now().toString() + Math.random(),
          url: e.target?.result as string,
          uploadedAt: new Date().toISOString(),
          detectedChildren: [],
          status: 'uploaded'
        };
        setPhotos(prev => [...prev, photo]);
      };
      reader.readAsDataURL(file);
    });

    toast({
      title: "Photos ajoutées",
      description: `${files.length} photo(s) téléchargée(s) avec succès`
    });
  };

  const simulateFaceRecognition = async (photoId: string) => {
    // Simulation de la reconnaissance faciale
    const children = ["Emma Dupont", "Lucas Martin", "Chloé Bernard", "Noah Petit"];
    const randomChildren = children.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 3) + 1);
    
    setPhotos(prev => prev.map(photo => 
      photo.id === photoId 
        ? { ...photo, status: 'processing' }
        : photo
    ));

    // Simulation du délai de traitement
    await new Promise(resolve => setTimeout(resolve, 2000));

    setPhotos(prev => prev.map(photo => 
      photo.id === photoId 
        ? { ...photo, detectedChildren: randomChildren, status: 'sent' }
        : photo
    ));

    toast({
      title: "Reconnaissance terminée",
      description: `${randomChildren.length} enfant(s) détecté(s) et photos envoyées aux parents`
    });
  };

  const processAllPhotos = async () => {
    setIsProcessing(true);
    const uploadedPhotos = photos.filter(p => p.status === 'uploaded');
    
    for (const photo of uploadedPhotos) {
      await simulateFaceRecognition(photo.id);
    }
    
    setIsProcessing(false);
    toast({
      title: "Traitement terminé",
      description: "Toutes les photos ont été traitées et envoyées"
    });
  };

  const getStatusColor = (status: Photo['status']) => {
    switch (status) {
      case 'uploaded': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'sent': return 'bg-green-100 text-green-800';
    }
  };

  const getStatusText = (status: Photo['status']) => {
    switch (status) {
      case 'uploaded': return 'En attente';
      case 'processing': return 'Traitement...';
      case 'sent': return 'Envoyée';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              Photos du Jour
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <label className="cursor-pointer">
                  <Upload className="h-4 w-4 mr-2" />
                  Télécharger Photos
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </Button>
              <Button 
                onClick={processAllPhotos}
                disabled={isProcessing || photos.filter(p => p.status === 'uploaded').length === 0}
                className="bg-green-600 hover:bg-green-700"
              >
                {isProcessing ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Send className="h-4 w-4 mr-2" />
                )}
                Traiter Toutes
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {photos.length === 0 ? (
            <div className="text-center py-8">
              <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucune photo téléchargée aujourd'hui</p>
              <p className="text-sm text-gray-400">Commencez par télécharger les photos de la journée</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {photos.map((photo) => (
                <Card key={photo.id} className="overflow-hidden">
                  <div className="relative">
                    <img
                      src={photo.url}
                      alt="Photo de la journée"
                      className="w-full h-48 object-cover"
                    />
                    <Badge className={`absolute top-2 right-2 ${getStatusColor(photo.status)}`}>
                      {getStatusText(photo.status)}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">
                        Téléchargée à {new Date(photo.uploadedAt).toLocaleTimeString()}
                      </p>
                      
                      {photo.detectedChildren.length > 0 && (
                        <div>
                          <p className="text-sm font-medium">Enfants détectés :</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {photo.detectedChildren.map((child, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {child}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {photo.status === 'uploaded' && (
                        <Button 
                          size="sm" 
                          onClick={() => simulateFaceRecognition(photo.id)}
                          className="w-full mt-2"
                        >
                          <Send className="h-4 w-4 mr-2" />
                          Traiter cette photo
                        </Button>
                      )}

                      {photo.status === 'sent' && (
                        <div className="flex items-center gap-2 text-green-600 mt-2">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm">Envoyée aux parents</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
