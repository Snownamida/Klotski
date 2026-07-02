**English** | [中文](README.zh-CN.md)

# Klotski · 华容道

> A web version of the classic Three Kingdoms sliding-block puzzle — help Cao Cao escape from Huarong Pass!

**🎮 Play online: <https://klotski.snownamida.top/>**

![Screenshot](images/screenshot.png)

## About

Klotski (Huarong Dao) is a traditional Chinese sliding-block puzzle, drawn from the Three Kingdoms tale of "Cao Cao's flight down Huarong Pass." On a 4×5 board, you slide Cao Cao, the Five Tiger Generals and the foot soldiers around to clear a path, and you win by moving the 2×2 Cao Cao block down to the exit at the bottom center.

## How to Play

- **Drag blocks with your mouse or finger** — a block can only slide into an empty space, and cannot jump over other blocks
- Move **Cao Cao** to the bottom center of the board to win
- Fewer moves and less time make a better score (the "Héng Dāo Lì Mǎ" layout can be solved in a minimum of 81 moves)

## Features

- 🎯 Four classic layouts: Héng Dāo Lì Mǎ, Héng Shù Jiē Jiàng, Zhǐ Huī Ruò Dìng, Bīng Fēn Sān Lù
- 📱 Touch controls for mobile
- ⏱️ Move counter and timer
- ↩️ Undo the last move / ⟳ Restart
- 🏆 Local best score (localStorage) + online leaderboard
- 🎨 Smooth dragging and snap-to-grid powered by [PixiJS](https://pixijs.com/)

## Running Locally

No build step — any static server will do:

```bash
git clone https://github.com/Snownamida/Klotski.git
cd Klotski
python3 -m http.server 8000
# open http://localhost:8000
```

## Project Structure

```
index.html               Page entry
scripts/game.js          Game logic (dragging, collision, win check, undo, best score)
scripts/score.js         Online leaderboard
scripts/background.js     Background decoration
scripts/关卡们.json       Level layout data
scripts/角色们.json       Character size data
styles/style.css         Styles
images/                  Character SVG assets
```

To add a new level, just add one layout to `scripts/关卡们.json` following the existing format, and add a `<span>level name</span>` to the `.关卡` section in `index.html`.

## License

[MIT](LICENSE) © Snownamida
