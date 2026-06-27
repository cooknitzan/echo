/* ============================================================
   sprites.js — original pixel-art, drawn onto small canvases.
   Each canvas's internal buffer == the sprite's pixel grid;
   CSS scales it up with image-rendering:pixelated for crisp pixels.
   No external images, no copyrighted assets.
   ============================================================ */
(function () {
  const Sprites = {};

  // --- tiny pixel helpers -------------------------------------------------
  function rect(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
  function px(ctx, x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  // filled rounded-ish rect: a rect with the 4 corner pixels removed
  function rrect(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y, w - 2, h);
    ctx.fillRect(x, y + 1, w, h - 2);
  }
  // pixel disc centered at (cx,cy) radius r
  function disc(ctx, cx, cy, r, c) {
    ctx.fillStyle = c;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function clear(ctx) { ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); }
  function getCtx(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return ctx;
  }

  // ======================================================================
  // ECHO — a cute front-facing "AI" creature (24 x 26)
  // ======================================================================
  Sprites.drawCreature = function (canvas) {
    const ctx = getCtx(canvas);
    clear(ctx);
    const O = '#0c3a47', L = '#cdeffb', M = '#8fd7ef', S = '#0d2730',
          E = '#7af0e0', A = '#ffd75e', W = '#ffffff', C = '#ff9db0';

    // antenna
    rect(ctx, 11, 3, 2, 3, M);          // stalk
    rrect(ctx, 9, 0, 6, 3, A);          // glowing ball
    px(ctx, 11, 0, W);

    // head: dark outline silhouette, then light fill inset by 1px
    rrect(ctx, 3, 4, 18, 13, O);
    rrect(ctx, 4, 5, 16, 11, L);
    rect(ctx, 4, 14, 16, 2, M);         // lower-face shading

    // screen
    rrect(ctx, 6, 7, 12, 6, S);
    // eyes
    rect(ctx, 8, 9, 2, 2, E);  px(ctx, 8, 9, W);
    rect(ctx, 14, 9, 2, 2, E); px(ctx, 14, 9, W);
    // smile
    px(ctx, 10, 11, E); px(ctx, 11, 12, E); px(ctx, 12, 12, E); px(ctx, 13, 11, E);
    // cheeks
    px(ctx, 5, 12, C); px(ctx, 18, 12, C);

    // body / base
    rrect(ctx, 5, 16, 14, 9, O);
    rrect(ctx, 6, 17, 12, 7, L);
    rect(ctx, 6, 22, 12, 2, M);         // shading
    // little gold "spark of life" on the chest
    px(ctx, 11, 19, A); px(ctx, 12, 19, A); px(ctx, 11, 20, A); px(ctx, 12, 20, A);
    // arms
    rrect(ctx, 2, 17, 3, 5, O); rect(ctx, 3, 18, 1, 3, L);
    rrect(ctx, 19, 17, 3, 5, O); rect(ctx, 20, 18, 1, 3, L);
    // feet
    rect(ctx, 7, 24, 3, 2, O); rect(ctx, 14, 24, 3, 2, O);
  };

  // ======================================================================
  // MIKA — the little girl, BACK view (22 x 30)
  // ======================================================================
  // Back view (Pokémon-style), turned to the right so she faces ECHO.
  // Glossy hair with a center part + twin pigtails, a sliver of profile,
  // and visible hands (the near one reaching toward the creature).
  Sprites.drawGirl = function (canvas) {
    const ctx = getCtx(canvas);
    clear(ctx);
    const O = '#1c142b', H = '#6e3f24', Hh = '#8a5230', Hs = '#a9683c', T = '#ff6fa5',
          SK = '#f4c9a0',
          D = '#e2574b', Dd = '#b23a35', KH = '#ffe08a', SOCK = '#fff3e2', SH = '#5a2230';

    // ---- twin pigtails (behind), with pink ties ----
    rrect(ctx, 1, 9, 5, 12, O);  rrect(ctx, 2, 10, 3, 10, H); px(ctx, 3, 13, Hs); px(ctx, 2, 17, Hh);
    rrect(ctx, 18, 9, 5, 12, O); rrect(ctx, 19, 10, 3, 10, H); px(ctx, 20, 13, Hs); px(ctx, 21, 17, Hh);
    rect(ctx, 2, 10, 3, 1, T); rect(ctx, 19, 10, 3, 1, T);

    // ---- back of the head: softly shaped, glossy hair ----
    rrect(ctx, 6, 2, 12, 12, O);
    rrect(ctx, 7, 3, 10, 10, H);
    rect(ctx, 8, 4, 6, 1, Hs); px(ctx, 9, 5, Hs); px(ctx, 13, 5, Hs);   // glossy highlight
    px(ctx, 11, 6, Hh); px(ctx, 11, 8, Hh); px(ctx, 11, 10, Hh);        // center part
    px(ctx, 8, 11, Hh); px(ctx, 15, 11, Hh);                            // soft ends

    // ---- nape of the neck, just below the hairline ----
    px(ctx, 10, 13, SK); px(ctx, 11, 13, SK); px(ctx, 12, 13, SK);

    // ---- red polka-dot dress (back) ----
    rrect(ctx, 8, 14, 9, 4, O); rrect(ctx, 9, 15, 7, 3, D);
    rrect(ctx, 6, 17, 13, 8, O); rrect(ctx, 7, 18, 11, 6, D);
    rect(ctx, 7, 22, 11, 1, Dd);
    px(ctx, 10, 20, KH); px(ctx, 14, 21, KH);

    // ---- both arms resting naturally at her sides, hands visible ----
    rrect(ctx, 5, 14, 4, 7, O);                  // left arm
    rect(ctx, 6, 15, 2, 2, D);                   //   short sleeve
    rect(ctx, 6, 17, 2, 3, SK);                  //   forearm + hand
    rrect(ctx, 15, 14, 4, 7, O);                 // right arm
    rect(ctx, 16, 15, 2, 2, D);                  //   short sleeve
    rect(ctx, 16, 17, 2, 3, SK);                 //   forearm + hand

    // ---- legs, socks, mary-jane shoes ----
    rect(ctx, 9, 25, 2, 4, SK);  rect(ctx, 9, 28, 2, 1, SOCK);
    rect(ctx, 13, 25, 2, 4, SK); rect(ctx, 13, 28, 2, 1, SOCK);
    rect(ctx, 8, 29, 3, 2, SH);  rect(ctx, 13, 29, 3, 2, SH);
  };

  // ======================================================================
  // Capture orb — stylized original capsule (14 x 14)
  // ======================================================================
  Sprites.drawOrb = function (canvas) {
    const ctx = getCtx(canvas);
    clear(ctx);
    const RED = '#e8536b', REDd = '#c23a52', WHITE = '#f2f4ff', WHd = '#c8ccea',
          BAND = '#241a2e', GOLD = '#ffd75e';
    const cx = 6.5, cy = 6.5;

    disc(ctx, cx, cy, 6.6, BAND);        // dark outline silhouette
    // colored halves (inset)
    ctx.save();
    for (let y = 0; y <= 13; y++) {
      for (let x = 0; x <= 13; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= 5.7 * 5.7) {
          let c;
          if (y <= 5) c = (y <= 2 && x >= 3 && x <= 8) ? RED : (y <= 4 ? RED : RED);
          else if (y >= 8) c = WHITE;
          else c = BAND;
          px(ctx, x, y, c);
        }
      }
    }
    ctx.restore();
    // shading
    rect(ctx, 3, 9, 8, 1, WHd);
    px(ctx, 4, 2, '#ff7d90'); px(ctx, 5, 1, '#ff7d90');  // top sheen
    // center button
    disc(ctx, cx, cy, 2.4, BAND);
    disc(ctx, cx, cy, 1.5, WHITE);
    px(ctx, 6, 6, GOLD); px(ctx, 7, 6, GOLD);            // the "spark" in the button
  };

  // build the decorative party-orb pip rows
  Sprites.buildPips = function (el, filled, total) {
    el.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const p = document.createElement('span');
      p.className = 'pip' + (i < filled ? '' : ' empty');
      el.appendChild(p);
    }
  };

  Sprites.drawAll = function () {
    Sprites.drawCreature(document.getElementById('sprite-creature'));
    Sprites.drawGirl(document.getElementById('sprite-girl'));
    Sprites.drawOrb(document.getElementById('sprite-orb'));
  };

  window.Game = window.Game || {};
  window.Game.Sprites = Sprites;
})();
