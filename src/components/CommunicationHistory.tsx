
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Clock, CheckCircle2, AlertCircle } from "lucide-react";

interface Communication {
  id: string;
  childName: string;
  parentPhone: string;
  photoUrl: string;
  sentAt: string;
  status: 'sent' | 'delivered' | 'failed';
}

export const CommunicationHistory = () => {
  const [communications, setCommunications] = useState<Communication[]>([]);

  useEffect(() => {
    // Simulation de données d'historique
    const mockData: Communication[] = [
      {
        id: "1",
        childName: "Emma Dupont",
        parentPhone: "+33123456789",
        photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face",
        sentAt: new Date(Date.now() - 3600000).toISOString(),
        status: 'delivered'
      },
      {
        id: "2",
        childName: "Lucas Martin",
        parentPhone: "+33987654321",
        photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
        sentAt: new Date(Date.now() - 7200000).toISOString(),
        status: 'sent'
      },
      {
        id: "3",
        childName: "Chloé Bernard",
        parentPhone: "+33456789123",
        photoUrl: "https://images.unsplash.com/photo-1494790108755-2616b332c1b7?w=100&h=100&fit=crop&crop=face",
        sentAt: new Date(Date.now() - 10800000).toISOString(),
        status: 'delivered'
      }
    ];
    setCommunications(mockData);
  }, []);

  const getStatusIcon = (status: Communication['status']) => {
    switch (status) {
      case 'sent': return <Clock className="h-4 w-4" />;
      case 'delivered': return <CheckCircle2 className="h-4 w-4" />;
      case 'failed': return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: Communication['status']) => {
    switch (status) {
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
    }
  };

  const getStatusText = (status: Communication['status']) => {
    switch (status) {
      case 'sent': return 'Envoyé';
      case 'delivered': return 'Délivré';
      case 'failed': return 'Échec';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Historique des Communications
          </CardTitle>
        </CardHeader>
        <CardContent>
          {communications.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucune communication envoyée</p>
              <p className="text-sm text-gray-400">L'historique apparaîtra ici une fois que vous commencerez à envoyer des photos</p>
            </div>
          ) : (
            <div className="space-y-4">
              {communications.map((comm) => (
                <Card key={comm.id} className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <img
                        src={comm.photoUrl}
                        alt={comm.childName}
                        className="w-16 h-16 object-cover rounded-full border-2 border-blue-200"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{comm.childName}</h3>
                          <Badge className={getStatusColor(comm.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(comm.status)}
                              {getStatusText(comm.status)}
                            </div>
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">
                          Envoyé à : {comm.parentPhone}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(comm.sentAt).toLocaleString('fr-FR')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {communications.length}
            </div>
            <p className="text-sm text-gray-600">Total envoyés</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {communications.filter(c => c.status === 'delivered').length}
            </div>
            <p className="text-sm text-gray-600">Délivrés</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">
              {communications.filter(c => c.status === 'failed').length}
            </div>
            <p className="text-sm text-gray-600">Échecs</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
