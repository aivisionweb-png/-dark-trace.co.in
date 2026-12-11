# OUTLAND — Last Signal

A third-person, story-led 3D survival shooter prototype for desktop and mobile browsers. No account, login, or signup.

## Chapter 01 — The Dead Frequency

You play as Mara Voss, the last field operative in Sector 9. The evacuation channel went silent after the relay station fell. Recover five signal fragments, survive the hostile valley, reach the abandoned relay station, and send an emergency transmission.

### Current playable loop
- Start the story briefing.
- Explore the valley and recover five signal fragments.
- Survive hostile creatures and manage health and ammunition.
- Reach the relay yard after collecting all fragments to complete the emergency transmission.

## Controls
- Desktop: WASD / arrow keys to move, mouse to aim and fire, Shift to sprint, Space to jump, R to reload.
- Mobile: left virtual joystick to move; drag the right side of the screen to look; on-screen Fire, Jump, Run and Reload controls.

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

## Current scope and known limitations
- This is an early single-player story chapter, not a finished commercial game.
- The story mission currently uses a fragment-collection objective and a relay-yard finale.
- Enemy behaviour, character animation, weapon variety, sound, save/progression, boss encounters and deeper mission scripting remain future development work.
- No backend, multiplayer, login or online accounts are required.
- External GLB assets require an internet connection on first load.
