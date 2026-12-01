import Matter from 'matter-js';

const { Engine, Composite, Bodies } = Matter;
const STEP = 1000 / 60;

export class PhysicsSystem {
  constructor(enabled = true) {
    this.engine = enabled ? Engine.create() : null;
    this.bindings = new Map();
    this.accumulator = 0;
  }

  /** Los sprites vinculados deben estar centrados respecto del cuerpo. */
  rectangle(x, y, width, height, options, sprite) {
    if (!this.engine) return null;
    const body = Bodies.rectangle(x, y, width, height, options);
    Composite.add(this.engine.world, body);
    if (sprite) {
      this.bindings.set(body, sprite);
      this.sync(body, sprite);
    }
    return body;
  }

  sync(body, sprite) {
    sprite.position.set(body.position.x, body.position.y);
    sprite.rotation = body.angle;
  }

  /** Avanza desde el ticker de Game; no crea un Runner ni un segundo bucle. */
  update(elapsedMs) {
    if (!this.engine?.world.bodies.length) return;
    this.accumulator += Math.min(elapsedMs, STEP * 5);
    while (this.accumulator >= STEP) {
      Engine.update(this.engine, STEP);
      this.accumulator -= STEP;
    }
    for (const [body, sprite] of this.bindings) this.sync(body, sprite);
  }

  clear() {
    if (!this.engine) return;
    Composite.clear(this.engine.world, false, true);
    Engine.clear(this.engine);
    this.bindings.clear();
    this.accumulator = 0;
  }
}
