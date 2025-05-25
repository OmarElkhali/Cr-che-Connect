
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { realWhatsAppService } from "@/services/realWhatsAppService";

interface Communication {
  id: string;
  to: string;
  message: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
}

export const CommunicationHistory = () => {
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCommunications = async () => {
      setIsLoading(true);
      try {
        console.log('📱 Chargement historique WhatsApp...');
        const history = await realWhatsAppService.getMessageHistory();
        setCommunications(history);
        console.log('📊 Historique chargé:', history.length, 'messages');
      } catch (error) {
        console.error('Erreur chargement historique:', error);
        setCommunications([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadCommunications();
    
    // Actualiser toutes les 30 secondes
    const interval = setInterval(loadCommunications, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: Communication['status']) => {
    switch (status) {
      case 'sent': return <Clock className="h-4 w-4" />;
      case 'delivered': return <CheckCircle2 className="h-4 w-4" />;
      case 'read': return <CheckCircle2 className="h-4 w-4" />;
      case 'failed': return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: Communication['status']) => {
    switch (status) {
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'read': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
    }
  };

  const getStatusText = (status: Communication['status']) => {
    switch (status) {
      case 'sent': return 'Envoyé';
      case 'delivered': return 'Délivré';
      case 'read': return 'Lu';
      case 'failed': return 'Échec';
    }
  };

  const extractChildName = (message: string): string => {
    const match = message.match(/photo de \*(.+?)\*/i);
    return match ? match[1] : 'Enfant inconnu';
  };

  if (isLoading) {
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
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-500">Chargement de l'historique...</p>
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
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Historique des Communications
            <Badge variant="outline" className="ml-2">
              {communications.length} messages
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {communications.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucune communication envoyée</p>
              <p className="text-sm text-gray-400">L'historique apparaîtra ici une fois que vous commencerez à traiter des photos</p>
            </div>
          ) : (
            <div className="space-y-4">
              {communications.map((comm) => (
                <Card key={comm.id} className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                        <MessageCircle className="h-8 w-8 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">
                            {extractChildName(comm.message)}
                          </h3>
                          <Badge className={getStatusColor(comm.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(comm.status)}
                              {getStatusText(comm.status)}
                            </div>
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">
                          Envoyé à : {comm.to}
                        </p>
                        <p className="text-xs text-gray-500 mb-2 line-clamp-2">
                          {comm.message}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(comm.timestamp).toLocaleString('fr-FR')}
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
              {communications.filter(c => c.status === 'delivered' || c.status === 'read').length}
            </div>
            <p className="text-sm text-gray-600">Délivrés</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {communications.filter(c => c.status === 'read').length}
            </div>
            <p className="text-sm text-gray-600">Lus</p>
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
