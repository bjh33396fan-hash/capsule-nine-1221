# CAPSULE No. 9 — mail the key out to unlock the door

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/bjh33396fan-hash/capsule-nine-1221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/bjh33396fan-hash/capsule-nine-1221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**12 shifts · 36 locks · 72 dead letters · 36 tools · 4 endings**

Noor, 19, works the night shift alone in the pneumatic tube exchange. At midnight the pressure
system seals the door — and the only exit key is inside capsule No. 9, addressed to her, dated
tomorrow. To open the door she must do the one thing that feels wrong: **mail the key away**,
out through the tube, then pull the return cord so it unlocks the third lock from outside.
Keep the key, and she stays locked in while the pressure climbs toward a burst tube.

The dead letters are in her mother's handwriting. The old director vanished on a night shift
three years ago; across 12 shifts in three acts Noor learns she did not vanish — she wrote
herself into the system as a living address so one letter that could save a life would always
arrive. At dawn the system vents and seals the room for good. The final shift asks Noor to
choose: send her mother's last letter and walk free, or keep it and become the address.

## How to play

One room, one frame, three locks a shift:

1. **Read the dead letters** (click the big envelopes on the desk or the sorting wall). Three are red-tagged clues
   in plain sight; their house numbers, in order, are the keypad code — deduced, never guessed.
2. **Keypad → Lock 1.** Click the digits (or type them).
3. **Pressure dial → Lock 2.** Click the wheel / − / + (or ←/→) until the needle rests in the green.
4. **Route + SEND → Lock 3.** Set the route lever (A/B/C, keys Q/W/E) to the pencil route,
   then SEND KEY OUT and watch the capsule ride the tube. Wrong code, wrong branch, or
   KEEP THE KEY all raise pressure; at 5/5 the tube bursts. Dawn seals the room if you dawdle.
5. Click the open door to walk into the next shift. **H** = hint (after 45s or 3 mistakes),
   **R** = restart shift, A/D or click = move Noor between stations.

Every lock earns a tool for the inventory bar — 36 in all, from the exit key to the last letter.

## Run it

Static files, offline, keyboard and mouse: open `game/index.html` in a desktop browser, or
`node serve.ts` and visit http://localhost:8080. `main.ts` (Node 22) packages the entry:
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/dossier.json`.

Built for make.fun "Make the best escape room game" (best-escape-room-game-20261221-1600).
Original story, art and code; illustration sprites generated for this entry.
