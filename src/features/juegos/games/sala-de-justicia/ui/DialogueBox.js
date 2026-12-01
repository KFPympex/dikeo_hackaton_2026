import { DIALOGUE_HOLD_MS, HEIGHT, WIDTH, layout } from '../core/config.js';
import { element } from './Button.js';

/** La viñeta sólo dibuja; no toma el foco ni intercepta clics del tribunal. */
export function dialogueBox(overlay, layer, assets, { side, name }, text, onTypingChange = () => {}) {
  const box = layout[`${side}Bubble`];
  const art = layer.addChild(assets.create(`bubble_${side}`, box, { showPlaceholderName: false }));
  const bubble = element('div', '', 'speech-bubble');
  Object.assign(bubble.style, { left: `${box.x / WIDTH * 100}%`, top: `${box.y / HEIGHT * 100}%`,
    width: `${box.w / WIDTH * 100}%`, height: `${box.h / HEIGHT * 100}%` });
  const copy = element('div', '', 'speech-copy');
  const measure = element('p', text, 'speech-measure');
  measure.setAttribute('aria-hidden', 'true');
  const line = element('p', '', 'speech-text');
  line.setAttribute('aria-hidden', 'true');
  const readable = element('p', `${name}: ${text}`, 'sr-only');
  readable.setAttribute('role', 'status');
  copy.append(measure, line);
  bubble.append(copy, readable);
  overlay.append(bubble);
  const letters = [...new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(text)].map(({ segment }) => segment);
  const interval = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 24;
  let count = -1;
  let elapsed = 0;
  let typing = Boolean(interval && letters.length);
  if (typing) onTypingChange(true);
  function endTyping() {
    if (!typing) return;
    typing = false;
    onTypingChange(false);
  }
  function render() {
    const visible = interval ? Math.min(letters.length, Math.floor(elapsed / interval)) : letters.length;
    if (visible === count) return;
    count = visible;
    line.textContent = letters.slice(0, count).join('');
    if (count === letters.length) endTyping();
  }
  render();
  return { destroy() { endTyping(); bubble.remove(); art.destroy({ children: true }); }, update(ms) {
    elapsed += ms;
    render();
    return elapsed >= letters.length * interval + DIALOGUE_HOLD_MS;
  } };
}
