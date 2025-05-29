
import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Upload, FolderOpen, Image, Trash2, Play, Pause } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { dailyPhotoProcessor } from "@/services/dailyPhotoProcessor";

interface PhotoFile {
  file: File;
  preview: string;
  name: string;
}

export const FolderUpload = () => {
  const [photos, setPhotos] = useState<PhotoFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedCount, setProcessedCount] = useState(0);
  const [currentProcessing, setCurrentProcessing] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const processFolderMutation = useMutation({
    mutationFn: async (photos: File[]) => {
      setIsProcessing(true);
      setProcessedCount(0);
      
      // Traitement avec suivi en temps réel
      const result = await dailyPhotoProcessor.processPhotoFolder(photos);
      return result;
    },
    onSuccess: (result) => {
      setIsProcessing(false);
      setPhotos([]);
      toast({
        title: "Traitement terminé",
        description: `${result.processedCount} photos traitées, ${result.sentCount} messages envoyés`
      });
    },
    onError: () => {
      setIsProcessing(false);
      toast({
        title: "Erreur",
        description: "Impossible de traiter le dossier",
        variant: "destructive"
      });
    }
  });

  const handleFolderSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      toast({
        title: "Aucune image trouvée",
        description: "Le dossier sélectionné ne contient pas d'images",
        variant: "destructive"
      });
      return;
    }

    const photoFiles: PhotoFile[] = imageFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name
    }));

    setPhotos(photoFiles);
    
    toast({
      title: "Dossier chargé",
      description: `${imageFiles.length} photos sélectionnées pour traitement`
    });
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => {
      const newPhotos = [...prev];
      URL.revokeObjectURL(newPhotos[index].preview);
      newPhotos.splice(index, 1);
      return newPhotos;
    });
  };

  const handleProcessFolder = async () => {
    if (photos.length === 0) {
      toast({
        title: "Aucune photo",
        description: "Veuillez sélectionner un dossier contenant des photos",
        variant: "destructive"
      });
      return;
    }

    const photoFiles = photos.map(p => p.file);
    processFolderMutation.mutate(photoFiles);
  };

  const clearFolder = () => {
    photos.forEach(photo => URL.revokeObjectURL(photo.preview));
    setPhotos([]);
    setProcessedCount(0);
    setCurrentProcessing("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FolderOpen className="h-5 w-5" />
          Upload Dossier Photos du Jour
        </CardTitle>
        <p className="text-sm text-gray-600">
          Sélectionnez un dossier contenant les photos du jour. 
          Chaque photo sera traitée individuellement par l'IA et envoyée aux parents concernés.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        
        <div>
          <Label>Sélectionner le dossier photos du jour</Label>
          <div className="mt-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleFolderSelect}
              style={{ display: 'none' }}
              {...({ webkitdirectory: "", directory: "" } as any)}
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="w-full"
              disabled={isProcessing}
            >
              <Upload className="h-4 w-4 mr-2" />
              Choisir le dossier du jour
            </Button>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Sélectionnez le dossier contenant toutes les photos prises aujourd'hui
          </p>
        </div>

        {photos.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Photos du dossier ({photos.length})</Label>
              <Button
                onClick={clearFolder}
                variant="outline"
                size="sm"
                disabled={isProcessing}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Vider
              </Button>
            </div>
            <div className="grid grid-cols-6 gap-2 max-h-64 overflow-y-auto border rounded-lg p-2">
              {photos.map((photo, index) => (
                <div key={index} className="relative group">
                  <img
                    src={photo.preview}
                    alt={photo.name}
                    className="w-full h-16 object-cover rounded border"
                  />
                  {!isProcessing && (
                    <Button
                      size="sm"
                      variant="destructive"
                      className="absolute -top-1 -right-1 h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removePhoto(index)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b truncate">
                    {photo.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {isProcessing && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-blue-700">
                Traitement en cours...
              </span>
            </div>
            <div className="text-sm text-blue-600">
              Photos traitées: {processedCount} / {photos.length}
            </div>
            {currentProcessing && (
              <div className="text-xs text-blue-500 mt-1">
                En cours: {currentProcessing}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3">
          <Button 
            onClick={handleProcessFolder} 
            disabled={photos.length === 0 || isProcessing}
            className="flex-1"
          >
            {isProcessing ? (
              <>
                <Pause className="h-4 w-4 mr-2" />
                Traitement en cours...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Traiter le dossier ({photos.length} photos)
              </>
            )}
          </Button>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-sm mb-2">Comment ça marche :</h4>
          <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
            <li>Sélectionnez le dossier contenant toutes les photos du jour</li>
            <li>L'IA analyse chaque photo individuellement</li>
            <li>Les visages sont reconnus et associés aux enfants</li>
            <li>Chaque photo est envoyée automatiquement au parent concerné</li>
            <li>Le traitement se fait photo par photo pour éviter la surcharge</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
};
