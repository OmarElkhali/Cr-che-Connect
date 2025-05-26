
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit, Upload, Search, Users, RefreshCw } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService, Child } from "@/services/apiService";

export const ChildrenManagement = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [newChild, setNewChild] = useState({
    nom_enfant: "",
    chat_id: "",
    photos: [] as File[]
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Récupération des enfants
  const { data: children = [], isLoading, error } = useQuery({
    queryKey: ['children'],
    queryFn: () => apiService.getChildren(),
  });

  // Mutation pour ajouter un enfant
  const addChildMutation = useMutation({
    mutationFn: (formData: FormData) => apiService.addChild(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['children'] });
      setNewChild({ nom_enfant: "", chat_id: "", photos: [] });
      setIsDialogOpen(false);
      toast({
        title: "Enfant ajouté avec succès",
        description: "L'enfant a été enregistré dans la base de données",
      });
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter l'enfant. Vérifiez la connexion au backend.",
        variant: "destructive",
      });
    },
  });

  // Mutation pour supprimer un enfant
  const deleteChildMutation = useMutation({
    mutationFn: (id: string) => apiService.deleteChild(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['children'] });
      toast({
        title: "Enfant supprimé",
        description: "L'enfant a été retiré de la base de données",
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer l'enfant",
        variant: "destructive",
      });
    },
  });

  // Mutation pour changer le statut
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, statut }: { id: string; statut: 'actif' | 'inactif' }) => 
      apiService.updateChild(id, { statut }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['children'] });
    },
  });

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

    const formData = new FormData();
    formData.append('nom_enfant', newChild.nom_enfant);
    formData.append('chat_id', newChild.chat_id);
    
    newChild.photos.forEach((photo, index) => {
      formData.append(`photos`, photo);
    });

    addChildMutation.mutate(formData);
  };

  const handleDeleteChild = (child: Child) => {
    if (child._id && confirm(`Êtes-vous sûr de vouloir supprimer ${child.nom_enfant} ?`)) {
      deleteChildMutation.mutate(child._id);
    }
  };

  const toggleChildStatus = (child: Child) => {
    if (child._id) {
      const newStatus = child.statut === 'actif' ? 'inactif' : 'actif';
      updateStatusMutation.mutate({ id: child._id, statut: newStatus });
    }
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

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card className="p-6">
          <CardContent>
            <div className="text-center">
              <Users className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Erreur de connexion</h3>
              <p className="text-gray-600 mb-4">
                Impossible de charger les données des enfants.
              </p>
              <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['children'] })}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Réessayer
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Gestion des Enfants
              <Badge variant="outline" className="ml-2">
                {isLoading ? "..." : `${children.length} enfants`}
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
                    disabled={addChildMutation.isPending}
                    className="w-full"
                  >
                    {addChildMutation.isPending ? (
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

          {isLoading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p className="text-gray-500">Chargement des enfants...</p>
            </div>
          ) : (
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
                  <TableRow key={child._id}>
                    <TableCell>
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                        {child.nom_enfant.charAt(0).toUpperCase()}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{child.nom_enfant}</TableCell>
                    <TableCell className="font-mono text-sm">{child.chat_id}</TableCell>
                    <TableCell>{child.photos?.length || 1}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={child.statut === 'actif' ? 'default' : 'secondary'}
                        className="cursor-pointer"
                        onClick={() => toggleChildStatus(child)}
                      >
                        {child.statut || 'actif'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {child.date_ajout ? new Date(child.date_ajout).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDeleteChild(child)}
                          className="text-red-600 hover:text-red-700"
                          disabled={deleteChildMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {!isLoading && filteredChildren.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {children.length === 0 ? "Aucun enfant enregistré" : "Aucun enfant trouvé"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
