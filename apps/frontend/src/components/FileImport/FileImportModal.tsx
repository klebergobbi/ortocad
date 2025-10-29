import { useState, useRef } from 'react';
import { parseZapFile } from '../../utils/zapParser';
import { ZAFParser } from '../../utils/ZAFParser';
import { plantigraphyProcessor } from '../../utils/plantigraphyProcessor';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Alert,
  Chip,
  IconButton,
} from '@mui/material';
import {
  CloudUpload,
  Description,
  Image,
  ThreeDRotation,
  Delete,
  CheckCircle,
  Error,
  Close,
} from '@mui/icons-material';

interface FileImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (files: ImportedFile[]) => void;
}

interface ImportedFile {
  id: string;
  name: string;
  size: number;
  type: 'baropodometry' | 'scan3d' | 'plantigraphy';
  file: File;
  preview?: string;
  data?: string | ArrayBuffer | any; // Permitir tipos mais flexíveis para diferentes processamentos
  status: 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
}

const supportedFormats = {
  baropodometry: ['.csv', '.txt', '.xml', '.json', '.zap', '.zaf'],
  scan3d: ['.stl', '.obj', '.ply', '.3ds'],
  plantigraphy: ['.jpg', '.jpeg', '.png', '.bmp', '.tiff'],
};

const getFileTypeIcon = (type: string) => {
  switch (type) {
    case 'baropodometry':
      return <Description sx={{ fontSize: 40 }} />;
    case 'scan3d':
      return <ThreeDRotation sx={{ fontSize: 40 }} />;
    case 'plantigraphy':
      return <Image sx={{ fontSize: 40 }} />;
    default:
      return <Description sx={{ fontSize: 40 }} />;
  }
};

const detectFileType = (file: File): string => {
  const extension = '.' + file.name.split('.').pop()?.toLowerCase();
  
  if (supportedFormats.baropodometry.includes(extension)) {
    return 'baropodometry';
  }
  if (supportedFormats.scan3d.includes(extension)) {
    return 'scan3d';
  }
  if (supportedFormats.plantigraphy.includes(extension)) {
    return 'plantigraphy';
  }
  
  return 'unknown';
};

const getFileTypeLabel = (type: string) => {
  switch (type) {
    case 'baropodometry':
      return 'Baropodometria';
    case 'scan3d':
      return 'Scan 3D';
    case 'plantigraphy':
      return 'Plantigrafia';
    default:
      return 'Desconhecido';
  }
};

export default function FileImportModal({ open, onClose, onImport }: FileImportModalProps) {
  const [files, setFiles] = useState<ImportedFile[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateFileId = () => Math.random().toString(36).substr(2, 9);

  const createFilePreview = (file: File): Promise<string | undefined> => {
    return new Promise((resolve) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
      } else {
        resolve(undefined);
      }
    });
  };

  const processFile = async (file: File) => {
    const fileType = detectFileType(file);
    
    if (fileType === 'unknown') {
      const importedFile: ImportedFile = {
        id: generateFileId(),
        name: file.name,
        size: file.size,
        type: fileType as any,
        file,
        status: 'error',
        progress: 100,
        error: 'Formato de arquivo não suportado'
      };
      setFiles(prev => [...prev, importedFile]);
      return;
    }
    
    const importedFile: ImportedFile = {
      id: generateFileId(),
      name: file.name,
      size: file.size,
      type: fileType as any,
      file,
      status: 'uploading',
      progress: 0,
    };

    setFiles(prev => [...prev, importedFile]);

    try {
      // Processar arquivo baseado no tipo
      let preview: string | undefined;
      let data: string | ArrayBuffer | undefined;
      
      if (fileType === 'plantigraphy') {
        // Para imagens, processar e criar preview
        try {
          const processed = await plantigraphyProcessor.processImage(file, {
            threshold: 128,
            removeNoise: true,
            contrastBoost: 1.2,
            autoDetectFoot: true
          });
          
          // Criar preview da imagem processada
          preview = URL.createObjectURL(processed.processedImage);
          data = {
            originalImage: await createFilePreview(file),
            processedImage: preview,
            footContour: processed.footContour,
            dimensions: processed.dimensions
          };
        } catch (error) {
          console.warn('Erro no processamento de plantigrafia, usando imagem original:', error);
          preview = await createFilePreview(file);
          data = preview;
        }
      } else if (fileType === 'baropodometry') {
        // Verificar se é arquivo .ZAP ou .ZAF
        const extension = '.' + file.name.split('.').pop()?.toLowerCase();
        if (extension === '.zap') {
          try {
            const zapData = await parseZapFile(file);
            data = zapData;
          } catch (error) {
            console.warn('Erro ao processar arquivo .ZAP, lendo como texto:', error);
            data = await readFileAsText(file);
          }
        } else if (extension === '.zaf') {
          try {
            const zafData = await ZAFParser.parse(file);
            // Converter para formato compatível com a visualização
            data = ZAFParser.convertToVisualizationData(zafData);
          } catch (error) {
            console.warn('Erro ao processar arquivo .ZAF:', error);
            throw new Error('Arquivo .ZAF não é válido ou está corrompido');
          }
        } else {
          // Para outros dados de baropodometria, ler como texto
          data = await readFileAsText(file);
        }
      } else if (fileType === 'scan3d') {
        // Para scans 3D, ler como ArrayBuffer
        data = await readFileAsArrayBuffer(file);
      }
      
      // Simular processamento com progresso
      const simulateProcessing = () => {
        let progress = 0;
        const interval = setInterval(() => {
          progress += Math.random() * 20 + 10;
          if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setFiles(prev => prev.map(f => 
              f.id === importedFile.id 
                ? { ...f, status: 'success', progress: 100, preview, data }
                : f
            ));
          } else {
            setFiles(prev => prev.map(f => 
              f.id === importedFile.id 
                ? { ...f, progress }
                : f
            ));
          }
        }, 150);
      };
      
      simulateProcessing();
    } catch (error) {
      setFiles(prev => prev.map(f => 
        f.id === importedFile.id 
          ? { ...f, status: 'error', progress: 100, error: 'Erro ao processar arquivo' }
          : f
      ));
    }
  };
  
  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };
  
  const readFileAsArrayBuffer = (file: File): Promise<ArrayBuffer> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as ArrayBuffer);
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  };

  const handleFileSelect = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;
    
    Array.from(selectedFiles).forEach(processFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const removeFile = (fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleImport = () => {
    const successfulFiles = files.filter(f => f.status === 'success');
    onImport(successfulFiles);
    setFiles([]);
    onClose();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const successfulFiles = files.filter(f => f.status === 'success');
  const hasErrors = files.some(f => f.status === 'error');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Importar Arquivos</Typography>
          <IconButton onClick={onClose}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        {/* Área de Upload */}
        <Paper
          sx={{
            p: 4,
            mb: 3,
            border: '2px dashed',
            borderColor: dragOver ? 'primary.main' : 'grey.300',
            backgroundColor: dragOver ? 'primary.50' : 'grey.50',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Arraste arquivos aqui ou clique para selecionar
          </Typography>
          <Typography variant="body2" color="textSecondary" paragraph>
            Formatos suportados:
          </Typography>
          <Box display="flex" justifyContent="center" gap={1} flexWrap="wrap">
            <Chip label="Baropodometria (.csv, .txt, .xml, .json, .zap, .zaf)" size="small" />
            <Chip label="Scan 3D (.stl, .obj, .ply, .3ds)" size="small" />
            <Chip label="Plantigrafia (.jpg, .png, .bmp, .tiff)" size="small" />
          </Box>
        </Paper>

        <input
          type="file"
          multiple
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={(e) => handleFileSelect(e.target.files)}
          accept=".csv,.txt,.xml,.json,.zap,.zaf,.stl,.obj,.ply,.3ds,.jpg,.jpeg,.png,.bmp,.tiff"
        />

        {/* Lista de Arquivos */}
        {files.length > 0 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Arquivos Importados ({files.length})
            </Typography>
            
            {hasErrors && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                Alguns arquivos não puderam ser processados. Verifique os formatos suportados.
              </Alert>
            )}

            <Grid container spacing={2}>
              {files.map((file) => (
                <Grid item xs={12} key={file.id}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Box color={file.status === 'error' ? 'error.main' : 'primary.main'}>
                          {getFileTypeIcon(file.type)}
                        </Box>
                        
                        <Box flexGrow={1}>
                          <Typography variant="subtitle1">{file.name}</Typography>
                          <Typography variant="body2" color="textSecondary">
                            {formatFileSize(file.size)} • {getFileTypeLabel(file.type)}
                          </Typography>
                          
                          {file.status === 'uploading' && (
                            <Box mt={1}>
                              <LinearProgress variant="determinate" value={file.progress} />
                              <Typography variant="caption" color="textSecondary">
                                {Math.round(file.progress)}%
                              </Typography>
                            </Box>
                          )}
                        </Box>

                        {file.preview && (
                          <Box>
                            <img
                              src={file.preview}
                              alt="Preview"
                              style={{
                                width: 60,
                                height: 60,
                                objectFit: 'cover',
                                borderRadius: 4,
                              }}
                            />
                          </Box>
                        )}

                        <Box display="flex" alignItems="center" gap={1}>
                          {file.status === 'success' && (
                            <CheckCircle color="success" />
                          )}
                          {file.status === 'error' && (
                            <Error color="error" />
                          )}
                          <IconButton onClick={() => removeFile(file.id)} size="small">
                            <Delete />
                          </IconButton>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={handleImport}
          disabled={successfulFiles.length === 0}
        >
          Importar {successfulFiles.length > 0 && `(${successfulFiles.length})`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}