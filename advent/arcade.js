import { element } from './ui.js';
import { sound } from './audio.js';

const laneNames = ['Left', 'Centre', 'Right'];
const guidance = {
  sack: 'Move the sack to catch parcels as they cross the gold line. Coal kills your combo. Tap a lane or use the arrow keys.',
  pies: 'Catch pies in the tray as they cross the gold line. A coal pie is a health-and-safety investigation. Tap a lane or use the arrow keys.',
  canes: 'Tap the lane of each candy cane when it reaches the gold band. Miss a cane and your combo breaks. Use the lane buttons or keys 1, 2 and 3.',
  pole: 'Steer the sleigh to catch guiding stars as they cross the gold line. Dodge coal. Tap a lane or use the arrow keys.'
};

function drawPiece(ctx, type, x, y, size, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fff0c1';
  if (type === 'parcel') {
    ctx.fillStyle = '#b83256';
    ctx.fillRect(-size, -size, size * 2, size * 2);
    ctx.strokeRect(-size, -size, size * 2, size * 2);
    ctx.fillStyle = '#ffd58c';
    ctx.fillRect(-3, -size, 6, size * 2);
    ctx.fillRect(-size, -3, size * 2, 6);
  } else if (type === 'pie') {
    ctx.rotate(Math.sin(time / 180) * .3);
    ctx.fillStyle = '#da9547';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 1.25, size * .68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff0c1';
    ctx.fillRect(-6, -2, 12, 4);
    ctx.fillRect(-2, -6, 4, 12);
  } else if (type === 'cane') {
    ctx.rotate(Math.sin(time / 180) * .25);
    ctx.lineCap = 'round';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-5, size);
    ctx.lineTo(-5, -size / 3);
    ctx.arc(1, -size / 3, 6, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#d72d59';
    ctx.lineWidth = 3;
    for (let i = -3; i < size; i += 6) {
      ctx.beginPath();
      ctx.moveTo(-8, i);
      ctx.lineTo(-2, i - 4);
      ctx.stroke();
    }
  } else if (type === 'star') {
    ctx.rotate(time / 700);
    ctx.fillStyle = '#ffd275';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI / 2;
      const r = i % 2 ? size * .42 : size;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#594751';
    ctx.beginPath();
    ctx.moveTo(-size, 2);
    ctx.lineTo(-size * .54, -size * .84);
    ctx.lineTo(size * .62, -size);
    ctx.lineTo(size, 4);
    ctx.lineTo(size / 2, size * .8);
    ctx.lineTo(-size * .8, size * .7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function arcade(stage, config) {
  const {root, button, listen, animate, finish, intro} = stage;
  intro(guidance[config.kind] + ' Score ' + config.goal + ' to win. The pace picks up across three waves.', () => {
    const tapMode = config.kind === 'canes';
    const duration = 24000;
    const hud = element(root, 'p', 'Score 0 · Wave 1 · 24s', 'hud');
    const canvas = element(root, 'canvas', undefined, 'arena');
    canvas.setAttribute('aria-label', 'Three-lane playing field');
    const controls = element(root, 'div', undefined, 'field-controls');
    const feedback = element(root, 'p', 'Get ready.', 'feedback');
    let lane = 1;
    let score = 0;
    let combo = 0;
    let elapsed = 0;
    let spawnAt = 150;
    let index = 0;
    let objects = [];
    const ctx = canvas.getContext('2d');
    if (!ctx) { feedback.textContent = 'This browser cannot draw the playing field.'; return; }
    const hit = item => {
      item.used = true;
      if (item.type === config.bad) {
        combo = 0;
        score = Math.max(0, score - 12);
        feedback.textContent = 'Coal. Twelve points down the bloody drain.';
        sound('miss');
        return;
      }
      combo++;
      score += 10 + Math.min(10, (combo - 1) * 2);
      feedback.textContent = combo > 1 ? 'Combo ×' + combo : 'Clean catch.';
      sound('hit');
    };
    const action = selected => {
      lane = selected;
      buttons.forEach((item, i) => item.setAttribute('aria-pressed', i === lane));
      if (!tapMode) return;
      const item = objects.find(piece => piece.lane === lane && !piece.used && Math.abs(piece.position - .78) <= .15);
      if (item) hit(item);
      else { combo = 0; feedback.textContent = 'Too early or too late. Story of your life.'; sound('miss'); }
    };
    const buttons = laneNames.map((name, i) => button(name, () => action(i), controls));
    buttons.forEach((item, i) => item.setAttribute('aria-pressed', i === lane));
    buttons[1].focus();
    listen(document, 'keydown', event => {
      const move = {ArrowLeft:Math.max(0, lane - 1), ArrowRight:Math.min(2, lane + 1), '1':0, '2':1, '3':2}[event.key];
      if (move === undefined || event.repeat) return;
      event.preventDefault();
      action(move);
    });
    listen(canvas, 'pointerdown', event => {
      const box = canvas.getBoundingClientRect();
      action(Math.max(0, Math.min(2, Math.floor((event.clientX - box.left) / box.width * 3))));
    });
    animate(delta => {
      elapsed += delta;
      const wave = 1 + Math.min(2, Math.floor(elapsed / 8000));
      if (elapsed >= duration) {
        const won = score >= config.goal;
        finish({ score, won, title: won ? 'The crowd goes bloody wild' : 'Santa’s reviewing the footage', detail: won ? 'The cabaret salutes your suspiciously well-practised hands.' : config.failure });
        return false;
      }
      if (elapsed >= spawnAt) {
        objects.push({ lane:index < 3 ? 1 : Math.floor(Math.random() * 3), type:index % 5 === 4 ? config.bad : config.good, position:0, used:false, speed:(.72 + wave * .15) / 1000 });
        index++;
        spawnAt += 930 - wave * 145;
      }
      for (const item of objects) {
        const before = item.position;
        item.position += delta * item.speed;
        if (item.used) continue;
        if (!tapMode && before < .78 && item.position >= .78 && item.lane === lane) hit(item);
        if (!item.used && item.position > (tapMode ? .94 : .83)) {
          if (item.type === config.good) combo = 0;
          item.used = true;
        }
      }
      objects = objects.filter(item => item.position < 1.05 && !item.used);
      const readout = 'Score ' + score + ' · Wave ' + wave + ' · ' + Math.ceil((duration - elapsed) / 1000) + 's';
      if (hud.textContent !== readout) hud.textContent = readout;
      const {width, height} = canvas.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      const density = Math.min(2, devicePixelRatio || 1);
      const pixelWidth = Math.round(width * density);
      const pixelHeight = Math.round(height * density);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      ctx.setTransform(density, 0, 0, density, 0, 0);
      ctx.fillStyle = '#210e18';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#6d2941';
      ctx.fillRect(lane * width / 3, 0, width / 3, height);
      ctx.strokeStyle = '#d39b625c';
      for (let i = 1; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(i * width / 3, 0); ctx.lineTo(i * width / 3, height); ctx.stroke();
      }
      if (tapMode) {
        ctx.fillStyle = '#dca45160';
        ctx.fillRect(0, height * .63, width, height * .3);
      }
      ctx.fillStyle = '#f5cd88';
      ctx.fillRect(0, height * .78, width, 2);
      if (!tapMode) {
        const x = (lane + .5) * width / 3;
        const y = height * .86;
        ctx.fillStyle = '#f5cd88';
        ctx.beginPath();
        ctx.roundRect(x - 30, y - 5, 60, 17, 6);
        ctx.fill();
      }
      for (const item of objects) drawPiece(ctx, item.type, (item.lane + .5) * width / 3, item.position * height, 13, elapsed);
    });
  });
}
