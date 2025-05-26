
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Filter, Calendar, TrendingUp } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface LogEntry {
  id: string;
  timestamp: string;
  type: 'image_received' | 'match_found' | 'message_sent' | 'error';
  message: string;
  childName?: string;
  chatId?: string;
  status: 'success' | 'error' | 'warning';
  details?: string;
}

const mockLogs: LogEntry[] = [
  {
    id: "1",
    timestamp: "2024-01-26 14:30:25",
    type: "image_received",
    message: "Image reçue du chat 123456789",
    status: "success",
    chatId: "123456789"
  },
  {
    id: "2",
    timestamp: "2024-01-26 14:30:30",
    type: "match_found",
    message: "Visage identifié: Emma Dupont (confidence: 0.92)",
    childName: "Emma Dupont",
    status: "success"
  },
  {
    id: "3",
    timestamp: "2024-01-26 14:30:35",
    type: "message_sent",
    message: "Photo envoyée au parent de Emma Dupont",
    childName: "Emma Dupont",
    chatId: "987654321",
    status: "success"
  },
  {
    id: "4",
    timestamp: "2024-01-26 14:25:10",
    type: "error",
    message: "Aucun visage détecté dans l'image",
    status: "error",
    details: "Image trop floue ou mal cadrée"
  },
  {
    id: "5",
    timestamp: "2024-01-26 14:20:15",
    type: "error",
    message: "Erreur d'envoi Telegram: Chat non trouvé",
    status: "error",
    chatId: "invalid_chat",
    details: "Le chat_id n'existe pas ou le bot a été bloqué"
  }
];

const statsData = [
  { hour: "08:00", images: 5, succes: 4, echecs: 1 },
  { hour: "09:00", images: 8, succes: 7, echecs: 1 },
  { hour: "10:00", images: 12, succes: 11, echecs: 1 },
  { hour: "11:00", images: 15, succes: 13, echecs: 2 },
  { hour: "12:00", images: 10, succes: 9, echecs: 1 },
  { hour: "13:00", images: 6, succes: 5, echecs: 1 },
  { hour: "14:00", images: 18, succes: 16, echecs: 2 },
];

const pieData = [
  { name: 'Succès', value: 78, color: '#10b981' },
  { name: 'Échecs', value: 12, color: '#ef4444' },
  { name: 'En attente', value: 10, color: '#f59e0b' }
];

export const LogsManagement = () => {
  const [logs, setLogs] = useState<LogEntry[]>(mockLogs);
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>(mockLogs);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    let filtered = logs;

    if (filterType !== "all") {
      filtered = filtered.filter(log => log.type === filterType);
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter(log => log.status === filterStatus);
    }

    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.childName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.chatId?.includes(searchTerm)
      );
    }

    setFilteredLogs(filtered);
  }, [logs, filterType, filterStatus, searchTerm]);

  const getStatusBadge = (status: LogEntry['status']) => {
    const variants = {
      success: 'default',
      error: 'destructive',
      warning: 'secondary'
    } as const;
    
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  const getTypeIcon = (type: LogEntry['type']) => {
    switch (type) {
      case 'image_received': return '📷';
      case 'match_found': return '🎯';
      case 'message_sent': return '📤';
      case 'error': return '❌';
      default: return '📝';
    }
  };

  const exportLogs = () => {
    const csv = [
      ['Timestamp', 'Type', 'Message', 'Enfant', 'Chat ID', 'Statut', 'Détails'],
      ...filteredLogs.map(log => [
        log.timestamp,
        log.type,
        log.message,
        log.childName || '',
        log.chatId || '',
        log.status,
        log.details || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total événements</p>
                <p className="text-2xl font-bold">{logs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-full">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Taux de succès</p>
                <p className="text-2xl font-bold">87.2%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-full">
                <Calendar className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Temps moyen</p>
                <p className="text-2xl font-bold">2.3s</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Activité par heure</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={statsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="succes" stroke="#10b981" name="Succès" />
                <Line type="monotone" dataKey="echecs" stroke="#ef4444" name="Échecs" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Répartition des résultats</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Journal des logs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Journal des événements
            </CardTitle>
            <Button onClick={exportLogs}>
              <Download className="h-4 w-4 mr-2" />
              Exporter CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filtres */}
          <div className="flex flex-wrap gap-4 mb-6">
            <Input
              placeholder="Rechercher dans les logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Type d'événement" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="image_received">Image reçue</SelectItem>
                <SelectItem value="match_found">Correspondance trouvée</SelectItem>
                <SelectItem value="message_sent">Message envoyé</SelectItem>
                <SelectItem value="error">Erreur</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="success">Succès</SelectItem>
                <SelectItem value="error">Erreur</SelectItem>
                <SelectItem value="warning">Attention</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Heure</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Enfant</TableHead>
                <TableHead>Chat ID</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-sm">
                    {log.timestamp.split(' ')[1]}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span>{getTypeIcon(log.type)}</span>
                      <span className="text-sm">{log.type.replace('_', ' ')}</span>
                    </div>
                  </TableCell>
                  <TableCell>{log.message}</TableCell>
                  <TableCell>{log.childName || '-'}</TableCell>
                  <TableCell className="font-mono text-sm">{log.chatId || '-'}</TableCell>
                  <TableCell>{getStatusBadge(log.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredLogs.length === 0 && (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucun log trouvé</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
