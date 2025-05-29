
import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Upload, FolderOpen, Image, Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService } from "@/services/apiService";

interface PhotoFile {
  file: File;
  preview: string;
  name: string;
}

export const FolderUpload = () => {
  const [childName, setChildName] = useState("");
  const [chatId, setChatId] = useState("");
  const [photos, setPhotos] = useState<PhotoFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addChildMutation = useMutation({
    mutationFn: (formData: FormData) => apiService.addChild(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['children'] });
      setChildName("");
      setChatId("");
      setPhotos([]);
      toast({
        title: "Dossier uploadé avec succès",
        description: `${photos.length} photos ajoutées pour ${childName}`
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible d'uploader le dossier",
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

    // Si pas de nom d'enfant, essayer d'extraire du nom du premier fichier
    if (!childName && imageFiles.length > 0) {
      const firstFileName = imageFiles[0].name;
      const extractedName = firstFileName.split('_')[0] || firstFileName.split('.')[0];
      setChildName(extractedName);
    }

    const photoFiles: PhotoFile[] = imageFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name
    }));

    setPhotos(prev => [...prev, ...photoFiles]);
    
    toast({
      title: "Photos ajoutées",
      description: `${imageFiles.length} photos sélectionnées`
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

  const handleSubmit = async () => {
    if (!childName || !chatId || photos.length === 0) {
      toast({
        title: "Données manquantes",
        description: "Veuillez remplir tous les champs et ajouter au moins une photo",
        variant: "destructive"
      });
      return;
    }

    const formData = new FormData();
    formData.append('nom_enfant', childName);
    formData.append('chat_id', chatId);
    
    photos.forEach(photo => {
      formData.append('photos', photo.file);
    });

    addChildMutation.mutate(formData);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FolderOpen className="h-5 w-5" />
          Upload de Dossier Photos
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="childName">Nom de l'enfant</Label>
            <Input
              id="childName"
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              placeholder="Prénom Nom"
            />
          </div>
          
          <div>
            <Label htmlFor="chatId">Chat ID Telegram</Label>
            <Input
              id="chatId"
              value={chatId}
              onChange={(e) => setChatId(e.target.value)}
              placeholder="123456789"
            />
          </div>
        </div>

        <div>
          <Label>Sélectionner un dossier de photos</Label>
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
            >
              <Upload className="h-4 w-4 mr-2" />
              Choisir un dossier
            </Button>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Sélectionnez un dossier contenant les photos de l'enfant
          </p>
        </div>

        {photos.length > 0 && (
          <div>
            <Label>Photos sélectionnées ({photos.length})</Label>
            <div className="grid grid-cols-4 gap-2 mt-2 max-h-64 overflow-y-auto">
              {photos.map((photo, index) => (
                <div key={index} className="relative group">
                  <img
                    src={photo.preview}
                    alt={photo.name}
                    className="w-full h-20 object-cover rounded border"
                  />
                  <Button
                    size="sm"
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removePhoto(index)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b truncate">
                    {photo.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <Button 
          onClick={handleSubmit} 
          disabled={addChildMutation.isPending || photos.length === 0}
          className="w-full"
        >
          {addChildMutation.isPending ? (
            <>
              <Upload className="h-4 w-4 mr-2 animate-spin" />
              Upload en cours...
            </>
          ) : (
            <>
              <Image className="h-4 w-4 mr-2" />
              Enregistrer le dossier ({photos.length} photos)
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};
