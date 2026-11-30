import { icon } from './icons.js';
import { sound } from './audio.js';

export function element(parent, tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  parent.append(node);
  return node;
}

export function shuffle(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function makeStage(parent, onComplete, onReplay, id) {
  const life = new AbortController();
  const root = element(parent, 'div', undefined, 'stage');
  const listen = (target, type, handler) => target.addEventListener(type, handler, { signal: life.signal });
  const button = (label, action, target = root, className) => {
    const item = element(target, 'button', label, className);
    item.type = 'button';
    listen(item, 'click', action);
    return item;
  };
  const later = (action, time) => {
    const cancel = () => clearTimeout(timer);
    const timer = setTimeout(() => {
      life.signal.removeEventListener('abort', cancel);
      action();
    }, time);
    life.signal.addEventListener('abort', cancel, { once:true });
  };
  const animate = action => {
    let previous;
    let handle;
    function frame(now) {
      if (life.signal.aborted) return;
      const delta = previous === undefined || document.hidden ? 0 : Math.min(now - previous, 50);
      previous = now;
      if (action(delta) !== false) handle = requestAnimationFrame(frame);
    }
    handle = requestAnimationFrame(frame);
    life.signal.addEventListener('abort', () => cancelAnimationFrame(handle), { once:true });
  };
  const focus = node => {
    node.tabIndex = -1;
    node.focus({ preventScroll:true });
  };
  let finished = false;
  const finish = ({ score, won = true, title, detail }) => {
    if (finished) return;
    finished = true;
    const unlocked = onComplete(score, won);
    root.replaceChildren();
    const result = element(root, 'section', undefined, won ? 'result won' : 'result');
    result.append(icon(id));
    element(result, 'h3', title ?? (won ? 'Door complete' : 'The boos are affectionate'));
    if (Number.isFinite(score)) element(result, 'p', score + ' points', 'result-score');
    if (detail) element(result, 'p', detail);
    if (unlocked.length) {
      const announcement = element(result, 'p', 'Achievement unlocked — ' + unlocked.join(' · '), 'feedback badge-reveal');
      announcement.setAttribute('role', 'status');
    }
    button('Play again', onReplay, result, 'gold');
    sound(won ? 'win' : 'miss');
    focus(result);
  };
  const intro = (copy, start) => {
    element(root, 'p', copy);
    button('Start', () => { root.replaceChildren(); start(); }, root, 'gold');
  };
  return {root, listen, button, later, animate, finish, intro, focus, destroy:() => life.abort()};
}
