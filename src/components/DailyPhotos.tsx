
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Upload, Send, Camera, CheckCircle, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { realCrecheService } from "@/services/realCrecheService";

interface Photo {
  id: string;
  url: string;
  uploadedAt: string;
  detectedChildren: Array<{
    childName: string;
    confidence: number;
  }>;
  status: 'uploaded' | 'processing' | 'sent';
}

interface DailyPhotosProps {
  onStatsUpdate: (stats: any) => void;
}

export const DailyPhotos = ({ onStatsUpdate }: DailyPhotosProps) => {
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

  const processPhoto = async (photoId: string) => {
    const photo = photos.find(p => p.id === photoId);
    if (!photo) return;

    setPhotos(prev => prev.map(p => 
      p.id === photoId ? { ...p, status: 'processing' } : p
    ));

    try {
      console.log('🚀 Traitement photo avec IA réelle...');
      
      // Créer un File object à partir de l'URL base64
      const response = await fetch(photo.url);
      const blob = await response.blob();
      const file = new File([blob], `photo_${photoId}.jpg`, { type: 'image/jpeg' });

      // Traitement avec le service réel
      const result = await realCrecheService.processPhotos([file]);
      
      console.log('✅ Résultat traitement:', result);

      if (result.success && result.detectedChildren.length > 0) {
        setPhotos(prev => prev.map(p => 
          p.id === photoId 
            ? { 
                ...p, 
                detectedChildren: result.detectedChildren,
                status: 'sent' 
              }
            : p
        ));

        // Mettre à jour les stats
        onStatsUpdate((prev: any) => ({
          ...prev,
          photosToday: prev.photosToday + 1,
          messagesSent: prev.messagesSent + result.messagesSent
        }));

        toast({
          title: "Photo traitée avec succès",
          description: `${result.detectedChildren.length} enfant(s) détecté(s), ${result.messagesSent} message(s) envoyé(s) via +212719626942`
        });
      } else {
        setPhotos(prev => prev.map(p => 
          p.id === photoId ? { ...p, status: 'uploaded' } : p
        ));
        
        toast({
          title: "Aucun enfant détecté",
          description: result.errors.join(', ') || "Aucun visage reconnu dans cette photo",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Erreur traitement photo:', error);
      setPhotos(prev => prev.map(p => 
        p.id === photoId ? { ...p, status: 'uploaded' } : p
      ));
      
      toast({
        title: "Erreur de traitement",
        description: "Impossible de traiter la photo. Vérifiez la configuration.",
        variant: "destructive"
      });
    }
  };

  const processAllPhotos = async () => {
    setIsProcessing(true);
    const uploadedPhotos = photos.filter(p => p.status === 'uploaded');
    
    if (uploadedPhotos.length === 0) {
      toast({
        title: "Aucune photo à traiter",
        description: "Veuillez d'abord télécharger des photos"
      });
      setIsProcessing(false);
      return;
    }

    try {
      console.log('🚀 Traitement de toutes les photos...');
      
      // Convertir toutes les photos en File objects
      const files = await Promise.all(
        uploadedPhotos.map(async (photo) => {
          const response = await fetch(photo.url);
          const blob = await response.blob();
          return new File([blob], `photo_${photo.id}.jpg`, { type: 'image/jpeg' });
        })
      );

      // Traitement avec le service réel
      const result = await realCrecheService.processPhotos(files);
      
      console.log('✅ Résultat traitement global:', result);

      if (result.success) {
        // Mettre à jour toutes les photos traitées
        setPhotos(prev => prev.map(photo => {
          if (photo.status === 'uploaded') {
            return {
              ...photo,
              detectedChildren: result.detectedChildren,
              status: 'sent'
            };
          }
          return photo;
        }));

        // Mettre à jour les stats
        onStatsUpdate((prev: any) => ({
          ...prev,
          photosToday: prev.photosToday + result.processedPhotos,
          messagesSent: prev.messagesSent + result.messagesSent
        }));

        toast({
          title: "Traitement terminé",
          description: `${result.processedPhotos} photos traitées, ${result.messagesSent} messages envoyés via Bot +212719626942`
        });
      } else {
        toast({
          title: "Erreur de traitement",
          description: result.errors.join(', '),
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Erreur traitement global:', error);
      toast({
        title: "Erreur système",
        description: "Impossible de traiter les photos",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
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
      case 'processing': return 'Traitement IA...';
      case 'sent': return 'Envoyée via Bot';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              Photos du Jour - Traitement IA Réel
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
                Traiter Toutes (IA + Bot)
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {photos.length === 0 ? (
            <div className="text-center py-8">
              <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucune photo téléchargée aujourd'hui</p>
              <p className="text-sm text-gray-400">Les photos seront analysées par IA et envoyées via Bot +212719626942</p>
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
                          <p className="text-sm font-medium">Enfants détectés par IA :</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {photo.detectedChildren.map((child, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {child.childName} ({child.confidence}%)
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {photo.status === 'uploaded' && (
                        <Button 
                          size="sm" 
                          onClick={() => processPhoto(photo.id)}
                          className="w-full mt-2"
                        >
                          <Send className="h-4 w-4 mr-2" />
                          Traiter avec IA
                        </Button>
                      )}

                      {photo.status === 'sent' && (
                        <div className="flex items-center gap-2 text-green-600 mt-2">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm">Envoyé via Bot +212719626942</span>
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
