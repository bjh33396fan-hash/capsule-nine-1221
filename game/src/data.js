// ROLE: CAPSULE No. 9 data tables — 12 shifts, 36 locks, 72 dead letters, 36 tools, 4 endings.
// Story: Noor, 19, night sorter, is sealed in the pneumatic exchange. The only exit key rides
// in capsule No. 9: to open the door she must mail the key OUT through the tube and pull the
// return cord so it unlocks from outside. Her mother, the old director, vanished on a night
// shift three years ago; the dead letters are her handwriting, re-addressing other people's mail.
// One shared renderer and lock logic drive every row below; nothing is hand-written per shift.

export const TITLE = 'CAPSULE No. 9 — mail the key out to unlock the door: 12 shifts, 36 locks, 72 dead letters, 36 tools';
export const HOOK = 'SEND THE KEY AWAY — OR STAY LOCKED IN?';

// 12 shifts in three acts. code = keypad digits the clue letters spell out, dial = pressure
// needle target (degrees), route = the tube branch the capsule must take (0/1/2).
export const SHIFTS = [
  { name: 'The Sealing', act: 1, code: [9, 4, 1], dial: 40, route: 1, brief: 'Midnight. The pressure system seals the door. Capsule No. 9 slides out of the tube, addressed to Noor, dated tomorrow.' },
  { name: 'Returned Three Times', act: 1, code: [3, 9, 7], dial: 65, route: 0, brief: 'Box 9 again. The red tag says returned three times — nobody returns a capsule to a sealed room by accident.' },
  { name: 'Her Handwriting', act: 1, code: [2, 6, 8], dial: 30, route: 2, brief: 'The dead letters are in her mother\'s hand. Every address corrected, every date three years old, every stamp still warm.' },
  { name: 'The Rule', act: 1, code: [5, 1, 9], dial: 80, route: 1, brief: '"Write the address right, and things come back." The rule her mother left on the sorting wall, in pencil, underlined twice.' },
  { name: 'A Living Address', act: 2, code: [7, 3, 4], dial: 55, route: 2, brief: 'She did not vanish. She wrote herself into the system as an address, so one letter that could save a life would always find its way.' },
  { name: 'Re-addressed', act: 2, code: [8, 2, 6], dial: 45, route: 0, brief: 'Every dead letter is her, still working: rerouting mail the city gave up on, one corrected address at a time.' },
  { name: 'Dawn Seal', act: 2, code: [4, 8, 3], dial: 90, route: 1, brief: 'At dawn the system vents and seals the room for good. Sealed, she can never be posted out. Neither can Noor.' },
  { name: 'The Last Route', act: 2, code: [6, 9, 2], dial: 35, route: 2, brief: 'One route on the tube map is drawn in pencil, not brass. It ends outside the door. It ends at a person.' },
  { name: 'Her Writing, Fresh', act: 3, code: [1, 7, 5], dial: 70, route: 0, brief: 'The capsule comes back with fresh ink. She knows Noor is here. She is writing faster now.' },
  { name: 'Write It Right', act: 3, code: [9, 9, 4], dial: 50, route: 1, brief: 'The last locks do not want numbers. They want an address written exactly right — hers.' },
  { name: 'The Recipient', act: 3, code: [2, 4, 9], dial: 85, route: 2, brief: 'The letter she stayed for has a name on it at last. Someone outside has been waiting three years.' },
  { name: 'Capsule No. 9', act: 3, code: [9, 4, 1], dial: 60, route: 1, brief: 'The final shift. Send her last letter out and walk free — or keep it, take her place, and become the address.' },
];

// 36 tools: three per shift, earned lock by lock, carried in the inventory bar.
export const TOOLS = [
  'exit key', 'brass valve', 'red tag', 'oil can', 'route stamp', 'cord hook',
  'pressure wrench', 'wax seal', 'sorting gloves', 'tube brush', 'gauge glass', 'letter knife',
  'return spring', 'address pencil', 'brass key blank', 'steam rag', 'valve wheel', 'dead-letter twine',
  'route map', 'sealing wax', 'magnet', 'cord spool', 'inspection lamp', 'pigeonhole key',
  'capsule felt', 'pressure chart', 'ink pad', 'brass tweezers', 'route tokens', 'spare gasket',
  'mother\'s stamp', 'dawn timetable', 'recipient label', 'final seal', 'tube whistle', 'the last letter',
];

const SENDERS = ['A. Voss', 'the night baker', 'M. Ilves', 'a ferryman', 'old Tomas', 'the clock mender',
  'Sister Anselm', 'a lighthouse widow', 'the seed merchant', 'P. Okafor', 'the tram conductor', 'a midwife'];
const STREETS = ['9 Capsule Row', '4 Return Lane', '1 Dead-Letter Court', '7 Tube Terrace', '3 Pigeonhole Alley',
  '8 Pressure Yard', '2 Sorter\'s Steps', '6 Brass Court', '5 Dawn Passage', '9 Sealed Door Row'];
const ODD = ['the stamp is still warm', 'address corrected in pencil', 'returned three times, unopened',
  'it smells of steam and ink', 'the date is tomorrow', 'someone underlined the house number twice',
  'the envelope is heavier than paper', 'a route is drawn on the back, in pencil',
  'the handwriting is her mother\'s', 'it was posted from inside this room'];

// 72 dead letters: six per shift. The first three of each shift carry the keypad digits in
// plain sight (house numbers), so every code is deduced, never guessed.
export const LETTERS = [];
for (let s = 0; s < 12; s++) {
  for (let i = 0; i < 6; i++) {
    const clue = i < 3;
    LETTERS.push({
      shift: s,
      from: SENDERS[(s * 5 + i * 3) % SENDERS.length],
      to: clue ? `${SHIFTS[s].code[i]} ${STREETS[(s + i) % STREETS.length].split(' ').slice(1).join(' ')}`
               : STREETS[(s * 3 + i * 7) % STREETS.length],
      odd: ODD[(s * 4 + i * 3) % ODD.length],
      clue,
      digit: clue ? SHIFTS[s].code[i] : null,
    });
  }
}

export const ENDINGS = [
  { id: 'sent', name: 'ESCAPE — THE LETTER ARRIVES', text: 'Noor posts her mother\'s last letter, mails the key out, and walks through the door it opens. Somewhere across the city, a three-year wait ends. The tube hums once, like a held breath let go.' },
  { id: 'kept', name: 'ESCAPE — THE NEW ADDRESS', text: 'Noor keeps the letter and takes her mother\'s place in the system. The door opens. She does not walk through it. The dead letters start arriving addressed to her.' },
  { id: 'burst', name: 'THE TUBE BURSTS', text: 'Pressure wins. Capsules rain like brass hail and the room goes dark — but the shift resets, the way it always resets. Write the address right.' },
  { id: 'sealed', name: 'SEALED AT DAWN', text: 'Dawn vents the system and seals the exchange. The sorting wall keeps its secrets one more night. The shift resets at midnight.' },
];

export const COUNTS = { shifts: SHIFTS.length, locks: SHIFTS.length * 3, letters: LETTERS.length, tools: TOOLS.length, endings: ENDINGS.length };
