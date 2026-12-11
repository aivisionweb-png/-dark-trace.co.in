# OUTLAND — Battle Royale

A browser-based, third-person, single-player battle-royale prototype. Fight AI-controlled rival survivors; no login or backend is required.

## Match loop
- Deploy into Sector 09 with 12 AI rivals (13 combatants including the player).
- Explore the valley and collect medkits, ammunition and weapon-cache supplies.
- AI rivals pursue, strafe, aim and shoot; rival bots can also fight one another.
- The safe zone contracts over time. Staying outside it drains health.
- Eliminate the remaining rivals to win the match.

## Controls
- Desktop: WASD / arrow keys move, mouse to look and aim, left click to fire, Shift to sprint, Space to jump, R to reload.
- Mobile: left joystick to move, drag the right side of the game view to look, and use on-screen Fire / Run / Jump buttons.

## Stack
- React + Vite
- Three.js
- Procedurally modelled articulated soldier with visible face, tactical clothing, backpack and rifle.
- Procedural animation for idle and locomotion; AI opponents and safe-zone simulation.

## Run locally
```bash
npm install
npm run dev
npm run build
```

## Prototype scope
This is an offline solo battle-royale prototype against bots, not online multiplayer. Character geometry and animation are procedural; this is not a motion-captured AAA character. The match systems are a foundation for further work including better weapon variety, cover-aware AI, sound, hit reactions, animation blending, map streaming, networking and matchmaking.
