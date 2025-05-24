
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Upload, UserPlus, Brain } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { realCrecheService } from "@/services/realCrecheService";

interface Child {
  id: string;
  name: string;
  parentPhone: string;
  photos: string[];
  addedAt: string;
}

interface ChildrenManagerProps {
  onStatsUpdate: (stats: any) => void;
}

export const ChildrenManager = ({ onStatsUpdate }: ChildrenManagerProps) => {
  const [children, setChildren] = useState<Child[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [newChild, setNewChild] = useState({
    name: "",
    parentPhone: "",
    photos: [] as File[]
  });
  const { toast } = useToast();

  useEffect(() => {
    // Charger les enfants existants du service
    const existingChildren = realCrecheService.getChildren();
    setChildren(existingChildren.map(child => ({
      id: child.id,
      name: child.name,
      parentPhone: child.parentPhone,
      photos: child.photos,
      addedAt: child.addedAt
    })));
  }, []);

  useEffect(() => {
    onStatsUpdate((prev: any) => ({
      ...prev,
      totalChildren: children.length
    }));
  }, [children, onStatsUpdate]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setNewChild(prev => ({
      ...prev,
      photos: [...prev.photos, ...files]
    }));
  };

  const handleAddChild = async () => {
    if (!newChild.name || !newChild.parentPhone || newChild.photos.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs et ajouter au moins une photo",
        variant: "destructive"
      });
      return;
    }

    setIsAddingChild(true);

    try {
      console.log('🚀 Ajout enfant avec IA réelle:', newChild.name);
      
      // Ajouter l'enfant au service réel (avec traitement IA)
      const success = await realCrecheService.addChild({
        name: newChild.name,
        parentPhone: newChild.parentPhone,
        photos: newChild.photos
      });

      if (success) {
        // Recharger la liste des enfants
        const updatedChildren = realCrecheService.getChildren();
        setChildren(updatedChildren.map(child => ({
          id: child.id,
          name: child.name,
          parentPhone: child.parentPhone,
          photos: child.photos,
          addedAt: child.addedAt
        })));

        setNewChild({ name: "", parentPhone: "", photos: [] });
        setIsDialogOpen(false);

        toast({
          title: "Enfant ajouté avec succès",
          description: `${newChild.name} a été enregistré et analysé par l'IA. Profil prêt pour la reconnaissance faciale.`
        });
      } else {
        toast({
          title: "Erreur d'ajout",
          description: "Impossible d'ajouter l'enfant. Vérifiez que les photos contiennent des visages clairs.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Erreur ajout enfant:', error);
      toast({
        title: "Erreur système",
        description: "Une erreur s'est produite lors de l'ajout de l'enfant",
        variant: "destructive"
      });
    } finally {
      setIsAddingChild(false);
    }
  };

  const handleDeleteChild = (id: string) => {
    const child = children.find(c => c.id === id);
    setChildren(prev => prev.filter(c => c.id !== id));
    
    toast({
      title: "Enfant supprimé",
      description: `${child?.name} a été retiré de la base de données IA`
    });
  };

  const removePhoto = (index: number) => {
    setNewChild(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Gestion des Enfants - Base IA
            </CardTitle>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un Enfant
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    Nouvel Enfant - Entraînement IA
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Nom de l'enfant</Label>
                    <Input
                      id="name"
                      value={newChild.name}
                      onChange={(e) => setNewChild(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Prénom Nom"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Numéro WhatsApp des parents</Label>
                    <Input
                      id="phone"
                      value={newChild.parentPhone}
                      onChange={(e) => setNewChild(prev => ({ ...prev, parentPhone: e.target.value }))}
                      placeholder="+212612345678 ou +33123456789"
                    />
                  </div>

                  <div>
                    <Label htmlFor="photos">Photos pour l'IA (minimum 1)</Label>
                    <Input
                      id="photos"
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="mb-2"
                    />
                    <p className="text-xs text-gray-500 mb-2">
                      Plus de photos = meilleure reconnaissance. Visages bien éclairés recommandés.
                    </p>
                    
                    {newChild.photos.length > 0 && (
                      <div className="grid grid-cols-3 gap-2">
                        {newChild.photos.map((photo, index) => (
                          <div key={index} className="relative">
                            <img
                              src={URL.createObjectURL(photo)}
                              alt={`Photo ${index + 1}`}
                              className="w-full h-16 object-cover rounded border"
                            />
                            <Button
                              size="sm"
                              variant="destructive"
                              className="absolute -top-1 -right-1 h-6 w-6 p-0"
                              onClick={() => removePhoto(index)}
                            >
                              ×
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <Button 
                    onClick={handleAddChild} 
                    disabled={isAddingChild}
                    className="w-full"
                  >
                    {isAddingChild ? (
                      <>
                        <Brain className="h-4 w-4 mr-2 animate-spin" />
                        Entraînement IA...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Enregistrer & Entraîner IA
                      </>
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {children.length === 0 ? (
            <div className="text-center py-8">
              <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucun enfant enregistré dans la base IA</p>
              <p className="text-sm text-gray-400">Ajoutez des enfants pour activer la reconnaissance faciale automatique</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {children.map((child) => (
                <Card key={child.id} className="border-2 hover:border-blue-300 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {child.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate flex items-center gap-2">
                          {child.name}
                          <Brain className="h-4 w-4 text-green-500" title="Profil IA actif" />
                        </h3>
                        <p className="text-sm text-gray-600">{child.parentPhone}</p>
                        <p className="text-xs text-gray-400">
                          {child.photos.length} photo(s) d'entraînement
                        </p>
                        <p className="text-xs text-gray-400">
                          Ajouté le {new Date(child.addedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteChild(child.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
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
