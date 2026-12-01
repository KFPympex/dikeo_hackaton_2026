export class SceneManager {
  constructor(stage, overlay, physics) {
    Object.assign(this, { stage, overlay, physics });
  }

  /** Mantiene una sola escena, liberando cuerpos antes de destruir las vistas. */
  show(scene) {
    this.clear();
    this.current = scene;
    scene.mount(this.stage, this.overlay);
  }

  clear() {
    this.physics.clear();
    this.current?.destroy();
    this.current = null;
    this.overlay.replaceChildren();
  }
}
