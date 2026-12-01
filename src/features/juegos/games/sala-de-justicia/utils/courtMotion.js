const clamp = (value) => Math.max(0, Math.min(1, value));
export const FLASH_IN_MS = 400;
export const FLASH_HOLD_MS = 1000;
export const FLASH_OUT_MS = 500;

/** Desplazamiento y paso simulado: las pequeñas oscilaciones desaparecen al llegar. */
export function arrivalPose(elapsed, duration, startOffset) {
  const progress = clamp(elapsed / duration);
  if (progress === 1) return { x: 0, y: 0, angle: 0 };
  const settle = Math.min(1, (1 - progress) * 8);
  const step = elapsed / 110;
  return {
    x: startOffset * (1 - progress ** 1.15) ** 1.25 + Math.sin(step) * 2.2 * settle,
    y: -Math.abs(Math.sin(step)) * 3 * settle,
    angle: Math.sin(step) * 0.045 * settle,
  };
}

export function flashOpacity(elapsed) {
  if (elapsed < FLASH_IN_MS) return clamp(elapsed / FLASH_IN_MS);
  return 1 - clamp((elapsed - FLASH_IN_MS - FLASH_HOLD_MS) / FLASH_OUT_MS);
}
