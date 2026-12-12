/*
 * Copyright 2026 Jens Schulz
 * Licensed under the Apache License, Version 2.0. See the LICENSE file in the project root.
 * SPDX-License-Identifier: Apache-2.0
 */

'use strict';

/**
 * Tiny DOM helper. Strings always become text nodes (never HTML),
 * so nothing typed by the user can inject markup.
 */
function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'checked' || k === 'disabled') el[k] = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

const Modal = (() => {
  let overlay, card, onDismiss = null;
  const closedListeners = [];

  function ensure() {
    if (overlay) return;
    overlay = document.getElementById('modal');
    card = document.getElementById('modal-card');
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) dismiss();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) dismiss();
    });
  }

  function dismiss() {
    if (!onDismiss) return;
    const f = onDismiss;
    close();
    f();
  }

  function open(content, opts = {}) {
    ensure();
    card.replaceChildren(content);
    card.className = 'modal-card ' + (opts.variant || '');
    overlay.className = 'modal ' + (opts.overlay || '');
    onDismiss = opts.onDismiss || null;
    card.scrollTop = 0;
  }

  function close() {
    ensure();
    overlay.className = 'modal hidden';
    card.replaceChildren();
    onDismiss = null;
    // Tell listeners once the current click/key handler has finished (it may open the next pop-up).
    setTimeout(() => closedListeners.forEach((f) => f()), 0);
  }

  function isOpen() {
    return overlay && !overlay.classList.contains('hidden');
  }

  return { open, close, isOpen, onClosed: (f) => closedListeners.push(f) };
})();

const Toast = {
  show(text, kind = 'good') {
    const t = h('div', { class: 'toast ' + kind }, text);
    document.body.append(t);
    setTimeout(() => t.classList.add('out'), 2800);
    setTimeout(() => t.remove(), 3300);
  },
};
