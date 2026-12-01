import { layout } from '../core/config.js';
import { formatFine, formatPrison } from '../utils/sentenceText.js';
import { button, element } from './Button.js';
import { modal } from './Modal.js';

const articleLabel = ({ title, articles }) => `${title} — ${articles}`;

function entryText(law) {
  const lines = [`${law.code} · ${law.articles}`, ...law.text,
    law.prison === undefined ? 'Ejemplo civil del juego:' : 'Sentencia del juego (ejemplo):'];
  if (law.prison !== undefined) {
    const years = Math.floor(law.prison / 12);
    const rest = law.prison % 12;
    const equivalent = years ? ` (${years} ${years === 1 ? 'año' : 'años'}${rest ? ` y ${formatPrison(rest)}` : ''})` : '';
    lines.push(`Prisión: ${law.prison ? formatPrison(law.prison) + equivalent : 'ninguna'}.`);
  }
  if (law.fine) {
    const { basis, mxn, note } = law.fine;
    lines.push(mxn ? `Multa: ${basis ? `${basis} = ` : ''}${formatFine(mxn)}${note ? ` (${note})` : ''}.` : 'Multa penal: ninguna.');
  }
  if (law.communityService) lines.push(`Trabajo comunitario: ${law.communityService} días.`);
  if (law.extra) lines.push('Consecuencias del ejemplo:', ...law.extra);
  return lines;
}

/** El índice ocupa ambas páginas; tras elegir categoría, cada página se desplaza de forma independiente. */
export function bookPanel(context, lawSystem) {
  const view = modal({ ...context, alias: 'book_open', box: layout.bookPanel, title: 'Libro de leyes', className: 'book-panel', showHeader: false });
  const spread = element('div', '', 'book-spread');
  const { top, right: outerRight, bottom, left: outerLeft, gutter } = layout.bookPaper;
  view.body.style.inset = `${top}% ${outerRight}% ${bottom}% ${outerLeft}%`;
  spread.style.columnGap = `${gutter}%`;
  const left = element('section', '', 'book-page');
  const right = element('section', '', 'book-page');
  left.setAttribute('aria-label', 'Página izquierda');
  right.setAttribute('aria-label', 'Página derecha');
  left.tabIndex = right.tabIndex = 0;
  const index = button('Volver al índice', () => changePages(showIndex), 'button ribbon');
  const skip = button('Mostrar texto completo', () => finishWriting(), 'button book-choice');
  const controls = element('nav', '', 'book-controls');
  controls.setAttribute('aria-label', 'Navegación del libro');
  controls.append(index, skip);
  spread.append(left, right);
  view.body.append(spread, controls);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let turn, writing, lastCategory;

  function showIndex(focus = false) {
    const pages = [left, right];
    left.replaceChildren(element('h3', 'Índice'));
    right.replaceChildren();
    const groups = lawSystem.categories();
    for (const [i, category] of groups.entries()) {
      const choose = button('', () => {
        lastCategory = category.id;
        choose.setAttribute('aria-pressed', 'true');
        changePages(() => showCategory(category));
      }, 'button book-choice book-category');
      choose.append(element('span', String(i + 1).padStart(2, '0'), 'category-number'), element('span', category.title, 'category-title'));
      choose.setAttribute('aria-label', category.title);
      choose.setAttribute('aria-pressed', String(lastCategory === category.id));
      pages[i % 2].append(choose);
    }
    for (const page of pages) page.scrollTop = 0;
    index.hidden = true;
    if (focus) left.querySelector('button')?.focus();
  }

  function changePages(render) {
    if (turn) return;
    writing = null;
    skip.hidden = true;
    if (reduced) return render(true);
    spread.classList.remove('book-reveal');
    spread.classList.add('book-erase');
    turn = { elapsed: 0, render };
  }

  function showCategory(category) {
    left.replaceChildren(element('h3', category.title));
    right.replaceChildren();
    left.scrollTop = right.scrollTop = 0;
    for (const entry of category.entries) {
      const choose = button(articleLabel(entry), () => showLaw(entry.id, choose), 'button book-choice');
      choose.setAttribute('aria-pressed', 'false');
      left.append(choose);
    }
    index.hidden = false;
    left.querySelector('button')?.focus({ preventScroll: true });
  }

  function showLaw(id, active) {
    if (turn) return;
    for (const choice of left.querySelectorAll('button')) choice.setAttribute('aria-pressed', String(choice === active));
    const law = lawSystem.get(id);
    const heading = element('h3', law.title);
    const lines = entryText(law);
    const reader = element('div', '', 'sr-only');
    reader.append(...lines.map((line) => element('p', line)));
    const text = element('div', '', 'book-copy');
    text.setAttribute('aria-hidden', 'true');
    const nodes = lines.map(() => element('p'));
    text.append(...nodes);
    const visual = reduced ? lines : lines.map((line) => [...line]);
    right.replaceChildren(heading, reader, text);
    right.scrollTop = 0;
    writing = { visual, lines, nodes, elapsed: 0, visible: 0, count: lines.join('').length };
    if (reduced) finishWriting();
    else skip.hidden = false;
  }

  function finishWriting() {
    if (writing) writing.nodes.forEach((node, index) => { node.textContent = writing.lines[index]; });
    writing = null;
    skip.hidden = true;
    if (document.activeElement === skip) (left.querySelector('[aria-pressed="true"]') ?? index).focus();
  }

  showIndex();
  skip.hidden = true;
  return { ...view, update(ms) {
    view.update(ms);
    if (turn && (turn.elapsed += ms) >= 170) {
      const { render } = turn;
      turn = null;
      render(true);
      spread.classList.remove('book-erase');
      spread.classList.add('book-reveal');
    }
    if (!writing) return;
    writing.elapsed += ms;
    let budget = Math.floor(writing.elapsed / 7);
    if (budget >= writing.count) return finishWriting();
    if (budget === writing.visible) return;
    writing.visible = budget;
    writing.nodes.forEach((node, index) => {
      const line = writing.visual[index];
      const next = line.slice(0, Math.max(budget, 0)).join('');
      if (node.textContent !== next) node.textContent = next;
      budget -= line.length;
    });
  } };
}
