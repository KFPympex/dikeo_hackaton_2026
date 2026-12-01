import Matter from 'matter-js';
import { Graphics } from 'pixi.js';
import { HEIGHT, WIDTH } from '../core/config.js';

const colors = [0xffc979, 0xf79175, 0xffe0a7, 0x8ac7af];

/** Registro de efectos; se pueden añadir animaciones sin cambiar la evaluación. */
export const rewardEffects = {
  'gold-sparks'(layer, physics) {
    if (!physics.engine || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    physics.rectangle(WIDTH / 2, HEIGHT - 2, WIDTH, 8, { isStatic: true });
    const sparks = [];
    for (const direction of [-1, 1]) {
      for (let i = 0; i < 12; i += 1) {
        const spark = new Graphics().rect(-2, -2, 4, 4).fill(colors[i % colors.length]);
        layer.addChild(spark);
        sparks.push(spark);
        const body = physics.rectangle(WIDTH / 2 + direction * 168, 160, 4, 4, { restitution: 0.6 }, spark);
        Matter.Body.setVelocity(body, { x: direction * (1 + (i % 5) * 0.4), y: -4 - (i % 6) });
        Matter.Body.setAngularVelocity(body, direction * (i + 1) * 0.02);
      }
    }
    let remaining = 1800;
    return (ms) => {
      remaining -= ms;
      layer.alpha = Math.min(1, Math.max(0, remaining / 400));
      if (remaining > 0) return true;
      physics.clear();
      for (const spark of sparks) spark.destroy();
      return false;
    };
  },
};
