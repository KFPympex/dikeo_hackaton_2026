const MAX_SIZE = 640;

/** Quita únicamente el blanco casi neutro conectado con el borde y mide la silueta restante. */
export function clearOuterWhite({ data, width, height }) {
  const isWhite = (index) => {
    if (data[index + 3] !== 255) return false;
    const r = data[index], g = data[index + 1], b = data[index + 2];
    const min = Math.min(r, g, b);
    return min >= 245 && Math.max(r, g, b) - min <= 8;
  };
  const last = width * height - 1;
  if (![0, width - 1, last - width + 1, last].every((p) => isWhite(p * 4))) return null;

  const queue = new Uint32Array(last + 1);
  let end = 0;
  const visit = (p) => {
    if (!isWhite(p * 4)) return;
    data[p * 4 + 3] = 0;
    queue[end++] = p;
  };
  for (let x = 0; x < width; x++) {
    visit(x);
    visit(last - width + 1 + x);
  }
  for (let y = 1; y < height - 1; y++) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  for (let i = 0; i < end; i++) {
    const p = queue[i];
    const x = p % width;
    if (x > 0) visit(p - 1);
    if (x < width - 1) visit(p + 1);
    if (p >= width) visit(p - width);
    if (p <= last - width) visit(p + width);
  }

  let left = width, right = -1, top = height, bottom = -1;
  for (let p = 0; p <= last; p++) {
    if (!data[p * 4 + 3]) continue;
    const x = p % width;
    const y = Math.floor(p / width);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  return right < 0 ? null : { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}

/** Prepara una textura en memoria sin escribir en el PNG ni afectar sprites con esquinas transparentes. */
export function removeWhiteMatte(source) {
  if (!source?.width || !source?.height) return null;
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, MAX_SIZE / Math.max(source.width, source.height));
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.imageSmoothingEnabled = false;
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const bounds = clearOuterWhite(pixels);
  if (!bounds) return null;
  const { x, y, w, h } = bounds;
  const trimmed = document.createElement('canvas');
  trimmed.width = w;
  trimmed.height = h;
  const output = trimmed.getContext('2d');
  if (!output) return null;
  output.putImageData(pixels, -x, -y, x, y, w, h);
  return trimmed;
}
