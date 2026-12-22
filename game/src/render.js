// ROLE: CAPSULE No. 9 renderer v2 — the room fills the whole frame: sorting wall with the
// red-tagged clue in plain sight, the huge steel exit door with three labelled locks bolted
// on it, a brass keypad plate and pressure gauge built into the furniture, dead letters as
// big envelopes on the desk, one inventory strip and the SEND / KEEP dilemma cards. No side
// panels; few large words, nothing over Noor or the door. Story and data unchanged from v1.
import { SHIFTS, TOOLS, COUNTS, HOOK } from './data.js';
import { shiftOf, lettersOf } from './world.js';

export const W = 1280, H = 720;
const INK = '#f3e5c3', BRASS = '#d9a441', RED = '#e2483d', GREEN = '#7fc46a';
const TEAL = 'rgba(18,52,46,0.92)', TEAL2 = 'rgba(14,44,39,0.96)';

// Clickable regions, shared with main.js input. name -> [x, y, w, h]
export const HOT = {
  wall: [60, 120, 560, 330],          // sorting wall: click reads next clue letter
  keypad: [848, 372, 96, 196],        // brass keypad plate beside the door
  dialMinus: [640, 536, 50, 46],
  dialPlus: [806, 536, 50, 46],
  boiler: [672, 392, 150, 150],       // click the boiler gauge to turn the dial
  routeA: [548, 646, 62, 52], routeB: [618, 646, 62, 52], routeC: [688, 646, 62, 52],
  send: [772, 640, 228, 64], keep: [1014, 640, 244, 64],
  door: [935, 140, 320, 500],
};
// six big dead-letter envelopes pinned along the desk front
export const LETTER_RECTS = Array.from({ length: 6 }, (_, i) => [36 + i * 96, 446, 88, 56]);
// keypad digit cells inside the brass plate
export const KEY_CELLS = [];
for (let i = 0; i < 12; i++) {
  KEY_CELLS.push([854 + (i % 3) * 30, 428 + Math.floor(i / 3) * 34, 28, 32]);
}

function panel(c, x, y, w, h, fill = TEAL, r = 10) {
  c.fillStyle = fill; c.strokeStyle = BRASS; c.lineWidth = 2;
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.stroke();
}
function text(c, s, x, y, size, color = INK, align = 'left', weight = '700') {
  c.fillStyle = color; c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function wrap(c, s, x, y, maxW, size, color = INK, lh = size * 1.25) {
  c.font = `600 ${size}px Georgia, serif`; c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'middle';
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + ' ' + w).width > maxW && line) { c.fillText(line, x, yy); yy += lh; line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) c.fillText(line, x, yy);
  return yy;
}

function drawCapsule(c, x, y, s = 1, glow = false) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (glow) { c.fillStyle = 'rgba(255,210,110,0.35)'; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(200,232,226,0.92)'; c.strokeStyle = BRASS; c.lineWidth = 3;
  c.beginPath(); c.roundRect(-32, -14, 64, 28, 14); c.fill(); c.stroke();
  c.fillStyle = BRASS; c.fillRect(-37, -11, 10, 22); c.fillRect(27, -11, 10, 22);
  c.fillStyle = RED; c.fillRect(-4, -14, 9, 28);
  c.restore();
}

function drawGauge(c, g, cx, cy, r) {
  c.fillStyle = 'rgba(16,32,29,0.94)'; c.strokeStyle = BRASS; c.lineWidth = 5;
  c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke();
  const a0 = Math.PI * 0.75, sweep = Math.PI * 1.5;
  const ang = (deg) => a0 + sweep * (deg + 60) / 180;
  c.strokeStyle = GREEN; c.lineWidth = 12;
  c.beginPath(); c.arc(cx, cy, r - 13, ang(shiftOf(g).dial - 14), ang(shiftOf(g).dial + 14)); c.stroke();
  c.strokeStyle = RED; c.beginPath(); c.arc(cx, cy, r - 13, ang(95), ang(120)); c.stroke();
  for (let d = -60; d <= 120; d += 30) {
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath();
    c.moveTo(cx + Math.cos(ang(d)) * (r - 24), cy + Math.sin(ang(d)) * (r - 24));
    c.lineTo(cx + Math.cos(ang(d)) * (r - 18), cy + Math.sin(ang(d)) * (r - 18)); c.stroke();
  }
  const na = ang(g.dial);
  c.strokeStyle = '#ffd76a'; c.lineWidth = 6; c.beginPath();
  c.moveTo(cx, cy); c.lineTo(cx + Math.cos(na) * (r - 22), cy + Math.sin(na) * (r - 22)); c.stroke();
  c.fillStyle = BRASS; c.beginPath(); c.arc(cx, cy, 8, 0, 7); c.fill();
}

function toolGlyph(c, name, x, y) {
  c.save(); c.translate(x, y); c.strokeStyle = BRASS; c.fillStyle = BRASS; c.lineWidth = 3;
  if (/key/.test(name)) { c.beginPath(); c.arc(-8, 0, 8, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(18, 0); c.moveTo(13, 0); c.lineTo(13, 8); c.moveTo(18, 0); c.lineTo(18, 10); c.stroke(); }
  else if (/letter|label|map|chart|timetable/.test(name)) { c.strokeRect(-14, -9, 28, 18); c.beginPath(); c.moveTo(-14, -9); c.lineTo(0, 2); c.lineTo(14, -9); c.stroke(); }
  else if (/valve|wheel|gauge/.test(name)) { c.beginPath(); c.arc(0, 0, 13, 0, 7); c.stroke(); for (let i = 0; i < 3; i++) { const a = i * 2.1; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); c.stroke(); } }
  else if (/stamp|seal|ink/.test(name)) { c.fillRect(-12, 4, 24, 7); c.fillRect(-3, -12, 6, 16); c.beginPath(); c.arc(0, -13, 6, 0, 7); c.fill(); }
  else if (/tag|twine|cord|spring/.test(name)) { c.fillStyle = RED; c.beginPath(); c.moveTo(-10, -13); c.lineTo(12, -13); c.lineTo(12, 13); c.lineTo(-10, 13); c.lineTo(-16, 0); c.closePath(); c.fill(); }
  else { drawCapsule(c, 0, 0, 0.55); }
  c.restore();
}

const OBJECTIVES = [
  '① Read the 3 red-tagged dead letters',
  '② Keypad code → LOCK 1',
  '③ Dial into the green → LOCK 2',
  '④ Mail the key OUT → LOCK 3',
  '⑤ The door is open — walk out!',
];

export function draw(c, g, img, now) {
  const s = shiftOf(g);
  // the room fills the whole frame
  c.drawImage(img.room, 0, 0, W, H);
  const vg = c.createRadialGradient(640, 340, 300, 640, 360, 860);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,18,16,0.42)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);

  // capsule travelling the glass tube across the top, toward the door
  if (g.capsule === 1 || g.stage === 3) {
    const t = g.capsule === 1 ? g.capsuleAnim : 0.48;
    const x = 280 + t * 740, y = 100 - Math.sin(t * Math.PI) * 14;
    drawCapsule(c, x, y, 1.2, true);
    text(c, 'KEY INSIDE', x, y + 34, 18, '#ffd76a', 'center');
  }

  // red-tag clue in plain sight on the sorting wall, enlarged
  const pulse = 3.5 + Math.sin(now / 300) * 1.5;
  c.strokeStyle = RED; c.lineWidth = pulse;
  c.beginPath(); c.arc(368, 298, 30, 0, 7); c.stroke();
  panel(c, 96, 108, 348, 58, 'rgba(110,28,20,0.95)');
  text(c, 'BOX 9 · RETURNED ×3', 270, 128, 25, '#ffd9d2', 'center');
  text(c, 'the clue is in plain sight', 270, 152, 16, '#ffb3a6', 'center', '600');

  // Noor, large mid-ground subject holding the capsule; never under text
  const nh = 400, nw = nh * (img.noor.width / img.noor.height);
  c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(g.noorX, 640, 92, 16, 0, 0, 7); c.fill();
  const bob = Math.sin(now / 480) * 3;
  c.drawImage(img.noor, g.noorX - nw / 2, 640 - nh + bob, nw, nh);
  text(c, 'NOOR · night sorter', g.noorX, 618, 17, INK, 'center');

  // dead letters: six big envelopes along the desk front, house numbers huge when read
  text(c, 'DEAD LETTERS', 40, 428, 17, '#ffd76a');
  lettersOf(g).forEach((l, i) => {
    const [x, y, w, h] = LETTER_RECTS[i];
    const read = g.lettersRead.includes(i);
    c.fillStyle = g.openLetter === i ? '#ffe9b8' : read ? 'rgba(226,214,182,0.96)' : 'rgba(243,229,195,0.96)';
    c.strokeStyle = l.clue ? RED : BRASS; c.lineWidth = l.clue ? 3 : 2;
    c.beginPath(); c.roundRect(x, y, w, h, 6); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(122,74,18,0.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + 4, y + 5); c.lineTo(x + w / 2, y + 26); c.lineTo(x + w - 4, y + 5); c.stroke();
    if (l.clue) {
      text(c, '◆', x + 14, y + 42, 17, RED, 'center');
      text(c, read ? String(l.digit) : '?', x + w / 2 + 8, y + 41, 27, RED, 'center');
    } else {
      text(c, read ? 'read' : '✉', x + w / 2, y + 41, read ? 15 : 20, '#7a4a12', 'center', '600');
    }
  });

  // pressure gauge built into the boiler, dial buttons flanking the pressure pips
  drawGauge(c, g, 748, 464, 64);
  text(c, 'PRESSURE', 748, 384, 17, '#ffd76a', 'center');
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i < g.pressure ? (g.pressure >= 4 ? RED : BRASS) : 'rgba(243,229,195,0.25)';
    c.beginPath(); c.arc(700 + i * 24, 556, 9, 0, 7); c.fill();
  }
  if (g.pressure >= 4) text(c, 'TUBE WILL BURST!', 748, 586, 19, RED, 'center');
  ['−', '+'].forEach((sym, i) => {
    const r = i ? HOT.dialPlus : HOT.dialMinus;
    panel(c, r[0], r[1], r[2], r[3], TEAL); text(c, sym, r[0] + 25, r[1] + 23, 32, INK, 'center');
  });

  // brass keypad plate on the wall beside the door
  panel(c, HOT.keypad[0], HOT.keypad[1], HOT.keypad[2], HOT.keypad[3], 'rgba(52,40,18,0.95)');
  text(c, 'KEYPAD', 896, 392, 16, '#ffd76a', 'center');
  const entry = g.codeEntry.join(' ') || (g.stage === 1 ? '_ _ _' : g.locks[0] ? s.code.join(' ') : '· · ·');
  text(c, entry, 896, 414, 21, '#ffd76a', 'center');
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, null];
  digits.forEach((d, i) => {
    if (d === null) return;
    const [x, y, w, h] = KEY_CELLS[i];
    panel(c, x, y, w, h, g.stage === 1 ? 'rgba(46,94,84,0.97)' : 'rgba(30,60,55,0.92)', 5);
    text(c, String(d), x + w / 2, y + h / 2, 19, INK, 'center');
  });

  // three locks bolted on the steel door itself, big state badges
  const lockY = [176, 264, 478];
  g.locks.forEach((open, i) => {
    const y = lockY[i];
    c.fillStyle = open ? 'rgba(38,84,44,0.96)' : 'rgba(110,26,20,0.96)';
    c.strokeStyle = BRASS; c.lineWidth = 3;
    c.beginPath(); c.roundRect(952, y, 166, 68, 10); c.fill(); c.stroke();
    c.fillStyle = BRASS; c.fillRect(1118, y + 26, 34, 16); // bolt bar into the door frame
    text(c, `LOCK ${i + 1}`, 1035, y + 22, 27, INK, 'center');
    text(c, open ? 'OPEN ✓' : 'LOCKED', 1035, y + 50, 19, open ? '#b9d9ae' : '#ffb3a6', 'center');
  });
  if (g.stage === 4) {
    panel(c, 952, 560, 250, 46, 'rgba(38,84,44,0.96)');
    text(c, 'CLICK DOOR → OUT', 1077, 583, 21, '#eaffea', 'center');
  }

  // top banner: hook + counts + shift/dawn, one slim strip
  panel(c, 0, -14, W, 80, TEAL2, 0);
  text(c, 'CAPSULE No. 9', 22, 22, 32, '#ffd76a');
  text(c, HOOK, 668, 22, 29, INK, 'center');
  text(c, `SHIFT ${g.shift + 1}/12 · DAWN ${Math.max(0, Math.floor(g.dawn / 60))}:${String(Math.max(0, Math.floor(g.dawn % 60))).padStart(2, '0')}`, 1258, 22, 20, BRASS, 'right');
  text(c, `${COUNTS.shifts} shifts · ${COUNTS.locks} locks · ${COUNTS.letters} dead letters · ${COUNTS.tools} tools · 4 endings`, 668, 52, 17, '#cfe3d8', 'center', '600');

  // current objective, one large line under the banner
  const obj = OBJECTIVES[Math.min(g.stage, 4)];
  c.font = '700 20px Georgia, serif';
  const ow = c.measureText(obj).width + 36;
  panel(c, 14, 76, ow, 38, TEAL);
  text(c, obj, 32, 95, 20, '#ffd76a');

  // open letter: one big card, centre-left, off Noor and the door
  if (g.openLetter >= 0 && g.screen === 'play') {
    const l = lettersOf(g)[g.openLetter];
    panel(c, 56, 196, 430, 196, 'rgba(243,229,195,0.98)');
    text(c, 'DEAD LETTER', 271, 226, 21, '#7a4a12', 'center');
    wrap(c, `From ${l.from} — to ${l.to}.`, 88, 264, 370, 22, '#3a2a14', 28);
    wrap(c, `Odd detail: ${l.odd}.`, 88, 322, 370, 20, '#5a4020', 26);
    if (l.clue) text(c, `HOUSE NUMBER ${l.digit} — one digit of the code`, 271, 366, 19, RED, 'center');
  }

  // message pill above the bottom strip, large type
  panel(c, 14, 540, 462, 86, 'rgba(14,44,39,0.90)');
  wrap(c, g.message, 34, 562, 424, 18, '#e8f2e4', 24);

  // bottom strip: inventory, route lever, dilemma cards
  panel(c, 0, 634, W, 100, TEAL2, 0);
  text(c, 'INVENTORY', 18, 648, 14, BRASS);
  for (let i = 0; i < 6; i++) {
    const x = 14 + i * 84, y = 656;
    panel(c, x, y, 76, 56, 'rgba(30,60,55,0.95)');
    const shown = g.inventory.length <= 6 ? g.inventory[i]
      : g.inventory[g.inventory.length - 6 + i];
    if (shown) {
      toolGlyph(c, shown, x + 38, y + 19);
      const label = shown.length > 13 ? shown.slice(0, 12) + '…' : shown;
      text(c, label, x + 38, y + 44, 12, INK, 'center', '600');
    }
  }
  text(c, 'ROUTE', 649, 648, 14, BRASS, 'center');
  ['A', 'B', 'C'].forEach((r, i) => {
    const rect = [HOT.routeA, HOT.routeB, HOT.routeC][i];
    panel(c, rect[0], rect[1], rect[2], rect[3], g.route === i ? 'rgba(146,96,20,0.97)' : 'rgba(30,60,55,0.95)');
    text(c, r, rect[0] + 31, rect[1] + 26, 27, INK, 'center');
  });
  panel(c, HOT.send[0], HOT.send[1], HOT.send[2], HOT.send[3], 'rgba(38,84,44,0.97)');
  text(c, 'SEND KEY OUT →', HOT.send[0] + 114, HOT.send[1] + 32, 23, '#eaffea', 'center');
  panel(c, HOT.keep[0], HOT.keep[1], HOT.keep[2], HOT.keep[3], 'rgba(110,26,20,0.97)');
  text(c, 'KEEP THE KEY', HOT.keep[0] + 122, HOT.keep[1] + 32, 24, '#ffe9e5', 'center');

  if (g.screen === 'title') drawTitle(c, g, img, now);
  if (g.screen === 'ending') drawEnding(c, g, img);
}

function drawTitle(c, g, img, now) {
  c.fillStyle = 'rgba(6,24,21,0.66)'; c.fillRect(0, 0, W, H);
  const nh = 500, nw = nh * (img.noor.width / img.noor.height);
  c.drawImage(img.noor, 90, 720 - nh, nw, nh);
  const mh = 330, mw = mh * (img.mother.width / img.mother.height);
  c.drawImage(img.mother, 990, 720 - mh, mw, mh);
  text(c, 'CAPSULE No. 9', 640, 140, 88, '#ffd76a', 'center');
  text(c, HOOK, 640, 214, 36, INK, 'center');
  wrap(c, 'Noor is sealed in the pneumatic exchange. The only exit key rides in capsule No. 9 — mail it OUT through the tube, pull the return cord, and it unlocks the door from outside. Read the dead letters, crack three locks a shift, and learn what her mother became.', 390, 282, 540, 22, '#cfe3d8', 31);
  text(c, `${COUNTS.shifts} shifts · ${COUNTS.locks} locks · ${COUNTS.letters} dead letters · ${COUNTS.tools} tools · 4 endings`, 640, 438, 25, BRASS, 'center');
  if (Math.sin(now / 350) > -0.4) text(c, 'PRESS ANY KEY OR CLICK TO START SHIFT 1', 640, 518, 29, '#ffd76a', 'center');
  text(c, 'Click letters · keypad · dial · route lever · SEND — H hint · R restart shift', 640, 568, 19, '#cfe3d8', 'center', '600');
}

function drawEnding(c, g, img) {
  c.fillStyle = 'rgba(10,38,34,0.55)'; c.fillRect(0, 0, W, H);
  const nh = 470, nw = nh * (img.noor.width / img.noor.height);
  c.drawImage(img.noor, 110, 720 - nh, nw, nh);
  const mh = 360, mw = mh * (img.mother.width / img.mother.height);
  c.drawImage(img.mother, 960, 720 - mh, mw, mh);
  text(c, g.ending.name, 640, 130, 48, '#ffd76a', 'center');
  wrap(c, g.ending.text, 390, 212, 540, 23, INK, 33);
  panel(c, 420, 356, 440, 196);
  text(c, 'THE SHIFT LEDGER', 640, 390, 23, BRASS, 'center');
  const rows = [`Shifts escaped: ${g.shiftsDone} / ${COUNTS.shifts}`, `Locks opened: ${g.shiftsDone * 3} / ${COUNTS.locks}`,
    `Dead letters: ${COUNTS.letters} · Tools carried: ${g.inventory.length} / ${COUNTS.tools}`, `Ending: ${g.ending.id.toUpperCase()} of 4`];
  rows.forEach((r, i) => text(c, r, 640, 430 + i * 32, 21, INK, 'center'));
  text(c, 'PRESS ANY KEY TO PLAY AGAIN', 640, 626, 27, '#ffd76a', 'center');
}

export { TOOLS, SHIFTS };
