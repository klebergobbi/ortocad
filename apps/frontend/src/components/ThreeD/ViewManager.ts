import * as THREE from 'three';
import * as TWEEN from '@tweenjs/tween.js';

export interface ViewPreset {
  name: string;
  position: THREE.Vector3;
  rotation: THREE.Euler;
  fov: number;
  distance: number;
}

export class ViewManager {
  private camera: THREE.PerspectiveCamera;
  private controls: any;
  private currentView: string = 'isometric';
  private isAnimating: boolean = false;
  private scene: THREE.Scene;
  private renderer: THREE.WebGLRenderer;
  private onViewChangeCallback?: (viewName: string) => void;

  private viewPresets: Record<string, ViewPreset> = {
    top: {
      name: 'Superior',
      position: new THREE.Vector3(0, 200, 0),
      rotation: new THREE.Euler(-Math.PI / 2, 0, 0),
      fov: 50,
      distance: 200
    },
    bottom: {
      name: 'Inferior',
      position: new THREE.Vector3(0, -200, 0),
      rotation: new THREE.Euler(Math.PI / 2, 0, 0),
      fov: 50,
      distance: 200
    },
    front: {
      name: 'Frontal',
      position: new THREE.Vector3(0, 50, 150),
      rotation: new THREE.Euler(0, 0, 0),
      fov: 45,
      distance: 150
    },
    back: {
      name: 'Posterior',
      position: new THREE.Vector3(0, 50, -150),
      rotation: new THREE.Euler(0, Math.PI, 0),
      fov: 45,
      distance: 150
    },
    left: {
      name: 'Lateral Esquerda',
      position: new THREE.Vector3(-150, 50, 0),
      rotation: new THREE.Euler(0, -Math.PI / 2, 0),
      fov: 45,
      distance: 150
    },
    right: {
      name: 'Lateral Direita',
      position: new THREE.Vector3(150, 50, 0),
      rotation: new THREE.Euler(0, Math.PI / 2, 0),
      fov: 45,
      distance: 150
    },
    isometric: {
      name: 'Isométrica',
      position: new THREE.Vector3(100, 100, 100),
      rotation: new THREE.Euler(-Math.PI / 6, Math.PI / 4, 0),
      fov: 50,
      distance: 141.42
    },
    perspective: {
      name: 'Perspectiva',
      position: new THREE.Vector3(120, 80, 120),
      rotation: new THREE.Euler(-Math.PI / 8, Math.PI / 3, 0),
      fov: 55,
      distance: 160
    }
  };

  constructor(
    camera: THREE.PerspectiveCamera, 
    controls: any, 
    scene: THREE.Scene, 
    renderer: THREE.WebGLRenderer
  ) {
    this.camera = camera;
    this.controls = controls;
    this.scene = scene;
    this.renderer = renderer;
  }

  /**
   * Define callback para mudanças de vista
   */
  public setOnViewChangeCallback(callback: (viewName: string) => void): void {
    this.onViewChangeCallback = callback;
  }

  /**
   * Anima a transição para uma nova vista
   */
  public animateToView(viewName: string, duration: number = 800): Promise<void> {
    return new Promise((resolve) => {
      if (this.isAnimating || !this.viewPresets[viewName]) {
        resolve();
        return;
      }

      this.isAnimating = true;
      const preset = this.viewPresets[viewName];
      
      // Posição inicial
      const startPosition = this.camera.position.clone();
      const startRotation = this.camera.rotation.clone();
      const startFov = this.camera.fov;

      // Criar objeto para animação
      const animationData = {
        progress: 0,
        posX: startPosition.x,
        posY: startPosition.y,
        posZ: startPosition.z,
        rotX: startRotation.x,
        rotY: startRotation.y,
        rotZ: startRotation.z,
        fov: startFov
      };

      // Configurar tween
      const tween = new TWEEN.Tween(animationData)
        .to({
          progress: 1,
          posX: preset.position.x,
          posY: preset.position.y,
          posZ: preset.position.z,
          rotX: preset.rotation.x,
          rotY: preset.rotation.y,
          rotZ: preset.rotation.z,
          fov: preset.fov
        }, duration)
        .easing(TWEEN.Easing.Cubic.InOut)
        .onUpdate(() => {
          // Atualizar posição da câmera
          this.camera.position.set(
            animationData.posX,
            animationData.posY,
            animationData.posZ
          );
          
          // Atualizar rotação
          this.camera.rotation.set(
            animationData.rotX,
            animationData.rotY,
            animationData.rotZ
          );
          
          // Atualizar FOV
          this.camera.fov = animationData.fov;
          this.camera.updateProjectionMatrix();
          
          // Atualizar controles
          if (this.controls) {
            this.controls.update();
          }
        })
        .onComplete(() => {
          this.currentView = viewName;
          this.isAnimating = false;
          
          // Resetar target dos controles
          if (this.controls && this.controls.target) {
            this.controls.target.set(0, 0, 0);
            this.controls.update();
          }
          
          // Notificar mudança de vista
          if (this.onViewChangeCallback) {
            this.onViewChangeCallback(viewName);
          }
          
          resolve();
        })
        .start();
    });
  }

  /**
   * Obtém a vista atual
   */
  public getCurrentView(): string {
    return this.currentView;
  }

  /**
   * Obtém todas as vistas disponíveis
   */
  public getAvailableViews(): string[] {
    return Object.keys(this.viewPresets);
  }

  /**
   * Obtém informações de uma vista específica
   */
  public getViewInfo(viewName: string): ViewPreset | undefined {
    return this.viewPresets[viewName];
  }

  /**
   * Define uma vista customizada
   */
  public setCustomView(name: string, preset: ViewPreset): void {
    this.viewPresets[name] = preset;
  }

  /**
   * Atualiza a animação (deve ser chamado no loop de renderização)
   */
  public update(): void {
    TWEEN.update();
  }

  /**
   * Cria vista personalizada baseada na posição atual da câmera
   */
  public saveCurrentAsCustomView(name: string): void {
    const preset: ViewPreset = {
      name,
      position: this.camera.position.clone(),
      rotation: this.camera.rotation.clone(),
      fov: this.camera.fov,
      distance: this.camera.position.length()
    };
    
    this.viewPresets[name] = preset;
  }

  /**
   * Transição suave entre vistas sequenciais
   */
  public async cycleViews(direction: 'next' | 'previous' = 'next'): Promise<void> {
    const viewNames = Object.keys(this.viewPresets);
    const currentIndex = viewNames.indexOf(this.currentView);
    
    let nextIndex: number;
    if (direction === 'next') {
      nextIndex = (currentIndex + 1) % viewNames.length;
    } else {
      nextIndex = currentIndex === 0 ? viewNames.length - 1 : currentIndex - 1;
    }
    
    return this.animateToView(viewNames[nextIndex]);
  }

  /**
   * Foco automático no modelo
   */
  public focusOnModel(model: THREE.Object3D, margin: number = 1.5): Promise<void> {
    return new Promise((resolve) => {
      if (!model) {
        resolve();
        return;
      }

      // Calcular bounding box do modelo
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      
      // Calcular distância necessária para enquadrar o modelo
      const maxDim = Math.max(size.x, size.y, size.z);
      const fov = this.camera.fov * (Math.PI / 180);
      const distance = Math.abs(maxDim / Math.sin(fov / 2)) * margin;
      
      // Manter direção atual da câmera mas ajustar distância
      const direction = this.camera.position.clone().sub(center).normalize();
      const newPosition = center.clone().add(direction.multiplyScalar(distance));
      
      // Animar para nova posição
      const startPosition = this.camera.position.clone();
      const animationData = {
        progress: 0,
        posX: startPosition.x,
        posY: startPosition.y,
        posZ: startPosition.z
      };

      const tween = new TWEEN.Tween(animationData)
        .to({
          progress: 1,
          posX: newPosition.x,
          posY: newPosition.y,
          posZ: newPosition.z
        }, 800)
        .easing(TWEEN.Easing.Cubic.InOut)
        .onUpdate(() => {
          this.camera.position.set(
            animationData.posX,
            animationData.posY,
            animationData.posZ
          );
          
          if (this.controls) {
            this.controls.target.copy(center);
            this.controls.update();
          }
        })
        .onComplete(() => {
          resolve();
        })
        .start();
    });
  }

  /**
   * Vista ortográfica vs perspectiva
   */
  public toggleProjection(): void {
    if (this.camera instanceof THREE.PerspectiveCamera) {
      // Converter para ortográfica
      const aspect = this.camera.aspect;
      const frustumHeight = 2.0 * this.camera.position.length() * Math.tan(this.camera.fov * 0.5 * Math.PI / 180.0);
      const frustumWidth = frustumHeight * aspect;
      
      const orthoCamera = new THREE.OrthographicCamera(
        frustumWidth / -2, frustumWidth / 2,
        frustumHeight / 2, frustumHeight / -2,
        0.1, 2000
      );
      
      orthoCamera.position.copy(this.camera.position);
      orthoCamera.rotation.copy(this.camera.rotation);
      
      // Substituir câmera (isso requereria refatoração na aplicação principal)
      console.warn('Troca de projeção requer refatoração da câmera na aplicação principal');
    }
  }

  /**
   * Aplica efeitos visuais à transição de vista
   */
  public animateToViewWithEffect(
    viewName: string, 
    effect: 'fade' | 'slide' | 'zoom' = 'fade',
    duration: number = 800
  ): Promise<void> {
    return new Promise((resolve) => {
      switch (effect) {
        case 'fade':
          this.animateWithFadeEffect(viewName, duration, resolve);
          break;
        case 'slide':
          this.animateWithSlideEffect(viewName, duration, resolve);
          break;
        case 'zoom':
          this.animateWithZoomEffect(viewName, duration, resolve);
          break;
        default:
          this.animateToView(viewName, duration).then(resolve);
      }
    });
  }

  /**
   * Efeito de fade durante transição
   */
  private animateWithFadeEffect(viewName: string, duration: number, resolve: () => void): void {
    // Fade out
    const fadeOutData = { opacity: 1 };
    const fadeOutTween = new TWEEN.Tween(fadeOutData)
      .to({ opacity: 0 }, duration / 3)
      .easing(TWEEN.Easing.Cubic.Out)
      .onUpdate(() => {
        if (this.renderer) {
          this.renderer.domElement.style.opacity = fadeOutData.opacity.toString();
        }
      })
      .onComplete(() => {
        // Mudança de vista
        this.animateToView(viewName, duration / 3).then(() => {
          // Fade in
          const fadeInData = { opacity: 0 };
          const fadeInTween = new TWEEN.Tween(fadeInData)
            .to({ opacity: 1 }, duration / 3)
            .easing(TWEEN.Easing.Cubic.In)
            .onUpdate(() => {
              if (this.renderer) {
                this.renderer.domElement.style.opacity = fadeInData.opacity.toString();
              }
            })
            .onComplete(() => {
              resolve();
            })
            .start();
        });
      })
      .start();
  }

  /**
   * Efeito de slide durante transição
   */
  private animateWithSlideEffect(viewName: string, duration: number, resolve: () => void): void {
    // Implementar slide effect
    this.animateToView(viewName, duration).then(resolve);
  }

  /**
   * Efeito de zoom durante transição
   */
  private animateWithZoomEffect(viewName: string, duration: number, resolve: () => void): void {
    const originalFov = this.camera.fov;
    const zoomData = { fov: originalFov };
    
    // Zoom out
    const zoomOutTween = new TWEEN.Tween(zoomData)
      .to({ fov: originalFov * 1.8 }, duration / 3)
      .easing(TWEEN.Easing.Cubic.Out)
      .onUpdate(() => {
        this.camera.fov = zoomData.fov;
        this.camera.updateProjectionMatrix();
      })
      .onComplete(() => {
        // Mudança de vista
        this.animateToView(viewName, duration / 3).then(() => {
          // Zoom in
          const zoomInData = { fov: originalFov * 1.8 };
          const zoomInTween = new TWEEN.Tween(zoomInData)
            .to({ fov: originalFov }, duration / 3)
            .easing(TWEEN.Easing.Cubic.In)
            .onUpdate(() => {
              this.camera.fov = zoomInData.fov;
              this.camera.updateProjectionMatrix();
            })
            .onComplete(() => {
              resolve();
            })
            .start();
        });
      })
      .start();
  }

  /**
   * Obtém vista mais próxima baseada na posição atual da câmera
   */
  public getNearestView(): string {
    const currentPosition = this.camera.position.clone().normalize();
    let nearestView = 'isometric';
    let smallestAngle = Infinity;

    Object.entries(this.viewPresets).forEach(([viewName, preset]) => {
      const presetPosition = preset.position.clone().normalize();
      const angle = currentPosition.angleTo(presetPosition);
      
      if (angle < smallestAngle) {
        smallestAngle = angle;
        nearestView = viewName;
      }
    });

    return nearestView;
  }

  /**
   * Cria miniatura da vista atual
   */
  public captureViewThumbnail(size: number = 128): string {
    if (!this.renderer) return '';
    
    const originalSize = this.renderer.getSize(new THREE.Vector2());
    const originalPixelRatio = this.renderer.getPixelRatio();
    
    // Renderizar em tamanho pequeno
    this.renderer.setSize(size, size);
    this.renderer.setPixelRatio(1);
    this.renderer.render(this.scene, this.camera);
    
    // Capturar imagem
    const thumbnail = this.renderer.domElement.toDataURL();
    
    // Restaurar tamanho original
    this.renderer.setSize(originalSize.x, originalSize.y);
    this.renderer.setPixelRatio(originalPixelRatio);
    
    return thumbnail;
  }
}