import { layout } from '../core/config.js';
import { element } from './Button.js';
import { modal } from './Modal.js';

export function letterPanel(context, caseData) {
  const view = modal({ ...context, alias: 'card_rectangle', box: layout.letterPanel, title: caseData.title, className: 'letter-panel' });
  view.body.append(element('p', caseData.context));
  return view;
}
