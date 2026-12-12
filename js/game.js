/*
 * Copyright 2026 Jens Schulz
 * Licensed under the Apache License, Version 2.0. See the LICENSE file in the project root.
 * SPDX-License-Identifier: Apache-2.0
 */

'use strict';

/**
 * The bridge-building puzzle. Solving it optimally = finding a minimum spanning tree.
 */
const Game = (() => {
  const W = 800, H = 560, PAD = 64, R = 24;
  const NAMES = ['Ash', 'Brine', 'Coral', 'Drift', 'Ember', 'Fern', 'Gull', 'Haven',
                 'Iris', 'Kelp', 'Lumen', 'Mist', 'Nook', 'Opal', 'Pearl', 'Reed'];
  const SHOALS = ['Jasper Shoal', 'Jade Sands', 'Jinx Shoal', 'Jolly Skerry', 'Jewel Sound',
                  'Jetty Spire', 'Juno Strand', 'Java Shore', 'Jay Spit', 'Joy Sands'];
  const PALETTE = ['#f59e0b', '#ec4899', '#a855f7', '#10b981', '#ef4444', '#22d3ee', '#84cc16', '#f97316'];
  // Island name themes. `core` names are used first, `extra` names fill bigger maps.
  const THEMES = {
    types: {
      core: ['MIP', 'SOCP', 'SDP', 'QP', 'LP', 'CP', 'SAT'],
      extra: ['NLP', 'MINLP', 'MIQCQP', 'QCQP'],
    },
    societies: {
      core: ['EURO', 'DORS', 'GOR', 'INFORMS', 'NORMS'],
      extra: [ 'IFORS', 'MOS', 'SIAM', 'CORS', 'ORS', 'ALIO'],
    },
    conferences: {
      core: [ 'EURO', 'IFORS', 'ISMP', 'IPCO', 'SIOPT'],
      extra: ['ISCO', 'CPAIOR', 'ICCOPT', 'EUROPT', 'ECCO', 'SWADO', 'INFORMS'  ],
    },
  };
  const PLACES = ['Isle', 'Key', 'Bay', 'Reef', 'Cay', 'Rock', 'Cove', 'Atoll', 'Point', 'Islet'];
  // Shortest list on the smallest map; the extended lists fill the big ones.
  const LEVELS = [
    { title: 'Join Crossing', n: 4, seed: 11, theme: 'societies' },
    { title: 'Attend Lagoons', n: 6, seed: 23, theme: 'conferences' },
    { title: 'Coral Types', n: 8, seed: 37, theme: 'types' },
    { title: 'Storm Reef', n: 10, seed: 41, theme: 'societies' },
    { title: 'Grand Archipelago', n: 13, seed: 59, theme: 'conferences' },
  ];

  // ---------- helpers ----------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  class DSU {
    constructor(n) { this.p = Array.from({ length: n }, (_, i) => i); }
    find(x) { while (this.p[x] !== x) { this.p[x] = this.p[this.p[x]]; x = this.p[x]; } return x; }
    union(a, b) { a = this.find(a); b = this.find(b); if (a === b) return false; this.p[a] = b; return true; }
  }

  const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  function segmentsCross(p1, p2, p3, p4) {
    return cross(p3, p4, p1) * cross(p3, p4, p2) < 0 && cross(p1, p2, p3) * cross(p1, p2, p4) < 0;
  }
  function distToSegment(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
  }
  function isConnected(n, edges) {
    const d = new DSU(n); let c = n;
    for (const e of edges) if (d.union(e.a, e.b)) c--;
    return c === 1;
  }

  /** Kruskal. Edges in `prefer` win ties, giving the MST that overlaps most with them. */
  function kruskal(n, edges, prefer = new Set()) {
    const sorted = edges.slice().sort((u, v) =>
      u.cost - v.cost || (prefer.has(v.id) - prefer.has(u.id)) || u.id - v.id);
    const d = new DSU(n), tree = [];
    let cost = 0;
    for (const e of sorted) {
      if (d.union(e.a, e.b)) { tree.push(e); cost += e.cost; }
      if (tree.length === n - 1) break;
    }
    return { edges: tree, cost };
  }

  function pathInTree(n, treeEdges, s, t) {
    const adj = Array.from({ length: n }, () => []);
    for (const e of treeEdges) { adj[e.a].push([e.b, e]); adj[e.b].push([e.a, e]); }
    const prev = new Array(n).fill(null);
    const seen = new Array(n).fill(false);
    const queue = [s]; seen[s] = true;
    while (queue.length) {
      const u = queue.shift();
      if (u === t) break;
      for (const [v, e] of adj[u]) if (!seen[v]) { seen[v] = true; prev[v] = [u, e]; queue.push(v); }
    }
    const nodes = [t], edges = [];
    let cur = t;
    while (cur !== s && prev[cur]) { edges.unshift(prev[cur][1]); cur = prev[cur][0]; nodes.unshift(cur); }
    return { nodes, edges };
  }

  // ---------- level generation ----------
  function shuffled(list, rnd) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** 1–2 two-word names per map, the rest from the map's theme (plain names if it runs out). */
  function islandNames(n, seed, theme) {
    const rnd = mulberry32(seed * 31 + 7); // own stream, so island positions stay the same
    const k = n <= 6 ? 1 : 2;
    const special = new Set(shuffled([...Array(n).keys()], rnd).slice(0, k));
    const shoals = shuffled(SHOALS, rnd);
    const T = THEMES[theme];
    const places = shuffled(PLACES, rnd);
    const themed = T ? [...shuffled(T.core, rnd), ...shuffled(T.extra, rnd)]
      .map((a, i) => a + ' ' + places[i % places.length]) : [];
    const pool = [...themed, ...shuffled(NAMES, rnd)];
    let s = 0, q = 0;
    return Array.from({ length: n }, (_, i) =>
      special.has(i) ? shoals[s++ % shoals.length] : pool[q++ % pool.length]);
  }

  function generate(n, seed, title, theme) {
    const rnd = mulberry32(seed);
    let minD = Math.min(210, 0.62 * Math.sqrt((W - 2 * PAD) * (H - 2 * PAD) / n));
    const pts = [];
    let tries = 0;
    while (pts.length < n) {
      if (++tries % 500 === 0) minD *= 0.93;
      const p = { x: PAD + rnd() * (W - 2 * PAD), y: PAD + rnd() * (H - 2 * PAD) };
      if (pts.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= minD)) pts.push(p);
    }
    const names = islandNames(n, seed, theme);
    const islands = pts.map((p, i) => ({ id: i, x: Math.round(p.x), y: Math.round(p.y), name: names[i] }));

    const pairs = [];
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++)
        pairs.push({ a: i, b: j, len: Math.hypot(islands[i].x - islands[j].x, islands[i].y - islands[j].y) });
    pairs.sort((u, v) => u.len - v.len);

    // Greedy planar graph: shortest first, skip crossings and lines passing too close to other islands.
    let edges = [];
    const fits = (pr) => {
      const A = islands[pr.a], B = islands[pr.b];
      for (const e of edges) {
        if (e.a === pr.a || e.a === pr.b || e.b === pr.a || e.b === pr.b) continue;
        if (segmentsCross(A, B, islands[e.a], islands[e.b])) return false;
      }
      for (const I of islands) {
        if (I.id !== pr.a && I.id !== pr.b && distToSegment(I, A, B) < R + 16) return false;
      }
      return true;
    };
    for (const pr of pairs) if (fits(pr)) edges.push(pr);
    if (!isConnected(n, edges)) {
      const d = new DSU(n);
      edges.forEach((e) => d.union(e.a, e.b));
      for (const pr of pairs) if (d.union(pr.a, pr.b)) edges.push(pr);
    }

    // Thin out: drop very long edges and a few random ones, but stay connected.
    // Keep enough extra bridges (about 1.6 per island) so there are real choices to make.
    const maxLen = 2.6 * minD;
    const keep = Math.max(n + 1, Math.round(n * 1.6));
    for (const e of edges.slice().sort((u, v) => v.len - u.len)) {
      const thin = rnd() < 0.15;
      if (edges.length <= keep) break;
      if (e.len <= maxLen && !thin) continue;
      const rest = edges.filter((x) => x !== e);
      if (isConnected(n, rest)) edges = rest;
    }

    edges.sort((u, v) => u.a - v.a || u.b - v.b);
    edges = edges.map((e, k) => ({
      id: k, a: e.a, b: e.b, len: e.len,
      cost: Math.max(1, Math.round(e.len / 28 + rnd() * 4 - 2)),
    }));
    return { title, seed, islands, edges, opt: kruskal(n, edges).cost };
  }

  // ---------- state ----------
  let svg = null;
  let level = null;
  let levelIndex = 0; // -1 = random
  let built = new Set();
  let history = [];
  let highlight = null; // {id, kind: 'build'|'remove'}
  let won = false;
  const listeners = { change: [], win: [], load: [] };
  const emit = (evt, data) => listeners[evt].forEach((f) => f(data));

  function load(lvl, index) {
    level = lvl;
    levelIndex = index;
    built = new Set();
    history = [];
    highlight = null;
    won = false;
    render();
    emit('load', { index, title: lvl.title, n: lvl.islands.length });
    changed();
  }

  function loadLevel(i) {
    const L = LEVELS[i];
    load(generate(L.n, L.seed, L.title, L.theme), i);
  }

  function loadRandom() {
    const n = 7 + Math.floor(Math.random() * 6);
    const seed = Math.floor(Math.random() * 1e9);
    const themes = Object.keys(THEMES);
    load(generate(n, seed, 'Random archipelago', themes[seed % themes.length]), -1);
  }

  function toggle(id, record = true) {
    if (built.has(id)) built.delete(id); else built.add(id);
    if (record) history.push(id);
    highlight = null;
    render();
    changed();
  }

  function undo() {
    if (!history.length) return false;
    toggle(history.pop(), false);
    return true;
  }

  function reset() {
    built = new Set();
    history = [];
    highlight = null;
    render();
    changed();
  }

  function changed() {
    const a = analyze();
    emit('change', a);
    if (a.solved && !won) {
      won = true;
      emit('win', { index: levelIndex, title: level.title, cost: a.cost, isLast: levelIndex === LEVELS.length - 1 });
    }
  }

  function analyze() {
    const n = level.islands.length;
    const d = new DSU(n);
    let groups = n, cost = 0, count = 0;
    for (const id of built) {
      const e = level.edges[id];
      cost += e.cost; count++;
      if (d.union(e.a, e.b)) groups--;
    }
    const hasCycle = count > n - groups;
    return {
      n, groups, bridges: count, cost, opt: level.opt, hasCycle,
      connected: groups === 1,
      solved: groups === 1 && !hasCycle && cost === level.opt,
      index: levelIndex, title: level.title,
    };
  }

  const nameOf = (e) => `${level.islands[e.a].name}–${level.islands[e.b].name}`;

  /** Figure out the most useful next step, Kruskal-style. */
  function computeHint() {
    const a = analyze();
    if (a.solved) return { type: 'done', text: 'Your network is already perfect — nothing left to improve!' };
    const n = a.n;
    const T = kruskal(n, level.edges, built);
    const inT = new Set(T.edges.map((e) => e.id));
    const bad = [...built].map((id) => level.edges[id]).filter((e) => !inT.has(e.id)).sort((u, v) => v.cost - u.cost);

    if (bad.length) {
      const f = bad[0];
      const others = [...built].filter((id) => id !== f.id).map((id) => level.edges[id]);
      const d = new DSU(n);
      others.forEach((e) => d.union(e.a, e.b));
      if (d.find(f.a) === d.find(f.b)) {
        return {
          type: 'remove', edge: f,
          text: `Remove the bridge ${nameOf(f)} (cost ${f.cost}). ${level.islands[f.a].name} and ${level.islands[f.b].name} are already connected another way, so this bridge closes a loop — and it's the most expensive bridge you don't need.`,
        };
      }
      const path = pathInTree(n, T.edges, f.a, f.b);
      const route = path.nodes.map((i) => level.islands[i].name).join(' → ');
      const maxOnPath = Math.max(...path.edges.map((e) => e.cost));
      return {
        type: 'remove', edge: f,
        text: `The bridge ${nameOf(f)} (cost ${f.cost}) is more expensive than necessary. Those islands can also be linked via ${route}, where no single bridge costs more than ${maxOnPath}. Remove it and use the cheaper route.`,
      };
    }

    const missing = T.edges.filter((e) => !built.has(e.id)).sort((u, v) => u.cost - v.cost || u.id - v.id);
    if (missing.length) {
      const e = missing[0];
      return {
        type: 'build', edge: e,
        text: `Build the bridge ${nameOf(e)} (cost ${e.cost}). It's the cheapest bridge that joins two groups of islands that aren't connected yet — exactly what Kruskal's algorithm would pick next.`,
      };
    }
    return { type: 'none', text: 'Hmm, I have no hint right now.' };
  }

  function showHint() {
    const r = computeHint();
    highlight = r.edge ? { id: r.edge.id, kind: r.type } : null;
    render();
    return r;
  }

  /** Explanation for "why is my solution not optimal?" */
  function explain() {
    const a = analyze();
    if (a.solved) return `It is optimal! You connected all ${a.n} islands for ${a.cost} coins, the lowest possible cost.`;
    if (a.bridges === 0) return `You haven't built anything yet. You need exactly ${a.n - 1} bridges to connect ${a.n} islands without any loops.`;
    const parts = [];
    if (!a.connected) parts.push(`Not all islands are connected yet: there are still ${a.groups} separate groups.`);
    if (a.hasCycle) parts.push('You have built at least one loop. In a loop, one bridge is always unnecessary — you could remove it and everything would stay connected.');
    if (a.connected && !a.hasCycle && a.cost > a.opt) parts.push(`Everything is connected without loops, but you spent ${a.cost} coins and ${a.opt} is possible.`);
    const r = computeHint();
    if (r.type === 'remove') parts.push(r.text);
    else if (r.type === 'build' && !a.connected) parts.push('So far your choices look good! Next: ' + r.text.charAt(0).toLowerCase() + r.text.slice(1));
    return parts.join(' ');
  }

  // ---------- rendering (drawing itself lives in board.js) ----------
  function render() {
    if (!svg || !level) return;
    // ring colors for connected clusters of islands
    const n = level.islands.length;
    const d = new DSU(n);
    for (const id of built) d.union(level.edges[id].a, level.edges[id].b);
    const size = {};
    for (let i = 0; i < n; i++) size[d.find(i)] = (size[d.find(i)] || 0) + 1;
    const colorOf = {};
    let ci = 0;
    const ringColor = [];
    for (let i = 0; i < n; i++) {
      const r = d.find(i);
      if (size[r] > 1 && !(r in colorOf)) colorOf[r] = PALETTE[ci++ % PALETTE.length];
      ringColor.push(colorOf[r] || null);
    }
    Board.show(level, built, highlight, ringColor);
  }

  return {
    init(svgEl) { svg = svgEl; Board.init(svgEl, (id) => toggle(id)); },
    levels: LEVELS,
    loadLevel, loadRandom, toggle, undo, reset,
    analyze, showHint, explain,
    get index() { return levelIndex; },
    on(evt, fn) { listeners[evt].push(fn); },
  };
})();
