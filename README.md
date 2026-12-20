# Dragon Leap

Dragon Leap is a browser platform game about a young dragon exploring the Dark Forest. The game includes keyboard and touch controls, multiple levels, enemies, checkpoints, collectibles, audio, and local save progress.

## Play online

**[Launch Blazzy Tales](https://jimrofl.github.io/blazzytales/)**

Current release: **1.5.0 (Build 9)**.

Latest draft: defeat and boss victory screens, new poses, ribbons, sounds, and title background. Baloo Cyrillic Regular is fitted to the existing phrase bounds.

Latest draft update: redesigned level completion screen, character poses, stars, result sounds, and pause menu assets.

Days One Regular is used for game text, fitted to the previous phrase bounds.

Latest draft gameplay and UI updates; Balsamiq Sans Bold from the supplied Fonts folder, with phrase sizing measured against the previous font.

Includes web favicons, Apple touch icon, web app manifest, and native iOS/Android icon sets. See [icon integration instructions](native-icons/README.md).

Updated from the latest draft: level backgrounds, selector panels, chests, stars, studio splash, and gameplay updates.

- Landscape-only gameplay with a rotate-device gate on portrait screens
- High-DPI rendering, smooth texture filtering, and WebGL antialiasing
- New Stories screen, expanded episode progress, redesigned HUD and touch controls
- Updated title artwork, backgrounds, checkpoints, localization, audio, and save data

## Play locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run build
npm start
```

Then open <http://localhost:8080>. The repository also includes the current compiled bundle in `dist/`, so `npm start` works immediately after installing dependencies.

## Development

```bash
npm run check
npm run build
npm run dev
```

## Controls

- Move: `A` / `D` or the arrow keys
- Jump: `W`, `Space`, or the up arrow
- Flame: `F` or `X`
- Pause: `P` or `Esc`
- Mute: `M`
- Restart: `R`

Touch controls are shown automatically on supported mobile devices.

## Technology

- TypeScript
- Phaser 4
- esbuild
- Pillowfort storage and touch-gamepad APIs when available

Third-party license notices are listed in [LICENSES.txt](LICENSES.txt).
