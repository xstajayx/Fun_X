import { days } from './content.js';
import { badges, calendar, read, write } from './state.js';
import { icon } from './icons.js';
import { bindAudio, sound } from './audio.js';
import { element, makeStage } from './ui.js';
import { arcade } from './arcade.js';
import { cocktails, insultMachine, memory, questions, rhythm, scenes, wheel } from './challenges.js';

const $ = id => document.getElementById(id);
const dialog = $('activity');
const testMode = new URLSearchParams(location.search).get('test') === 'all-doors';
const currentCalendar = () => testMode ? { open:days.length, next:null } : calendar();
const testLink = element($('countdown').parentElement, 'a',
  testMode ? 'Return to the countdown' : 'Test all 25 doors');
testLink.href = testMode ? './' : '?test=all-doors';
const colours = ['#842747', '#693347', '#773a34', '#563755', '#793034', '#71365b', '#715536'];
const readProgress = () => {
  const value = testMode ? {} : read('progress', {});
  const saved = value && typeof value === 'object' ? value : {};
  return {
    done:Array.isArray(saved.done) ? [...new Set(saved.done.filter(day => Number.isInteger(day) && day >= 1 && day <= days.length))] : [],
    best:Object.fromEntries(Object.entries(saved.best ?? {}).filter(([day, score]) => Number(day) >= 1 && Number(day) <= days.length && Number.isFinite(score) && score >= 0))
  };
};
let progress = readProgress();
let active;
let selected;
let previousUnlock = -1;
let toastTimer;

const doorButtons = days.map(([title], index) => {
  const day = index + 1;
  const button = element($('doors'), 'button', undefined, day === 25 ? 'door finale' : 'door');
  button.type = 'button';
  button.style.setProperty('--door-colour', colours[index % colours.length]);
  button.append(icon(day));
  element(button, 'strong', String(day));
  const status = element(button, 'small');
  button.addEventListener('click', () => {
    if (day > currentCalendar().open || dialog.open) return;
    selected = day;
    dialog.showModal();
    sound('open');
    openActivity();
  });
  return {button, status, title};
});

function refreshDoors(unlocked) {
  doorButtons.forEach(({button, status, title}, index) => {
    const day = index + 1;
    const done = progress.done.includes(day);
    const disabled = day > unlocked;
    button.disabled = disabled;
    button.classList.toggle('done', done);
    status.textContent = disabled ? 'Locked' : done ? 'Complete' : 'Open';
    button.setAttribute('aria-label', 'Day ' + day + (disabled ? ', locked' : ', ' + title + (done ? ', completed' : '')));
  });
  $('progress').textContent = progress.done.length + ' / 25 doors completed';
}
function refreshBadges() {
  const list = $('badges');
  list.replaceChildren();
  for (const [title, graphic, description, earned] of badges) {
    const won = earned(progress);
    const item = element(list, 'li', undefined, won ? 'earned' : '');
    item.append(icon(graphic));
    element(item, 'strong', title);
    element(item, 'small', won ? 'Unlocked' : description);
  }
}
function refreshClock() {
  const {open, next} = currentCalendar();
  if (open !== previousUnlock) {
    previousUnlock = open;
    refreshDoors(open);
  }
  if (next === null) {
    $('countdown').textContent = testMode
      ? 'Test mode · All 25 doors are open. Progress resets when you leave or reload.'
      : 'All 25 doors are open · UK time';
    return;
  }
  const seconds = Math.max(0, Math.ceil((next - Date.now()) / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  const duration = hours >= 24 ? Math.floor(hours / 24) + 'd ' + hours % 24 + 'h'
    : hours ? hours + 'h ' + minutes + 'm'
    : minutes + 'm ' + seconds % 60 + 's';
  $('countdown').textContent = 'Door ' + (open + 1) + ' opens in ' + duration + ' · UK time';
}
function complete(day, score, won) {
  const saved = readProgress();
  progress.done = [...new Set([...saved.done, ...progress.done])];
  for (const [id, best] of Object.entries(saved.best)) progress.best[id] = Math.max(progress.best[id] ?? 0, best);
  const before = badges.map(item => item[3](progress));
  if (won && !progress.done.includes(day)) progress.done.push(day);
  if (Number.isFinite(score)) progress.best[day] = Math.max(progress.best[day] ?? 0, score);
  if (!testMode && !write('progress', progress)) {
    element($('play'), 'p', 'Browser storage is unavailable. Your progress is saved for this page only.', 'feedback');
  }
  refreshDoors(currentCalendar().open);
  refreshBadges();
  $('best').textContent = Number.isFinite(progress.best[day]) ? 'Personal best · ' + progress.best[day] + ' points' : '';
  const unlocked = badges.flatMap(([name, , , earned], index) => !before[index] && earned(progress) ? [name] : []);
  if (unlocked.length) {
    clearTimeout(toastTimer);
    $('toast').textContent = 'Achievement unlocked · ' + unlocked.join(' · ');
    toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 4500);
  }
  return unlocked;
}

function openActivity() {
  const day = selected;
  const [title, kind, payload] = days[day - 1];
  active?.destroy();
  $('play').replaceChildren();
  $('activity-date').textContent = 'December ' + day;
  $('activity-title').textContent = title;
  $('best').textContent = Number.isFinite(progress.best[day]) ? 'Personal best · ' + progress.best[day] + ' points' : '';
  const stage = makeStage($('play'), (score, won) => complete(day, score, won), openActivity, day);
  active = stage;
  const play = {
    arcade:() => arcade(stage, payload),
    rhythm:() => rhythm(stage),
    polish:() => rhythm(stage, true),
    personality:() => questions(stage, kind, payload),
    quiz:() => questions(stage, kind, payload),
    riddles:() => questions(stage, kind, payload),
    wheel:() => wheel(stage, payload),
    memory:() => memory(stage),
    insults:() => insultMachine(stage),
    cocktail:() => cocktails(stage)
  };
  if (play[kind]) play[kind]();
  else scenes(stage, day, payload, kind);
  $('activity-title').focus();
}
$('close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  active?.destroy();
  active = undefined;
  $('play').replaceChildren();
  doorButtons[selected - 1]?.button.focus();
});
window.addEventListener('storage', event => {
  if (testMode) return;
  if (event.key !== 'fun-x:naughty-list:v1:progress' && event.key !== null) return;
  progress = readProgress();
  refreshDoors(currentCalendar().open);
  refreshBadges();
});
bindAudio();
refreshClock();
refreshBadges();
setInterval(refreshClock, 1000);
document.addEventListener('visibilitychange', refreshClock);
