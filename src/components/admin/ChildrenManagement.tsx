
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit, Upload, Search, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Child {
  id: string;
  nom_enfant: string;
  chat_id: string;
  photos: string[];
  statut: 'actif' | 'inactif';
  date_ajout: string;
}

export const ChildrenManagement = () => {
  const [children, setChildren] = useState<Child[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [newChild, setNewChild] = useState({
    nom_enfant: "",
    chat_id: "",
    photos: [] as File[]
  });
  const { toast } = useToast();

  useEffect(() => {
    // Simulation de chargement des enfants depuis MongoDB
    const mockChildren: Child[] = [
      {
        id: "1",
        nom_enfant: "Emma Dupont",
        chat_id: "123456789",
        photos: ["emma1.jpg", "emma2.jpg"],
        statut: "actif",
        date_ajout: "2024-01-15"
      },
      {
        id: "2",
        nom_enfant: "Lucas Martin",
        chat_id: "987654321",
        photos: ["lucas1.jpg"],
        statut: "actif",
        date_ajout: "2024-01-20"
      },
      {
        id: "3",
        nom_enfant: "Sophie Bernard",
        chat_id: "456789123",
        photos: ["sophie1.jpg", "sophie2.jpg", "sophie3.jpg"],
        statut: "inactif",
        date_ajout: "2024-02-01"
      }
    ];
    setChildren(mockChildren);
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setNewChild(prev => ({
      ...prev,
      photos: [...prev.photos, ...files]
    }));
  };

  const handleAddChild = async () => {
    if (!newChild.nom_enfant || !newChild.chat_id || newChild.photos.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs et ajouter au moins une photo",
        variant: "destructive"
      });
      return;
    }

    setIsAddingChild(true);

    try {
      // Simulation d'ajout à MongoDB
      const childData: Child = {
        id: Date.now().toString(),
        nom_enfant: newChild.nom_enfant,
        chat_id: newChild.chat_id,
        photos: newChild.photos.map(f => f.name),
        statut: "actif",
        date_ajout: new Date().toISOString().split('T')[0]
      };

      setChildren(prev => [...prev, childData]);
      setNewChild({ nom_enfant: "", chat_id: "", photos: [] });
      setIsDialogOpen(false);

      toast({
        title: "Enfant ajouté avec succès",
        description: `${newChild.nom_enfant} a été enregistré dans la base de données`
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur s'est produite lors de l'ajout",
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
      description: `${child?.nom_enfant} a été retiré de la base de données`
    });
  };

  const toggleChildStatus = (id: string) => {
    setChildren(prev => prev.map(child => 
      child.id === id 
        ? { ...child, statut: child.statut === 'actif' ? 'inactif' : 'actif' }
        : child
    ));
  };

  const filteredChildren = children.filter(child =>
    child.nom_enfant.toLowerCase().includes(searchTerm.toLowerCase()) ||
    child.chat_id.includes(searchTerm)
  );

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
              <Users className="h-5 w-5" />
              Gestion des Enfants
              <Badge variant="outline" className="ml-2">
                {children.length} enfants
              </Badge>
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
                    <Label htmlFor="nom_enfant">Nom de l'enfant</Label>
                    <Input
                      id="nom_enfant"
                      value={newChild.nom_enfant}
                      onChange={(e) => setNewChild(prev => ({ ...prev, nom_enfant: e.target.value }))}
                      placeholder="Prénom Nom"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="chat_id">Chat ID Telegram du parent</Label>
                    <Input
                      id="chat_id"
                      value={newChild.chat_id}
                      onChange={(e) => setNewChild(prev => ({ ...prev, chat_id: e.target.value }))}
                      placeholder="123456789"
                    />
                  </div>

                  <div>
                    <Label htmlFor="photos">Photos de l'enfant (minimum 1)</Label>
                    <Input
                      id="photos"
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="mb-2"
                    />
                    <p className="text-xs text-gray-500 mb-2">
                      Formats acceptés: JPG, PNG. Visages bien éclairés recommandés.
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
                        <Upload className="h-4 w-4 mr-2 animate-spin" />
                        Ajout en cours...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Enregistrer l'enfant
                      </>
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Rechercher par nom ou Chat ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Photo</TableHead>
                <TableHead>Nom</TableHead>
                <TableHead>Chat ID</TableHead>
                <TableHead>Nb Photos</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Date ajout</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredChildren.map((child) => (
                <TableRow key={child.id}>
                  <TableCell>
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {child.nom_enfant.charAt(0).toUpperCase()}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{child.nom_enfant}</TableCell>
                  <TableCell className="font-mono text-sm">{child.chat_id}</TableCell>
                  <TableCell>{child.photos.length}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={child.statut === 'actif' ? 'default' : 'secondary'}
                      className="cursor-pointer"
                      onClick={() => toggleChildStatus(child.id)}
                    >
                      {child.statut}
                    </Badge>
                  </TableCell>
                  <TableCell>{child.date_ajout}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeleteChild(child.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredChildren.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucun enfant trouvé</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
