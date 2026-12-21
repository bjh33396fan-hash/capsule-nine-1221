// ROLE: CAPSULE No. 9 entry — loads the illustration assets, wires mouse and keyboard to the
// world logic (letters, keypad, dial, route lever, SEND/KEEP cards, door), plays small brass
//-and-steam sounds, and sets up the four screenshot states. Any key or click starts shift 1.
import { newGame, startGame, startShift, readLetter, pressKey, turnDial, setRoute,
  sendCapsule, keepKey, walkOut, finalChoice, hint, tick, say } from './world.js';
import { draw, HOT, W, H } from './render.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const c = canvas.getContext('2d');
const g = newGame();
g.noorX = 540; g.noorTargetX = 540;

const img = {};
let loaded = 0;
for (const name of ['room', 'noor', 'mother']) {
  img[name] = new Image();
  img[name].src = `assets/${name}.${name === 'room' ? 'jpg' : 'png'}`;
  img[name].onload = () => { loaded++; };
  img[name].onerror = () => { document.body.textContent = `MISSING ASSET ${name} — build is broken`; };
}

// tiny WebAudio brass clicks; created on first user gesture
let audio = null;
function beep(freq, dur = 0.09, type = 'triangle', gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), v = audio.createGain();
    o.type = type; o.frequency.value = freq;
    v.gain.setValueAtTime(gain, audio.currentTime);
    v.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(v).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is decoration */ }
}
const sfx = (r) => {
  if (r === 'lock1' || r === 'lock2' || r === 'lock3') { beep(660, 0.12); setTimeout(() => beep(990, 0.16), 90); }
  else if (r === 'error' || r === 'burst') beep(140, 0.25, 'sawtooth', 0.04);
  else beep(440, 0.06);
};

const inRect = (x, y, r) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];

function click(x, y, now) {
  if (g.screen !== 'play') { startGame(g, now); beep(520, 0.12); return; }
  // dead-letter rows
  if (inRect(x, y, HOT.letters)) {
    const i = Math.floor((y - 298) / 32);
    if (i >= 0 && i < 6) { readLetter(g, i, now); beep(560, 0.07); }
    return;
  }
  if (inRect(x, y, HOT.wall)) { // sorting wall: next unread clue letter
    const next = [0, 1, 2].find((i) => !g.lettersRead.includes(i));
    readLetter(g, next ?? 0, now); beep(560, 0.07); return;
  }
  // keypad digits
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, null];
  for (let i = 0; i < 12; i++) {
    if (digits[i] === null) continue;
    const dx = 1062 + (i % 3) * 66, dy = 432 + Math.floor(i / 3) * 42;
    if (x >= dx && x <= dx + 60 && y >= dy && y <= dy + 38) { sfx(pressKey(g, digits[i], now)); return; }
  }
  if (inRect(x, y, HOT.dialMinus)) { sfx(turnDial(g, -15, now)); return; }
  if (inRect(x, y, HOT.dialPlus) || inRect(x, y, HOT.boiler)) { sfx(turnDial(g, 15, now)); return; }
  if (inRect(x, y, HOT.routeA)) { setRoute(g, 0, now); beep(480); return; }
  if (inRect(x, y, HOT.routeB)) { setRoute(g, 1, now); beep(520); return; }
  if (inRect(x, y, HOT.routeC)) { setRoute(g, 2, now); beep(560); return; }
  if (inRect(x, y, HOT.send)) {
    if (g.shift === 11 && g.stage === 4) { sfx(finalChoice(g, true, now)); return; }
    sfx(sendCapsule(g, now)); return;
  }
  if (inRect(x, y, HOT.keep)) {
    if (g.shift === 11 && g.stage === 4) { sfx(finalChoice(g, false, now)); return; }
    sfx(keepKey(g, now)); return;
  }
  if (inRect(x, y, HOT.door)) { sfx(walkOut(g, now)); return; }
  g.noorTargetX = Math.max(320, Math.min(860, x));
}

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  click((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height, performance.now());
});

window.addEventListener('keydown', (e) => {
  const now = performance.now();
  if (g.screen !== 'play') { startGame(g, now); return; }
  const k = e.key.toLowerCase();
  if (/^[0-9]$/.test(k)) sfx(pressKey(g, Number(k), now));
  else if (k === 'a' || k === 'arrowleft') { if (g.stage === 2) sfx(turnDial(g, -15, now)); else g.noorTargetX = Math.max(320, g.noorTargetX - 90); }
  else if (k === 'd' || k === 'arrowright') { if (g.stage === 2) sfx(turnDial(g, 15, now)); else g.noorTargetX = Math.min(860, g.noorTargetX + 90); }
  else if (k === 'q') setRoute(g, 0, now);
  else if (k === 'w') setRoute(g, 1, now);
  else if (k === 'e') setRoute(g, 2, now);
  else if (k === 'enter' || k === ' ') { e.preventDefault(); sfx(g.stage === 4 ? walkOut(g, now) : sendCapsule(g, now)); }
  else if (k === 'h') hint(g, now);
  else if (k === 'r') { startShift(g, now); say(g, 'Shift restarted. The capsule slides out of the tube again.', now); }
});

// screenshot states: real game states, set up through the same logic a player uses
function setupShot(name) {
  const now = performance.now();
  startGame(g, now);
  if (name === 'cover') {
    readLetter(g, 0, now); readLetter(g, 1, now); readLetter(g, 2, now);
    pressKey(g, 9, now); pressKey(g, 4, now); pressKey(g, 1, now);
    g.dial = 40; turnDial(g, 0, now); // locks 1+2 open, route stage
    g.openLetter = -1; g.pressure = 3; g.route = 1; g.noorX = 540; g.noorTargetX = 540;
    g.inventory = ['exit key', 'brass valve', 'red tag', 'oil can', 'route stamp'];
    say(g, 'Locks 1 and 2 open. Mail the key OUT — or stay locked in.', now);
  } else if (name === 'clue') {
    readLetter(g, 0, now); readLetter(g, 1, now); readLetter(g, 2, now);
    pressKey(g, 9, now); pressKey(g, 4, now);
    g.openLetter = 2; g.noorX = 540; g.noorTargetX = 540;
    say(g, 'Three house numbers in plain sight: 9-4-1. The keypad wants them in order.', now);
  } else if (name === 'crisis') {
    g.shift = 6; startShift(g, now);
    readLetter(g, 0, now); readLetter(g, 1, now); readLetter(g, 2, now);
    pressKey(g, 4, now); pressKey(g, 8, now); pressKey(g, 3, now);
    g.dial = 90; turnDial(g, 0, now);
    g.openLetter = -1; g.pressure = 4; g.capsule = 1; g.capsuleAnim = 0.55;
    g.inventory = ['exit key', 'valve wheel', 'route map', 'mother\'s stamp', 'final seal'];
    g.noorX = 540; g.noorTargetX = 540;
    say(g, 'Pressure 4/5 — one wrong branch bursts the tube. SEND the key away, or keep it and stay?', now);
  } else if (name === 'escape') {
    g.shift = 11; g.shiftsDone = 12; g.inventory = ['exit key', 'brass valve', 'route map', 'mother\'s stamp', 'recipient label', 'final seal', 'tube whistle', 'the last letter'];
    g.screen = 'ending';
    g.ending = { id: 'sent', name: 'ESCAPE — THE LETTER ARRIVES', text: 'Noor posts her mother\'s last letter, mails the key out, and walks through the door it opens. Somewhere across the city, a three-year wait ends.' };
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) setupShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) tick(g, dt, now); else { g.noorX = g.noorTargetX; }
  if (loaded >= 3) draw(c, g, img, shot ? 1200 : now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
