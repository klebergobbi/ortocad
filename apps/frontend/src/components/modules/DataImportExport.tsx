import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  LinearProgress,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  CloudUpload as ImportIcon,
  CloudDownload as ExportIcon,
  Archive as ArchiveIcon,
  Description as FileIcon,
  DataArray as DataIcon,
  Settings as ConfigIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Folder as FolderIcon,
  InsertDriveFile as DocumentIcon,
  Image as ImageIcon,
  ThreeDRotation as ModelIcon
} from '@mui/icons-material';

interface ImportTask {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  result?: any;
  error?: string;
}

interface ExportFormat {
  id: string;
  name: string;
  description: string;
  extension: string;
  category: 'cad' | 'manufacturing' | 'report' | 'backup';
  features: string[];
}

interface ExportTask {
  id: string;
  name: string;
  format: ExportFormat;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  fileSize?: number;
  downloadUrl?: string;
  error?: string;
}

const DataImportExport: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [importTasks, setImportTasks] = useState<ImportTask[]>([]);
  const [exportTasks, setExportTasks] = useState<ExportTask[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<string>('');
  const [exportDialog, setExportDialog] = useState(false);
  const [exportName, setExportName] = useState('');

  const supportedImportFormats: ExportFormat[] = [
    {
      id: 'stl',
      name: 'STL (Stereolithography)',
      description: 'Formato padrão para impressão 3D e prototipagem',
      extension: '.stl',
      category: 'cad',
      features: ['Geometria 3D', 'Malha triangular', 'Formato binário/ASCII']
    },
    {
      id: 'obj',
      name: 'OBJ (Wavefront)',
      description: 'Formato 3D com suporte a materiais e texturas',
      extension: '.obj',
      category: 'cad',
      features: ['Geometria 3D', 'Materiais', 'Texturas', 'Grupos']
    },
    {
      id: 'ply',
      name: 'PLY (Stanford)',
      description: 'Formato para dados de scanner 3D',
      extension: '.ply',
      category: 'cad',
      features: ['Nuvem de pontos', 'Cores por vértice', 'Propriedades customizadas']
    },
    {
      id: 'step',
      name: 'STEP (Standard)',
      description: 'Padrão industrial para CAD',
      extension: '.step',
      category: 'cad',
      features: ['Geometria precisa', 'Metadados', 'Unidades', 'Histórico']
    },
    {
      id: 'iges',
      name: 'IGES (Initial Graphics)',
      description: 'Formato de intercâmbio CAD legado',
      extension: '.iges',
      category: 'cad',
      features: ['Curvas NURBS', 'Superfícies', 'Anotações']
    }
  ];

  const exportFormats: ExportFormat[] = [
    // CAD Formats
    {
      id: 'stl_export',
      name: 'STL para Impressão 3D',
      description: 'Otimizado para impressoras 3D e fresadoras CNC',
      extension: '.stl',
      category: 'cad',
      features: ['Alta resolução', 'Verificação de integridade', 'Otimização de malha']
    },
    {
      id: 'obj_export',
      name: 'OBJ Completo',
      description: 'Com materiais e texturas aplicadas',
      extension: '.obj',
      category: 'cad',
      features: ['Materiais PBR', 'Texturas HD', 'Metadados']
    },
    {
      id: 'step_export',
      name: 'STEP Paramétrico',
      description: 'Formato CAD com histórico de construção',
      extension: '.step',
      category: 'cad',
      features: ['Precisão paramétrica', 'Histórico', 'Dimensões']
    },
    // Manufacturing Formats
    {
      id: 'gcode',
      name: 'G-Code CNC',
      description: 'Código de máquina para usinagem CNC',
      extension: '.gcode',
      category: 'manufacturing',
      features: ['Toolpaths otimizados', 'Controle de velocidade', 'Coolant']
    },
    {
      id: 'cam_project',
      name: 'Projeto CAM Completo',
      description: 'Setup completo para manufatura',
      extension: '.campx',
      category: 'manufacturing',
      features: ['Ferramentas', 'Fixação', 'Estratégias', 'Simulação']
    },
    // Report Formats
    {
      id: 'pdf_report',
      name: 'Relatório PDF',
      description: 'Relatório técnico completo com imagens',
      extension: '.pdf',
      category: 'report',
      features: ['Drawings técnicos', 'Especificações', 'Análises']
    },
    {
      id: 'excel_data',
      name: 'Planilha Excel',
      description: 'Dados biomecânicos e medições',
      extension: '.xlsx',
      category: 'report',
      features: ['Tabelas de dados', 'Gráficos', 'Análises estatísticas']
    },
    // Backup Formats
    {
      id: 'project_backup',
      name: 'Backup Completo',
      description: 'Projeto completo com todos os dados',
      extension: '.orthobackup',
      category: 'backup',
      features: ['Projeto completo', 'Histórico', 'Configurações', 'Dados do paciente']
    }
  ];

  const handleFileImport = (files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach(file => {
      const task: ImportTask = {
        id: `import_${Date.now()}_${Math.random()}`,
        fileName: file.name,
        fileType: file.name.split('.').pop()?.toLowerCase() || '',
        fileSize: file.size,
        status: 'pending',
        progress: 0
      };

      setImportTasks(prev => [...prev, task]);

      // Simulate import process
      simulateImport(task.id);
    });
  };

  const simulateImport = (taskId: string) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      
      setImportTasks(prev => prev.map(task => {
        if (task.id === taskId) {
          if (progress >= 100) {
            clearInterval(interval);
            return {
              ...task,
              status: Math.random() > 0.1 ? 'completed' : 'error',
              progress: 100,
              result: Math.random() > 0.1 ? {
                vertices: Math.floor(Math.random() * 50000) + 10000,
                faces: Math.floor(Math.random() * 100000) + 20000,
                volume: Math.random() * 100 + 10,
                surfaceArea: Math.random() * 500 + 100
              } : undefined,
              error: Math.random() > 0.1 ? undefined : 'Formato de arquivo não suportado ou arquivo corrompido'
            };
          }
          return { ...task, status: 'processing', progress: Math.min(progress, 100) };
        }
        return task;
      }));
    }, 200);
  };

  const handleExport = () => {
    const format = exportFormats.find(f => f.id === selectedFormat);
    if (!format || !exportName) return;

    const task: ExportTask = {
      id: `export_${Date.now()}`,
      name: exportName,
      format,
      status: 'pending',
      progress: 0
    };

    setExportTasks(prev => [...prev, task]);
    setExportDialog(false);
    setExportName('');
    setSelectedFormat('');

    // Simulate export process
    simulateExport(task.id);
  };

  const simulateExport = (taskId: string) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 12;
      
      setExportTasks(prev => prev.map(task => {
        if (task.id === taskId) {
          if (progress >= 100) {
            clearInterval(interval);
            return {
              ...task,
              status: Math.random() > 0.05 ? 'completed' : 'error',
              progress: 100,
              fileSize: Math.random() > 0.05 ? Math.floor(Math.random() * 50000000) + 1000000 : undefined,
              downloadUrl: Math.random() > 0.05 ? `/downloads/${task.name}.${task.format.extension}` : undefined,
              error: Math.random() > 0.05 ? undefined : 'Erro na exportação: dados corrompidos'
            };
          }
          return { ...task, status: 'processing', progress: Math.min(progress, 100) };
        }
        return task;
      }));
    }, 300);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckIcon color="success" />;
      case 'error': return <ErrorIcon color="error" />;
      case 'processing': return <LinearProgress />;
      default: return <WarningIcon color="warning" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'cad': return <ModelIcon />;
      case 'manufacturing': return <ConfigIcon />;
      case 'report': return <DocumentIcon />;
      case 'backup': return <ArchiveIcon />;
      default: return <FileIcon />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <DataIcon color="primary" />
        Sistema de Import/Export Avançado
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Centro de Dados Unificado
        </Typography>
        <Typography variant="body2">
          Importação e exportação de dados em múltiplos formatos profissionais, com suporte completo para CAD, CAM, relatórios e backups
        </Typography>
      </Alert>

      <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
        <Tab label="Importação" />
        <Tab label="Exportação" />
        <Tab label="Formatos Suportados" />
        <Tab label="Histórico" />
      </Tabs>

      {activeTab === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ImportIcon />
                  Importar Arquivos
                </Typography>

                <Box sx={{ mb: 3, p: 3, border: '2px dashed', borderColor: 'grey.300', borderRadius: 1, textAlign: 'center' }}>
                  <input
                    type="file"
                    multiple
                    accept=".stl,.obj,.ply,.step,.iges,.stp"
                    style={{ display: 'none' }}
                    id="file-upload"
                    onChange={(e) => handleFileImport(e.target.files)}
                  />
                  <label htmlFor="file-upload">
                    <Button
                      variant="contained"
                      component="span"
                      startIcon={<ImportIcon />}
                      size="large"
                    >
                      Selecionar Arquivos
                    </Button>
                  </label>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Suporte: STL, OBJ, PLY, STEP, IGES (máx. 100MB por arquivo)
                  </Typography>
                </Box>

                <Typography variant="subtitle2" gutterBottom>
                  Formatos Rápidos
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                  {supportedImportFormats.map(format => (
                    <Chip
                      key={format.id}
                      label={format.extension.toUpperCase()}
                      icon={getCategoryIcon(format.category)}
                      onClick={() => document.getElementById('file-upload')?.click()}
                      clickable
                    />
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Status de Importação
                </Typography>

                {importTasks.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Nenhuma importação em andamento
                  </Typography>
                ) : (
                  <List>
                    {importTasks.slice(-5).map(task => (
                      <ListItem key={task.id}>
                        <ListItemIcon>
                          {getStatusIcon(task.status)}
                        </ListItemIcon>
                        <ListItemText
                          primary={task.fileName}
                          secondary={
                            <Box>
                              <Typography variant="caption" display="block">
                                {formatFileSize(task.fileSize)} • {task.fileType.toUpperCase()}
                              </Typography>
                              {task.status === 'processing' && (
                                <LinearProgress variant="determinate" value={task.progress} sx={{ mt: 1 }} />
                              )}
                              {task.status === 'completed' && task.result && (
                                <Typography variant="caption" color="success.main">
                                  {task.result.vertices.toLocaleString()} vértices • {task.result.faces.toLocaleString()} faces
                                </Typography>
                              )}
                              {task.status === 'error' && (
                                <Typography variant="caption" color="error.main">
                                  {task.error}
                                </Typography>
                              )}
                            </Box>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {activeTab === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ExportIcon />
                  Exportar Dados
                </Typography>

                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => setExportDialog(true)}
                  startIcon={<ExportIcon />}
                  size="large"
                  sx={{ mb: 2 }}
                >
                  Nova Exportação
                </Button>

                <Typography variant="subtitle2" gutterBottom>
                  Exportações Rápidas
                </Typography>
                <List dense>
                  <ListItem button onClick={() => { setSelectedFormat('stl_export'); setExportDialog(true); }}>
                    <ListItemIcon><ModelIcon /></ListItemIcon>
                    <ListItemText primary="STL para Impressão" secondary="Modelo otimizado" />
                  </ListItem>
                  <ListItem button onClick={() => { setSelectedFormat('gcode'); setExportDialog(true); }}>
                    <ListItemIcon><ConfigIcon /></ListItemIcon>
                    <ListItemText primary="G-Code CNC" secondary="Pronto para usinagem" />
                  </ListItem>
                  <ListItem button onClick={() => { setSelectedFormat('pdf_report'); setExportDialog(true); }}>
                    <ListItemIcon><DocumentIcon /></ListItemIcon>
                    <ListItemText primary="Relatório PDF" secondary="Documentação técnica" />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Fila de Exportação
                </Typography>

                {exportTasks.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Nenhuma exportação em andamento
                  </Typography>
                ) : (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Nome</TableCell>
                          <TableCell>Formato</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Progresso</TableCell>
                          <TableCell>Ações</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {exportTasks.map(task => (
                          <TableRow key={task.id}>
                            <TableCell>{task.name}</TableCell>
                            <TableCell>
                              <Chip 
                                label={task.format.name} 
                                size="small" 
                                icon={getCategoryIcon(task.format.category)}
                              />
                            </TableCell>
                            <TableCell>
                              {getStatusIcon(task.status)}
                            </TableCell>
                            <TableCell>
                              {task.status === 'processing' ? (
                                <LinearProgress variant="determinate" value={task.progress} />
                              ) : (
                                `${task.progress}%`
                              )}
                            </TableCell>
                            <TableCell>
                              {task.status === 'completed' && task.downloadUrl && (
                                <Button size="small" variant="outlined">
                                  Download ({task.fileSize ? formatFileSize(task.fileSize) : ''})
                                </Button>
                              )}
                              {task.status === 'error' && (
                                <Typography variant="caption" color="error">
                                  {task.error}
                                </Typography>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {activeTab === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Formatos Suportados
            </Typography>
            
            <Grid container spacing={2}>
              {['cad', 'manufacturing', 'report', 'backup'].map(category => (
                <Grid item xs={12} md={6} key={category}>
                  <Card>
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getCategoryIcon(category)}
                        {category.toUpperCase()}
                      </Typography>
                      
                      <List dense>
                        {exportFormats.filter(f => f.category === category).map(format => (
                          <ListItem key={format.id}>
                            <ListItemText
                              primary={`${format.name} (${format.extension})`}
                              secondary={
                                <Box>
                                  <Typography variant="body2" color="text.secondary">
                                    {format.description}
                                  </Typography>
                                  <Box sx={{ mt: 0.5 }}>
                                    {format.features.map(feature => (
                                      <Chip key={feature} label={feature} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                                    ))}
                                  </Box>
                                </Box>
                              }
                            />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      )}

      {activeTab === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Histórico de Operações
                </Typography>

                <Alert severity="success" sx={{ mb: 2 }}>
                  Total processado hoje: {importTasks.length + exportTasks.length} operações
                </Alert>

                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Tipo</TableCell>
                        <TableCell>Nome</TableCell>
                        <TableCell>Formato</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Data/Hora</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {[...importTasks.map(t => ({...t, type: 'Import'})), ...exportTasks.map(t => ({...t, type: 'Export', fileName: t.name}))]
                        .sort((a, b) => b.id.localeCompare(a.id))
                        .slice(0, 10)
                        .map(task => (
                        <TableRow key={task.id}>
                          <TableCell>
                            <Chip 
                              label={task.type} 
                              color={task.type === 'Import' ? 'info' : 'secondary'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{task.fileName || (task as any).name}</TableCell>
                          <TableCell>
                            {task.type === 'Import' ? 
                              (task as ImportTask).fileType.toUpperCase() : 
                              (task as ExportTask).format.extension.toUpperCase()
                            }
                          </TableCell>
                          <TableCell>
                            {getStatusIcon(task.status)}
                          </TableCell>
                          <TableCell>
                            {new Date().toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Export Dialog */}
      <Dialog open={exportDialog} onClose={() => setExportDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Nova Exportação</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nome do Arquivo"
                value={exportName}
                onChange={(e) => setExportName(e.target.value)}
                placeholder="Digite o nome do arquivo..."
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Formato de Exportação</InputLabel>
                <Select
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                  label="Formato de Exportação"
                >
                  {exportFormats.map(format => (
                    <MenuItem key={format.id} value={format.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getCategoryIcon(format.category)}
                        {format.name} ({format.extension})
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            {selectedFormat && (
              <Grid item xs={12}>
                <Alert severity="info">
                  <Typography variant="subtitle2">
                    {exportFormats.find(f => f.id === selectedFormat)?.name}
                  </Typography>
                  <Typography variant="body2">
                    {exportFormats.find(f => f.id === selectedFormat)?.description}
                  </Typography>
                </Alert>
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportDialog(false)}>Cancelar</Button>
          <Button 
            onClick={handleExport} 
            variant="contained"
            disabled={!exportName || !selectedFormat}
          >
            Exportar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DataImportExport;