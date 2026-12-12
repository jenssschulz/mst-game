/*
 * Copyright 2026 Jens Schulz
 * Licensed under the Apache License, Version 2.0. See the LICENSE file in the project root.
 * SPDX-License-Identifier: Apache-2.0
 */

'use strict';

(function main() {
  const $ = (id) => document.getElementById(id);
  const msgEl = $('game-msg');
  const levelSel = $('level-select');

  Xmas.init();
  Chat.init();
  Game.init($('board'));

  // ---------- level selection ----------
  Game.levels.forEach((L, i) => levelSel.append(h('option', { value: String(i) }, `Level ${i + 1}: ${L.title}`)));
  levelSel.append(h('option', { value: 'random' }, '🎲 Random archipelago'));
  levelSel.addEventListener('change', () => {
    if (levelSel.value === 'random') Game.loadRandom();
    else Game.loadLevel(Number(levelSel.value));
  });
  $('btn-new').addEventListener('click', () => {
    levelSel.value = 'random';
    Game.loadRandom();
  });

  function goTo(index) {
    levelSel.value = String(index);
    Game.loadLevel(index);
  }

  // ---------- status display ----------
  function setMessage(kind, ...content) {
    msgEl.className = 'game-msg ' + kind;
    msgEl.replaceChildren(...content);
  }

  Game.on('change', (a) => {
    $('stat-groups').textContent = a.groups;
    $('stat-bridges').textContent = `${a.bridges} / ${a.n - 1}`;
    $('stat-cost').textContent = a.cost;
    $('stat-opt').textContent = a.opt;
    $('stat-cost').className = 'value' + (a.cost > a.opt ? ' over' : '');

    // "Next" button in the top bar (next to the level selection) and in the message below the map.
    const next = a.index >= 0 && a.index < Game.levels.length - 1;
    const nextLabel = next ? 'Next level →' : '🎲 Play a random map →';
    const goNext = () => { if (next) goTo(a.index + 1); else { levelSel.value = 'random'; Game.loadRandom(); } };
    const topNext = $('btn-next');
    topNext.textContent = nextLabel;
    topNext.onclick = goNext;
    topNext.classList.toggle('hidden', !a.solved);

    if (a.solved) {
      setMessage('win', `🎉 Perfect! All ${a.n} islands connected for ${a.cost} coins. `,
        h('button', { class: 'btn primary small', onclick: goNext }, nextLabel));
    } else if (a.connected && a.cost > a.opt) {
      setMessage('warn', `All islands are connected for ${a.cost} coins, but ${a.opt} is possible. `,
        a.hasCycle ? 'You have a loop: one bridge in it is unnecessary.' : 'Can you find a cheaper network?');
    } else if (a.hasCycle) {
      setMessage('warn', 'You built a loop. In a loop, at least one bridge is unnecessary.');
    } else if (a.bridges === 0) {
      setMessage('', 'Click a dashed line to build a bridge.');
    } else {
      setMessage('', `${a.groups} separate groups left. Keep building!`);
    }
  });

  Game.on('load', (info) => Chat.onLoad(info));

  // ---------- winning & update banner ----------
  let bannerShown = false;
  function showUpdateBanner() {
    if (bannerShown || Xmas.statusOf('update')) return;
    bannerShown = true;
    $('update-banner').classList.remove('hidden');
    Chat.onUpdateBanner();
  }

  // Winning level 2 (or any later level) "wins a prize" (once per session).
  let prizeShown = false;
  function showPrize(tries = 0) {
    if (Xmas.statusOf('prize')) return;
    if (Modal.isOpen()) {                 // another pop-up is open: try again a bit later
      if (tries < 30) setTimeout(() => showPrize(tries + 1), 1000);
      return;
    }
    Xmas.start('prize');
  }

  Game.on('win', (info) => {
    Chat.onWin(info);
    if (!prizeShown && info.index >= 1) {
      prizeShown = true;
      setTimeout(showPrize, 1200);
    }
    if (info.index >= 2) setTimeout(showUpdateBanner, 3000);
  });

  // ---------- controls ----------
  $('btn-hint').addEventListener('click', () => {
    const r = Game.showHint();
    setMessage('hint', '💡 ' + r.text);
  });
  $('btn-undo').addEventListener('click', () => Game.undo());
  $('btn-reset').addEventListener('click', () => Game.reset());

  // ---------- camera ----------
  $('view-left').addEventListener('click', () => Board.rotate(-Math.PI / 6));
  $('view-right').addEventListener('click', () => Board.rotate(Math.PI / 6));
  $('view-in').addEventListener('click', () => Board.zoomBy(1.25));
  $('view-out').addEventListener('click', () => Board.zoomBy(0.8));
  $('view-reset').addEventListener('click', () => Board.resetView());

  // ---------- toolbar extras ----------
  $('btn-autosolve').addEventListener('click', () => Xmas.start('autosolve'));
  $('btn-cloud').addEventListener('click', () => Xmas.start('cloud'));
  $('btn-boost').addEventListener('click', () => Xmas.start('boost'));
  $('btn-gift').addEventListener('click', () => Xmas.start('gift'));
  $('btn-update-now').addEventListener('click', () => Xmas.start('update'));
  $('btn-update-later').addEventListener('click', () => {
    $('update-banner').classList.add('hidden');
    Xmas.declined('update', 'Later');
  });
  $('btn-report').addEventListener('click', () => Xmas.report());

  // MOIP "helpfully" suggests the auto-solver if the player takes a while.
  setTimeout(() => Chat.nudgeAutosolve(), 75000);

  goTo(0);
})();
