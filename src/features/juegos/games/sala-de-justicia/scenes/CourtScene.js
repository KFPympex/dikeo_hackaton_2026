import { Container, Graphics } from 'pixi.js';
import { ARRIVAL_MS, HEIGHT, layout, WIDTH } from '../core/config.js';
import { Book } from '../entities/Book.js';
import { Desk } from '../entities/Desk.js';
import { Gavel } from '../entities/Gavel.js';
import { Letter } from '../entities/Letter.js';
import { NPC } from '../entities/NPC.js';
import { bookPanel } from '../ui/BookPanel.js';
import { button, element } from '../ui/Button.js';
import { dialogueBox } from '../ui/DialogueBox.js';
import { letterPanel } from '../ui/LetterPanel.js';
import { DialogueSystem } from '../systems/DialogueSystem.js';
import { verdictPanel } from '../ui/VerdictPanel.js';
import { States as S } from '../utils/constants.js';

const layers = ['background', 'secondary', 'characters', 'desk', 'objects', 'shade', 'focus', 'interface', 'effects'];

export class CourtScene {
  constructor(game, caseData) {
    this.game = game;
    this.caseData = caseData;
    this.interactives = [];
    this.npcs = [];
  }

  mount(stage, overlay) {
    const { assets, cases } = this.game;
    const participants = cases.participants(this.caseData);
    this.overlay = overlay;
    this.speech = element('div', '', 'speech-layer');
    this.root = stage.addChild(new Container({ label: 'court' }));
    this.layers = Object.fromEntries(layers.map((label) => [label, this.root.addChild(new Container({ label }))]));
    this.layers.background.addChild(assets.create('court', layout.court));
    this.layers.desk.addChild(new Desk(assets).view);
    this.layers.shade.addChild(new Graphics().rect(0, 0, WIDTH, HEIGHT).fill({ color: 0x130c18, alpha: 0.64 }));
    this.layers.shade.visible = false;
    this.hud = element('div', '', 'court-hud');
    const top = element('header', '', 'court-header');
    this.menuButton = button('Menú', () => this.game.toMenu(), 'button quiet');
    top.append(this.menuButton);
    this.hud.append(top);

    for (const participant of participants) {
      const dialogue = new DialogueSystem(participant.testimony);
      const talk = () => {
        if (this.game.state.current !== S.INVESTIGATION) return;
        this.clearDialogue();
        this.dialogue = dialogueBox(this.speech, this.layers.interface, assets, participant, dialogue.next(), (typing) => {
          if (typing) this.game.audio.play('talk');
          else this.game.audio.stop('talk');
        });
      };
      const name = button(participant.name, talk, 'button nameplate');
      name.setAttribute('aria-label', `Escuchar a ${participant.name}, ${participant.role.toLowerCase()}`);
      name.style.left = `${layout[participant.side].x / WIDTH * 100}%`;
      name.style.top = `${layout.nameplateBottom / HEIGHT * 100}%`;
      this.hud.append(name);
      const npc = new NPC(assets, participant, talk, (hovering) => name.classList.toggle('is-hovered', hovering));
      this.npcs.push(this.addEntity('characters', npc, name));
    }

    const toolbar = element('nav', '', 'toolbar');
    toolbar.setAttribute('aria-label', 'Objetos del escritorio');
    for (const [label, key, Entity, state, create] of [
      ['Libreta', 'book', Book, S.BOOK_OPEN, (context) => bookPanel(context, this.game.laws)],
      ['Carta', 'letter', Letter, S.LETTER_OPEN, (context) => letterPanel(context, this.caseData)],
      ['Mazo', 'gavel', Gavel, S.VERDICT, (context) => verdictPanel(context, participants, this.game.laws, (sentence) => this.game.resolve(sentence))],
    ]) {
      const action = () => this.open(state, create, entry);
      const control = button('', action, 'tool-button');
      control.setAttribute('aria-label', label);
      this.positionControl(control, layout[key]);
      control.setAttribute('aria-expanded', 'false');
      toolbar.append(control);
      const entry = this.addEntity('objects', new Entity(assets, action), control);
      entry.box = layout[key];
      if (key === 'letter') this.letter = entry;
      if (key === 'book') this.book = entry;
    }
    this.hud.append(toolbar);
    overlay.append(this.hud, this.speech);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) this.finishArrival();
    else {
      this.arrivalElapsed = 0;
      this.game.audio.play('audience');
      this.setInteractive(null);
      for (const { entity, control } of this.npcs) {
        entity.arrive(0);
        control.hidden = true;
      }
    }
  }

  finishArrival() {
    this.arrivalElapsed = null;
    this.game.audio.stop('audience');
    for (const { entity, control } of this.npcs) {
      entity.arrive(ARRIVAL_MS);
      control.hidden = false;
    }
    this.game.state.transition(S.INVESTIGATION);
    this.setInteractive();
    this.letter.entity.setCue(true);
  }

  positionControl(control, { x, y, w, h }) {
    Object.assign(control.style, { left: `${x / WIDTH * 100}%`, top: `${y / HEIGHT * 100}%`,
      width: `${w / WIDTH * 100}%`, height: `${h / HEIGHT * 100}%` });
  }

  clearDialogue() {
    this.dialogue?.destroy();
    this.dialogue = null;
  }

  addEntity(layer, entity, control) {
    this.layers[layer].addChild(entity.view);
    const entry = { layer, entity, control };
    this.interactives.push(entry);
    return entry;
  }

  setInteractive(only, menuEnabled = true) {
    this.menuButton.disabled = !menuEnabled;
    for (const entry of this.interactives) {
      const enabled = only === undefined || entry === only;
      entry.control.disabled = !enabled;
      entry.entity.setEnabled(enabled);
    }
  }

  open(state, create, entry) {
    if (this.panel) {
      if (entry && entry === this.active) this.close();
      return;
    }
    if (!this.game.state.transition(state)) return;
    this.clearDialogue();
    this.previousFocus = this.hud.contains(document.activeElement) ? document.activeElement : null;
    this.active = entry;
    this.setInteractive(entry ?? null, false);
    if (entry) {
      this.layers.shade.visible = true;
      this.hud.classList.add('spotlight');
      this.layers.focus.addChild(entry.entity.view);
      entry.control.setAttribute('aria-expanded', 'true');
      entry.entity.setCue(entry === this.letter && !this.contextRead);
      if (entry === this.letter) {
        entry.entity.view.y = -layout.letterLift;
        this.positionControl(entry.control, { ...entry.box, y: entry.box.y - layout.letterLift });
      }
      if (entry === this.book) {
        entry.entity.view.x = layout.bookToggleX - layout.book.x;
        this.positionControl(entry.control, { ...entry.box, x: layout.bookToggleX });
      }
    }
    this.panel = create({ overlay: this.overlay, layer: this.layers.interface, assets: this.game.assets,
      toggle: entry?.control, onClose: () => this.close() });
  }

  close() {
    if (!this.panel || this.closing || this.game.state.current === S.EVALUATION) return;
    if (this.active === this.letter) {
      this.closing = true;
      this.panel.slideOut();
    } else this.finishClose();
  }

  finishClose() {
    if (!this.game.state.transition(S.INVESTIGATION)) return;
    this.panel.destroy();
    this.panel = null;
    this.closing = false;
    const entry = this.active;
    if (entry) {
      this.layers[entry.layer].addChild(entry.entity.view);
      entry.entity.view.position.set(0);
      this.positionControl(entry.control, entry.box);
      entry.control.setAttribute('aria-expanded', 'false');
    }
    if (entry === this.letter) {
      this.contextRead = true;
      this.letter.entity.setCue(false);
    }
    this.active = null;
    this.layers.shade.visible = false;
    this.hud.classList.remove('spotlight');
    this.setInteractive();
    if (this.previousFocus) this.previousFocus.focus({ preventScroll: true });
    else entry?.control.focus({ preventScroll: true });
  }

  prepareResult() {
    this.panel.destroy();
    this.panel = null;
    this.setInteractive(null, false);
  }

  update(ms) {
    if (this.arrivalElapsed !== null) {
      this.arrivalElapsed += ms;
      if (this.arrivalElapsed >= ARRIVAL_MS) this.finishArrival();
      else for (const { entity } of this.npcs) entity.arrive(this.arrivalElapsed);
    } else for (const { entity } of this.interactives) entity.updateHover(ms);
    if (this.dialogue?.update(ms)) this.clearDialogue();
    const moving = this.panel?.update(ms);
    if (this.closing && !moving) this.finishClose();
  }

  destroy() {
    this.clearDialogue();
    this.game.audio.stop('audience');
    this.panel?.destroy();
    this.hud.remove();
    this.speech.remove();
    this.root.destroy({ children: true });
  }
}
