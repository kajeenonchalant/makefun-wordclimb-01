// Wordclimb's conductor: it owns the player's progress (stars and best scores, kept in
// localStorage), switches between the title, climb and summit screens, feeds the player's
// letters into state.js, and answers every move with a message a player can act on. It also
// stages the four fixed scenes the maker's screenshots are taken from (?shot=title|climb|trail|summit).

import { CLIMBS } from './ladders.js';
import { candidateWord, currentWord, distanceToSummit, finishStars, hintWord, shortestRoute, startClimb, tryStep, undoStep } from './state.js';
import { drawClimb, drawSummit, drawTrail } from './render.js';
import { attachInput } from './input.js';
import { playOutOfRope, playRefused, playSelect, playStep, playSummit, setSoundEnabled, soundEnabled } from './sound.js';

const $ = (id) => document.getElementById(id);
const screens = { title: $('screen-title'), climb: $('screen-climb'), summit: $('screen-summit') };

function show(name) {
  for (const [key, node] of Object.entries(screens)) node.classList.toggle('hidden', key !== name);
}

// ---- progress: stars and best scores per climb, totalled in the top bar ----

function loadProgress() {
  try {
    const raw = localStorage.getItem('wordclimb-progress-v1');
    if (raw) return JSON.parse(raw);
  } catch { /* a browser that refuses storage still plays, it just forgets */ }
  return { stars: {}, scores: {} };
}

const progress = loadProgress();

function saveProgress() {
  try {
    localStorage.setItem('wordclimb-progress-v1', JSON.stringify(progress));
  } catch { /* see loadProgress */ }
}

function drawTopBar() {
  const stars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const score = Object.values(progress.scores).reduce((a, b) => a + b, 0);
  $('total-score').textContent = `${score} pts · ${stars}★ of ${CLIMBS.length * 3}`;
}

// ---- title screen ----

function drawTitle() {
  drawTrail($('trail'), CLIMBS, progress, (index) => beginClimb(index));
  const next = CLIMBS.findIndex((_, index) => progress.stars[index] === undefined);
  $('btn-continue').textContent = next === -1 ? 'Climb the trail again' : `Start: ${CLIMBS[next === -1 ? 0 : next].name}`;
  $('btn-continue').onclick = () => beginClimb(next === -1 ? 0 : next);
  drawTopBar();
  show('title');
}

// ---- climb screen ----

let state = null;
let climbIndex = 0;
let selected = 0;
let detachInput = null;

const climbView = {
  name: $('climb-name'), blurb: $('climb-blurb'), route: $('climb-route'), par: $('climb-par'),
  score: $('climb-score'), meter: $('meter'), rope: $('rope'), ladder: $('ladder'),
  tiles: $('tiles'), keyboard: $('keyboard'), hint: $('btn-hint'),
  onSelect: (at) => { selected = at; playSelect(); refreshClimb(); },
  onKey: (letter) => attemptLetter(letter),
};

function say(text, kind = '') {
  const node = $('message');
  node.textContent = text;
  node.className = 'message ' + kind;
}

function refreshClimb() {
  drawClimb(climbView, state, selected);
}

function beginClimb(index) {
  climbIndex = index;
  state = startClimb(CLIMBS[index]);
  selected = 0;
  show('climb');
  say(`Base camp: ${state.climb.from.toUpperCase()}. Pick a tile, then a letter — green keys make real words.`);
  refreshClimb();
  detachInput?.();
  detachInput = attachInput({
    onLetter: attemptLetter,
    onMove: (by) => {
      selected = (selected + by + currentWord(state).length) % currentWord(state).length;
      playSelect();
      refreshClimb();
    },
    onUndo: doUndo,
  });
}

function attemptLetter(letter) {
  if (state === null || state.over) return;
  const candidate = candidateWord(state, selected, letter);
  const result = tryStep(state, candidate);
  if (!result.ok) {
    playRefused();
    say(result.reason, 'bad');
    document.querySelector('.tiles')?.classList.add('shake');
    setTimeout(() => document.querySelector('.tiles')?.classList.remove('shake'), 350);
    return;
  }
  playStep();
  if (state.over) {
    finishClimb();
    return;
  }
  const left = distanceToSummit(state);
  say(left === 1
    ? `+${result.gained} pts — you stand on ${candidate.toUpperCase()}, one step from the summit!`
    : `+${result.gained} pts for ${candidate[selected].toUpperCase()} — you stand on ${candidate.toUpperCase()}.`, 'good');
  refreshClimb();
}

function doUndo() {
  if (state === null) return;
  if (undoStep(state)) {
    say(`Stepped back to ${currentWord(state).toUpperCase()}.`);
    refreshClimb();
  } else {
    say('Nothing to take back: you are at base camp (or the climb is over).');
  }
}

function doHint() {
  if (state === null || state.over) return;
  const next = hintWord(state);
  if (next === null) {
    say('The guide finds no route from here — undo a step and try another line.');
    return;
  }
  const at = [...next].findIndex((ch, i) => ch !== currentWord(state)[i]);
  selected = at;
  say(`The guide points: change ${currentWord(state)[at].toUpperCase()} to ${next[at].toUpperCase()} for ${next.toUpperCase()}.`, 'good');
  refreshClimb();
}

function finishClimb() {
  const stars = finishStars(state);
  if (state.summited) {
    playSummit();
    const best = progress.scores[climbIndex] ?? -1;
    if (state.score > best) progress.scores[climbIndex] = state.score;
    const bestStars = progress.stars[climbIndex] ?? 0;
    if (stars > bestStars) progress.stars[climbIndex] = stars;
    saveProgress();
  } else {
    playOutOfRope();
  }
  drawTopBar();
  drawSummit({
    title: $('summit-title'), stars: $('summit-stars'), lines: $('summit-lines'),
    yours: $('path-yours'), best: $('path-best'), next: $('btn-next'),
    ladder: $('summit-ladder'), verdict: $('summit-verdict'),
  }, state, shortestRoute(state.climb), climbIndex === CLIMBS.length - 1);
  show('summit');
  detachInput?.();
  detachInput = null;
}

// ---- wiring the fixed buttons ----

$('btn-hint').addEventListener('click', doHint);
$('btn-undo').addEventListener('click', doUndo);
$('btn-restart').addEventListener('click', () => beginClimb(climbIndex));
$('btn-quit').addEventListener('click', () => { detachInput?.(); detachInput = null; drawTitle(); });
$('btn-next').addEventListener('click', () => beginClimb(Math.min(climbIndex + 1, CLIMBS.length - 1)));
$('btn-replay').addEventListener('click', () => beginClimb(climbIndex));
$('btn-trail').addEventListener('click', drawTitle);
$('btn-sound').addEventListener('click', () => {
  setSoundEnabled(!soundEnabled());
  $('btn-sound').textContent = soundEnabled() ? '🔊' : '🔇';
});

// ---- screenshot scenes: fixed, deterministic setups the maker's shots are taken from ----

function stageShot(kind) {
  if (kind === 'climb') {
    beginClimb(7); // Love and Hate, two steps in: LOVE › LIVE › HIVE
    tryStep(state, 'live');
    tryStep(state, 'hive');
    selected = 1;
    say('+4 pts for H — you stand on HIVE. Two steps from the summit: can you find them?', 'good');
    refreshClimb();
  } else if (kind === 'trail') {
    // A believable mid-campaign trail: seven climbs done, five still waiting,
    // so the map shows a spread of stars and best scores and the top bar totals them.
    progress.stars = { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2, 5: 3, 6: 1 };
    progress.scores = { 0: 68, 1: 74, 2: 55, 3: 81, 4: 47, 5: 77, 6: 39 };
    drawTitle();
  } else if (kind === 'summit') {
    beginClimb(3); // Cat to Dog, climbed on the shortest route
    for (const word of ['bat', 'bag', 'bog', 'dog']) tryStep(state, word);
    finishClimb();
  } else {
    drawTitle();
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot !== null) stageShot(shot);
else drawTitle();
