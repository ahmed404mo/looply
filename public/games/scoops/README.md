# Scoops & Smiles — Complete Linked Game (English)

Open `index.html` in any modern browser to start playing (no build step required).

## Screen Flow
1. **Home Screen (`index.html`)** -> Tap **Play** to open Level Select, or **Exit** to quit.
2. **Level Select (`level-select.html`)** -> Tap an unlocked level (starts with Level 1) to launch `game.html?level=N`. Back returns to `index.html`. Press `D` for the debug panel.
3. **Gameplay (`game.html`)** -> Full English UI. Serve ice cream orders before the customer patience bar or level timer runs out:
   - **Win (1–3 stars)**: Shows the animated **YOU WIN** popup (`Scoops.WinPopup`), saves your best stars, and unlocks the next level. Tap **NEXT** for the next level or **X** to return to Level Select.
   - **Lose (0 stars)**: Shows the animated **YOU LOSE** popup (`LosePopup`) without altering saved progress. Tap **RETRY** to replay immediately or **X** to return to Level Select.

## Levels
| Level | Requests (orders) | Time | Customer patience | Stars at |
|-------|-------------------|------|-------------------|----------|
| 1 | 5  | 3:00 | 60 s | 2 / 4 / 5 orders |
| 2 | 8  | 4:00 | 48 s | 3 / 6 / 8 orders |
| 3 | 12 | 5:00 | 40 s | 4 / 8 / 12 orders |

Edit `js/game/config.js` to change these. 

## Game Over
The **Game Over** popup shows whenever a level is lost: a customer's patience runs out (set `loseOnAngryCustomer: false` per level to disable) or the timer runs out before every order is served. **RETRY** restarts the level, **X** returns to Level Select. Saved progress is untouched.

## Sound effects (all synthesised, no audio files)
Button hover/click, cone placed, ice-cream pour, topping, drag pick-up, serve success, wrong order, trash, customer bell, patience warning, angry customer, star unlock, last-10-seconds tick, win and game-over. The speaker button mutes everything.
