/* ============================================================
   main.js — boot + wiring. Runs after all modules are defined.
   ============================================================ */
(function () {
  function boot() {
    const UI = Game.UI;

    UI.init();
    UI.fit();
    UI.refreshMute();

    Game.Engine.bindInput();
    Game.Engine.boot();

    // keep the frame fitted to the window
    window.addEventListener('resize', UI.fit);

    // mute toggle
    UI.el.mute.addEventListener('click', (e) => {
      e.stopPropagation();
      Game.Audio.unlock();
      Game.Audio.setMuted(!Game.Audio.isMuted());
      UI.refreshMute();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
