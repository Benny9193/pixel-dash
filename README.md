# Pixel Dash

A retro pixel-art platformer. Twenty levels across four worlds, a post-game bonus level,
speedrun mode with splits, NG+ modifiers, a full wardrobe, and chiptune music — all in
vanilla JavaScript and Canvas with zero dependencies.

**Play it:** https://benny9193.github.io/pixel-dash/

![Pixel Dash](icon-512.png)

## Controls

|            | Keyboard          | Gamepad         | Touch          |
|------------|-------------------|-----------------|----------------|
| Move       | Arrows / WASD     | Stick / D-pad   | On-screen ◀ ▶  |
| Jump       | Space / W / Z     | A               | A button       |
| Dash       | Shift / X         | B / X / RB      | B button       |
| Pause      | P                 | Start           | ⏸              |
| Restart    | R                 | Select          | —              |
| Mute       | M                 | —               | —              |

## Features

- **20-level campaign** — grass, caves, lava, sky, ice, water, machines, storms… ending at Pixel Peak
- **Post-game** — bonus developer level, speedrun mode with per-level splits, NG+ modifiers
- **Collect everything** — best times, deathless stars, per-level coin counts, world crowns
- **Wardrobe** — recolor your runner; earn outfit sets by crowning worlds deathless
- **PWA** — add to home screen for fullscreen landscape play, works offline

## Run locally

Any static file server works:

```bash
python -m http.server 8123
```

then open http://localhost:8123. No build step, no dependencies.

## Code layout

| File         | Contents                                             |
|--------------|------------------------------------------------------|
| `core.js`    | Canvas setup, shared constants                       |
| `audio.js`   | Chiptune SFX synth + step-sequencer music            |
| `sprites.js` | Pixel-art factory, all sprite data, wardrobe recolor |
| `levels.js`  | The 21 level builders + level registry               |
| `game.js`    | Engine: input, physics, entities, rendering, UI      |

Made with [Claude Code](https://claude.com/claude-code).
