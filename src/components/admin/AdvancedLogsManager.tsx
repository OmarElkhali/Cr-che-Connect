
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Download, Search, Filter, RefreshCw } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService, LogEntry } from "@/services/apiService";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { useToast } from "@/hooks/use-toast";

export const AdvancedLogsManager = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [logsToDelete, setLogsToDelete] = useState<number>(0);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Récupération des logs avec pagination
  const { data: allLogs = [], isLoading, error } = useQuery({
    queryKey: ['logs'],
    queryFn: () => apiService.getLogs(),
    refetchInterval: autoRefresh ? 30000 : false,
  });

  // Filtrage des logs
  const filteredLogs = allLogs.filter(log => {
    const matchesType = filterType === "all" || log.type === filterType;
    const matchesStatus = filterStatus === "all" || log.status === filterStatus;
    const matchesSearch = !searchTerm || 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.childName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.chatId?.includes(searchTerm);
    
    return matchesType && matchesStatus && matchesSearch;
  });

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / pageSize);
  const startIndex = (page - 1) * pageSize;
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + pageSize);

  // Mutation pour supprimer les logs
  const deleteLogsMutation = useMutation({
    mutationFn: async (count: number) => {
      // Simulation de suppression - remplacer par votre API
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true, deleted: count };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['logs'] });
      toast({
        title: "Logs supprimés",
        description: `${data.deleted} logs ont été supprimés avec succès`
      });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer les logs",
        variant: "destructive"
      });
    }
  });

  const handleDeleteLogs = (count: number) => {
    setLogsToDelete(count);
    setShowConfirmDialog(true);
  };

  const confirmDeleteLogs = () => {
    deleteLogsMutation.mutate(logsToDelete);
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

  const getStatusBadge = (status: LogEntry['status']) => {
    const variants = {
      success: 'default',
      error: 'destructive',
      warning: 'secondary'
    } as const;
    
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              Gestionnaire de Logs Avancé
              <Badge variant="outline">{filteredLogs.length} logs</Badge>
            </CardTitle>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAutoRefresh(!autoRefresh)}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
                {autoRefresh ? 'Auto' : 'Manuel'}
              </Button>
              
              <Button onClick={exportLogs} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Filtres et recherche */}
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Rechercher dans les logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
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

          {/* Actions de nettoyage */}
          <div className="flex items-center gap-2 p-4 bg-orange-50 rounded-lg border border-orange-200">
            <Trash2 className="h-5 w-5 text-orange-600" />
            <span className="text-sm font-medium">Nettoyage des logs :</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDeleteLogs(10)}
              disabled={filteredLogs.length < 10}
            >
              Supprimer 10 premiers
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDeleteLogs(25)}
              disabled={filteredLogs.length < 25}
            >
              Supprimer 25 premiers
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDeleteLogs(50)}
              disabled={filteredLogs.length < 50}
            >
              Supprimer 50 premiers
            </Button>
          </div>

          {/* Contrôles de pagination */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Afficher:</span>
              <Select value={pageSize.toString()} onValueChange={(value) => setPageSize(Number(value))}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-sm text-gray-600">logs par page</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
              >
                Précédent
              </Button>
              <span className="text-sm text-gray-600">
                Page {page} sur {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
              >
                Suivant
              </Button>
            </div>
          </div>

          {/* Table des logs */}
          {isLoading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p className="text-gray-500">Chargement des logs...</p>
            </div>
          ) : (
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
                {paginatedLogs.map((log) => (
                  <TableRow key={log._id}>
                    <TableCell className="font-mono text-sm">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{log.type.replace('_', ' ')}</Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{log.message}</TableCell>
                    <TableCell>{log.childName || '-'}</TableCell>
                    <TableCell className="font-mono text-sm">{log.chatId || '-'}</TableCell>
                    <TableCell>{getStatusBadge(log.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ConfirmationDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        title="Supprimer les logs"
        description={`Êtes-vous sûr de vouloir supprimer ${logsToDelete} logs ? Cette action est irréversible.`}
        confirmText="Supprimer"
        variant="destructive"
        onConfirm={confirmDeleteLogs}
      />
    </div>
  );
};
