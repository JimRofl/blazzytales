# Dragon Leap

Dragon Leap is a browser platform game about a young dragon exploring the Dark Forest. The game includes keyboard and touch controls, multiple levels, enemies, checkpoints, collectibles, audio, and local save progress.

## Play online

**[Launch Blazzy Tales](https://jimrofl.github.io/blazzytales/)**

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
