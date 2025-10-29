import * as THREE from 'three';
import { useMemo } from 'react';

/**
 * Componente para criar texturas realistas da palmilha
 */

export const useInsoleTexture = (color: string = '#E8D5C4', roughness: number = 0.7) => {
  const texture = useMemo(() => {
    // Criar canvas para textura procedural
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    canvas.width = 512;
    canvas.height = 512;
    
    // Cor base
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 512, 512);
    
    // Adicionar ruído sutil para textura
    const imageData = ctx.getImageData(0, 0, 512, 512);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 10;
      data[i] = Math.max(0, Math.min(255, data[i] + noise));     // R
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise)); // G
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise)); // B
    }
    
    ctx.putImageData(imageData, 0, 0);
    
    // Adicionar padrão sutil de aderência
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = '#000';
    
    // Pequenos pontos para aderência
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const size = Math.random() * 2 + 0.5;
      
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Criar textura Three.js
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    
    return texture;
  }, [color]);
  
  return texture;
};

export const useInsoleNormalMap = () => {
  const normalMap = useMemo(() => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    canvas.width = 256;
    canvas.height = 256;
    
    // Criar normal map sutil
    const imageData = ctx.getImageData(0, 0, 256, 256);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      // Normal map base (azul = normal para cima)
      data[i] = 128;     // R (X)
      data[i + 1] = 128; // G (Y)
      data[i + 2] = 255; // B (Z)
      data[i + 3] = 255; // A
      
      // Adicionar variação sutil
      const noise = (Math.random() - 0.5) * 20;
      data[i] = Math.max(0, Math.min(255, data[i] + noise));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    }
    
    ctx.putImageData(imageData, 0, 0);
    
    const normalTexture = new THREE.CanvasTexture(canvas);
    normalTexture.wrapS = THREE.RepeatWrapping;
    normalTexture.wrapT = THREE.RepeatWrapping;
    normalTexture.repeat.set(4, 4);
    
    return normalTexture;
  }, []);
  
  return normalMap;
};