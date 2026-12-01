// Integrado en DIKEO: los recursos viven en public/juegos/sala-de-justicia/assets/
export const ASSETS_PATH = 'juegos/sala-de-justicia/assets/';
export const WIDTH = 640;
export const HEIGHT = 360;
export const PHYSICS_ENABLED = true;
export const ARRIVAL_MS = 4000;
export const DIALOGUE_HOLD_MS = 2000;

// Coordenadas lógicas. ax/ay indican dónde anclar la caja; scale es uniforme.
export const layout = {
  court: { x: 0, y: 0, w: WIDTH, h: HEIGHT },
  desk: { x: 320, y: 224, w: 618, h: 244, ax: 0.5, ay: 0 },
  left: { x: 170, y: 242, w: 82, h: 116, ax: 0.5, ay: 1 },
  right: { x: 470, y: 242, w: 82, h: 116, ax: 0.5, ay: 1 },
  nameplateBottom: 221,
  book: { x: 178, y: 276, w: 92, h: 61, ax: 0.5, ay: 0.5 },
  letter: { x: 320, y: 272, w: 92, h: 54, ax: 0.5, ay: 0.5 },
  gavel: { x: 465, y: 264, w: 96, h: 62, ax: 0.5, ay: 0.5 },
  gavelBase: { x: 474, y: 287, w: 68, h: 24, ax: 0.5, ay: 0.5 },
  panel: { x: 61, y: 31, w: 518, h: 298 },
  letterPanel: { x: 0, y: 240, w: WIDTH, h: 120 },
  verdictPanel: { x: 0, y: 0, w: WIDTH / 2, h: HEIGHT },
  bookPanel: { x: 77, y: 8, w: 550, h: 344 },
  // Porcentajes de la caja del libro: papel claro, sin tapas ni lomo.
  bookPaper: { top: 12, right: 18, bottom: 30, left: 18, gutter: 11 },
  bookToggleX: 39,
  letterLift: 88,
  leftBubble: { x: 105, y: 3, w: 164, h: 132 },
  rightBubble: { x: 371, y: 3, w: 164, h: 132 },
};
