import { Container, Graphics, Rectangle } from 'pixi.js';

export class BaseEntity {
  constructor(assets, alias, box, onActivate, { cue = false, onHover } = {}) {
    this.view = new Container({ label: alias });
    this.art = this.view.addChild(assets.create(alias, box, { showPlaceholderName: !['desk', 'book_closed', 'letter_closed', 'gavel'].includes(alias) }));
    if (!onActivate) {
      this.view.eventMode = 'none';
      return;
    }
    const scale = box.scale ?? 1;
    this.baseScale = scale;
    this.artX = box.x;
    this.onHover = onHover;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const x = box.x - box.w * (box.ax ?? 0) * scale;
    const y = box.y - box.h * (box.ay ?? 0) * scale;
    const w = box.w * scale;
    const h = box.h * scale;
    this.view.hitArea = new Rectangle(x, y, w, h);
    if (cue) {
      // El brillo blanco guía hacia la carta al inicio; no es un indicador de hover.
      this.cueView = new Graphics({ eventMode: 'none' })
        .rect(x - 3, y - 3, w + 6, h + 6).stroke({ width: 4, color: 0xffffff, alpha: 0.25 })
        .rect(x, y, w, h).stroke({ width: 2, color: 0xffffff });
      this.view.addChild(this.cueView);
    }
    this.view.cursor = 'pointer';
    this.view.on('pointerover', ({ pointerType }) => {
      if (pointerType === 'mouse') this.setHover(true);
    });
    this.view.on('pointerout', () => this.setHover(false));
    this.view.on('pointertap', onActivate);
    this.setEnabled(true);
  }

  setEnabled(enabled) {
    if (!this.view.hitArea) return;
    this.view.eventMode = enabled ? 'static' : 'none';
    if (!enabled) this.setHover(false);
    if (this.cueView) this.cueView.visible = enabled && Boolean(this.cue);
  }

  setCue(active) {
    this.cue = active;
    if (this.cueView) this.cueView.visible = active && this.view.eventMode === 'static';
  }

  /** Anima el arte sin mover la zona de interacción. */
  setHover(active) {
    this.hovering = active;
    this.hoverTime = 0;
    this.art.scale.set(this.baseScale * (active ? 1.06 : 1));
    this.art.x = this.artX;
    this.onHover?.(active);
  }

  updateHover(ms) {
    if (!this.hovering || this.reduced) return;
    this.hoverTime += ms;
    this.art.x = this.artX + Math.sin(this.hoverTime / 32) * 1.55;
  }
}
