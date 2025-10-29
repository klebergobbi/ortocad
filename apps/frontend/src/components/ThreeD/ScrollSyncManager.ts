import * as THREE from 'three';

export interface ScrollSyncConfig {
  rotationSpeed: number;
  zoomSpeed: number;
  enableRotation: boolean;
  enableZoom: boolean;
  enableBidirectional: boolean;
  minZoom: number;
  maxZoom: number;
  smoothness: number;
  rotationAxis: 'x' | 'y' | 'z' | 'all';
  invertDirection: boolean;
}

export class ScrollSyncManager {
  private model: THREE.Object3D | null = null;
  private camera: THREE.PerspectiveCamera;
  private controls: any;
  private scrollContainers: Map<HTMLElement, {
    side: 'left' | 'right';
    element: HTMLElement;
    lastPosition: number;
    targetRotation: THREE.Euler;
    currentRotation: THREE.Euler;
  }> = new Map();
  private isEnabled: boolean = true;
  private isInternalUpdate: boolean = false;
  
  private config: ScrollSyncConfig = {
    rotationSpeed: 0.008,
    zoomSpeed: 0.002,
    enableRotation: true,
    enableZoom: true,
    enableBidirectional: true,
    minZoom: 30,
    maxZoom: 300,
    smoothness: 0.15,
    rotationAxis: 'y',
    invertDirection: false
  };

  private animationFrameId: number | null = null;
  private targetModelRotation: THREE.Euler = new THREE.Euler();
  private targetCameraDistance: number = 150;

  constructor(camera: THREE.PerspectiveCamera, controls: any) {
    this.camera = camera;
    this.controls = controls;
  }

  /**
   * Define o modelo 3D a ser sincronizado
   */
  public setModel(model: THREE.Object3D): void {
    this.model = model;
  }

  /**
   * Adiciona um container para sincronização de scroll
   */
  public addScrollContainer(container: HTMLElement, side: 'left' | 'right' = 'left'): void {
    if (!this.scrollContainers.has(container)) {
      const containerInfo = {
        side,
        element: container,
        lastPosition: 0,
        targetRotation: new THREE.Euler(),
        currentRotation: new THREE.Euler()
      };
      
      this.scrollContainers.set(container, containerInfo);
      
      // Adicionar listeners
      const scrollHandler = (e: Event) => this.handleScroll(e, side);
      const wheelHandler = (e: WheelEvent) => this.handleModelWheel(e, container);
      
      container.addEventListener('scroll', scrollHandler, { passive: true });
      
      // Store handlers for cleanup
      (container as any).__scrollSyncHandlers = {
        scroll: scrollHandler,
        wheel: wheelHandler
      };
      
      // Adicionar listener de wheel no canvas
      if (this.controls && this.controls.domElement) {
        this.controls.domElement.addEventListener('wheel', wheelHandler, { passive: false });
      }
      
      // Inicializar animação se for o primeiro container
      if (this.scrollContainers.size === 1) {
        this.startAnimationLoop();
      }
    }
  }

  /**
   * Remove um container da sincronização
   */
  public removeScrollContainer(container: HTMLElement): void {
    if (this.scrollContainers.has(container)) {
      // Remove event listeners
      const handlers = (container as any).__scrollSyncHandlers;
      if (handlers) {
        container.removeEventListener('scroll', handlers.scroll);
        if (this.controls && this.controls.domElement) {
          this.controls.domElement.removeEventListener('wheel', handlers.wheel);
        }
        delete (container as any).__scrollSyncHandlers;
      }
      
      this.scrollContainers.delete(container);
      
      // Parar animação se não há mais containers
      if (this.scrollContainers.size === 0) {
        this.stopAnimationLoop();
      }
    }
  }

  /**
   * Manipula o evento de scroll do container
   */
  private handleScroll = (event: Event, side: 'left' | 'right'): void => {
    if (!this.isEnabled || !this.model || this.isInternalUpdate) return;

    const container = event.target as HTMLElement;
    const containerInfo = this.scrollContainers.get(container);
    if (!containerInfo) return;

    const scrollTop = container.scrollTop;
    const scrollHeight = container.scrollHeight - container.clientHeight;
    const scrollPercentage = scrollHeight > 0 ? scrollTop / scrollHeight : 0;
    
    // Calcular mudança de scroll
    const scrollDelta = scrollTop - containerInfo.lastPosition;
    containerInfo.lastPosition = scrollTop;

    if (this.config.enableRotation && this.model) {
      // Rotação mais sofisticada baseada no lado e configuração
      let rotationMultiplier = this.config.invertDirection ? -1 : 1;
      rotationMultiplier *= side === 'left' ? -1 : 1;
      
      const rotationAmount = scrollDelta * this.config.rotationSpeed * rotationMultiplier;
      
      // Aplicar rotação baseada no eixo configurado
      switch (this.config.rotationAxis) {
        case 'x':
          this.targetModelRotation.x += rotationAmount;
          break;
        case 'y':
          this.targetModelRotation.y += rotationAmount;
          break;
        case 'z':
          this.targetModelRotation.z += rotationAmount;
          break;
        case 'all':
          // Distribuir rotação entre eixos baseado no lado
          if (side === 'left') {
            this.targetModelRotation.y += rotationAmount;
          } else {
            this.targetModelRotation.x += rotationAmount * 0.5;
            this.targetModelRotation.y += rotationAmount * 0.5;
          }
          break;
      }
    }

    if (this.config.enableZoom && this.camera) {
      // Zoom baseado na porcentagem total do scroll
      const targetDistance = THREE.MathUtils.lerp(
        this.config.maxZoom,
        this.config.minZoom,
        scrollPercentage
      );
      
      this.targetCameraDistance = targetDistance;
    }

    // Sincronização bidirecional: atualizar outros containers
    if (this.config.enableBidirectional) {
      this.syncOtherContainers(container, scrollPercentage);
    }
  };

  /**
   * Sincroniza outros containers quando um é alterado
   */
  private syncOtherContainers(sourceContainer: HTMLElement, scrollPercentage: number): void {
    this.isInternalUpdate = true;
    
    this.scrollContainers.forEach((containerInfo, container) => {
      if (container !== sourceContainer) {
        const scrollHeight = container.scrollHeight - container.clientHeight;
        const targetScrollTop = scrollPercentage * scrollHeight;
        
        // Aplicar scroll suavemente
        container.scrollTo({
          top: targetScrollTop,
          behavior: 'smooth'
        });
        
        containerInfo.lastPosition = targetScrollTop;
      }
    });
    
    // Reset flag after a short delay
    setTimeout(() => {
      this.isInternalUpdate = false;
    }, 100);
  }

  /**
   * Manipula o evento de wheel no modelo 3D
   */
  private handleModelWheel = (event: WheelEvent, targetContainer?: HTMLElement): void => {
    if (!this.isEnabled || !this.config.enableBidirectional) return;

    // Prevenir zoom padrão do modelo
    event.preventDefault();

    // Calcular scroll amount
    const scrollAmount = event.deltaY * 1.5;
    
    // Se um container específico foi fornecido, atualizar apenas ele
    if (targetContainer && this.scrollContainers.has(targetContainer)) {
      const newScrollTop = Math.max(0, targetContainer.scrollTop + scrollAmount);
      targetContainer.scrollTop = newScrollTop;
    } else {
      // Atualizar todos os containers
      this.scrollContainers.forEach((containerInfo, container) => {
        const newScrollTop = Math.max(0, container.scrollTop + scrollAmount);
        container.scrollTop = newScrollTop;
      });
    }
  };

  /**
   * Loop de animação para interpolação suave
   */
  private startAnimationLoop(): void {
    if (this.animationFrameId) return;
    
    const animate = () => {
      if (this.scrollContainers.size === 0) {
        this.stopAnimationLoop();
        return;
      }
      
      // Interpolação suave da rotação do modelo
      if (this.model && this.config.enableRotation) {
        this.model.rotation.x = THREE.MathUtils.lerp(
          this.model.rotation.x,
          this.targetModelRotation.x,
          this.config.smoothness
        );
        this.model.rotation.y = THREE.MathUtils.lerp(
          this.model.rotation.y,
          this.targetModelRotation.y,
          this.config.smoothness
        );
        this.model.rotation.z = THREE.MathUtils.lerp(
          this.model.rotation.z,
          this.targetModelRotation.z,
          this.config.smoothness
        );
      }
      
      // Interpolação suave da distância da câmera
      if (this.camera && this.config.enableZoom) {
        const currentDistance = this.camera.position.length();
        const newDistance = THREE.MathUtils.lerp(
          currentDistance,
          this.targetCameraDistance,
          this.config.smoothness
        );
        
        if (Math.abs(newDistance - currentDistance) > 0.01) {
          const direction = this.camera.position.clone().normalize();
          this.camera.position.copy(direction.multiplyScalar(newDistance));
          
          if (this.controls) {
            this.controls.update();
          }
        }
      }
      
      this.animationFrameId = requestAnimationFrame(animate);
    };
    
    animate();
  }

  /**
   * Para o loop de animação
   */
  private stopAnimationLoop(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Ativa/desativa a sincronização
   */
  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Atualiza a configuração
   */
  public updateConfig(config: Partial<ScrollSyncConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Reseta a posição do modelo e câmera
   */
  public reset(): void {
    if (this.model) {
      this.model.rotation.set(0, 0, 0);
      this.targetModelRotation.set(0, 0, 0);
    }
    
    if (this.camera && this.controls) {
      this.camera.position.set(100, 100, 100);
      this.targetCameraDistance = this.camera.position.length();
      this.controls.update();
    }
    
    // Reset scroll positions
    this.scrollContainers.forEach((containerInfo, container) => {
      container.scrollTop = 0;
      containerInfo.lastPosition = 0;
    });
  }

  /**
   * Define preset de configuração
   */
  public setPreset(preset: 'smooth' | 'responsive' | 'precise'): void {
    switch (preset) {
      case 'smooth':
        this.updateConfig({
          rotationSpeed: 0.005,
          smoothness: 0.08,
          enableBidirectional: true,
          rotationAxis: 'y'
        });
        break;
      case 'responsive':
        this.updateConfig({
          rotationSpeed: 0.012,
          smoothness: 0.25,
          enableBidirectional: true,
          rotationAxis: 'all'
        });
        break;
      case 'precise':
        this.updateConfig({
          rotationSpeed: 0.003,
          smoothness: 0.05,
          enableBidirectional: false,
          rotationAxis: 'y'
        });
        break;
    }
  }

  /**
   * Obtém estatísticas de sincronização
   */
  public getStats(): {
    containerCount: number;
    isAnimating: boolean;
    currentRotation: THREE.Euler;
    targetRotation: THREE.Euler;
    cameraDistance: number;
  } {
    return {
      containerCount: this.scrollContainers.size,
      isAnimating: this.animationFrameId !== null,
      currentRotation: this.model ? this.model.rotation.clone() : new THREE.Euler(),
      targetRotation: this.targetModelRotation.clone(),
      cameraDistance: this.camera.position.length()
    };
  }

  /**
   * Sincroniza scroll com porcentagem específica
   */
  public setScrollPercentage(percentage: number): void {
    this.isInternalUpdate = true;
    
    this.scrollContainers.forEach((containerInfo, container) => {
      const scrollHeight = container.scrollHeight - container.clientHeight;
      const targetScrollTop = percentage * scrollHeight;
      
      container.scrollTop = targetScrollTop;
      containerInfo.lastPosition = targetScrollTop;
    });
    
    // Atualizar rotação do modelo baseado na porcentagem
    if (this.config.enableRotation && this.model) {
      const rotationAmount = (percentage - 0.5) * Math.PI * 2; // Full rotation range
      
      switch (this.config.rotationAxis) {
        case 'x':
          this.targetModelRotation.x = rotationAmount;
          break;
        case 'y':
          this.targetModelRotation.y = rotationAmount;
          break;
        case 'z':
          this.targetModelRotation.z = rotationAmount;
          break;
        case 'all':
          this.targetModelRotation.y = rotationAmount;
          this.targetModelRotation.x = rotationAmount * 0.3;
          break;
      }
    }
    
    setTimeout(() => {
      this.isInternalUpdate = false;
    }, 50);
  }

  /**
   * Obtém porcentagem atual do scroll
   */
  public getScrollPercentage(): number {
    if (this.scrollContainers.size === 0) return 0;
    
    // Usar o primeiro container como referência
    const firstContainer = this.scrollContainers.values().next().value?.element;
    if (!firstContainer) return 0;
    
    const scrollHeight = firstContainer.scrollHeight - firstContainer.clientHeight;
    return scrollHeight > 0 ? firstContainer.scrollTop / scrollHeight : 0;
  }

  /**
   * Anima scroll para porcentagem específica
   */
  public animateToScrollPercentage(
    targetPercentage: number, 
    duration: number = 1000
  ): Promise<void> {
    return new Promise((resolve) => {
      const startPercentage = this.getScrollPercentage();
      const deltaPercentage = targetPercentage - startPercentage;
      const startTime = performance.now();
      
      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (ease-in-out)
        const easeProgress = progress < 0.5 
          ? 2 * progress * progress 
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        
        const currentPercentage = startPercentage + deltaPercentage * easeProgress;
        this.setScrollPercentage(currentPercentage);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };
      
      requestAnimationFrame(animate);
    });
  }

  /**
   * Limpa todos os recursos
   */
  public dispose(): void {
    // Remove all containers
    const containers = Array.from(this.scrollContainers.keys());
    containers.forEach(container => {
      this.removeScrollContainer(container);
    });
    
    this.stopAnimationLoop();
    this.scrollContainers.clear();
  }
}