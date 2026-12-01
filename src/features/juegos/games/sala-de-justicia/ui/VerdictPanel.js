import { layout, WIDTH } from '../core/config.js';
import { formatFine, formatPrison } from '../utils/sentenceText.js';
import { button, element } from './Button.js';
import { modal } from './Modal.js';

function group(title, className) {
  const field = element('fieldset', '', 'verdict-group');
  const content = element('div', '', className);
  field.append(element('legend', title), content);
  return { field, content };
}

function pressed(control, value) { control.setAttribute('aria-pressed', String(value)); }

export function verdictPanel(context, participants, laws, onSubmit) {
  const view = modal({ ...context, alias: 'card_square', box: layout.verdictPanel, title: 'Sentencia',
    className: 'sentence-panel', enterFrom: WIDTH });
  const form = element('form', '', 'verdict-fields');
  const names = group('¿Quién es culpable?', 'responsible-names');
  const categories = group('Categoría del libro', 'category-grid');
  const sentences = group('Multa y prisión', 'sentence-options');
  const selected = new Set();
  const options = new Map();
  let categoryId, sentence;
  const send = element('button', 'Sentenciar', 'button primary');
  send.type = 'submit';
  const hint = element('p', 'Selecciona una o ambas personas y una categoría.', 'sentence-hint');

  for (const { name, characterId } of participants) {
    const choice = button(name, () => {
      if (!selected.delete(characterId)) selected.add(characterId);
      pressed(choice, selected.has(characterId));
      refresh();
    }, 'button responsible-name');
    pressed(choice, false);
    names.content.append(choice);
  }

  for (const [index, { id, title }] of laws.categories().entries()) {
    const choice = button('', () => {
      if (categoryId === id) return;
      categoryId = id;
      sentence = null;
      for (const peer of categories.content.children) pressed(peer, peer === choice);
      showOptions(id);
      refresh();
    }, 'button category-choice');
    choice.append(element('span', String(index + 1).padStart(2, '0'), 'category-number'), element('span', title, 'category-title'));
    pressed(choice, false);
    categories.content.append(choice);
  }

  function showOptions(id) {
    if (!options.has(id)) options.set(id, laws.sentenceChoices(id));
    sentences.content.replaceChildren();
    for (const option of options.get(id)) {
      const choice = button('', () => {
        sentence = option;
        for (const peer of sentences.content.children) pressed(peer, peer === choice);
        refresh();
      }, 'button sentence-choice');
      choice.append(element('strong', formatFine(option.fine)), element('span', formatPrison(option.months)));
      pressed(choice, false);
      sentences.content.append(choice);
    }
    sentences.field.hidden = false;
  }

  function refresh() { send.disabled = !selected.size || !categoryId || !sentence; }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (send.disabled) return;
    send.disabled = true;
    if (!onSubmit({ responsibleIds: [...selected], categoryId,
      months: String(sentence.months), fine: String(sentence.fine) })) refresh();
  });
  sentences.field.hidden = true;
  form.append(names.field, categories.field, sentences.field, hint, send);
  view.body.append(form);
  refresh();
  return view;
}
