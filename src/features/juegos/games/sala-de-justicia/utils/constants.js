export const States = Object.freeze(Object.fromEntries([
  'BOOT', 'MENU', 'INTRO', 'INVESTIGATION', 'BOOK_OPEN',
  'LETTER_OPEN', 'VERDICT', 'EVALUATION', 'RESULT',
].map((state) => [state, state])));

export const EDUCATIONAL_NOTICE = 'Contenido ficticio provisional, pendiente de validación jurídica.';
