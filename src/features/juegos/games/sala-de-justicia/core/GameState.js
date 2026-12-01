import { States as S } from '../utils/constants.js';

const allowed = {
  [S.BOOT]: [S.MENU],
  [S.MENU]: [S.INTRO],
  [S.INTRO]: [S.INVESTIGATION, S.MENU],
  [S.INVESTIGATION]: [S.BOOK_OPEN, S.LETTER_OPEN, S.VERDICT, S.MENU],
  [S.BOOK_OPEN]: [S.INVESTIGATION],
  [S.LETTER_OPEN]: [S.INVESTIGATION],
  [S.VERDICT]: [S.INVESTIGATION, S.EVALUATION],
  [S.EVALUATION]: [S.RESULT],
  [S.RESULT]: [S.INTRO, S.MENU],
};

export class GameState {
  #current = S.BOOT;

  get current() { return this.#current; }

  /** Intenta una transición sin modificar el estado cuando es inválida. */
  transition(next) {
    if (!allowed[this.#current].includes(next)) return false;
    this.#current = next;
    return true;
  }
}
