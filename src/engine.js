/* ============================================================
   engine.js — typewriter, scene state machine, bond logic, input.
   States: title · intro · menu · askmenu · ending · busy.
   A separate `sequenceActive` flag means "text is being shown",
   which routes confirm/click to the typewriter regardless of state.
   ============================================================ */
(function () {
  const S = () => Game.Script;
  const UI = () => Game.UI;
  const A = () => Game.Audio;

  const Engine = {};

  // ---- run state ---------------------------------------------------------
  let state = 'title';
  let bond = 0, heart = 20;
  let talkIdx = 0;
  const asked = new Set();

  // ---- menu cursors ------------------------------------------------------
  let cmdIdx = 0;      // 0:talk 1:ask 2:catch 3:letgo  (2x2)
  let askIdx = 0;

  // ---- typewriter --------------------------------------------------------
  let pages = [], pageIndex = 0, full = '', shown = 0;
  let typing = false, sequenceActive = false, doneCb = null, timer = null;

  function typePage() {
    typing = true; shown = 0;
    UI().showArrow(false);
    UI().renderText('');
    tick();
  }
  function tick() {
    if (!typing) return;
    if (shown >= full.length) { typing = false; UI().showArrow(true); return; }
    shown++;
    const ch = full[shown - 1];
    UI().renderText(full.slice(0, shown));
    A().blip(ch);
    let d = 26;
    if ('.!?'.indexOf(ch) >= 0) d = 190;
    else if (',;:'.indexOf(ch) >= 0) d = 110;
    else if (ch === '\n') d = 70;
    timer = setTimeout(tick, d);
  }
  function advance() {
    if (typing) {                       // fast-forward the current page
      typing = false; clearTimeout(timer);
      shown = full.length; UI().renderText(full); UI().showArrow(true);
      return;
    }
    pageIndex++;
    if (pageIndex < pages.length) { full = pages[pageIndex]; typePage(); }
    else {
      UI().showArrow(false);
      sequenceActive = false;
      const cb = doneCb; doneCb = null;
      if (cb) cb();
    }
  }
  // play a list of pages; resolves once the player advances past the last
  function play(list) {
    return new Promise((resolve) => {
      UI().showDialogue(true);
      UI().showMenu(false);
      UI().hideAskMenu();
      pages = list; pageIndex = 0; full = list[0]; sequenceActive = true; doneCb = resolve;
      typePage();
    });
  }

  // ---- bond --------------------------------------------------------------
  function addBond(delta) {
    bond = Math.min(100, bond + delta);
    heart = Math.min(100, heart + delta * 0.7 + 2);
    UI().setBond(bond);
    UI().setHeart(heart);
  }

  // ---- scene flow --------------------------------------------------------
  function toMenu() {
    state = 'menu';
    UI().showDialogue(true);
    UI().renderText('What will ' + S().names.girl + ' do?');
    UI().showMenu(true);
    UI().showArrow(false);
    UI().hideAskMenu();
    UI().moveCursor(cmdIdx);
  }

  async function startGame() {
    if (state !== 'title') return;
    state = 'busy';
    A().unlock(); A().start(); A().startMusic();
    await UI().fadeToBlack();
    UI().showTitle(false);
    UI().resetSprites();
    bond = 0; heart = 20; talkIdx = 0; asked.clear();
    UI().setBond(0); UI().setHeart(heart);
    UI().showBattleHud(true);
    UI().showDialogue(false);
    await UI().fadeIn();
    await UI().enterCombatants();
    await play(S().intro);
    toMenu();
  }

  function selectCmd(i) {
    cmdIdx = i;
    A().confirm();
    const cmd = ['talk', 'ask', 'catch', 'letgo'][i];
    if (cmd === 'talk') doTalk();
    else if (cmd === 'ask') openAsk();
    else if (cmd === 'catch') doCatch();
    else doLetGo();
  }

  function doTalk() {
    state = 'busy';
    UI().showMenu(false);
    if (talkIdx < S().talk.length) {
      const beat = S().talk[talkIdx++];
      addBond(beat.bond);
      play(beat.lines).then(toMenu);
    } else {
      play(S().talkExhausted).then(toMenu);
    }
  }

  function openAsk() {
    state = 'askmenu';
    askIdx = 0;
    UI().showMenu(false);
    UI().renderText('');
    UI().showAskMenu(S().ask, askIdx);
  }
  function selectAsk(i) {
    A().confirm();
    state = 'busy';
    UI().hideAskMenu();
    const q = S().ask[i];
    if (!asked.has(i)) { asked.add(i); addBond(q.bond); play(q.lines).then(toMenu); }
    else play(S().askRepeat).then(toMenu);
  }
  function cancelAsk() {
    A().cancel();
    UI().hideAskMenu();
    toMenu();
  }

  async function doCatch() {
    state = 'busy';
    UI().showMenu(false);
    await play([S().catchToss]);
    await UI().throwOrb();
    await UI().captureCreature();
    if (bond >= S().catchThreshold) {
      await UI().shakeOrb(3);
      A().caught();
      UI().sparkleBurst();
      await play([S().caughtBanner]);
      await play(S().ending);
      state = 'ending';
      UI().showArrow(false);
    } else {
      await UI().shakeOrb(1);
      await UI().releaseCreature();
      await play(S().catchFail);
      toMenu();
    }
  }

  async function doLetGo() {
    state = 'busy';
    UI().showMenu(false);
    await play(S().letgo);
    state = 'ending';
    UI().showArrow(false);
  }

  async function restart() {
    state = 'busy';
    await UI().fadeToBlack();
    UI().showBattleHud(false);
    UI().showDialogue(false);
    UI().resetSprites();
    UI().showTitle(true);
    await UI().fadeIn();
    state = 'title';
  }

  // ---- input routing -----------------------------------------------------
  function onConfirm() {
    A().unlock();
    if (sequenceActive) { advance(); return; }
    if (state === 'title') startGame();
    else if (state === 'menu') selectCmd(cmdIdx);
    else if (state === 'askmenu') selectAsk(askIdx);
    else if (state === 'ending') restart();
  }
  function onCancel() {
    if (sequenceActive) return;
    if (state === 'askmenu') cancelAsk();
  }
  function onMove(dx, dy) {
    if (sequenceActive) return;
    if (state === 'menu') {
      let col = cmdIdx % 2, row = (cmdIdx / 2) | 0;
      col = Math.max(0, Math.min(1, col + dx));
      row = Math.max(0, Math.min(1, row + dy));
      cmdIdx = row * 2 + col;
      UI().moveCursor(cmdIdx); A().move();
    } else if (state === 'askmenu') {
      const n = S().ask.length, cols = 2;
      let col = askIdx % cols, row = (askIdx / cols) | 0;
      const rows = Math.ceil(n / cols);
      col = Math.max(0, Math.min(cols - 1, col + dx));
      row = Math.max(0, Math.min(rows - 1, row + dy));
      let ni = row * cols + col;
      if (ni >= n) ni = n - 1;
      askIdx = ni;
      UI().moveAskCursor(askIdx); A().move();
    }
  }

  Engine.bindInput = function () {
    document.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'Enter' || k === ' ' || k === 'z' || k === 'Z') { e.preventDefault(); onConfirm(); }
      else if (k === 'Escape' || k === 'x' || k === 'X') { e.preventDefault(); onCancel(); }
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') { e.preventDefault(); onMove(0, -1); }
      else if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); onMove(0, 1); }
      else if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); onMove(-1, 0); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); onMove(1, 0); }
    });

    // clicking the frame advances text / starts / restarts
    UI().el.game.addEventListener('click', () => {
      if (sequenceActive || state === 'title' || state === 'ending') onConfirm();
    });

    // command buttons
    UI().el.cmds.forEach((b, i) => {
      b.addEventListener('click', (e) => { e.stopPropagation(); if (state === 'menu') selectCmd(i); });
      b.addEventListener('mouseenter', () => { if (state === 'menu') { cmdIdx = i; UI().moveCursor(i); } });
    });

    // ASK options (delegated, since they're rebuilt each time)
    UI().el.askmenu.addEventListener('click', (e) => {
      e.stopPropagation();
      const opt = e.target.closest('.askopt');
      if (opt && state === 'askmenu') selectAsk(parseInt(opt.dataset.idx, 10));
    });
  };

  Engine.boot = function () {
    state = 'title';
    UI().setBond(0); UI().setHeart(0);
    UI().showTitle(true);
    UI().showDialogue(false);
    UI().showBattleHud(false);
    UI().fadeIn();   // clear the opening black
  };

  window.Game = window.Game || {};
  window.Game.Engine = Engine;
})();
