
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { User, UserPlus, Eye, EyeOff } from "lucide-react";

interface UserAuthProps {
  onLogin: (userType: 'user' | 'admin', token: string) => void;
}

export const UserAuth = ({ onLogin }: UserAuthProps) => {
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [registerData, setRegisterData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Vérifier si c'est un admin
      if (loginData.username === "admin" && loginData.password === "creche2024") {
        const token = btoa(JSON.stringify({
          username: loginData.username,
          userType: 'admin',
          timestamp: Date.now(),
          expires: Date.now() + (24 * 60 * 60 * 1000)
        }));
        
        localStorage.setItem('user_token', token);
        onLogin('admin', token);
        
        toast({
          title: "Connexion Admin réussie",
          description: "Accès complet accordé"
        });
      } else {
        // Vérifier utilisateur normal (simulation - à remplacer par vraie API)
        const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
        const user = users.find((u: any) => 
          u.username === loginData.username && u.password === loginData.password && u.status === 'approved'
        );

        if (user) {
          const token = btoa(JSON.stringify({
            username: user.username,
            email: user.email,
            userType: 'user',
            timestamp: Date.now(),
            expires: Date.now() + (24 * 60 * 60 * 1000)
          }));
          
          localStorage.setItem('user_token', token);
          onLogin('user', token);
          
          toast({
            title: "Connexion réussie",
            description: `Bienvenue ${user.username}`
          });
        } else {
          throw new Error("Identifiants incorrects ou compte non approuvé");
        }
      }
    } catch (error) {
      toast({
        title: "Erreur de connexion",
        description: error instanceof Error ? error.message : "Erreur inconnue",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (registerData.password !== registerData.confirmPassword) {
        throw new Error("Les mots de passe ne correspondent pas");
      }

      if (registerData.password.length < 6) {
        throw new Error("Le mot de passe doit contenir au moins 6 caractères");
      }

      // Enregistrer l'utilisateur (simulation - à remplacer par vraie API)
      const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
      
      // Vérifier si l'utilisateur existe déjà
      const existingUser = users.find((u: any) => 
        u.username === registerData.username || u.email === registerData.email
      );

      if (existingUser) {
        throw new Error("Nom d'utilisateur ou email déjà utilisé");
      }

      const newUser = {
        id: Date.now().toString(),
        username: registerData.username,
        email: registerData.email,
        password: registerData.password,
        status: 'pending', // En attente d'approbation admin
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      localStorage.setItem('registered_users', JSON.stringify(users));

      toast({
        title: "Inscription réussie",
        description: "Votre compte est en attente d'approbation par l'administrateur"
      });

      // Réinitialiser le formulaire
      setRegisterData({ username: "", email: "", password: "", confirmPassword: "" });

    } catch (error) {
      toast({
        title: "Erreur d'inscription",
        description: error instanceof Error ? error.message : "Erreur inconnue",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <User className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-2xl">Bot Crèche Connect</CardTitle>
          <p className="text-gray-600">Plateforme de gestion des photos</p>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Connexion</TabsTrigger>
              <TabsTrigger value="register">Inscription</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="login-username">Nom d'utilisateur</Label>
                  <Input
                    id="login-username"
                    type="text"
                    value={loginData.username}
                    onChange={(e) => setLoginData(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Votre nom d'utilisateur"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="login-password">Mot de passe</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      value={loginData.password}
                      onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="Votre mot de passe"
                      required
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

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Connexion..." : "Se connecter"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <Label htmlFor="register-username">Nom d'utilisateur</Label>
                  <Input
                    id="register-username"
                    type="text"
                    value={registerData.username}
                    onChange={(e) => setRegisterData(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Choisir un nom d'utilisateur"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="register-email">Email</Label>
                  <Input
                    id="register-email"
                    type="email"
                    value={registerData.email}
                    onChange={(e) => setRegisterData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="votre@email.com"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="register-password">Mot de passe</Label>
                  <Input
                    id="register-password"
                    type="password"
                    value={registerData.password}
                    onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                    placeholder="Au moins 6 caractères"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={registerData.confirmPassword}
                    onChange={(e) => setRegisterData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="Confirmer votre mot de passe"
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  {isLoading ? "Inscription..." : "S'inscrire"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm">
            <p className="text-blue-700"><strong>Accès Admin :</strong></p>
            <p className="text-blue-600">Utilisateur: admin</p>
            <p className="text-blue-600">Mot de passe: creche2024</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
