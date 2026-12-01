import { layout } from '../core/config.js';
import { button, element } from '../ui/Button.js';

export class MenuScene {
  constructor(game) { this.game = game; }

  mount(stage, overlay) {
    const { assets, cases } = this.game;
    this.background = stage.addChild(assets.create('court', layout.court));
    this.root = element('section', '', 'menu screen');
    const heading = element('h1', 'Sala de justicia');
    heading.tabIndex = -1;
    const begin = button('Comenzar', () => this.game.begin(), 'button primary');
    begin.disabled = !cases.total;
    this.root.append(heading, element('p', 'Escucha a las partes, consulta tus derechos y toma una decisión.', 'lede'), begin);
    overlay.append(this.root);
    heading.focus({ preventScroll: true });
  }

  destroy() {
    this.root.remove();
    this.background.destroy({ children: true });
  }
}
