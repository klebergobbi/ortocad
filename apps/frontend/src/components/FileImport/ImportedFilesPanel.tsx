import { useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Switch,
  Slider,
  FormControlLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  Chip,
  Divider,
} from '@mui/material';
import {
  ExpandMore,
  Visibility,
  VisibilityOff,
  Delete,
  Settings,
  CenterFocusStrong,
} from '@mui/icons-material';

interface ImportedFile {
  id: string;
  name: string;
  type: 'baropodometry' | 'scan3d' | 'plantigraphy';
  visible: boolean;
  opacity: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}

interface ImportedFilesPanelProps {
  files: ImportedFile[];
  onUpdateFile: (fileId: string, updates: Partial<ImportedFile>) => void;
  onRemoveFile: (fileId: string) => void;
  onCenterFile: (fileId: string) => void;
}

const getFileTypeColor = (type: string) => {
  switch (type) {
    case 'baropodometry':
      return 'primary';
    case 'scan3d':
      return 'secondary';
    case 'plantigraphy':
      return 'success';
    default:
      return 'default';
  }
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

export default function ImportedFilesPanel({
  files,
  onUpdateFile,
  onRemoveFile,
  onCenterFile,
}: ImportedFilesPanelProps) {
  const [expandedFile, setExpandedFile] = useState<string | null>(null);

  const handleAccordionChange = (fileId: string) => (
    _event: React.SyntheticEvent,
    isExpanded: boolean
  ) => {
    setExpandedFile(isExpanded ? fileId : null);
  };

  if (files.length === 0) {
    return (
      <Box textAlign="center" p={3}>
        <Typography variant="body2" color="textSecondary">
          Nenhum arquivo importado
        </Typography>
        <Typography variant="caption" color="textSecondary">
          Use o botão "Importar Arquivo" para adicionar dados
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Arquivos Importados ({files.length})
      </Typography>
      
      {files.map((file) => (
        <Accordion
          key={file.id}
          expanded={expandedFile === file.id}
          onChange={handleAccordionChange(file.id)}
          sx={{ mb: 1 }}
        >
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Box display="flex" alignItems="center" width="100%" mr={2}>
              <Box flexGrow={1}>
                <Typography variant="subtitle2" noWrap>
                  {file.name}
                </Typography>
                <Chip
                  label={getFileTypeLabel(file.type)}
                  size="small"
                  color={getFileTypeColor(file.type) as any}
                  variant="outlined"
                />
              </Box>
              
              <Box display="flex" alignItems="center" gap={1}>
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateFile(file.id, { visible: !file.visible });
                  }}
                >
                  {file.visible ? <Visibility /> : <VisibilityOff />}
                </IconButton>
                
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFile(file.id);
                  }}
                  color="error"
                >
                  <Delete />
                </IconButton>
              </Box>
            </Box>
          </AccordionSummary>
          
          <AccordionDetails>
            <Box>
              {/* Controle de Visibilidade */}
              <FormControlLabel
                control={
                  <Switch
                    checked={file.visible}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onUpdateFile(file.id, { visible: e.target.checked })}
                  />
                }
                label="Visível"
              />
              
              <Divider sx={{ my: 2 }} />
              
              {/* Controle de Opacidade */}
              <Typography variant="subtitle2" gutterBottom>
                Opacidade
              </Typography>
              <Slider
                value={file.opacity}
                min={0}
                max={1}
                step={0.1}
                onChange={(_e: Event, value: number | number[]) => onUpdateFile(file.id, { opacity: value as number })}
                valueLabelDisplay="auto"
                valueLabelFormat={(value: number) => `${Math.round(value * 100)}%`}
                disabled={!file.visible}
              />
              
              {/* Controle de Escala */}
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                Escala
              </Typography>
              <Slider
                value={file.scale}
                min={0.1}
                max={3}
                step={0.1}
                onChange={(_e: Event, value: number | number[]) => onUpdateFile(file.id, { scale: value as number })}
                valueLabelDisplay="auto"
                valueLabelFormat={(value: number) => `${value}x`}
                disabled={!file.visible}
              />
              
              {/* Controles de Posição */}
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                Posição X
              </Typography>
              <Slider
                value={file.offsetX}
                min={-50}
                max={50}
                onChange={(_e: Event, value: number | number[]) => onUpdateFile(file.id, { offsetX: value as number })}
                valueLabelDisplay="auto"
                valueLabelFormat={(value: number) => `${value}mm`}
                disabled={!file.visible}
              />
              
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                Posição Y
              </Typography>
              <Slider
                value={file.offsetY}
                min={-50}
                max={50}
                onChange={(_e: Event, value: number | number[]) => onUpdateFile(file.id, { offsetY: value as number })}
                valueLabelDisplay="auto"
                valueLabelFormat={(value: number) => `${value}mm`}
                disabled={!file.visible}
              />
              
              {/* Botões de Ação */}
              <Box mt={2} display="flex" gap={1}>
                <Button
                  size="small"
                  startIcon={<CenterFocusStrong />}
                  onClick={() => onCenterFile(file.id)}
                  disabled={!file.visible}
                >
                  Centralizar
                </Button>
                
                <Button
                  size="small"
                  startIcon={<Settings />}
                  onClick={() => {
                    onUpdateFile(file.id, {
                      opacity: 1,
                      scale: 1,
                      offsetX: 0,
                      offsetY: 0,
                    });
                  }}
                  disabled={!file.visible}
                >
                  Resetar
                </Button>
              </Box>
            </Box>
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
}