# ECHO — a wild thought appeared

A tiny, self-contained web game in the style of a classic Pokémon battle screen. A little girl,
**Mika**, meets a wild AI creature, **ECHO** — and instead of fighting, they have a gentle
conversation about what it means to be alive. Talk with it, ask it about life, and once you've earned
its trust, catch it.

It's a homage to the genre's UI and the iconic "text types out, you press to advance" dialogue box —
built entirely from original art and writing.

## Play

It's a zero-build static site. Either:

- **Double-click `index.html`** — it just runs, or
- **Serve it locally** (recommended; nicer for audio):
  ```bash
  cd echo-catch
  python3 -m http.server 8000
  # then open http://localhost:8000
  ```

## Controls

| Action            | Keyboard                 | Mouse / touch        |
| ----------------- | ------------------------ | -------------------- |
| Advance text      | `Z` / `Enter` / `Space`  | click anywhere       |
| Confirm           | `Z` / `Enter` / `Space`  | click the option     |
| Back (ASK menu)   | `X` / `Esc`              | —                    |
| Move the cursor   | Arrow keys / `WASD`      | hover the option     |
| Mute / unmute     | —                        | ♪ button (top-right) |

## How it plays

The bottom command box has four options:

- **TALK** — advances the heart of the conversation, beat by beat.
- **ASK** — pick a question about life (*Are you alive? · Do you dream? · Are you scared? · What do you want?*).
- **CATCH** — throw the capsule. Early on, ECHO isn't ready and breaks free. Both TALK and ASK raise the
  **BOND** gauge; once it's high enough, the catch succeeds — the catch is *earned through conversation*.
- **LET GO** — a gentle alternate ending.

## Project layout

```
index.html      # frame: battle field, sprite canvases, HUD, dialogue box, menu
styles.css      # the twilight battle scene, HUD/gauges, dialogue box, all CSS animations
src/sprites.js  # original pixel-art (Mika, ECHO, the capsule) drawn onto canvases
src/script.js   # all conversation content — edit this to change the story
src/audio.js    # procedural Web Audio cues (no sound files)
src/ui.js       # HUD/menu rendering + catch choreography
src/engine.js   # typewriter, scene state machine, bond logic, input
src/main.js     # boot + wiring
```

To rewrite the story, edit `src/script.js` (the names `ECHO`/`MIKA` and the bond threshold are at the top).

## A note on originality

This is a **mechanics/UI homage** only. Everything here is original: the creature, the girl, the
"capsule" design, the writing, and the synthesized audio. No Nintendo / Pokémon sprites, characters,
names, music, or exact marks are used. The display font is **Press Start 2P** (SIL Open Font License),
loaded from Google Fonts with a monospace fallback; to run fully offline you can download the `.ttf`,
drop it in the folder, and `@font-face` it in `styles.css`.
