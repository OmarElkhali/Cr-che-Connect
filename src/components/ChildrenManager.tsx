
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Upload, UserPlus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface Child {
  id: string;
  name: string;
  parentPhone: string;
  photo: string;
  createdAt: string;
}

interface ChildrenManagerProps {
  onStatsUpdate: (stats: any) => void;
}

export const ChildrenManager = ({ onStatsUpdate }: ChildrenManagerProps) => {
  const [children, setChildren] = useState<Child[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newChild, setNewChild] = useState({
    name: "",
    parentPhone: "",
    photo: ""
  });
  const { toast } = useToast();

  useEffect(() => {
    onStatsUpdate((prev: any) => ({
      ...prev,
      totalChildren: children.length
    }));
  }, [children, onStatsUpdate]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setNewChild(prev => ({
          ...prev,
          photo: e.target?.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddChild = () => {
    if (!newChild.name || !newChild.parentPhone || !newChild.photo) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs et ajouter une photo",
        variant: "destructive"
      });
      return;
    }

    const child: Child = {
      id: Date.now().toString(),
      name: newChild.name,
      parentPhone: newChild.parentPhone,
      photo: newChild.photo,
      createdAt: new Date().toISOString()
    };

    setChildren(prev => [...prev, child]);
    setNewChild({ name: "", parentPhone: "", photo: "" });
    setIsDialogOpen(false);

    toast({
      title: "Enfant ajouté",
      description: `${child.name} a été enregistré avec succès`
    });
  };

  const handleDeleteChild = (id: string) => {
    const child = children.find(c => c.id === id);
    setChildren(prev => prev.filter(c => c.id !== id));
    
    toast({
      title: "Enfant supprimé",
      description: `${child?.name} a été retiré de la base de données`
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Gestion des Enfants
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
                  <DialogTitle>Nouvel Enfant</DialogTitle>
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
                      placeholder="+33123456789"
                    />
                  </div>

                  <div>
                    <Label htmlFor="photo">Photo de référence</Label>
                    <div className="mt-2">
                      <Input
                        id="photo"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="mb-2"
                      />
                      {newChild.photo && (
                        <img
                          src={newChild.photo}
                          alt="Aperçu"
                          className="w-20 h-20 object-cover rounded-lg border"
                        />
                      )}
                    </div>
                  </div>

                  <Button onClick={handleAddChild} className="w-full">
                    <Upload className="h-4 w-4 mr-2" />
                    Enregistrer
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
              <p className="text-gray-500">Aucun enfant enregistré</p>
              <p className="text-sm text-gray-400">Commencez par ajouter un enfant pour utiliser la reconnaissance faciale</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {children.map((child) => (
                <Card key={child.id} className="border-2 hover:border-blue-300 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <img
                        src={child.photo}
                        alt={child.name}
                        className="w-16 h-16 object-cover rounded-full border-2 border-blue-200"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">{child.name}</h3>
                        <p className="text-sm text-gray-600">{child.parentPhone}</p>
                        <p className="text-xs text-gray-400">
                          Ajouté le {new Date(child.createdAt).toLocaleDateString()}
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
