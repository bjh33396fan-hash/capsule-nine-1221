// ROLE: CAPSULE No. 9 world logic — one room, three locks per shift (keypad, pressure dial,
// capsule route), clue letters in plain sight, inventory, pressure and dawn consequences.
// Pure state transitions, no rendering: the playtest script drives this exact code headlessly.
import { SHIFTS, LETTERS, TOOLS, ENDINGS } from './data.js';

export function newGame() {
  return {
    screen: 'title', // title | play | ending
    shift: 0,
    stage: 0, // 0 read clues, 1 keypad, 2 dial, 3 route, 4 door open
    locks: [false, false, false],
    lettersRead: [], // indices into this shift's six letters
    openLetter: -1,
    codeEntry: [],
    dial: -60, // needle degrees, -60..120; green zone is shift.dial ±14
    route: 1,
    capsule: 0, // 0 idle, 0..1 travelling the tube, 2 returned
    capsuleAnim: 0,
    pressure: 2, // 0..5; at 5 the tube bursts
    errors: 0,
    startedAt: 0,
    dawn: 240, // seconds to the dawn seal, per shift
    inventory: [],
    noorX: 520, noorTargetX: 520,
    message: '',
    messageAt: 0,
    ending: null,
    shiftsDone: 0,
    hintShown: false,
  };
}

export const shiftOf = (g) => SHIFTS[g.shift];
export const lettersOf = (g) => LETTERS.filter((l) => l.shift === g.shift);
export const clueDigits = (g) => lettersOf(g).filter((l) => l.clue).map((l) => l.digit);
export const hintReady = (g, now) => g.errors >= 3 || (now - g.startedAt) > 45000;

export function say(g, text, now) { g.message = text; g.messageAt = now; }

export function startShift(g, now) {
  g.stage = 0; g.locks = [false, false, false];
  g.lettersRead = []; g.openLetter = -1; g.codeEntry = [];
  g.dial = -60; g.route = 1; g.capsule = 0; g.capsuleAnim = 0;
  g.pressure = 2; g.errors = 0; g.dawn = 240; g.startedAt = now; g.hintShown = false;
  say(g, shiftOf(g).brief, now);
}

export function startGame(g, now) {
  g.screen = 'play'; g.shift = 0; g.inventory = []; g.shiftsDone = 0; g.ending = null;
  startShift(g, now);
}

function gainTool(g, lockIndex) {
  const tool = TOOLS[g.shift * 3 + lockIndex];
  if (!g.inventory.includes(tool)) g.inventory.push(tool);
  return tool;
}

function fail(g, now, why) {
  g.errors++; g.pressure = Math.min(5, g.pressure + 1);
  if (g.pressure >= 5) { endGame(g, 'burst'); return 'burst'; }
  say(g, why + ` Pressure rises (${g.pressure}/5).`, now);
  return 'error';
}

export function readLetter(g, i, now) {
  const letter = lettersOf(g)[i];
  if (!letter) return;
  g.openLetter = i;
  if (!g.lettersRead.includes(i)) g.lettersRead.push(i);
  g.noorTargetX = 470;
  if (g.stage === 0 && clueDigits(g).every((_, k) => g.lettersRead.includes(k))) {
    g.stage = 1;
    say(g, `Three house numbers, in order: ${clueDigits(g).join('-')}. The keypad by the door wants them.`, now);
  } else if (letter.clue) {
    say(g, `Dead letter from ${letter.from}, to ${letter.to} — ${letter.odd}.`, now);
  } else {
    say(g, `Dead letter from ${letter.from}, to ${letter.to} — ${letter.odd}.`, now);
  }
}

export function pressKey(g, digit, now) {
  g.openLetter = -1;
  if (g.stage !== 1) { say(g, g.stage === 0 ? 'The keypad is dark. Read the red-tagged dead letters first.' : 'Lock 1 is already open.', now); return; }
  g.noorTargetX = 880;
  g.codeEntry.push(digit);
  if (g.codeEntry.length < 3) return;
  const want = shiftOf(g).code;
  if (g.codeEntry.every((d, i) => d === want[i])) {
    g.locks[0] = true; g.stage = 2; g.codeEntry = [];
    const tool = gainTool(g, 0);
    say(g, `LOCK 1 OPEN. Inside the pigeonhole: the ${tool}. Now the pressure dial — needle into the green.`, now);
    return 'lock1';
  }
  g.codeEntry = [];
  return fail(g, now, 'Wrong code. The capsule rattles back down the tube.');
}

export function turnDial(g, delta, now) {
  g.openLetter = -1;
  if (g.stage !== 2) { say(g, g.stage < 2 ? 'The dial wheel is chained until Lock 1 opens.' : 'Lock 2 is already open.', now); return; }
  g.noorTargetX = 700;
  g.dial = Math.max(-60, Math.min(120, g.dial + delta));
  if (Math.abs(g.dial - shiftOf(g).dial) <= 14) {
    g.locks[1] = true; g.stage = 3;
    const tool = gainTool(g, 1);
    say(g, `LOCK 2 OPEN — pressure holds in the green. You take the ${tool}. Now route capsule No. 9: the pencil route on the map is branch ${'ABC'[shiftOf(g).route]}.`, now);
    return 'lock2';
  }
}

export function setRoute(g, route, now) {
  g.route = route;
  say(g, `Route lever set to branch ${'ABC'[route]}.`, now);
}

export function sendCapsule(g, now) {
  g.openLetter = -1;
  if (g.stage !== 3) { say(g, g.stage < 3 ? 'The tube mouth is shut until Locks 1 and 2 open.' : 'The door is already open.', now); return; }
  g.noorTargetX = 560;
  g.capsule = 1; g.capsuleAnim = 0;
  if (g.route === shiftOf(g).route) {
    g.locks[2] = true; g.stage = 4;
    const tool = gainTool(g, 2);
    say(g, `The key rides the tube OUT, the cord pulls, and Lock 3 clicks open from outside. You pocket the ${tool}. The door is open.`, now);
    return 'lock3';
  }
  return fail(g, now, 'Wrong branch — the capsule thuds back, key and all.');
}

export function keepKey(g, now) {
  // The dilemma card: keeping the key is safe, and keeps you locked in.
  if (g.stage === 4) { say(g, 'The door stands open. Keeping is no longer the question.', now); return; }
  g.pressure = Math.min(5, g.pressure + 1);
  if (g.pressure >= 5) { endGame(g, 'burst'); return 'burst'; }
  say(g, `You keep the key. You stay locked in. Pressure rises (${g.pressure}/5) — the tube wants its answer.`, now);
}

export function walkOut(g, now) {
  if (g.stage !== 4) { say(g, 'Three locks hold the door. Mail the key out to open it from outside.', now); return; }
  g.shiftsDone++;
  if (g.shift >= 11) { endGame(g, g.route === shiftOf(g).route ? 'sent' : 'kept'); return 'ending'; }
  g.shift++;
  startShift(g, now);
  return 'next';
}

export function finalChoice(g, send, now) {
  if (g.shift !== 11 || g.stage !== 4) return;
  endGame(g, send ? 'sent' : 'kept');
  return 'ending';
}

export function endGame(g, id) {
  g.screen = 'ending';
  g.ending = ENDINGS.find((e) => e.id === id);
}

export function tick(g, dt, now) {
  g.noorX += (g.noorTargetX - g.noorX) * Math.min(1, dt * 3.2);
  if (g.capsule === 1) {
    g.capsuleAnim = Math.min(1, g.capsuleAnim + dt / 1.6);
    if (g.capsuleAnim >= 1) g.capsule = g.stage === 4 ? 2 : 0;
  }
  if (g.screen === 'play' && g.stage < 4) {
    g.dawn -= dt;
    if (g.dawn <= 0) endGame(g, 'sealed');
  }
}

export function hint(g, now) {
  if (!hintReady(g, now)) { say(g, 'No hint yet — the room expects you to look first. (H works after 45s or 3 mistakes.)', now); return; }
  g.hintShown = true;
  const s = shiftOf(g);
  const text = [
    'Read the three red-tagged dead letters on the sorting wall. Their house numbers, in order, are the code.',
    `Keypad code: ${s.code.join('-')} — the house numbers of the three clue letters.`,
    `Turn the dial until the needle rests in the green zone (about ${s.dial}°). Click the wheel or use ←/→.`,
    `Set the route lever to branch ${'ABC'[s.route]}, then SEND the key away. Keeping it only raises pressure.`,
    'Walk out through the open door.',
  ][g.stage];
  say(g, 'HINT: ' + text, now);
}
