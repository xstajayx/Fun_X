import { element, shuffle } from './ui.js';
import { icon } from './icons.js';
import { sound } from './audio.js';
import { cocktail, insults, personality } from './content.js';

export function scenes(stage, id, acts, kind) {
  const {root, button, finish, focus} = stage;
  let index = 0;
  function render() {
    root.replaceChildren();
    const action = element(root, 'section', undefined, 'scene animate day-' + id);
    action.append(icon(id));
    element(action, 'p', (index + 1) + ' / ' + acts.length, 'eyebrow');
    const title = element(action, 'h3', acts[index][0]);
    const sceneArt = {
      1:['cabaret', 'Santa and Mrs Claus laughing on the cabaret stage'],
      6:['pinup', 'Mrs Claus in velvet and opera gloves holding a striped candy cane'],
      11:['elf', 'An indignant elf brandishes his clipboard while the cabaret watches'],
      24:['cabaret', 'The Christmas Eve double act under the stage lights'],
      25:['cabaret', 'Santa and Mrs Claus take their final bow']
    }[id];
    if (sceneArt && (index === 0 || id === 11)) {
      const [file, description] = sceneArt;
      const art = element(action, 'img', undefined, 'scene-art art-' + file);
      art.src = 'assets/' + file + '.webp';
      art.alt = description;
      art.style.setProperty('--scene', index);
    }
    element(action, 'p', acts[index][1]);
    const last = index === acts.length - 1;
    button(last ? 'Take a bow' : 'Next', () => {
      if (last) { finish({ title:kind === 'finale' ? 'Merry bloody Christmas!' : 'That’s a wrap', detail:kind === 'finale' ? 'The North Pole Cabaret raises a glass to you.' : 'Your visit is saved. Come back whenever you fancy an encore.' }); return; }
      index++;
      sound(id === 18 || id === 24 ? 'spin' : 'hit');
      render();
      focus(root.querySelector('h3'));
    }, root, 'gold');
    if (index > 0) focus(title);
  }
  render();
}

export function questions(stage, type, entries) {
  const {root, button, finish, focus} = stage;
  const quiz = type === 'quiz';
  const riddle = type === 'riddles';
  const list = type === 'personality' ? personality : entries;
  let index = 0;
  let score = 0;
  function render() {
    root.replaceChildren();
    const [prompt, choices, correct, comment] = list[index];
    const card = element(root, 'section', undefined, 'question');
    element(card, 'p', (index + 1) + ' / ' + list.length, 'eyebrow');
    const heading = element(card, 'h3', prompt);
    const group = element(card, 'div', undefined, 'choices');
    const response = element(card, 'p', '', 'feedback');
    response.setAttribute('role', 'status');
    const next = button(index === list.length - 1 ? 'See result' : 'Next', () => {
      index++;
      if (index < list.length) { render(); return; }
      if (quiz) finish({ score, title:score >= list.length * 10 ? 'Put it on the pub trophy' : 'A respectable display of guesswork', detail:'Each correct answer earns 10 points.' });
      else if (riddle) finish({ title:'Mind officially in the gutter', detail:'All five mysteries solved. Hygiene remains your responsibility.' });
      else {
        const result = score <= 3 ? 'Velvet Menace' : score <= 6 ? 'Pub Diplomat' : 'Suspiciously Decent';
        finish({ title:result, detail: { 'Velvet Menace':'You’re the reason the venue asks for a damage deposit.', 'Pub Diplomat':'You can talk your way into a lock-in and out of a family argument.', 'Suspiciously Decent':'You’re probably the only one here who remembers where the coats are.' }[result] });
      }
    }, root, 'gold');
    next.hidden = true;
    function choose(i) {
      group.querySelectorAll('button').forEach(item => { item.disabled = true; });
      if (quiz) {
        if (i === correct) score += 10;
        response.textContent = (i === correct ? 'Correct. ' : 'Nope. ' + choices[correct] + '. ') + comment;
        sound(i === correct ? 'hit' : 'miss');
      } else if (riddle) {
        response.textContent = choices;
        sound('open');
      } else {
        score += i;
        response.textContent = ['Bold. The solicitor has taken a note.', 'Fine work. There might still be a taxi.', 'Responsible behaviour. We weren’t expecting that.'][i];
      }
      next.hidden = false;
      next.focus();
    }
    if (riddle) button('Reveal answer', () => choose(0), group);
    else choices.forEach((option, i) => button(option, () => choose(i), group));
    if (index) focus(heading);
  }
  render();
}

export function rhythm(stage, polish = false) {
  const {root, button, intro, animate, finish, listen} = stage;
  const goal = polish ? 95 : 80;
  intro(polish
    ? 'Polish when the highlight crosses the gold band. Ten passes, three speeds. Aim for 95 points.'
    : 'Jingle when the needle reaches the gold band. You get ten beats. The gold band gets narrower as the tempo rises. Aim for 80 points.', () => {
    const hud = element(root, 'p', '', 'hud');
    const track = element(root, 'div', undefined, 'rhythm-track');
    track.setAttribute('aria-hidden', 'true');
    const zone = element(track, 'div', undefined, 'zone');
    const needle = element(track, 'div', undefined, 'needle');
    const feedback = element(root, 'p', 'Watch for the gold.', 'feedback');
    feedback.setAttribute('role', 'status');
    let time = 0;
    let phase = 0;
    let score = 0;
    let round = 0;
    let wait = 0;
    let lower = .39;
    let upper = .62;
    function hit(forcedMiss = false) {
      if (wait || round >= 10) return;
      const success = !forcedMiss && phase >= lower && phase <= upper;
      const perfect = success && Math.abs(phase - (lower + upper) / 2) < .06;
      score += perfect ? 15 : success ? 10 : 0;
      feedback.textContent = perfect ? 'Perfect. That earned a wink from the balcony.' : success ? 'On the beat.' : 'Missed. That was a fucking cymbal crash.';
      sound(success ? 'hit' : 'miss');
      wait = 450;
    }
    const trigger = button(polish ? 'Polish' : 'Jingle', () => hit(), root, 'gold');
    trigger.focus();
    listen(document, 'keydown', event => {
      if (event.code === 'Space' && event.target !== trigger && event.target.tagName !== 'BUTTON') {
        event.preventDefault();
        if (!event.repeat) hit();
      }
    });
    animate(delta => {
      if (wait) {
        wait = Math.max(0, wait - delta);
        if (wait) return;
        round++;
        time = 0;
      }
      if (round === 10) {
        const won = score >= goal;
        finish({ score, won, title:won ? (polish ? 'The baubles are blinding' : 'Bells properly jingled') : 'That was a warm-up, obviously', detail:won ? 'The front row would like to book you for New Year’s Eve.' : 'Wait for the centre of the gold band. The rest is just showing off.' });
        return false;
      }
      time += delta;
      phase = time / (1500 - Math.floor(round / 3) * 185);
      lower = (polish ? .31 + (round % 3) * .12 : .39) + Math.floor(round / 4) * .025;
      upper = lower + .23 - Math.floor(round / 4) * .045;
      needle.style.left = Math.min(100, phase * 100) + '%';
      zone.style.left = lower * 100 + '%';
      zone.style.width = (upper - lower) * 100 + '%';
      const readout = 'Round ' + (round + 1) + ' / 10 · Score ' + score;
      if (hud.textContent !== readout) hud.textContent = readout;
      if (phase >= 1) hit(true);
    });
  });
}

export function memory(stage) {
  const {root, button, later, finish, intro} = stage;
  intro('Turn over cards to match six pairs. The fewer guesses you need, the more points you get.', () => {
    const pieces = [[3,'Bells'], [5,'Sack'], [8,'Pie'], [13,'Bauble'], [16,'Candy cane'], [21,'Cocktail']];
    const cards = shuffle([...pieces, ...pieces]);
    const grid = element(root, 'div', undefined, 'memory');
    const status = element(root, 'p', 'Find six pairs.', 'feedback');
    status.setAttribute('role', 'status');
    let first;
    let busy = false;
    let pairs = 0;
    let attempts = 0;
    const hide = (item, index) => {
      item.textContent = '?';
      item.setAttribute('aria-label', 'Face-down card ' + (index + 1));
      item.setAttribute('aria-pressed', 'false');
    };
    const buttons = cards.map(([id, name], index) => {
      const item = button('?', () => {
        if (busy || first === index || item.classList.contains('matched')) return;
        item.replaceChildren(icon(id));
        item.setAttribute('aria-label', name);
        item.setAttribute('aria-pressed', 'true');
        if (first === undefined) { first = index; return; }
        attempts++;
        const previous = first;
        first = undefined;
        if (cards[previous][0] === id) {
          [buttons[previous], item].forEach(match => {
            match.classList.add('matched');
            match.setAttribute('aria-disabled', 'true');
          });
          pairs++;
          sound('hit');
          status.textContent = pairs + ' / 6 pairs · ' + attempts + ' guesses';
          if (pairs === 6) later(() => finish({ score:Math.max(20, 180 - attempts * 8), title:'A frighteningly good memory', detail:'You matched everything in ' + attempts + ' guesses. Please forget the office party.' }), 450);
        } else {
          busy = true;
          status.textContent = 'Wrong bedfellows. Try again.';
          sound('miss');
          later(() => { hide(buttons[previous], previous); hide(item, index); busy = false; }, 650);
        }
      }, grid);
      hide(item, index);
      return item;
    });
    buttons[0].focus();
  });
}

export function wheel(stage, prompts) {
  const {root, button, later, finish} = stage;
  element(root, 'p', 'Spin for a party dare. Play it out loud, then take credit for surviving it.');
  const wheel = element(root, 'div', undefined, 'wheel');
  wheel.setAttribute('aria-hidden', 'true');
  wheel.append(icon(15));
  const feedback = element(root, 'p', '', 'feedback');
  feedback.setAttribute('role', 'status');
  let bag = [];
  const spin = button('Spin the wheel', () => {
    spin.disabled = true;
    done.hidden = true;
    wheel.classList.remove('spinning');
    void wheel.offsetWidth;
    wheel.classList.add('spinning');
    sound('spin');
    later(() => {
      if (!bag.length) bag = shuffle(prompts);
      feedback.textContent = bag.pop();
      spin.disabled = false;
      done.hidden = false;
      done.focus();
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 900);
  }, root, 'gold');
  const done = button('Dare complete', () => finish({ title:'You magnificent nuisance', detail:'Your dare is in the books. The landlord has questions.' }));
  done.hidden = true;
}

export function insultMachine(stage) {
  const {root, button, finish} = stage;
  element(root, 'p', 'Generate a frankly unnecessary insult for a consenting mate. Best delivered with affection and a safe distance from the gravy.');
  const output = element(root, 'p', '', 'scene');
  output.setAttribute('role', 'status');
  const repertoire = insults[0].flatMap(start => insults[1].flatMap(middle =>
    insults[2].map(end => [start, middle, end].join(' '))));
  let bag = [];
  button('Generate insult', () => {
    if (!bag.length) bag = shuffle(repertoire);
    output.textContent = bag.pop();
    done.hidden = false;
    sound('hit');
  }, root, 'gold');
  const done = button('Put the mic down', () => finish({ title:'No notes. Several complaints.' }));
  done.hidden = true;
}

export function cocktails(stage) {
  const {root, button, finish, focus, intro} = stage;
  intro('Build three alcohol-free cocktails. Choose the three ingredients from each recipe, in any order. Wrong guesses cost points.', () => {
    let index = 0;
    let score = 0;
    function render() {
      root.replaceChildren();
      const [name, recipe, decoys, detail] = cocktail[index];
      const heading = element(root, 'h3', name);
      element(root, 'p', 'Recipe card: ' + recipe.join(' · '));
      const group = element(root, 'div', undefined, 'choices');
      const feedback = element(root, 'p', '', 'feedback');
      feedback.setAttribute('role', 'status');
      let picked = 0;
      const next = button(index === 2 ? 'Close the bar' : 'Next round', () => {
        index++;
        if (index < cocktail.length) { render(); return; }
        finish({ score, title:'Last orders', detail:'Three drinks mixed, zero arguments about whose round it is.' });
      }, root, 'gold');
      next.hidden = true;
      shuffle([...recipe, ...decoys]).forEach(ingredient => {
        const choice = button(ingredient, () => {
          choice.disabled = true;
          if (!recipe.includes(ingredient)) {
            score = Math.max(0, score - 5);
            feedback.textContent = 'Wrong bottle. Five points down. Current score ' + score + '.';
            sound('miss');
            return;
          }
          picked++;
          score += 10;
          feedback.textContent = picked + ' / 3 ingredients · Score ' + score;
          sound('hit');
          if (picked === 3) {
            feedback.textContent = detail;
            group.querySelectorAll('button').forEach(item => { item.disabled = true; });
            next.hidden = false;
            next.focus();
          }
        }, group);
      });
      focus(heading);
    }
    render();
  });
}
