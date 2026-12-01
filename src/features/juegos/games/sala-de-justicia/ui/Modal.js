import { HEIGHT, WIDTH } from '../core/config.js';
import { element } from './Button.js';

/** Vincula la tarjeta gráfica de Pixi con un diálogo HTML navegable por teclado. */
export function modal({ overlay, layer, assets, alias, box, title, className = '', onClose, toggle, enterFrom = 0, showHeader = true }) {
  const art = layer.addChild(assets.create(alias, box));
  const wrapper = element('div', '', 'modal-wrapper');
  const panel = element('section', '', `modal ${className}`);
  panel.setAttribute('role', 'dialog');
  if (!toggle) panel.setAttribute('aria-modal', 'true');
  panel.tabIndex = -1;
  panel.style.cssText = `left:${box.x / WIDTH * 100}%;top:${box.y / HEIGHT * 100}%;width:${box.w / WIDTH * 100}%;height:${box.h / HEIGHT * 100}%`;

  if (showHeader) {
    const header = element('header', '', 'modal-header');
    const heading = element('h2', title);
    heading.id = 'panel-title';
    panel.setAttribute('aria-labelledby', heading.id);
    header.append(heading);
    panel.append(header);
  } else panel.setAttribute('aria-label', title);
  const body = element('div', '', 'modal-body');
  panel.append(body);
  wrapper.append(panel);
  overlay.append(wrapper);
  panel.focus({ preventScroll: true });

  const keydown = (event) => {
    if (!panel.contains(document.activeElement) && document.activeElement !== toggle) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
    if (event.key !== 'Tab') return;
    const controls = [...panel.querySelectorAll('button:not(:disabled), select:not(:disabled), input:not(:disabled), [tabindex="0"]')]
      .filter((control) => !control.closest('[hidden]'));
    if (toggle && !toggle.disabled) controls.unshift(toggle);
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && [first, panel].includes(document.activeElement)) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };
  overlay.addEventListener('keydown', keydown);

  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260;
  let offset = enterFrom;
  let motion;
  function position(x) {
    offset = x;
    art.x = box.x + x;
    panel.style.transform = x ? `translateX(${x / box.w * 100}%)` : '';
  }
  function slide(to) {
    motion = { from: offset, to, time: 0 };
    if (duration) panel.style.pointerEvents = 'none';
    if (!duration) position(to);
  }
  if (enterFrom && duration) {
    position(enterFrom);
    slide(0);
  }

  return { body, slideOut() { slide(-box.x - box.w); },
    update(ms) {
      if (!motion) return false;
      motion.time += ms;
      const t = duration ? Math.min(1, motion.time / duration) : 1;
      position(motion.from + (motion.to - motion.from) * (1 - (1 - t) ** 3));
      if (t >= 1) {
        motion = null;
        panel.style.pointerEvents = '';
      }
      return Boolean(motion);
    }, destroy() {
    overlay.removeEventListener('keydown', keydown);
    wrapper.remove();
    art.removeFromParent();
    art.destroy({ children: true });
  } };
}
