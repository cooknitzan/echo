/* ============================================================
   ui.js — DOM wiring, HUD/gauges, menu cursor, and all of the
   battle animations (slide-in, orb throw, 1-2-3 shake, flash,
   sparkles, screen fades). Engine calls into here.
   ============================================================ */
(function () {
  const UI = {};
  const el = {};
  UI.el = el;

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  UI.wait = wait;

  UI.init = function () {
    const ids = [
      'game', 'field', 'title', 'fade', 'mute', 'dialogue', 'text', 'arrow',
      'menu', 'cursor', 'askmenu', 'flash', 'sparkles',
      'sprite-creature', 'sprite-girl', 'sprite-orb',
      'hud-creature', 'hud-girl', 'balls-creature', 'balls-girl',
      'bond-fill', 'heart-fill', 'creature-name', 'creature-type', 'girl-name',
    ];
    ids.forEach((id) => { el[id] = document.getElementById(id); });
    el.cmds = Array.from(document.querySelectorAll('.cmd'));

    // names from the script
    const n = Game.Script.names;
    el['creature-name'].textContent = n.creature;
    el['creature-type'].textContent = n.type;
    el['girl-name'].textContent = n.girl;

    // decorative party pips (purely cosmetic, like the reference rows)
    Game.Sprites.buildPips(el['balls-creature'], 1, 6);
    Game.Sprites.buildPips(el['balls-girl'], 6, 6);

    Game.Sprites.drawAll();
  };

  // ---- responsive scaling: fit the 480x320 frame into the window --------
  UI.fit = function () {
    // scale to fit the window in both directions (down for phones, up for big screens)
    const s = Math.min(window.innerWidth / 480, window.innerHeight / 320);
    el.game.style.transform = `scale(${s})`;
  };

  // ---- text + arrow ------------------------------------------------------
  UI.renderText = function (s) { el.text.textContent = s; };
  UI.showArrow = function (on) { el.arrow.classList.toggle('show', !!on); };

  // ---- gauges ------------------------------------------------------------
  UI.setBond  = function (pct) { el['bond-fill'].style.width  = Math.max(0, Math.min(100, pct)) + '%'; };
  UI.setHeart = function (pct) { el['heart-fill'].style.width = Math.max(0, Math.min(100, pct)) + '%'; };

  // ---- command menu ------------------------------------------------------
  UI.showMenu = function (on) {
    el.menu.classList.toggle('hidden', !on);
    el.arrow.classList.toggle('show', false);
  };
  UI.moveCursor = function (i) {
    el.cmds.forEach((b, k) => b.classList.toggle('sel', k === i));
    const b = el.cmds[i];
    el.cursor.style.left = (b.offsetLeft - 16) + 'px';
    el.cursor.style.top = b.offsetTop + 'px';
  };

  // ---- ASK submenu -------------------------------------------------------
  UI.showAskMenu = function (questions, sel) {
    el.askmenu.innerHTML =
      '<div class="ask-title">ASK ' + Game.Script.names.creature + ' ABOUT...</div>' +
      '<div class="ask-list"><span id="ask-cursor">▶</span></div>';
    const list = el.askmenu.querySelector('.ask-list');
    questions.forEach((q, k) => {
      const b = document.createElement('button');
      b.className = 'askopt';
      b.textContent = q.q;
      b.dataset.idx = k;
      list.appendChild(b);
    });
    el.askmenu.classList.remove('hidden');
    UI.moveAskCursor(sel);
  };
  UI.moveAskCursor = function (i) {
    const opts = el.askmenu.querySelectorAll('.askopt');
    const cur = el.askmenu.querySelector('#ask-cursor');
    opts.forEach((b, k) => b.classList.toggle('sel', k === i));
    const b = opts[i];
    if (b && cur) { cur.style.left = (b.offsetLeft - 12) + 'px'; cur.style.top = b.offsetTop + 'px'; }
  };
  UI.hideAskMenu = function () { el.askmenu.classList.add('hidden'); };

  // ---- show/hide groups --------------------------------------------------
  UI.showDialogue = function (on) { el.dialogue.classList.toggle('hidden', !on); };
  UI.showBattleHud = function (on) {
    ['hud-creature', 'hud-girl', 'balls-creature', 'balls-girl'].forEach((k) =>
      el[k].classList.toggle('hidden', !on));
  };

  // ---- title / fades -----------------------------------------------------
  UI.showTitle = function (on) { el.title.classList.toggle('hidden', !on); };
  UI.fadeToBlack = async function () { el.fade.classList.remove('clear'); await wait(520); };
  UI.fadeIn      = async function () { el.fade.classList.add('clear');    await wait(520); };

  // ---- sprite entrances / idle ------------------------------------------
  UI.enterCombatants = async function () {
    el['sprite-creature'].classList.add('in');
    el['sprite-girl'].classList.add('in');
    await wait(650);
    el['sprite-creature'].classList.add('bob');
    el['sprite-girl'].classList.add('bob');
  };
  UI.resetSprites = function () {
    const c = el['sprite-creature'], g = el['sprite-girl'], o = el['sprite-orb'];
    c.className = 'sprite sprite--creature';
    g.className = 'sprite sprite--girl';
    o.className = 'orb hidden';
  };

  // ---- catch choreography ------------------------------------------------
  UI.throwOrb = async function () {
    const o = el['sprite-orb'];
    o.className = 'orb';             // reset to the in-hand position, visible
    void o.offsetWidth;              // reflow so the throw animation restarts
    o.classList.add('throw');
    Game.Audio.toss();
    await wait(700);
    // IMPORTANT: drop the 'throw' class so toggling 'shake' can't replay the
    // arc. Pin it to a resting spot on the platform instead.
    o.classList.remove('throw');
    o.classList.add('landed');
  };
  UI.captureCreature = async function () {
    el.flash.classList.add('on');
    el['sprite-creature'].classList.remove('bob', 'released');
    el['sprite-creature'].classList.add('caught');
    await wait(360);
    el.flash.classList.remove('on');
    await wait(200);
  };
  // one settled ball, wobbling `times` times in place — no re-throwing
  UI.shakeOrb = async function (times) {
    const o = el['sprite-orb'];
    for (let i = 0; i < times; i++) {
      await wait(430);
      o.classList.remove('shake'); void o.offsetWidth;
      o.classList.add('shake');
      Game.Audio.click();
      await wait(430);
      o.classList.remove('shake');
    }
    await wait(280);
  };
  UI.releaseCreature = async function () {
    Game.Audio.fail();
    el.flash.classList.add('on');
    el['sprite-creature'].classList.remove('caught');
    el['sprite-creature'].classList.add('released');
    el['sprite-orb'].className = 'orb hidden';      // fully reset the orb
    await wait(360);
    el.flash.classList.remove('on');
    el['sprite-creature'].classList.add('bob');
  };
  UI.sparkleBurst = function () {
    const host = el.sparkles;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('div');
      s.className = 'spark';
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
      const dist = 26 + Math.random() * 34;
      s.style.left = '328px';
      s.style.top = '110px';
      s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      host.appendChild(s);
      setTimeout(() => s.remove(), 950);
    }
  };

  // ---- mute button -------------------------------------------------------
  UI.refreshMute = function () {
    el.mute.classList.toggle('off', Game.Audio.isMuted());
    el.mute.textContent = Game.Audio.isMuted() ? '♪' : '♪';
  };

  window.Game = window.Game || {};
  window.Game.UI = UI;
})();
