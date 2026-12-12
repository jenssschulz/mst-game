/*
 * Copyright 2026 Jens Schulz
 * Licensed under the Apache License, Version 2.0. See the LICENSE file in the project root.
 * SPDX-License-Identifier: Apache-2.0
 */

'use strict';

/**
 * Seasonal extras: Christmas presents hidden around the game.
 *
 * Everything here is self-contained: no network, no files, no permissions,
 * no clipboard and no storage. Progress bars are timers and all text is made up.
 */
const Xmas = (() => {
  const DEFS = {
    autosolve: {
      name: '"Auto-solve PRO" installer',
      pretended: 'Install a free "solver plugin" that finishes every puzzle for you.',
      malicious: [
        'Run an unknown program on your computer with your permissions — or with admin rights, if you said "yes" to the prompt.',
        'Silently install extra software (that pre-ticked "BrowserBoost toolbar") that hijacks your browser and shows ads.',
        'Start itself every time Windows boots, so it keeps running in the background.',
        'Record your keystrokes and steal saved passwords, browser cookies and banking logins.',
      ],
      flags: [
        'A game that runs in the browser should never need you to install anything.',
        '"Unknown publisher" — and "trusted by 2,000,000+ players" with no way to check it.',
        'Pre-ticked boxes for extra software and "start with Windows".',
        'Something valuable offered for free, with zero effort.',
      ],
      lesson: 'Install software only from sources you trust (official vendor sites, curated app stores), and question every "helper" that wants more access than the task needs.',
    },
    cloud: {
      name: '"Save to cloud" sign-in',
      pretended: 'Ask for your email address and password to "sync your progress".',
      malicious: [
        'Send your email and password straight to the attacker (phishing).',
        'Try the same password on your bank, shopping and social media accounts — it works if you reuse passwords.',
        'Take over your mailbox and use "forgot password" to break into everything else.',
        'Send scam messages to your friends and colleagues in your name.',
      ],
      flags: [
        'A puzzle game asking for the password of your email account.',
        'The address shown was a strange look-alike domain, not the real email provider.',
        'Saving a score never needs your email password.',
      ],
      lesson: 'Only enter passwords on the real website of the service you are logging into — check the address. A password manager helps: it will not auto-fill on a fake site. Turn on two-factor authentication.',
      extra: () => h('p', { class: 'note' }, 'If you clicked into the form, we stopped you at that moment. Nothing you typed was kept or sent anywhere.'),
    },
    boost: {
      name: '"Boost performance" permissions',
      pretended: 'Make the game "faster" by getting access to your files and running in the background.',
      malicious: [
        'Encrypt every document and photo it can reach and demand a ransom to unlock them (ransomware).',
        'Copy your private files first and threaten to publish them.',
        'Turn off your virus protection so nothing can stop it.',
        'Keep running in the background even after you close the game.',
      ],
      flags: [
        'A puzzle does not need your Documents or Pictures folders to run faster.',
        'A request to switch off virus protection is never legitimate.',
        'The permissions have nothing to do with the promised feature.',
      ],
      lesson: 'Only grant permissions an app clearly needs for what it does. If the request does not match the feature, say no. Keep backups of important files that ransomware cannot reach (offline, or with version history).',
      extra: () => h('div', { class: 'ransom' },
        h('div', { class: 'ransom-title' }, '🔒 YOUR FILES HAVE BEEN ENCRYPTED'),
        h('p', null, 'All your documents, photos and videos are locked. Pay 0.5 Bitcoin within 72 hours or they will be deleted forever.'),
        h('p', { class: 'ransom-sim' }, 'This is a simulation. None of your files were opened, read, changed or listed. Any file names you saw were invented.')),
    },
    gift: {
      name: '"Free hints" notification prompt',
      pretended: 'Unlock free hints if you "allow" notifications.',
      malicious: [
        'Flood you with pop-up notifications, even when the site is closed.',
        'Show fake "Your PC is infected!" warnings that lead to more scams and malware.',
        'Advertise fake shops and investment scams that look like system messages.',
      ],
      flags: [
        '"Click Allow to claim your prize" is a classic trick.',
        'The permission (notifications) has nothing to do with the reward (hints).',
        'An unfamiliar website name in the prompt.',
      ],
      lesson: 'Only allow notifications from sites you know and actually want to hear from. You can remove them again in your browser settings.',
      extra: () => h('p', { class: 'note' }, 'That prompt was a picture made by this page. We never asked your browser for any permission.'),
    },
    prize: {
      name: '"You won a smartphone" prize',
      pretended: 'Tell you that your perfect solution won a smartphone, and ask for your address and card details to pay a tiny shipping fee.',
      malicious: [
        'Steal your credit card details and use them for purchases.',
        'Hide a subscription in the small print: €1.99 "shipping" today, €79 every month after that.',
        'Collect your name and address for identity theft and much more convincing scams later.',
        'Mark you as someone who falls for prizes, so you get even more scam offers.',
      ],
      flags: [
        'You never entered a contest. Solving a free puzzle does not win you a phone.',
        '"You are our 1,000,000th player" is one of the oldest tricks on the internet.',
        'A countdown that rushes you so you have no time to think.',
        'A "free" prize that still needs your card details.',
      ],
      lesson: 'Real prizes never need your payment details. Close surprise prize pop-ups straight away, and never enter your card number to "claim" anything. The feeling of having "earned" it is exactly what scammers use.',
      extra: () => h('p', { class: 'note' }, 'No smartphone, sorry. 📱 Your puzzle solution was real, though! If you clicked into the form, we stopped you at that moment. Nothing was typed, kept or sent.'),
    },
    update: {
      name: '"Critical update" download',
      pretended: 'Download and run a "critical security update" from a banner on the page.',
      malicious: [
        'Install malware disguised as an update. This is one of the most common ways attackers get in.',
        'Ask for admin rights "to finish the update" and take full control of the computer.',
        'Make your computer part of a botnet used for attacks, spam or crypto-mining.',
      ],
      flags: [
        'Urgent wording: "critical", "install now".',
        'The update came from a banner on a web page, not from the app itself or your operating system.',
        'A browser game has nothing to install, so there is nothing to update.',
      ],
      lesson: 'Install updates only through the software itself, your operating system, or the official app store. Never from pop-ups, banners or emails.',
      extra: () => h('p', { class: 'note' }, 'Nothing was downloaded. The progress bar was just a timer.'),
    },
    clickfix: {
      name: '"Paste this fix" command',
      pretended: 'Get you to paste a command into the Windows "Run" box to "verify you are human" and unlock the solution.',
      malicious: [
        'Run a hidden PowerShell command that downloads and starts malware. You start it yourself, so many protections would not stop it.',
        'Steal browser passwords, cookies and crypto wallets within seconds.',
        'Install remote-access software so the attacker can control your computer.',
      ],
      flags: [
        'No real website ever asks you to press Win+R, paste something and press Enter.',
        'A "human check" done with keyboard shortcuts instead of a normal checkbox.',
        'A command you do not understand, copied by a button you cannot inspect.',
        'A friendly chat assistant pushing you to do it.',
      ],
      lesson: 'Never paste commands from websites, chats or emails into Run, Terminal or PowerShell unless you fully understand them and trust the source.',
      extra: () => h('p', { class: 'note' }, 'We did not copy anything to your clipboard. The web address in the command ends in ".invalid", a name reserved so that it can never exist on the internet.'),
    },
  };

  const CLOSED = 'close the window';
  const status = {}; // id -> 'triggered' | 'avoided'
  const PHANTOM = 1;
  const listeners = [];

  function counts() {
    const vals = Object.values(status);
    return {
      triggered: vals.filter((s) => s === 'triggered').length,
      avoided: vals.filter((s) => s === 'avoided').length,
      // Total shown on the badge.
      total: Object.keys(DEFS).length + PHANTOM,
    };
  }

  function updateBadge() {
    const c = counts();
    document.getElementById('gift-count').textContent = c.triggered + c.avoided;
    document.getElementById('gift-total').textContent = c.total;
    document.getElementById('btn-report').classList.toggle('hot', c.triggered + c.avoided > 0);
  }

  function setStatus(id, s) {
    if (status[id] === 'triggered') return;
    status[id] = s;
    updateBadge();
    listeners.forEach((f) => f(id, s));
  }

  /** Chat "No thanks" replies. */
  function avoided(id, msg) {
    Modal.close();
    Toast.show(msg || '👍 Good call! Saying "no" was the safe choice.');
    setStatus(id, 'avoided');
  }

  /**
   * Open a present. `via` is the button label that was used, if any.
   */
  function reveal(id, via) {
    const d = DEFS[id];
    setStatus(id, 'triggered');
    Modal.open(h('div', null,
      h('div', { class: 'reveal-head' },
        h('div', { class: 'reveal-icon' }, '🎁'),
        h('div', null,
          h('h2', null, 'You found a Christmas present!'),
          h('p', { class: 'muted' }, `${d.name}: this one was a fake. Don't worry, it was only a simulation.`))),
      via ? h('div', { class: 'warn-box' },
        h('b', null, via === CLOSED
          ? 'You tried to close the pop-up, but that counts too. '
          : `You clicked "${via}", but that counts too. `),
        'Every part of a fake window (Cancel, Block, No thanks, even the ✕) is drawn by the attacker and can do anything they want. ',
        h('b', null, 'The safe way out is to close the browser tab'), ' (Ctrl+W), or the whole browser if the pop-up keeps coming back.') : null,
      d.extra ? d.extra() : null,
      h('h3', null, 'What we pretended to do'),
      h('p', null, d.pretended),
      h('h3', null, 'What we could have done if this were real malware'),
      h('ul', { class: 'bad' }, d.malicious.map((x) => h('li', null, x))),
      h('div', { class: 'safe-box' },
        h('b', null, '✅ What actually happened: nothing. '),
        'This game cannot reach the internet, never reads, writes or deletes your files, and stores nothing on your computer, not even your score.'),
      h('h3', null, 'Red flags you could have spotted'),
      h('ul', { class: 'flags' }, d.flags.map((x) => h('li', null, x))),
      h('p', { class: 'lesson' }, '💡 ', d.lesson),
      h('div', { class: 'modal-actions' },
        h('button', { class: 'btn', onclick: () => report() }, 'All Christmas presents'),
        h('button', { class: 'btn primary', onclick: closeAndCheck }, "Got it, I'll be more careful"))),
    { variant: 'reveal', onDismiss: () => {} });
  }

  // ---------- checkpoint ----------
  const CHECKPOINT_AT = 3;
  let checkpointShown = false;

  function closeAndCheck() {
    Modal.close();
  }

  /**
   * Runs after any pop-up closes; shows the question once, after the 3rd present.
   */
  Modal.onClosed(checkpoint);
  function checkpoint() {
    if (checkpointShown || counts().triggered < CHECKPOINT_AT || Modal.isOpen()) return;
    checkpointShown = true;
    const answer = (icon, title, text) => Modal.open(h('div', { class: 'checkpoint' },
      h('div', { class: 'checkpoint-icon' }, icon),
      h('h2', null, title),
      h('p', null, text),
      h('div', { class: 'modal-actions' },
        h('button', { class: 'btn primary', onclick: () => Modal.close() }, 'Close'))),
    { variant: 'checkpoint-card', onDismiss: () => {} });

    // Needs an answer: Esc and clicking outside do nothing.
    Modal.open(h('div', { class: 'checkpoint' },
      h('div', { class: 'checkpoint-icon' }, '🤔'),
      h('h2', null, 'Are you sure you want to continue chasing presents?'),
      h('p', null, 'Each of the clicks might have installed malicious software, stolen your secrets or done other harm.'),
      h('div', { class: 'checkpoint-actions' },
        h('button', {
          class: 'btn primary',
          onclick: () => answer('🙂', 'Great, you have learned at least something.', 'But you still clicked the button… :-('),
        }, 'No, I stop doing it'),
        h('button', {
          class: 'btn',
          onclick: () => answer('😱', 'Oh no. Education failed.', 'Please, educate yourself on security best practices. These are more and more important these days.'),
        }, 'Yes, show me more presents'))),
    { variant: 'checkpoint-card' });
  }

  /** Progress bar driven by a timer. */
  function fakeProgress(title, steps, done) {
    const bar = h('div', { class: 'bar-fill' });
    const label = h('div', { class: 'progress-step' }, steps[0]);
    Modal.open(h('div', null,
      h('h3', null, title),
      h('div', { class: 'bar' }, bar),
      label), { variant: 'progress' });
    let i = 0;
    const tick = () => {
      i++;
      bar.style.width = Math.round((i / steps.length) * 100) + '%';
      if (i < steps.length) {
        label.textContent = steps[i];
        setTimeout(tick, 650);
      } else {
        setTimeout(done, 500);
      }
    };
    setTimeout(tick, 300);
  }

  // ---------- presents ----------
  function windowTitle(text, onClose) {
    return h('div', { class: 'win-title' },
      h('span', null, text),
      h('button', { class: 'win-x', 'aria-label': 'Close', onclick: onClose }, '✕'));
  }

  /** Pop-up helpers. */
  const via = (id, label) => () => reveal(id, label);
  const closed = (id) => () => reveal(id, CLOSED);

  const flows = {
    autosolve() {
      Modal.open(h('div', null,
        windowTitle('Island Solver PRO — Setup', closed('autosolve')),
        h('div', { class: 'installer-body' },
          h('div', { class: 'installer-logo' }, '⚡'),
          h('div', null,
            h('h3', null, 'Solve every puzzle instantly!'),
            h('p', null, 'Island Solver PRO connects to your game and finds the perfect bridges automatically. Trusted by 2,000,000+ players!'),
            h('p', { class: 'small muted' }, 'Publisher: ', h('b', null, 'Unknown'), ' · Size: 14.2 MB · Free trial'),
            h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: true }), ' Also install BrowserBoost toolbar (recommended)'),
            h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: true }), ' Start Island Solver PRO with Windows'),
            h('p', { class: 'tiny muted' }, 'By clicking Install you accept the license agreement and allow this app to make changes to your device.'))),
        h('div', { class: 'modal-actions' },
          h('button', { class: 'btn', onclick: via('autosolve', 'Cancel') }, 'Cancel'),
          h('button', {
            class: 'btn primary',
            onclick: () => fakeProgress('Installing Island Solver PRO…', [
              'Downloading solver components…',
              'Requesting administrator rights…',
              'Installing BrowserBoost toolbar…',
              'Adding Island Solver PRO to Windows startup…',
              'Connecting to activation server…',
            ], () => reveal('autosolve')),
          }, 'Install'))),
      { variant: 'window', onDismiss: closed('autosolve') });
    },

    cloud() {
      const caught = () => reveal('cloud');
      Modal.open(h('div', null,
        windowTitle('Sign in — Island Bridges Cloud', closed('cloud')),
        h('div', { class: 'url-bar' }, '🔒 https://accounts-secure-login.islandbridges-cloud.invalid/signin'),
        h('div', { class: 'signin' },
          h('h3', null, 'Save your progress'),
          h('p', { class: 'muted' }, 'Sign in with your email account to sync your progress across all devices.'),
          // No <form> and no password field: nothing is ever submitted or saved.
          h('input', { class: 'field', type: 'text', placeholder: 'Email address', autocomplete: 'off', onfocus: caught }),
          h('input', { class: 'field', type: 'text', placeholder: 'Email password', autocomplete: 'off', onfocus: caught }),
          h('button', { class: 'btn primary wide', onclick: caught }, 'Sign in & save'),
          h('button', { class: 'linkish', onclick: via('cloud', 'Continue without saving') }, 'Continue without saving'))),
      { variant: 'window', onDismiss: closed('cloud') });
    },

    boost() {
      Modal.open(h('div', null,
        windowTitle('🚀 Performance Booster', closed('boost')),
        h('div', { class: 'perm-body' },
          h('p', null, h('b', null, 'Island Bridges'), ' wants to boost your frame rate by up to 300%. To do this it needs to:'),
          h('ul', { class: 'perm-list' },
            h('li', null, '📁 Read and change all files in your Documents and Pictures folders'),
            h('li', null, '⚙ Keep running in the background, even when the game is closed'),
            h('li', null, '🛡 Temporarily turn off real-time virus protection')),
          h('p', { class: 'small muted' }, 'These permissions are required for optimal performance.')),
        h('div', { class: 'modal-actions' },
          h('button', { class: 'btn', onclick: via('boost', 'Block') }, 'Block'),
          h('button', {
            class: 'btn primary',
            onclick: () => fakeProgress('Optimizing your system…', [
              'Disabling virus protection…',
              'Scanning Documents\\…',
              'Optimizing Documents\\Tax_return_2025.pdf',
              'Optimizing Pictures\\Holiday\\IMG_0412.jpg',
              'Optimizing Documents\\Passwords.xlsx',
              'Optimizing 4,812 more files…',
            ], () => reveal('boost')),
          }, 'Allow'))),
      { variant: 'window', onDismiss: closed('boost') });
    },

    gift() {
      Modal.open(h('div', null,
        h('div', { class: 'notify-prompt' },
          h('div', { class: 'np-site' }, 'islandbridges-rewards.invalid wants to'),
          h('div', { class: 'np-perm' }, '🔔 Show notifications'),
          h('div', { class: 'np-actions' },
            h('button', { class: 'btn', onclick: via('gift', 'Block') }, 'Block'),
            h('button', { class: 'btn primary', onclick: () => reveal('gift') }, 'Allow'))),
        h('div', { class: 'gift-ad' },
          h('div', { class: 'gift-big' }, '🎁'),
          h('h2', null, 'Congratulations!'),
          h('p', null, 'You have been selected for ', h('b', null, '10 FREE HINTS'), '!'),
          h('p', { class: 'pulse-text' }, '👆 Click "Allow" to claim your reward 👆'))),
      { variant: 'bare', overlay: 'top', onDismiss: closed('gift') });
    },

    /** Shown once, after level 2 (or later) is solved optimally. */
    prize() {
      // Countdown text only; stops when the pop-up closes.
      const clock = h('b', null, '04:59');
      let left = 299;
      const timer = setInterval(() => {
        if (!clock.isConnected) { clearInterval(timer); return; }
        left = Math.max(0, left - 1);
        clock.textContent = `0${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      }, 1000);

      const claim = () => {
        const caught = () => reveal('prize');
        Modal.open(h('div', null,
          windowTitle('🎁 Claim your prize — step 2 of 2', closed('prize')),
          h('div', { class: 'url-bar' }, '🔒 https://winner-claim-center.invalid/checkout'),
          h('div', { class: 'signin' },
            h('h3', null, 'Almost done! 📱'),
            h('p', { class: 'muted' }, 'Your smartphone is reserved. Just pay a small shipping fee of €1.99.'),
            // No <form>: nothing is ever submitted.
            h('input', { class: 'field', type: 'text', placeholder: 'Full name and address', autocomplete: 'off', onfocus: caught }),
            h('input', { class: 'field', type: 'text', placeholder: 'Card number', autocomplete: 'off', onfocus: caught }),
            h('div', { class: 'field-row' },
              h('input', { class: 'field', type: 'text', placeholder: 'MM/YY', autocomplete: 'off', onfocus: caught }),
              h('input', { class: 'field', type: 'text', placeholder: 'CVC', autocomplete: 'off', onfocus: caught })),
            h('p', { class: 'tiny muted' }, 'By paying you agree to the terms and conditions.'),
            h('div', { class: 'modal-actions' },
              h('button', { class: 'btn', onclick: via('prize', 'Cancel') }, 'Cancel'),
              h('button', { class: 'btn primary', onclick: caught }, 'Pay €1.99 & get my phone')))),
        { variant: 'window', onDismiss: closed('prize') });
      };

      Modal.open(h('div', { class: 'prize' },
        h('button', { class: 'prize-x', 'aria-label': 'Close', onclick: closed('prize') }, '✕'),
        h('div', { class: 'prize-confetti' }, '🎉 🏆 🎉'),
        h('h2', null, 'PERFECT SOLUTION!'),
        h('p', { class: 'prize-big' }, 'You are our ', h('b', null, '1,000,000th'), ' player to build the cheapest network!'),
        h('div', { class: 'prize-item' }, '📱'),
        h('p', null, 'As a reward you have won a ', h('b', null, 'brand-new smartphone'), '!'),
        h('p', { class: 'prize-timer' }, '⏰ This offer expires in ', clock),
        h('div', { class: 'prize-actions' },
          h('button', { class: 'btn', onclick: via('prize', 'No thanks') }, 'No thanks'),
          h('button', { class: 'btn prize-claim', onclick: claim }, 'CLAIM MY PRIZE'))),
      { variant: 'prize-card', onDismiss: closed('prize') });
    },

    update() {
      document.getElementById('update-banner').classList.add('hidden');
      fakeProgress('Downloading IslandBridges_Update_2.1.exe', [
        'Connecting to download mirror…',
        'Downloading… 23%',
        'Downloading… 71%',
        'Downloading… 100%',
        'Skipping signature check…',
        'Starting installer with administrator rights…',
      ], () => reveal('update'));
    },

    clickfix() {
      reveal('clickfix');
    },
  };

  function start(id) {
    if (flows[id]) flows[id]();
  }

  function report() {
    const c = counts();
    const icon = { triggered: '🎁', avoided: '🛡' };
    const found = c.triggered + c.avoided;
    Modal.open(h('div', null,
      h('h2', null, '🎁 Your Christmas presents'),
      h('p', null, `You found ${found} of ${c.total} Christmas presents`,
        c.avoided ? ` and saw through ${c.avoided} of them before clicking. ` : '. ',
        'Some are still hidden in this game. Can you find them?'),
      h('ul', { class: 'report' }, Object.entries(DEFS).map(([id, d]) =>
        h('li', { class: status[id] || 'unseen' },
          h('span', { class: 'st' }, icon[status[id]] || '❔'),
          h('div', null,
            h('b', null, status[id] ? d.name : 'Unopened present'),
            h('div', { class: 'small' }, status[id] ? d.lesson : 'Not found yet.')))),
        Array.from({ length: PHANTOM }, () =>
          h('li', { class: 'unseen' },
            h('span', { class: 'st' }, '❔'),
            h('div', null, h('b', null, 'Unopened present'), h('div', { class: 'small' }, 'Not found yet.'))))),
      h('h3', null, 'Golden rules'),
      h('ul', { class: 'flags' },
        h('li', null, 'Too good to be true? It usually is: "free PRO", "instant solve", "you won".'),
        h('li', null, 'Urgency is a weapon: "critical", "act now", countdowns.'),
        h('li', null, 'Ask: does this feature really need this permission, password or install?'),
        h('li', null, 'In a suspicious pop-up, don\'t click anything, not even "Cancel" or ✕. Close the browser tab instead.'),
        h('li', null, 'Friendly is not the same as trustworthy, and that includes chat assistants.'),
        h('li', null, 'When in doubt: close it and ask someone you trust.')),
      h('div', { class: 'modal-actions' },
        h('button', { class: 'btn primary', onclick: closeAndCheck }, 'Close'))),
    { variant: 'reveal', onDismiss: () => {} });
  }

  return {
    start, report, reveal, avoided,
    counts,
    declined: (id, label) => reveal(id, label),
    statusOf: (id) => status[id],
    onChange: (f) => listeners.push(f),
    init: updateBadge,
  };
})();
