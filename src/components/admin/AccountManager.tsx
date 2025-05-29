import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Users, UserCheck, UserX, Crown, Trash2 } from "lucide-react";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";

interface User {
  id: string;
  username: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  userType: 'user' | 'admin';
  createdAt: string;
}

export const AccountManager = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    setUsers(registeredUsers);
  };

  const updateUserStatus = (userId: string, status: 'approved' | 'rejected') => {
    const updatedUsers = users.map(user => 
      user.id === userId ? { ...user, status } : user
    );
    
    setUsers(updatedUsers);
    localStorage.setItem('registered_users', JSON.stringify(updatedUsers));
    
    const user = users.find(u => u.id === userId);
    toast({
      title: status === 'approved' ? "Compte approuvé" : "Compte rejeté",
      description: `${user?.username} a été ${status === 'approved' ? 'approuvé' : 'rejeté'}`
    });
  };

  const upgradeToAdmin = (userId: string) => {
    const updatedUsers = users.map(user => 
      user.id === userId ? { ...user, userType: 'admin' as const } : user
    );
    
    setUsers(updatedUsers);
    localStorage.setItem('registered_users', JSON.stringify(updatedUsers));
    
    const user = users.find(u => u.id === userId);
    toast({
      title: "Utilisateur promu",
      description: `${user?.username} est maintenant administrateur`
    });
  };

  const deleteUser = (userId: string) => {
    const updatedUsers = users.filter(user => user.id !== userId);
    setUsers(updatedUsers);
    localStorage.setItem('registered_users', JSON.stringify(updatedUsers));
    
    toast({
      title: "Compte supprimé",
      description: "L'utilisateur a été supprimé avec succès"
    });
    setDeleteUserId(null);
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
                <div key={user.id} className="border border-gray-200 rounded-lg p-4">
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
                            onClick={() => updateUserStatus(user.id, 'approved')}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <UserCheck className="h-4 w-4 mr-1" />
                            Approuver
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateUserStatus(user.id, 'rejected')}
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
                          onClick={() => upgradeToAdmin(user.id)}
                          className="border-purple-200 text-purple-600 hover:bg-purple-50"
                        >
                          <Crown className="h-4 w-4 mr-1" />
                          Promouvoir Admin
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDeleteUserId(user.id)}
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
