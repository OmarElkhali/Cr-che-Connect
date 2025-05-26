
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Image, MessageCircle, Activity, TrendingUp, Bot, FileText } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

const mockData = [
  { date: "Lun", images: 12, succes: 10, echecs: 2 },
  { date: "Mar", images: 8, succes: 7, echecs: 1 },
  { date: "Mer", images: 15, succes: 13, echecs: 2 },
  { date: "Jeu", images: 10, succes: 9, echecs: 1 },
  { date: "Ven", images: 18, succes: 16, echecs: 2 },
];

export const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalChildren: 0,
    imagesProcessedToday: 0,
    successRate: 0,
    botStatus: 'online' as 'online' | 'offline',
    lastActivity: new Date().toISOString()
  });

  const [recentImages, setRecentImages] = useState([
    { id: 1, childName: "Emma Dupont", timestamp: "14:30", status: "success" },
    { id: 2, childName: "Lucas Martin", timestamp: "14:25", status: "success" },
    { id: 3, childName: "Non identifié", timestamp: "14:20", status: "failed" },
  ]);

  useEffect(() => {
    // Simulation de chargement des stats
    setStats({
      totalChildren: 25,
      imagesProcessedToday: 47,
      successRate: 87.2,
      botStatus: 'online',
      lastActivity: new Date().toISOString()
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Cartes de statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Enfants enregistrés</p>
                <p className="text-2xl font-bold">{stats.totalChildren}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-full">
                <Image className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Images traitées aujourd'hui</p>
                <p className="text-2xl font-bold">{stats.imagesProcessedToday}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-full">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Taux de succès</p>
                <p className="text-2xl font-bold">{stats.successRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-full">
                <Bot className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Statut du Bot</p>
                <div className="flex items-center gap-2">
                  <Badge variant={stats.botStatus === 'online' ? 'default' : 'destructive'}>
                    {stats.botStatus === 'online' ? 'En ligne' : 'Hors ligne'}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Graphiques et activité récente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Statistiques de la semaine</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mockData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="succes" fill="#10b981" name="Succès" />
                <Bar dataKey="echecs" fill="#ef4444" name="Échecs" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Activité récente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentImages.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {item.childName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium">{item.childName}</p>
                      <p className="text-sm text-gray-500">{item.timestamp}</p>
                    </div>
                  </div>
                  <Badge variant={item.status === 'success' ? 'default' : 'destructive'}>
                    {item.status === 'success' ? 'Envoyé' : 'Échec'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions rapides */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="h-16" variant="outline">
              <div className="text-center">
                <Users className="h-6 w-6 mx-auto mb-2" />
                <span>Ajouter un enfant</span>
              </div>
            </Button>
            <Button className="h-16" variant="outline">
              <div className="text-center">
                <FileText className="h-6 w-6 mx-auto mb-2" />
                <span>Voir les logs</span>
              </div>
            </Button>
            <Button className="h-16" variant="outline">
              <div className="text-center">
                <Bot className="h-6 w-6 mx-auto mb-2" />
                <span>Redémarrer le bot</span>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
