# OrthoFoot 3D Palmilha

Aplicativo web profissional para visualização e edição de palmilhas ortopédicas em 3D, replicando as funcionalidades do OrthoFoot 3D Printer.

## 🚀 Funcionalidades

### Visualização 3D
- **Renderização realista** com Three.js
- **Navegação fluida** com OrbitControls
- **Iluminação profissional** com sombras
- **Vistas predefinidas** (superior, lateral, frontal, isométrica)

### Ferramentas Interativas
- 🔄 **Rotação** - Rotação automática do modelo
- 🔍 **Zoom** - Controle de aproximação
- ✋ **Panorâmica** - Movimento da câmera
- 📏 **Medição** - Ferramenta de medidas
- ✏️ **Edição** - Modificação interativa
- 💾 **Exportação** - STL, OBJ, JSON
- 🖨️ **Impressão 3D** - Preparação para manufatura

### Controles Anatômicos
- **Dimensões ajustáveis**: comprimento, largura, altura do arco
- **Correções ortopédicas**: suporte do arco medial, almofadas metatarsais
- **Parâmetros customizáveis**: espessura, concha do calcanhar
- **Validação automática** de limites anatômicos

## 🎨 Interface

### Cores do Sistema
- **Fundo**: #2B4A7C (azul escuro profissional)
- **Modelo**: #D4B08A (tom bege natural da palmilha)
- **Base de suporte**: #0066FF (azul royal)
- **Interface**: #F0F0F0 (cinza claro)
- **Destaque**: #00D4AA (verde água)

### Responsividade
- **Desktop**: Interface completa com todos os controles
- **Tablet**: Layout adaptado com controles simplificados
- **Mobile**: Interface otimizada para toque

## 🛠️ Tecnologias

- **React 18** - Framework frontend moderno
- **Three.js** - Engine 3D para renderização
- **@react-three/fiber** - Integração React + Three.js
- **@react-three/drei** - Componentes e utilitários 3D

## 📦 Instalação

```bash
# Clone o repositório
git clone [repository-url]
cd orthofoot-app

# Instale as dependências
npm install

# Execute o aplicativo
npm start

# Acesse http://localhost:3000
```

## 🎯 Como Usar

### 1. Navegação Básica
- **Mouse**: Clique e arraste para rotacionar
- **Scroll**: Zoom in/out
- **Ctrl + Clique**: Panorâmica

### 2. Ferramentas
- Selecione uma ferramenta na barra superior
- Use os controles laterais para ajustar parâmetros
- Visualize mudanças em tempo real

### 3. Ajustes Anatômicos
- **Comprimento**: 15-35 cm
- **Largura**: 6-15 cm  
- **Altura do arco**: 0-5 cm
- **Correções ortopédicas**: 0-2.0

### 4. Vistas Predefinidas
- **Superior**: Vista de cima da palmilha
- **Lateral**: Perfil lateral do arco
- **Frontal**: Vista frontal da largura
- **Isométrica**: Vista 3D completa

### 5. Exportação
- Clique no botão "Exportar STL"
- Arquivo será baixado automaticamente
- Compatível com impressoras 3D

## 🏗️ Arquitetura

### Componentes Principais
```
src/
├── components/
│   ├── Viewer3D.js      # Renderização 3D principal
│   ├── Toolbar.js       # Barra de ferramentas
│   ├── Controls.js      # Controles de parâmetros
│   └── FootModel.js     # Modelo 3D da palmilha
├── utils/
│   ├── geometryUtils.js # Utilitários de geometria
│   └── anatomyGenerator.js # Geração anatômica
└── styles/
    └── main.css         # Estilos principais
```

### Geometria Anatômica
- **Curvas B-spline** para suavidade natural
- **Arco medial** com altura parametrizável
- **Borda lateral** anatomicamente correta
- **Almofadas metatarsais** posicionadas precisamente

## 🔧 Configuração Avançada

### Parâmetros de Câmera
```javascript
CAMERA_SETTINGS = {
  position: [15, 15, 15],
  fov: 45,
  minDistance: 5,
  maxDistance: 50
}
```

### Iluminação Profissional
```javascript
LIGHTING = {
  ambient: { intensity: 0.4 },
  directional: { intensity: 0.8, castShadow: true },
  point: { intensity: 0.3 }
}
```

## 📊 Performance

- **Target**: 60 FPS constante
- **Geometria otimizada** com LOD
- **Renderização eficiente** com Three.js
- **Memory management** automático

## 🔒 Segurança

- **Validação de entrada** para todos os parâmetros
- **Limites anatômicos** respeitados
- **Sanitização** de dados de exportação

## 🧪 Testes

```bash
# Executar testes unitários
npm test

# Testes de performance
npm run test:performance

# Build para produção
npm run build
```

## 📈 Futuras Melhorias

- [ ] Import de scans 3D reais
- [ ] Biblioteca de templates anatômicos
- [ ] Análise biomecânica integrada
- [ ] Simulação de pressão plantar
- [ ] Integração com impressoras 3D
- [ ] Modo colaborativo multi-usuário

## 🤝 Contribuição

1. Fork o projeto
2. Crie sua feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 📞 Suporte

Para suporte técnico ou dúvidas:
- **Email**: suporte@orthofoot.com
- **Documentação**: [docs.orthofoot.com](https://docs.orthofoot.com)
- **Issues**: [GitHub Issues](https://github.com/orthofoot/issues)

---

**OrthoFoot 3D Palmilha** - Tecnologia avançada para ortopedia personalizada 🦶✨