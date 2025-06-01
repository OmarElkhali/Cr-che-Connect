import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Upload, FolderOpen, Image, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { apiService } from "@/services/apiService";

interface ProcessResult {
  file: string;
  child?: string;
  status: 'sent' | 'no_match' | 'no_face' | 'no_parent' | 'no_reference' | 'error';
  error?: string;
}

export const FolderUpload = () => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<ProcessResult[]>([]);
  const [processedCount, setProcessedCount] = useState(0);
  const { toast } = useToast();

  const handleFileSelection = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length !== files.length) {
      toast({
        title: "Fichiers filtrés",
        description: `${files.length - imageFiles.length} fichiers non-image ont été ignorés`,
        variant: "default"
      });
    }
    
    setSelectedFiles(imageFiles);
    setResults([]);
    setProgress(0);
    setProcessedCount(0);
  }, [toast]);

  const processFolder = async () => {
    if (selectedFiles.length === 0) {
      toast({
        title: "Aucun fichier",
        description: "Veuillez sélectionner des images à traiter",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setResults([]);
    setProcessedCount(0);

    try {
      const formData = new FormData();
      selectedFiles.forEach(file => {
        formData.append('images', file);
      });

      toast({
        title: "Traitement en cours",
        description: `Traitement de ${selectedFiles.length} images...`
      });

      const response = await apiService.processFolderImages(formData);
      
      if (response.success) {
        setResults(response.results);
        setProcessedCount(response.processed_count);
        setProgress(100);
        
        toast({
          title: "Traitement terminé",
          description: `${response.processed_count} photos envoyées avec succès sur ${response.total_files} traitées`
        });
      } else {
        throw new Error("Erreur lors du traitement");
      }
    } catch (error) {
      toast({
        title: "Erreur de traitement",
        description: error instanceof Error ? error.message : "Erreur lors du traitement des images",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getResultIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'no_match':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'no_face':
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'no_parent':
        return <AlertCircle className="h-4 w-4 text-orange-600" />;
      case 'no_reference':
        return <AlertCircle className="h-4 w-4 text-blue-600" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getResultText = (status: string) => {
    switch (status) {
      case 'sent':
        return 'Envoyé au parent';
      case 'no_match':
        return 'Aucun enfant reconnu';
      case 'no_face':
        return 'Aucun visage détecté';
      case 'no_parent':
        return 'Parent non trouvé';
      case 'no_reference':
        return 'Aucune photo de référence';
      case 'error':
        return 'Erreur de traitement';
      default:
        return 'Statut inconnu';
    }
  };

  const getResultColor = (status: string) => {
    switch (status) {
      case 'sent':
        return 'bg-green-100 text-green-800';
      case 'no_match':
        return 'bg-red-100 text-red-800';
      case 'no_face':
        return 'bg-yellow-100 text-yellow-800';
      case 'no_parent':
        return 'bg-orange-100 text-orange-800';
      case 'no_reference':
        return 'bg-blue-100 text-blue-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5" />
            Upload et Traitement de Dossier Photos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Sélection des fichiers */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <div className="space-y-2">
              <p className="text-lg font-medium">Sélectionner les photos du jour</p>
              <p className="text-gray-600">Choisissez toutes les photos à traiter automatiquement</p>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelection}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>
          </div>

          {/* Informations sur les fichiers sélectionnés */}
          {selectedFiles.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Image className="h-5 w-5 text-blue-600" />
                <h3 className="font-medium text-blue-900">
                  {selectedFiles.length} image{selectedFiles.length > 1 ? 's' : ''} sélectionnée{selectedFiles.length > 1 ? 's' : ''}
                </h3>
              </div>
              <p className="text-sm text-blue-700">
                Chaque image sera traitée individuellement pour la reconnaissance faciale et envoyée automatiquement aux parents correspondants.
              </p>
            </div>
          )}

          {/* Bouton de traitement */}
          <div className="flex gap-4">
            <Button
              onClick={processFolder}
              disabled={selectedFiles.length === 0 || isProcessing}
              className="flex-1"
              size="lg"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Traitement en cours...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Traiter et Envoyer les Photos
                </>
              )}
            </Button>
          </div>

          {/* Barre de progression */}
          {isProcessing && (
            <div className="space-y-2">
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-gray-600 text-center">
                Traitement en cours... {processedCount} photos envoyées
              </p>
            </div>
          )}

          {/* Résultats du traitement */}
          {results.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Résultats du Traitement</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {results.map((result, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {getResultIcon(result.status)}
                        <div>
                          <p className="font-medium">{result.file}</p>
                          {result.child && (
                            <p className="text-sm text-gray-600">Enfant: {result.child}</p>
                          )}
                          {result.error && (
                            <p className="text-sm text-red-600">Erreur: {result.error}</p>
                          )}
                        </div>
                      </div>
                      <Badge className={getResultColor(result.status)}>
                        {getResultText(result.status)}
                      </Badge>
                    </div>
                  ))}
                </div>

                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-2">Résumé</h4>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Total traité</p>
                      <p className="font-bold">{results.length}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Photos envoyées</p>
                      <p className="font-bold text-green-600">
                        {results.filter(r => r.status === 'sent').length}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Non reconnus</p>
                      <p className="font-bold text-red-600">
                        {results.filter(r => r.status === 'no_match').length}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Pas de référence</p>
                      <p className="font-bold text-blue-600">
                        {results.filter(r => r.status === 'no_reference').length}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Erreurs</p>
                      <p className="font-bold text-red-600">
                        {results.filter(r => r.status === 'error').length}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
