# 华容道 · Klotski

> 经典三国滑块解谜游戏的网页版 —— 帮助曹操逃出华容道！

**🎮 在线试玩：<https://snownamida.github.io/Klotski/>**

![游戏截图](images/screenshot.png)

## 游戏介绍

华容道是中国传统的滑块类益智游戏，取材于三国故事「曹操败走华容道」。在 4×5 的棋盘上，通过滑动曹操、五虎上将和小兵方块腾出通道，把 2×2 的曹操移动到底部中央的出口即可获胜。

## 玩法

- **鼠标或手指拖动**方块，方块只能滑入空格，不能跳过其他方块
- 将 **曹操** 移到棋盘底部中央即获胜
- 步数越少、用时越短，成绩越好（「横刀立马」最少 81 步）

## 功能

- 🎯 四种经典布局：横刀立马、横竖皆将、指挥若定、兵分三路
- 📱 支持手机触屏操作
- ⏱️ 步数与用时统计
- ↩️ 撤销上一步 / ⟳ 重新开始
- 🏆 本地最佳成绩（localStorage）+ 在线排行榜
- 🎨 基于 [PixiJS](https://pixijs.com/) 的流畅拖动与自动吸附

## 本地运行

无需构建，任意静态服务器即可：

```bash
git clone https://github.com/Snownamida/Klotski.git
cd Klotski
python3 -m http.server 8000
# 打开 http://localhost:8000
```

## 项目结构

```
index.html          页面入口
scripts/game.js     游戏逻辑（拖动、碰撞、胜利判定、撤销、最佳成绩）
scripts/score.js    在线排行榜
scripts/background.js  背景装饰
scripts/关卡们.json  关卡布局数据
scripts/角色们.json  角色尺寸数据
styles/style.css    样式
images/             角色 SVG 素材
```

添加新关卡只需在 `scripts/关卡们.json` 中按现有格式加一个布局，并在 `index.html` 的 `.关卡` 段落中加一个 `<span>关卡名</span>`。

## English

**Klotski (Huarong Dao)** is a classic Chinese sliding-block puzzle. Slide the blocks to free Cao Cao (the 2×2 block) through the exit at the bottom center of the 4×5 board.

**Play online:** <https://snownamida.github.io/Klotski/> — works on mobile (touch) and desktop. Features 4 classic layouts, move counter & timer, undo, restart, local best score and an online leaderboard. Vanilla HTML/CSS/JS with PixiJS, no build step: just serve the folder with any static server.

## 许可 License

[MIT](LICENSE) © Snownamida
