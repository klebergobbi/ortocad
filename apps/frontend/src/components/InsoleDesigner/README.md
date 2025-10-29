# Insole Designer Module

## Visão Geral

O módulo InsoleDesigner é uma aplicação completa para design de palmilhas ortopédicas com visualização 3D em tempo real. Implementa todas as funcionalidades especificadas na imagem de referência.

## Funcionalidades Implementadas

### ✅ Sistema de Perfil de Palmilha
- Importação de padrões de sapatos (botão "Choose File")
- Ajuste de perfil da palmilha às medidas do sapato
- Sistema de templates pré-definidos
- Suporte de arco ajustável (toggle "Adjustable arch support")

### ✅ Parâmetros de Medição
- **Toe Radius**: 40mm (controle deslizante 20-60mm)
- **Inside Width**: 50mm (controle deslizante 30-70mm)
- **Outside Width**: 50mm (controle deslizante 30-70mm)
- **Instep Offset**: 35mm (controle deslizante 20-50mm)
- **Outstep Offset**: 35mm (controle deslizante 20-50mm)
- **Heel Radius**: 40mm (controle deslizante 20-60mm)
- **Comprimento total**: 260mm (calculado automaticamente)
- **Altura**: 180mm (calculado automaticamente)

### ✅ Pontos de Referência
- Sistema de pontos P1 a P6 implementado
- P1 e P2: extremidades do comprimento
- P3 e P4: pontos de largura
- P5 e P6: pontos de offset
- Linha datum central conectando P1 e P2

### ✅ Visualização 3D
- Vista superior detalhada da palmilha
- Contorno anatômico realista usando curvas Bézier
- Grades de referência e medições
- Zoom e rotação da visualização (OrbitControls)
- Diferentes modos de visualização (wireframe, sólido)
- Espessura variável anatômica

### ✅ Interface de Usuário
- Painel lateral esquerdo com todos os controles
- Abas numeradas (1, 2, 3, 4) para diferentes seções
- Seção "Profile" ativa por padrão
- Botões de ação: "Reset", "Next"
- Status "Ready for analysis" (verde)
- Design responsivo

### ✅ Sistema de Exportação
- Exportar para PDF com medições e visualização
- Exportar modelo 3D (STL, OBJ, AMF)
- Menu dropdown para seleção de formato
- Preservação de canvas para captura de imagem

### ✅ Características Técnicas
- Medições em milímetros
- Sistema de coordenadas preciso
- Cálculos automáticos de curvatura
- Ajuste dinâmico de parâmetros
- Validação de medidas

## Arquitetura

### Frontend Components
```
InsoleDesigner/
├── InsoleDesigner.tsx      # Componente principal
├── InsoleModel.tsx         # Modelo 3D da palmilha
├── geometry.ts             # Geração de geometria 3D
├── exportUtils.ts          # Utilitários de exportação
├── types.ts                # Tipos TypeScript
├── InsoleDesigner.css      # Estilos CSS
└── index.ts                # Exports
```

### Backend API
```
insole/
├── dto/                    # Data Transfer Objects
├── entities/               # Entidades TypeORM
├── insole.controller.ts    # Controlador REST
├── insole.service.ts       # Lógica de negócio
└── insole.module.ts        # Módulo NestJS
```

## Endpoints API

### Designs de Palmilha
- `POST /insole` - Criar novo design
- `GET /insole` - Listar designs
- `GET /insole/:id` - Obter design específico
- `PATCH /insole/:id` - Atualizar design
- `DELETE /insole/:id` - Deletar design

### Funcionalidades Avançadas
- `POST /insole/:id/generate-model` - Gerar modelo 3D
- `POST /insole/:id/upload-scan` - Upload de scan do pé
- `GET /insole/:id/export/:format` - Exportar em formato específico
- `POST /insole/:id/duplicate` - Duplicar design
- `GET /insole/:id/history` - Histórico de alterações

## Design System

### Cores
- **Cor principal**: #8BC34A (verde)
- **Fundo**: #F5F5F5 (cinza claro)
- **Texto**: #333333 (preto suave)
- **Palmilha**: #F5DEB3 (bege anatômico)

### Componentes
- Material-UI (MUI) para interface
- Three.js para renderização 3D
- React Three Fiber para integração React/Three.js
- jsPDF para exportação PDF

## Geometria 3D

### Algoritmos Implementados
1. **Geração de contorno**: Curvas Bézier cúbicas para forma anatômica
2. **Superfície 3D**: Extrusão com espessura variável
3. **Características anatômicas**: Arco longitudinal, suporte metatarsal
4. **Malha triangular**: Tessellação para renderização eficiente

### Parâmetros Geométricos
- **Toe Section**: Curvatura frontal suave
- **Lateral/Medial**: Curvaturas laterais anatomicamente corretas
- **Heel**: Formato arredondado do calcanhar
- **Arch**: Suporte do arco plantar
- **Thickness**: Variação de 4-12mm baseada na anatomia

## Validação e Limites

### Parâmetros Validados
- Toe Radius: 20-60mm
- Inside/Outside Width: 30-70mm
- Instep/Outstep Offset: 20-50mm
- Heel Radius: 20-60mm
- Total Length: 200-320mm
- Height: 150-200mm

## Uso

### Frontend
```jsx
import { InsoleDesigner } from './components/InsoleDesigner';

function App() {
  return (
    <div>
      <InsoleDesigner />
    </div>
  );
}
```

### Backend
```typescript
// Criar novo design
const design = await insoleService.create({
  toeRadius: 40,
  insideWidth: 50,
  outsideWidth: 50,
  // ... outros parâmetros
}, userId);

// Exportar modelo
const stlFile = await insoleService.exportDesign(designId, 'stl', userId);
```

## Instalação

### Dependências Frontend
```bash
npm install @react-three/fiber @react-three/drei three jspdf
```

### Dependências Backend
```bash
npm install @nestjs/typeorm typeorm @nestjs/platform-express multer
```

## Próximos Passos

1. **Integração com Scanners**: Importação de dados de scanners 3D
2. **Análise de Pressão**: Simulação de distribuição de pressão
3. **Templates Médicos**: Biblioteca de templates para condições específicas
4. **Colaboração**: Edição colaborativa em tempo real
5. **Manufatura**: Integração com sistemas de produção

## Conformidade

- **HIPAA**: Dados médicos criptografados
- **Validação**: Todos os parâmetros validados
- **Performance**: Otimizado para 60 FPS
- **Acessibilidade**: Interface acessível