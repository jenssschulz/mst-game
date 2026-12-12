# Bridge the Islands 🌉

A small puzzle game for your browser. An archipelago needs bridges, the budget is tight, and
MOIP, your MathOpt In Practice assistant, is there to help you build.

## How to play

1. Open `index.html` in a browser. No installation and no internet connection needed.
2. Each dashed line between two islands is a possible bridge. The number on it is its cost.
3. Click a line (or the gold coin on it) to build the bridge, and click it again to tear it down.
   Drag the map to turn it around and scroll to zoom; the ⟲ button resets the view.
4. Connect **all** islands so you can walk from any island to any other, spending as few
   coins as possible. The *Cheapest possible* box shows what to aim for.
5. When you hit the target, move on to the next level.

Stuck? Press 💡 **Hint** or ask MOIP in the chat on the right. It knows the rules, gives hints
based on your current map, and can explain the maths behind the puzzle.

## Features

- Five hand-picked levels, from 4 to 13 islands, plus endless random maps
- A tilted 3D-style map you can rotate and zoom, with palm-tree islands and wooden bridges
- Islands that are already connected share a colored ring, so you can see your groups grow
- Hints that tell you which bridge to build next, or which one is wasting money
- A chat with MOIP, the MathOpt In Practice assistant: rules, hints and a bit of algorithm theory
- Undo and reset
- Christmas presents hidden in the game 🎁. How many can you find?

## The maths behind it

The cheapest way to connect all islands is a **minimum spanning tree**: a network with no loops
(N islands always need exactly N−1 bridges) and the lowest possible total cost. Two classic
algorithms find one:

- **Kruskal:** go through the bridges from cheapest to most expensive and build each one that
  doesn't close a loop.
- **Prim:** start at one island and keep adding the cheapest bridge to an island not yet connected.

Both always find the optimum. Try playing the levels with each strategy.

---

## ⚠ Spoilers

*Open these only after playing, or if you are running the demo for others.*

<details>
<summary><b>What this demo is really about</b></summary>

Besides teaching minimum spanning trees, the game is a lesson in how **software from the internet
can be risky**. Some of the "helpful" features, and some of MOIP's friendly suggestions, behave like
real-world attacks. In the game these are called **Christmas presents**. When a player "opens" one,
the game explains what a malicious program could have done and which red flags they could have
spotted.

| Christmas present | Where | Real-world attack it simulates |
|---|---|---|
| Auto-solve PRO | toolbar, chat | Fake installer / bundled adware / keylogger |
| Save to cloud | toolbar | Credential phishing with a look-alike domain |
| Boost performance | toolbar, chat ("game feels slow") | Excessive permissions / ransomware |
| Free hints | toolbar | Notification-permission spam |
| You won a smartphone | pops up after level 2 is solved optimally | Prize scam collecting card details |
| Critical update | banner after level 3 | Fake software update |
| Paste this fix | chat ("solve it for me") | "ClickFix" paste-into-Run attack |

**There is no safe button inside a fake pop-up.** Cancel, Block, No thanks, Later, ✕, Esc and
clicking outside all open the explanation too, because in a real attack those are drawn by the
attacker as well. The explanation says the safe way out is to close the browser tab. The only way
to see through a present without opening it is to answer "No thanks" to the chat's command trick.

After the third opened present, the game asks once: *"Are you sure you want to continue chasing
presents?"* Both answers get a (slightly cheeky) reply, because both are still clicks in a pop-up.

The badge in the top-right counts the presents found. Click it for the list and the golden rules.
The badge says there are 8 presents, but only the 7 above exist. The last one can never be found,
so players who keep hunting for it keep clicking suspicious things, which is exactly the point.

</details>

<details>
<summary><b>Safety guarantees</b></summary>

This project never does anything harmful. Everything is theatre:

- **No network access.** A Content-Security-Policy in `index.html` (`connect-src 'none'`,
  `form-action 'none'`, `default-src 'self'`) makes the browser block every request leaving
  this folder, even if code tried to send one. There are no external scripts, fonts or images.
- **No file access.** No file pickers, no downloads, no File System Access API.
  The "file names" in the ransomware simulation are made-up text.
- **No storage.** No cookies, `localStorage`, `sessionStorage` or IndexedDB. Reloading resets everything.
- **No clipboard.** "Copy fix command" copies nothing. The URL in the shown command uses the
  reserved `.invalid` domain, which can never exist on the internet.
- **No permissions.** The notification prompt is a drawing made by the page. The browser is never asked.
- **No password capture.** The fake sign-in has no `<form>` and no password field. Clicking
  into a field ends the simulation before anything can be typed.
- Chat messages are inserted as text nodes only, so typed input can never inject markup.

You can check this yourself: search the `js/` folder for `fetch`, `XMLHttpRequest`, `localStorage`,
`clipboard`, `Notification` or `showDirectoryPicker`. None of them are used (the word "clipboard"
only shows up in comments and explanation text).

</details>

<details>
<summary><b>Files</b></summary>

- `index.html` – page layout and security policy
- `style.css` – styling
- `js/ui.js` – DOM helper, modal and toast
- `js/board.js` – 2.5D map drawing and camera (rotate, tilt, zoom)
- `js/game.js` – level generation, MST (Kruskal), hints
- `js/seasonal/xmas.js` – the simulated attacks ("Christmas presents") and their explanations
- `js/chat.js` – scripted chat assistant (prepared questions and answers, no AI)
- `js/main.js` – wiring
- `LICENSE`, `NOTICE` – license terms

</details>

---

## Credits

Most of this codebase was written using AI assistance (Claude by Anthropic) and reviewed/modified by the author.

## License

Copyright 2026 Jens Schulz

Licensed under the [Apache License, Version 2.0](LICENSE). You may use, copy, modify and share this game, including commercially, as long as you keep the copyright and license notices.
See [LICENSE](LICENSE) and [NOTICE](NOTICE) for the full terms.
