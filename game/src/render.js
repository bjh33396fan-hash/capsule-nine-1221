// ROLE: CAPSULE No. 9 renderer — one room in a single frame: sorting wall with the red-tagged
// clue in plain sight, three labelled locks, pressure dial, keypad, inventory bar and the
// SEND / KEEP dilemma cards, all readable at judge size with no text over Noor or the door.
import { SHIFTS, TOOLS, COUNTS, HOOK } from './data.js';
import { shiftOf, lettersOf } from './world.js';

export const W = 1280, H = 720;
const INK = '#f3e5c3', BRASS = '#d9a441', RED = '#e2483d', GREEN = '#7fc46a', TEAL = 'rgba(24,62,56,0.94)', TEAL2 = 'rgba(30,72,64,0.96)';

// Clickable regions, shared with main.js input. name -> [x, y, w, h]
export const HOT = {
  letters: [24, 300, 228, 196],      // six dead-letter rows in the left panel
  keypad: [1062, 392, 196, 196],     // digit grid in the right panel
  dialMinus: [1052, 318, 52, 44],
  dialPlus: [1206, 318, 52, 44],
  routeA: [716, 626, 64, 40], routeB: [788, 626, 64, 40], routeC: [860, 626, 64, 40],
  send: [946, 618, 150, 48], keep: [1106, 618, 150, 48],
  door: [880, 150, 138, 360],
  wall: [290, 150, 300, 300],        // sorting wall: click reads next clue letter
  boiler: [540, 430, 180, 170],      // click turns the pressure dial
};

function panel(c, x, y, w, h, fill = TEAL) {
  c.fillStyle = fill; c.strokeStyle = BRASS; c.lineWidth = 2;
  c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill(); c.stroke();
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
  if (glow) { c.fillStyle = 'rgba(255,210,110,0.35)'; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(190,225,220,0.85)'; c.strokeStyle = BRASS; c.lineWidth = 3;
  c.beginPath(); c.roundRect(-30, -13, 60, 26, 13); c.fill(); c.stroke();
  c.fillStyle = BRASS; c.fillRect(-34, -10, 9, 20); c.fillRect(25, -10, 9, 20);
  c.fillStyle = RED; c.fillRect(-4, -13, 9, 26);
  c.restore();
}

function drawGauge(c, g, cx, cy, r) {
  c.fillStyle = '#10201d'; c.strokeStyle = BRASS; c.lineWidth = 4;
  c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke();
  const a0 = Math.PI * 0.75, sweep = Math.PI * 1.5;
  const ang = (deg) => a0 + sweep * (deg + 60) / 180;
  // green zone
  c.strokeStyle = GREEN; c.lineWidth = 10;
  c.beginPath(); c.arc(cx, cy, r - 12, ang(shiftOf(g).dial - 14), ang(shiftOf(g).dial + 14)); c.stroke();
  c.strokeStyle = RED; c.beginPath(); c.arc(cx, cy, r - 12, ang(95), ang(120)); c.stroke();
  for (let d = -60; d <= 120; d += 30) {
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath();
    c.moveTo(cx + Math.cos(ang(d)) * (r - 22), cy + Math.sin(ang(d)) * (r - 22));
    c.lineTo(cx + Math.cos(ang(d)) * (r - 16), cy + Math.sin(ang(d)) * (r - 16)); c.stroke();
  }
  const na = ang(g.dial);
  c.strokeStyle = '#ffd76a'; c.lineWidth = 5; c.beginPath();
  c.moveTo(cx, cy); c.lineTo(cx + Math.cos(na) * (r - 20), cy + Math.sin(na) * (r - 20)); c.stroke();
  c.fillStyle = BRASS; c.beginPath(); c.arc(cx, cy, 7, 0, 7); c.fill();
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

export function draw(c, g, img, now) {
  const s = shiftOf(g);
  c.drawImage(img.room, 0, 0, 1018, H); // scene squeezed left of the right HUD panel so the door stays visible
  // warm lamplight + vignette
  const vg = c.createRadialGradient(640, 340, 260, 640, 360, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,18,16,0.55)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);

  // capsule travelling the ceiling tube toward the door
  if (g.capsule === 1 || g.stage === 3) {
    const t = g.capsule === 1 ? g.capsuleAnim : 0.12;
    const x = 580 + t * 330, y = 128 - Math.sin(t * Math.PI) * 22;
    drawCapsule(c, x, y, 1.15, true);
    text(c, 'KEY INSIDE', x, y - 34, 17, '#ffd76a', 'center');
  }

  // Noor, large, left of centre, contact shadow; never under text
  const nh = 400, nw = nh * (img.noor.width / img.noor.height);
  c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(g.noorX, 606, 86, 16, 0, 0, 7); c.fill();
  const bob = Math.sin(now / 480) * 3;
  c.drawImage(img.noor, g.noorX - nw / 2, 606 - nh + bob, nw, nh);
  text(c, 'NOOR · night sorter', g.noorX, 588, 16, INK, 'center');

  // red-tag clue in plain sight on the sorting wall
  const pulse = 3 + Math.sin(now / 300) * 1.5;
  c.strokeStyle = RED; c.lineWidth = pulse;
  c.beginPath(); c.arc(328, 252, 30, 0, 7); c.stroke();
  panel(c, 356, 146, 210, 52, 'rgba(110,28,20,0.95)');
  text(c, 'BOX 9 · RETURNED ×3', 461, 164, 19, '#ffd9d2', 'center');
  text(c, 'the clue is in plain sight', 461, 186, 14, '#ffb3a6', 'center', '600');

  // top banner: hook + counts + shift/dawn
  panel(c, 0, -12, W, 78, TEAL2);
  text(c, 'CAPSULE No. 9', 22, 24, 34, '#ffd76a');
  text(c, HOOK, 640, 24, 30, INK, 'center');
  text(c, `SHIFT ${g.shift + 1}/12 · DAWN ${Math.max(0, Math.floor(g.dawn / 60))}:${String(Math.max(0, Math.floor(g.dawn % 60))).padStart(2, '0')}`, 1258, 24, 21, BRASS, 'right');
  text(c, `${COUNTS.shifts} shifts · ${COUNTS.locks} locks · ${COUNTS.letters} dead letters · ${COUNTS.tools} tools · 4 endings`, 640, 54, 17, '#cfe3d8', 'center', '600');

  // left panel: checklist + dead letters
  panel(c, 14, 78, 248, 424);
  text(c, `SHIFT ${g.shift + 1} — ${s.name}`, 28, 102, 19, '#ffd76a');
  const steps = ['Read 3 clue letters', 'Keypad code → LOCK 1', 'Dial to green → LOCK 2', 'Mail key out → LOCK 3'];
  steps.forEach((st, i) => {
    const done = g.stage > i || (i === 3 && g.locks[2]);
    text(c, done ? '✓' : '○', 34, 136 + i * 34, 22, done ? GREEN : BRASS, 'center');
    text(c, st, 56, 136 + i * 34, 18, done ? '#b9d9ae' : INK);
  });
  text(c, 'DEAD LETTERS (click to read)', 28, 282, 16, BRASS);
  lettersOf(g).forEach((l, i) => {
    const y = 312 + i * 32;
    const read = g.lettersRead.includes(i);
    if (g.openLetter === i) { c.fillStyle = 'rgba(217,164,65,0.25)'; c.fillRect(22, y - 14, 232, 28); }
    text(c, l.clue ? '◆' : '✉', 36, y, 16, l.clue ? RED : BRASS, 'center');
    const row = `${l.from} → ${l.to}`;
    text(c, row.length > 27 ? row.slice(0, 26) + '…' : row, 52, y, 14, read ? '#cfe3d8' : INK, 'left', read ? '600' : '700');
  });

  // right panel: pressure, locks, dial buttons, keypad
  panel(c, 1018, 78, 248, 524);
  text(c, 'PRESSURE', 1142, 100, 19, BRASS, 'center');
  drawGauge(c, g, 1142, 178, 62);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i < g.pressure ? (g.pressure >= 4 ? RED : BRASS) : 'rgba(243,229,195,0.2)';
    c.beginPath(); c.arc(1082 + i * 30, 256, 10, 0, 7); c.fill();
  }
  text(c, g.pressure >= 4 ? 'TUBE WILL BURST!' : `pressure ${g.pressure}/5`, 1142, 282, 16, g.pressure >= 4 ? RED : '#cfe3d8', 'center');
  ['−', '+'].forEach((sym, i) => {
    const r = i ? HOT.dialPlus : HOT.dialMinus;
    panel(c, r[0], r[1], r[2], r[3], TEAL2); text(c, sym, r[0] + 26, r[1] + 22, 30, INK, 'center');
  });
  text(c, 'DIAL', 1142, 340, 18, BRASS, 'center');
  // three locks, big and labelled
  g.locks.forEach((open, i) => {
    const y = 386 + i * 0; // locks drawn as one row of three under keypad instead
    void y;
  });
  text(c, 'KEYPAD', 1142, 384, 18, BRASS, 'center');
  const entry = g.codeEntry.join(' ') || (g.stage === 1 ? '_ _ _' : g.locks[0] ? s.code.join(' ') : '· · ·');
  text(c, entry, 1142, 410, 26, '#ffd76a', 'center');
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, null];
  digits.forEach((d, i) => {
    if (d === null) return;
    const x = 1062 + (i % 3) * 66, y = 432 + Math.floor(i / 3) * 42;
    panel(c, x, y, 60, 38, g.stage === 1 ? 'rgba(46,94,84,0.95)' : 'rgba(30,60,55,0.9)');
    text(c, String(d), x + 30, y + 19, 22, INK, 'center');
  });

  // lock badges on the door itself
  g.locks.forEach((open, i) => {
    const y = 210 + i * 92;
    panel(c, 884, y, 126, 62, open ? 'rgba(38,84,44,0.95)' : 'rgba(96,26,20,0.95)');
    text(c, `LOCK ${i + 1}`, 947, y + 20, 22, INK, 'center');
    text(c, open ? 'OPEN ✓' : 'LOCKED', 947, y + 44, 17, open ? '#b9d9ae' : '#ffb3a6', 'center');
  });
  if (g.stage === 4) text(c, 'CLICK DOOR → OUT', 947, 520, 18, '#ffd76a', 'center');

  // open letter overlay (centre, off Noor)
  if (g.openLetter >= 0 && g.screen === 'play') {
    const l = lettersOf(g)[g.openLetter];
    panel(c, 470, 300, 420, 190, 'rgba(243,229,195,0.97)');
    text(c, 'DEAD LETTER', 680, 328, 20, '#7a4a12', 'center');
    wrap(c, `From ${l.from} — to ${l.to}.`, 500, 362, 360, 21, '#3a2a14');
    wrap(c, `Odd detail: ${l.odd}.`, 500, 404, 360, 19, '#5a4020');
    if (l.clue) text(c, `HOUSE NUMBER ${l.digit} — one digit of the code`, 680, 456, 19, RED, 'center');
  }

  // bottom bar: inventory, route lever, dilemma cards, message
  panel(c, 0, 606, W, 126, TEAL2);
  text(c, 'INVENTORY', 22, 626, 16, BRASS);
  for (let i = 0; i < 8; i++) {
    const x = 18 + i * 84, y = 642;
    panel(c, x, y, 76, 64, 'rgba(30,60,55,0.95)');
    const tool = g.inventory[g.inventory.length - 8 + i] ?? g.inventory[i];
    const shown = g.inventory.length <= 8 ? g.inventory[i] : tool;
    if (shown) {
      toolGlyph(c, shown, x + 38, y + 22);
      const label = shown.length > 13 ? shown.slice(0, 12) + '…' : shown;
      text(c, label, x + 38, y + 50, 12, INK, 'center', '600');
    }
  }
  text(c, 'ROUTE', 820, 616, 13, BRASS, 'center');
  ['A', 'B', 'C'].forEach((r, i) => {
    const rect = [HOT.routeA, HOT.routeB, HOT.routeC][i];
    panel(c, rect[0], rect[1], rect[2], rect[3], g.route === i ? 'rgba(146,96,20,0.97)' : 'rgba(30,60,55,0.95)');
    text(c, r, rect[0] + 32, rect[1] + 20, 24, INK, 'center');
  });
  panel(c, HOT.send[0], HOT.send[1], HOT.send[2], HOT.send[3], 'rgba(38,84,44,0.97)');
  text(c, 'SEND KEY OUT →', HOT.send[0] + 75, HOT.send[1] + 24, 18, '#eaffea', 'center');
  panel(c, HOT.keep[0], HOT.keep[1], HOT.keep[2], HOT.keep[3], 'rgba(96,26,20,0.97)');
  text(c, 'KEEP THE KEY', HOT.keep[0] + 75, HOT.keep[1] + 24, 19, '#ffe9e5', 'center');
  wrap(c, g.message, 716, 682, 540, 15, '#cfe3d8', 19);

  if (g.screen === 'title') drawTitle(c, g, img, now);
  if (g.screen === 'ending') drawEnding(c, g, img);
}

function drawTitle(c, g, img, now) {
  c.fillStyle = 'rgba(6,24,21,0.72)'; c.fillRect(0, 0, W, H);
  const nh = 470, nw = nh * (img.noor.width / img.noor.height);
  c.drawImage(img.noor, 150, 720 - nh, nw, nh);
  const mh = 300, mw = mh * (img.mother.width / img.mother.height);
  c.drawImage(img.mother, 1020, 720 - mh, mw, mh);
  text(c, 'CAPSULE No. 9', 640, 150, 84, '#ffd76a', 'center');
  text(c, HOOK, 640, 222, 34, INK, 'center');
  wrap(c, 'Noor is sealed in the pneumatic exchange. The only exit key rides in capsule No. 9 — mail it OUT through the tube, pull the return cord, and it unlocks the door from outside. Read the dead letters, crack three locks a shift, and learn what her mother became.', 400, 290, 520, 21, '#cfe3d8', 30);
  text(c, `${COUNTS.shifts} shifts · ${COUNTS.locks} locks · ${COUNTS.letters} dead letters · ${COUNTS.tools} tools · 4 endings`, 640, 430, 24, BRASS, 'center');
  if (Math.sin(now / 350) > -0.4) text(c, 'PRESS ANY KEY OR CLICK TO START SHIFT 1', 640, 510, 28, '#ffd76a', 'center');
  text(c, 'Click letters · keypad · dial · route lever · SEND — H hint · R restart shift', 640, 560, 18, '#cfe3d8', 'center', '600');
}

function drawEnding(c, g, img) {
  c.fillStyle = 'rgba(10,38,34,0.58)'; c.fillRect(0, 0, W, H);
  const nh = 440, nw = nh * (img.noor.width / img.noor.height);
  c.drawImage(img.noor, 170, 720 - nh, nw, nh);
  const mh = 340, mw = mh * (img.mother.width / img.mother.height);
  c.drawImage(img.mother, 980, 720 - mh, mw, mh);
  text(c, g.ending.name, 640, 140, 46, '#ffd76a', 'center');
  wrap(c, g.ending.text, 400, 220, 520, 22, INK, 32);
  panel(c, 430, 360, 420, 190);
  text(c, 'THE SHIFT LEDGER', 640, 392, 22, BRASS, 'center');
  const rows = [`Shifts escaped: ${g.shiftsDone} / ${COUNTS.shifts}`, `Locks opened: ${g.shiftsDone * 3} / ${COUNTS.locks}`,
    `Dead letters: ${COUNTS.letters} · Tools carried: ${g.inventory.length} / ${COUNTS.tools}`, `Ending: ${g.ending.id.toUpperCase()} of 4`];
  rows.forEach((r, i) => text(c, r, 640, 430 + i * 32, 20, INK, 'center'));
  text(c, 'PRESS ANY KEY TO PLAY AGAIN', 640, 620, 26, '#ffd76a', 'center');
}

export { TOOLS, SHIFTS };
