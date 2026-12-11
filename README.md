# OUTLAND — Last Signal

A browser-based 3D single-player survival action game. No account, login, or signup.

## Play
- Desktop: WASD / arrow keys to move, mouse to aim and fire, Shift to sprint, Space to jump, R to reload.
- Mobile: left virtual joystick to move; drag the right side of the screen to look; on-screen Fire, Jump, Run and Reload controls.
- Objective: collect all five power cores, survive hostile creatures, and reach the extraction beacon.

## Stack
- React + Vite
- Three.js + GLTFLoader
- Responsive touch controls and keyboard/mouse input

## Free 3D assets
The game loads CC0 models from the public [Shooter Asset Library](https://github.com/Touhid-HZ/shooter-asset-library), sourced from Kenney and Quaternius. Character, enemy, weapon and environment GLB files are loaded from its raw GitHub URLs. See that library's LICENSE and attribution notes for the source asset packs.

## Run locally
```bash
npm install
npm run dev
npm run build
```

## Notes
This is a single-player browser game prototype. No login, backend, multiplayer, or online accounts are required. External GLB assets require an internet connection on first load.