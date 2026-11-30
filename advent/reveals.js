import { element } from './ui.js';
import { sound } from './audio.js';

export function reveal(root, id, scene, complete) {
  const [, setupAlt, setup, action, outcomeAlt, outcome] = scene;
  const frame = element(root, 'figure', undefined, 'reveal-frame');
  const setupArt = element(frame, 'img', undefined, 'reveal-art');
  setupArt.src = 'assets/reveals/day-' + id + '.webp';
  setupArt.alt = setupAlt;

  const caption = element(frame, 'figcaption', undefined, 'reveal-line');
  const line = element(caption, 'p', setup, 'punchline');
  line.setAttribute('aria-live', 'polite');
  line.setAttribute('aria-atomic', 'true');

  const actions = element(root, 'div', undefined, 'reveal-actions');
  const button = element(actions, 'button', action, 'gold');
  button.type = 'button';
  const status = element(actions, 'span', '', 'reveal-status');
  status.setAttribute('role', 'status');

  let closed = false;
  let showingOutcome = false;
  let completed = false;
  let outcomeArt;
  let ready;

  function preload() {
    outcomeArt = new Image();
    outcomeArt.className = 'reveal-art';
    outcomeArt.alt = outcomeAlt;
    outcomeArt.src = 'assets/outcomes/day-' + id + '.webp';
    ready = outcomeArt.decode().then(() => true, () => false);
  }
  preload();

  button.addEventListener('click', async () => {
    if (button.hasAttribute('aria-disabled')) return;
    if (showingOutcome) {
      outcomeArt.replaceWith(setupArt);
      line.textContent = setup;
      button.textContent = action;
      showingOutcome = false;
      return;
    }

    button.setAttribute('aria-disabled', 'true');
    status.textContent = 'Loading…';
    const loaded = await ready;
    if (closed) return;
    button.removeAttribute('aria-disabled');
    if (!loaded) {
      status.textContent = 'Image failed to load. Try again.';
      preload();
      return;
    }

    status.textContent = '';
    setupArt.replaceWith(outcomeArt);
    line.textContent = outcome;
    button.textContent = 'Back to setup';
    showingOutcome = true;
    if (!completed) {
      complete();
      completed = true;
    }
    sound('win');
  });

  return { destroy() { closed = true; } };
}
