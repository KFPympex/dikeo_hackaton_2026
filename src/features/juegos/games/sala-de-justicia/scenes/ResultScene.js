import { Container } from 'pixi.js';
import { layout } from '../core/config.js';
import { rewardEffects } from '../systems/rewardEffects.js';
import { button, element } from '../ui/Button.js';
import { formatFine, formatPrison } from '../utils/sentenceText.js';

export class ResultScene {
  constructor(game, caseData, result) { Object.assign(this, { game, caseData, result }); }

  mount(stage, overlay) {
    const { assets, cases, laws, physics } = this.game;
    const { correct, checks, rewardId } = this.result;
    this.view = stage.addChild(new Container());
    this.view.addChild(assets.create('court', layout.court));
    const effects = this.view.addChild(new Container());
    if (rewardId && Object.hasOwn(rewardEffects, rewardId)) this.effect = rewardEffects[rewardId](effects, physics);
    this.root = element('section', '', 'result screen');
    this.heading = element('h1', correct ? 'Ganaste' : 'Perdiste');
    this.heading.tabIndex = -1;
    this.heading.className = correct ? 'valid' : 'invalid';
    const actions = element('div', '', 'actions');
    if (cases.hasPending()) actions.append(button('Siguiente caso →', () => this.game.startCase(), 'button primary'));
    // DIKEO: al resolver todos los expedientes se puede cerrar la misión
    else if (this.game.onFinish) actions.append(button('Terminar misión ✓', () => this.game.finishMission(), 'button primary'));
    actions.append(button('Volver al menú', () => this.game.toMenu()));
    const law = laws.get(this.caseData.lawId);
    const { responsibleIds } = this.caseData;
    const names = cases.participants(this.caseData).filter(({ characterId }) => responsibleIds.includes(characterId)).map(({ name }) => name);
    const labels = { responsibility: 'responsabilidad', category: 'categoría', prison: 'prisión', fine: 'multa' };
    const mistakes = Object.keys(labels).filter((key) => checks?.[key] === false).map((key) => labels[key]);
    const solution = element('details', '', 'result-solution');
    solution.append(element('summary', 'Ver solución'),
      element('p', `${names.join(' y ')} · ${law.categoryTitle} · ${formatPrison(law.prison)} · ${formatFine(law.fine.mxn)}`),
      element('p', this.caseData.feedback), element('p', 'Respuesta del juego, no una pena legal.', 'muted'));
    this.root.append(this.heading, element('p', correct ? 'La sentencia es correcta.' : `Revisa: ${mistakes.join(', ')}.`),
      actions, solution);
    overlay.append(this.root);
    this.focus();
  }

  focus() { this.heading.focus({ preventScroll: true }); }

  update(ms) { if (this.effect && !this.effect(ms)) this.effect = null; }

  destroy() {
    this.root.remove();
    this.view.destroy({ children: true });
  }
}
