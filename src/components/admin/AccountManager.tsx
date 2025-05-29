import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, UserCheck, UserX, Crown, Trash2, Edit, Eye, EyeOff } from "lucide-react";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { apiService } from "@/services/apiService";

interface User {
  _id: string;
  username: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  userType: 'user' | 'admin';
  createdAt: string;
}

export const AccountManager = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({
    username: '',
    email: '',
    password: '',
    userType: 'user' as 'user' | 'admin'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const usersData = await apiService.getUsers();
      setUsers(usersData);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les utilisateurs",
        variant: "destructive"
      });
    }
  };

  const updateUserStatus = async (userId: string, status: 'approved' | 'rejected') => {
    try {
      await apiService.updateUserStatus(userId, status);
      await loadUsers();
      
      const user = users.find(u => u._id === userId);
      toast({
        title: status === 'approved' ? "Compte approuvé" : "Compte rejeté",
        description: `${user?.username} a été ${status === 'approved' ? 'approuvé' : 'rejeté'}`
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut",
        variant: "destructive"
      });
    }
  };

  const upgradeToAdmin = async (userId: string) => {
    try {
      await apiService.updateUser(userId, { userType: 'admin' });
      await loadUsers();
      
      const user = users.find(u => u._id === userId);
      toast({
        title: "Utilisateur promu",
        description: `${user?.username} est maintenant administrateur`
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de promouvoir l'utilisateur",
        variant: "destructive"
      });
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      await apiService.deleteUser(userId);
      await loadUsers();
      
      toast({
        title: "Compte supprimé",
        description: "L'utilisateur a été supprimé avec succès"
      });
      setDeleteUserId(null);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer l'utilisateur",
        variant: "destructive"
      });
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setEditForm({
      username: user.username,
      email: user.email,
      password: '',
      userType: user.userType
    });
  };

  const saveUserChanges = async () => {
    if (!editingUser) return;
    
    setIsLoading(true);
    try {
      const updateData: any = {
        username: editForm.username,
        email: editForm.email,
        userType: editForm.userType
      };
      
      if (editForm.password.trim()) {
        updateData.password = editForm.password;
      }
      
      await apiService.updateUser(editingUser._id, updateData);
      await loadUsers();
      
      toast({
        title: "Profil mis à jour",
        description: "Les modifications ont été enregistrées"
      });
      
      setEditingUser(null);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder les modifications",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved': return 'Approuvé';
      case 'rejected': return 'Rejeté';
      case 'pending': return 'En attente';
      default: return 'Inconnu';
    }
  };

  const pendingCount = users.filter(u => u.status === 'pending').length;
  const approvedCount = users.filter(u => u.status === 'approved').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Utilisateurs</p>
                <p className="text-2xl font-bold">{users.length}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">En Attente</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
              </div>
              <UserCheck className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Approuvés</p>
                <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
              </div>
              <UserCheck className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Gestion des Comptes Utilisateurs
          </CardTitle>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucun utilisateur enregistré</p>
            </div>
          ) : (
            <div className="space-y-4">
              {users.map((user) => (
                <div key={user._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-medium">{user.username}</h3>
                        <Badge className={getStatusColor(user.status)}>
                          {getStatusText(user.status)}
                        </Badge>
                        {user.userType === 'admin' && (
                          <Badge className="bg-purple-100 text-purple-800">
                            <Crown className="h-3 w-3 mr-1" />
                            Admin
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <p className="text-xs text-gray-500">
                        Créé le {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {user.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => updateUserStatus(user._id, 'approved')}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <UserCheck className="h-4 w-4 mr-1" />
                            Approuver
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateUserStatus(user._id, 'rejected')}
                            className="border-red-200 text-red-600 hover:bg-red-50"
                          >
                            <UserX className="h-4 w-4 mr-1" />
                            Rejeter
                          </Button>
                        </>
                      )}

                      {user.status === 'approved' && user.userType !== 'admin' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => upgradeToAdmin(user._id)}
                          className="border-purple-200 text-purple-600 hover:bg-purple-50"
                        >
                          <Crown className="h-4 w-4 mr-1" />
                          Promouvoir Admin
                        </Button>
                      )}

                      <Dialog open={editingUser?._id === user._id} onOpenChange={(open) => !open && setEditingUser(null)}>
                        <DialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditUser(user)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Modifier le profil</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="edit-username">Nom d'utilisateur</Label>
                              <Input
                                id="edit-username"
                                value={editForm.username}
                                onChange={(e) => setEditForm(prev => ({ ...prev, username: e.target.value }))}
                              />
                            </div>
                            <div>
                              <Label htmlFor="edit-email">Email</Label>
                              <Input
                                id="edit-email"
                                type="email"
                                value={editForm.email}
                                onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                              />
                            </div>
                            <div>
                              <Label htmlFor="edit-password">Nouveau mot de passe (optionnel)</Label>
                              <div className="relative">
                                <Input
                                  id="edit-password"
                                  type={showPassword ? "text" : "password"}
                                  value={editForm.password}
                                  onChange={(e) => setEditForm(prev => ({ ...prev, password: e.target.value }))}
                                  placeholder="Laisser vide pour ne pas changer"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="absolute right-0 top-0 h-full px-3"
                                  onClick={() => setShowPassword(!showPassword)}
                                >
                                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </Button>
                              </div>
                            </div>
                            <div>
                              <Label htmlFor="edit-usertype">Type d'utilisateur</Label>
                              <select
                                id="edit-usertype"
                                value={editForm.userType}
                                onChange={(e) => setEditForm(prev => ({ ...prev, userType: e.target.value as 'user' | 'admin' }))}
                                className="w-full p-2 border rounded-md"
                              >
                                <option value="user">Utilisateur</option>
                                <option value="admin">Administrateur</option>
                              </select>
                            </div>
                            <div className="flex gap-2 justify-end">
                              <Button variant="outline" onClick={() => setEditingUser(null)}>
                                Annuler
                              </Button>
                              <Button onClick={saveUserChanges} disabled={isLoading}>
                                {isLoading ? "Enregistrement..." : "Enregistrer"}
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDeleteUserId(user._id)}
                        className="border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmationDialog
        open={deleteUserId !== null}
        onOpenChange={() => setDeleteUserId(null)}
        onConfirm={() => deleteUserId && deleteUser(deleteUserId)}
        title="Supprimer l'utilisateur"
        description="Êtes-vous sûr de vouloir supprimer ce compte utilisateur ? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="destructive"
      />
    </div>
  );
};
