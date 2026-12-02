# 🚀 Space Blaster

A free game by **K.G.ZENON Games**. A colorful, endless **3D space shooter** that runs right in your browser. Fly your ship, blast cute space rocks and broken satellites, build huge combos, and fight to reach **#1 on the leaderboard**!

▶️ **Play now:** https://iamguganesh.github.io/space-blaster/

## ✨ Features

- **3D view from behind your ship**: danger comes straight at you
- **Endless and hard from the start**: no levels, no easy mode
- **Ship upgrades itself** as you survive: double laser, triple laser, rapid fire, mega spread and more
- **Combo hits with cheers**: Nice! Awesome! Super! LEGENDARY!
- **Random score points** on every kill
- **Space events**: meteor showers and satellite junk zones
- **v2.0**: home page, 50+ achievements, 13 ships (Common to Grand) earned by skill, pilot levels and a 2-day season track
- **Global leaderboard**: Top 10 for everyone, resets every 2 days, with the last winner shown 👑
- **Sound effects** made right in the browser, with a mute button
- **Friendly look**: bright colors, cute enemies, no blood or scary stuff
- **Tiny and fast**: about 13 KB of game code, plus the Three.js library

## 🎮 Controls

| Device | How to play |
| --- | --- |
| Phone (portrait) | Drag the on-screen joystick. Your ship shoots automatically |
| Laptop / PC | Move with **WASD** or **Arrow keys**. Auto-fire. **M** to mute |

## 📁 Files

| File | What it does |
| --- | --- |
| `index.html` | The page and screens |
| `style.css` | Look and layout |
| `game.js` | The whole game (3D, sound, leaderboard) |
| `worker/worker.js` | Leaderboard server for Cloudflare Workers (optional to keep here) |

## 🏆 Leaderboard setup

The leaderboard runs on a free [Cloudflare Worker](https://workers.cloudflare.com/) with KV storage.

1. Create a Worker and paste in `worker/worker.js`.
2. Add a KV binding named `KV` and a secret named `SECRET`.
3. Put your Worker URL in `game.js`: `const API='https://your-worker.workers.dev';`

Without the URL, the game still works, just without the leaderboard.

## 🌐 Publish on GitHub Pages

1. Upload `index.html`, `style.css` and `game.js` to the **root** of your repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
4. After a minute or two, your game is live at `https://iamguganesh.github.io/space-blaster/`.

## 🛠️ Built with

HTML, CSS, JavaScript, [Three.js](https://threejs.org/), the Web Audio API, and Cloudflare Workers.

## 📜 License

MIT. Free to use and learn from.
