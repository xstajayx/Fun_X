import { element } from './ui.js';
import { sound } from './audio.js';

const paths = {
  boot:'M10 6h17v19l14 5v10H8V28l2-4Z',
  mic:'M14 32l-5 8 5 3 10-10m-4-4 13-17m-15 19-3-3L27 7a7 7 0 0 1 11 8L24 34Z',
  bells:'M5 32h17l-3-5v-9a5 5 0 0 0-10 0v9Zm21 0h17l-3-5v-9a5 5 0 0 0-10 0v9m-18 5v4m21-4v4',
  stamp:'M9 32h30v8H9zM13 32l5-8h12l5 8m-17-8v-7a6 6 0 0 1 12 0v7',
  gift:'M7 18h34v23H7zM5 13h38v8H5zM24 13v28m0-28C7 13 11 2 19 7zm0 0c17 0 13-11 5-6z',
  pie:'M4 24h40l-7 13H11zm3 0c4-14 30-14 34 0m-25-5 4 4m10-5-2 5',
  toy:'M10 34h28v6H10zM15 34V15a9 9 0 0 1 18 0v19m-9-1v4m-14 3h28',
  paper:'M11 5h23l6 6v32H11zM18 17h14m-14 7h14m-14 7h10',
  cracker:'M16 14h16v20H16zM16 17 5 10v28l11-7m16-14 11-7v28l-11-7m-13-8 10 10m0-10-10 10',
  bauble:'M17 9h14v7H17zm7 7a13 13 0 1 0 0 26 13 13 0 0 0 0-26Zm-11 7 22 10m-24-3 19 11',
  pint:'M9 10h25l-4 31H13zm25 5h6v15h-8m-20-10h20',
  spring:'M9 10h30M9 38h30m-25-26 20 7-20 5 20 6-20 6',
  wheel:'M24 4a20 20 0 1 0 0 40 20 20 0 0 0 0-40Zm0 1v38M5 24h38M10 10l28 28m0-28L10 38',
  cane:'M14 39V16a11 11 0 0 1 22 0v4h-7v-4a4 4 0 0 0-8 0v23zm0-14 7-5m-7 13 7-5',
  card:'M9 6h30v36H9zm15 10 6 8-6 8-6-8z',
  trophy:'M16 8h16v15a8 8 0 0 1-16 0Zm0 5H8v6l8 6m16-12h8v6l-8 6m-8 6v8m-9 0h18',
  glass:'M6 9h36L24 29Zm18 20v11m-10 0h20m-24-25h28m-8 5 6-12',
  sleigh:'M6 29h31l5-11m-33 11 4 7h23l7-7m-31-8 6-9h13l6 17',
  star:'m24 4 6 14 15 1-12 9 4 15-13-9-13 9 4-15L3 19l15-1Z'
};

const moves = {
  kick:[[-165,10,-25],[45,-28,15],[120,38,42]],
  fall:[[0,-130,15],[0,38,75],[55,42,100]],
  swing:[[-70,-45,-57],[70,-45,57],[0,0,0]],
  slam:[[0,-140,-10],[0,25,0],[0,5,0]],
  toss:[[-105,55,-65],[0,-95,22],[100,75,100]],
  curtain:[[0,40,0],[0,-100,0],[0,-170,0]],
  spring:[[0,95,0],[0,-140,18],[0,0,-8]],
  bounce:[[-110,-82,-95],[5,48,20],[105,-24,100]],
  burn:[[0,0,0],[-12,-45,10],[28,-120,45]],
  burst:[[-110,0,-22],[0,0,108],[105,0,200]],
  cover:[[115,65,-60],[-20,0,18],[0,0,0]],
  slide:[[-150,25,-5],[12,25,0],[125,25,20]],
  polish:[[-65,12,-55],[55,-13,47],[-8,0,13]],
  rebound:[[0,45,-2],[45,-125,44],[105,65,115]],
  spin:[[0,0,0],[0,0,430],[0,0,900]],
  rain:[[85,-150,25],[5,-45,70],[-75,95,110]],
  ricochet:[[-130,55,-90],[13,-100,95],[145,10,250]],
  scatter:[[0,0,0],[85,-90,110],[-145,-120,-165]],
  flip:[[0,0,0],[0,-45,130],[0,0,360]],
  rise:[[0,130,0],[0,-32,-15],[0,0,0]],
  shake:[[-60,35,-50],[55,-45,45],[-15,20,8]],
  drift:[[-155,70,-24],[10,-12,42],[160,50,-26]],
  unbox:[[0,80,-9],[0,-60,18],[40,3,12]],
  blast:[[0,0,0],[0,-20,115],[15,-180,210]],
  finale:[[0,55,0],[0,-95,180],[0,-190,375]]
};

function prop(parent, name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('reveal-prop');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', paths[name]);
  svg.append(path);
  parent.append(svg);
  return svg;
}

export function reveal(root, id, scene, scored, complete) {
  const [, alt, verb, item, movement, punchline] = scene;
  const frame = element(root, 'figure', undefined, 'reveal-frame');
  frame.dataset.movement = movement;
  const art = element(frame, 'img', undefined, 'reveal-art');
  art.src = 'assets/reveals/day-' + id + '.webp';
  art.alt = alt;
  const effect = prop(frame, item);
  const caption = element(frame, 'figcaption', undefined, 'reveal-line');
  const line = element(caption, 'p', '', 'punchline');
  line.setAttribute('role', 'status');
  const actions = element(root, 'div', undefined, 'reveal-actions');
  const button = element(actions, 'button', verb, 'gold');
  button.type = 'button';
  const meter = element(actions, 'span', scored ? '0 / 3' : '', 'reveal-meter');
  let count = 0;
  let score = 0;
  let lastCue = 0;
  let animation;
  const needed = scored ? 3 : 1;
  const hasClip = id === 6 || id === 11;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animate() {
    animation?.cancel();
    frame.classList.remove('hit');
    void frame.offsetWidth;
    frame.classList.add('hit');
    if (reduced) return;
    const keyframes = moves[movement].map(([x,y,turn], index) => ({
      transform:'translate(' + x + 'px,' + y + 'px) rotate(' + turn + 'deg) scale(' + (index === 1 ? 1.36 : 1) + ')',
      opacity:index === 2 ? .25 : 1
    }));
    animation = effect.animate(keyframes, {duration:640, easing:'cubic-bezier(.2,.75,.3,1)'});
  }
  function act() {
    if (!scored) {
      if (hasClip && !reduced) art.src = 'assets/reveals/day-' + id + '.gif';
      animate();
      sound('spin');
      return;
    }
    if (count === needed) {
      count = score = 0;
      lastCue = 0;
      line.textContent = '';
      line.removeAttribute('aria-label');
      meter.textContent = scored ? '0 / 3' : '';
      button.textContent = verb;
      frame.classList.remove('delivered');
      return;
    }
    const now = performance.now();
    count++;
    if (scored) {
      score += !lastCue || now - lastCue < 1100 ? 40 : 25;
      lastCue = now;
      meter.textContent = count + ' / 3';
    }
    animate();
    if (count < needed) {
      sound('hit');
      return;
    }
    frame.classList.add('delivered');
    line.textContent = punchline;
    button.textContent = 'Replay';
    if (scored) meter.textContent = score + ' points';
    const badges = complete(scored ? score : undefined, true);
    if (badges.length) line.setAttribute('aria-label', punchline + ' Achievement unlocked: ' + badges.join(', '));
    sound('win');
  }
  button.addEventListener('click', act);
  art.addEventListener('load', animate, { once:true });
  if (!scored) {
    line.textContent = punchline;
    button.textContent = verb;
    complete(undefined, true);
    frame.classList.add('delivered');
  }
  return { destroy() { art.removeEventListener('load', animate); animation?.cancel(); } };
}
