/** Ajusta una dimensión sin deformar texturas. */
export function contain(width, height, boxWidth, boxHeight) {
  const scale = Math.min(boxWidth / width, boxHeight / height);
  return { width: width * scale, height: height * scale };
}

/** Prefiere escala entera si apenas deja margen; de lo contrario, aprovecha el espacio. */
export function fitViewport(width, height, logicalWidth, logicalHeight) {
  const ratio = Math.min(width / logicalWidth, height / logicalHeight);
  const whole = Math.floor(ratio);
  return whole && whole / ratio >= 0.96 ? whole : ratio;
}
