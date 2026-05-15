(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const W = canvas.width;
  const H = canvas.height;
  const GROUND_Y = H - 70;
  const PIX = 2; // sprite pixel scale

  const palette = SPRITES.PALETTE;

  function drawSprite(sprite, x, y, scale = PIX) {
    for (let row = 0; row < sprite.length; row++) {
      const line = sprite[row];
      for (let col = 0; col < line.length; col++) {
        const c = palette[line[col]];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
      }
    }
  }

  function spriteWidth(sprite, scale = PIX) { return sprite[0].length * scale; }
  function spriteHeight(sprite, scale = PIX) { return sprite.length * scale; }

  // ---------- world ----------
  const state = {
    bugs: [],
    flashes: [],
    score: 0,
    misses: 0,
    crabMode: 'idle',     // 'idle' | 'hold' | 'laugh'
    crabUntil: 0,
    elapsed: 0,
    spawnAcc: 0,
    running: true,
    fading: false,
    cursor: { x: W / 2, y: H / 2 },
  };

  function reset() {
    state.bugs.length = 0;
    state.flashes.length = 0;
    state.score = 0;
    state.misses = 0;
    state.crabMode = 'idle';
    state.crabUntil = 0;
    state.elapsed = 0;
    state.spawnAcc = 0;
    state.running = true;
    state.fading = false;
  }

  // ---------- spawning ----------
  // Ramp: spawn rate increases the longer Claude takes (faster than v0).
  function spawnInterval() {
    // Start ~1.1s, ramp toward ~0.22s by 45s of waiting.
    const t = Math.min(state.elapsed, 45);
    return 1100 - (1100 - 220) * (t / 45);
  }

  function bossChance() {
    // Boss bugs after 25s, capped at 18%.
    if (state.elapsed < 25) return 0;
    return Math.min(0.18, (state.elapsed - 25) / 180);
  }

  function pickPattern() {
    // Weighted random — sine is most common, others scale up with elapsed time.
    const dive = Math.min(0.20, state.elapsed / 250);
    const zig  = Math.min(0.25, state.elapsed / 200);
    const r = Math.random();
    if (r < dive) return 'dive';
    if (r < dive + zig) return 'zigzag';
    if (r < dive + zig + 0.20) return 'straight';
    return 'sine';
  }

  function spawnBug() {
    const isBoss = Math.random() < bossChance();
    const sprite = isBoss ? SPRITES.BOSS_BUG : SPRITES.BUG;
    const pattern = isBoss ? 'sine' : pickPattern();
    const fromLeft = Math.random() < 0.5;
    const sw = spriteWidth(sprite);
    const sh = spriteHeight(sprite);
    // Faster baseline + steeper ramp.
    let speed = (60 + Math.random() * 80 + state.elapsed * 1.0) * (isBoss ? 0.55 : 1);
    if (pattern === 'straight') speed *= 1.35;  // straight bugs are faster
    if (pattern === 'zigzag')   speed *= 0.95;
    if (pattern === 'dive')     speed *= 0.85;

    let y0;
    if (pattern === 'dive') {
      y0 = 28 + Math.random() * 20;            // dive starts up high
    } else {
      y0 = 30 + Math.random() * (GROUND_Y - 80);
    }

    state.bugs.push({
      sprite,
      isBoss,
      pattern,
      x: fromLeft ? -sw : W + sw,
      y: y0,
      vx: (fromLeft ? 1 : -1) * speed,
      vy: pattern === 'dive' ? 30 : (Math.random() - 0.5) * 18,
      w: sw,
      h: sh,
      alive: true,
      dyingUntil: 0,
      points: isBoss ? 5 : (pattern === 'zigzag' || pattern === 'dive' ? 2 : 1),
      seed: Math.random() * 1000,            // per-bug phase offset
    });
  }

  // ---------- rendering ----------
  function drawBackground() {
    // sky
    ctx.fillStyle = '#5fa8e8';
    ctx.fillRect(0, 0, W, GROUND_Y);
    // distant cloud band
    ctx.fillStyle = '#9adcff';
    ctx.fillRect(0, 60, W, 2);
    // tree blob (bottom-left)
    ctx.fillStyle = '#2d6a2d';
    ctx.beginPath();
    ctx.arc(36, GROUND_Y - 8, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a8a3a';
    ctx.beginPath();
    ctx.arc(28, GROUND_Y - 18, 26, 0, Math.PI * 2);
    ctx.fill();
    // ground
    ctx.fillStyle = '#3a8a3a';
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    // dirt strip
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(0, H - 12, W, 12);
    // grass tufts on ground
    for (let x = 0; x < W; x += 18) {
      drawSprite(SPRITES.GRASS_TUFT, x + (x % 36 === 0 ? 0 : 8), GROUND_Y - 4, PIX);
    }
  }

  function drawCrab() {
    let sprite = SPRITES.CRAB_IDLE;
    if (state.crabMode === 'hold' && performance.now() < state.crabUntil) {
      sprite = SPRITES.CRAB_HOLD;
    } else if (state.crabMode === 'laugh' && performance.now() < state.crabUntil) {
      sprite = SPRITES.CRAB_LAUGH;
    } else if (state.crabMode !== 'idle') {
      state.crabMode = 'idle';
    }
    const sw = spriteWidth(sprite);
    const sh = spriteHeight(sprite);
    drawSprite(sprite, 70, GROUND_Y - sh + 10, PIX);
  }

  function drawBugs() {
    for (const b of state.bugs) {
      if (!b.alive) {
        // dying: flicker + fall
        const flicker = Math.floor(performance.now() / 60) % 2;
        if (flicker) drawSprite(b.sprite, Math.round(b.x), Math.round(b.y), PIX);
        continue;
      }
      // mirror sprite when flying right-to-left? Skip for v0 simplicity.
      drawSprite(b.sprite, Math.round(b.x), Math.round(b.y), PIX);
    }
  }

  function drawFlashes() {
    const now = performance.now();
    for (const f of state.flashes) {
      if (now > f.until) continue;
      drawSprite(SPRITES.FLASH, f.x - spriteWidth(SPRITES.FLASH) / 2, f.y - spriteHeight(SPRITES.FLASH) / 2, PIX);
    }
    state.flashes = state.flashes.filter(f => now <= f.until);
  }

  function drawCursor() {
    const sw = spriteWidth(SPRITES.CROSSHAIR);
    const sh = spriteHeight(SPRITES.CROSSHAIR);
    drawSprite(SPRITES.CROSSHAIR, state.cursor.x - sw / 2, state.cursor.y - sh / 2, PIX);
  }

  function drawHUD() {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(W - 78, 4, 74, 16);
    ctx.fillStyle = '#fff';
    ctx.font = '11px -apple-system, system-ui, sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(`bugs ${state.score}`, W - 72, 6);
  }

  // ---------- update ----------
  let lastT = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    if (state.running && !state.fading) {
      state.elapsed += dt;
      state.spawnAcc += dt * 1000;
      const interval = spawnInterval();
      while (state.spawnAcc >= interval) {
        state.spawnAcc -= interval;
        spawnBug();
      }
    }

    // move bugs
    for (const b of state.bugs) {
      if (!b.alive) {
        b.vy += 600 * dt;
        b.y += b.vy * dt;
        if (b.y > H) b.dyingUntil = -1;
        continue;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      switch (b.pattern) {
        case 'sine':
          b.vy += Math.sin(now / 300 + b.seed) * 18 * dt;
          break;
        case 'zigzag':
          // sharp triangle wave — flip vy direction periodically
          b.vy = Math.sin(now / 140 + b.seed) > 0 ? 90 : -90;
          break;
        case 'dive':
          b.vy += 130 * dt;                       // gravity-like
          if (b.y > GROUND_Y - b.h - 10) {
            b.vy = -Math.min(180, Math.abs(b.vy)); // bounce up
          }
          break;
        case 'straight':
        default:
          // no vertical change
          break;
      }
      // clamp y
      if (b.y < 24) { b.y = 24; b.vy = Math.abs(b.vy); }
      if (b.y > GROUND_Y - b.h - 10) { b.y = GROUND_Y - b.h - 10; b.vy = -Math.abs(b.vy); }
      // off-screen → escaped (counts as miss, crab laughs)
      const off = b.vx > 0 ? b.x > W + 4 : b.x + b.w < -4;
      if (off) {
        b.alive = false;
        b.dyingUntil = -1;
        if (state.running && !state.fading) {
          state.misses++;
          state.crabMode = 'laugh';
          state.crabUntil = performance.now() + 700;
        }
      }
    }
    state.bugs = state.bugs.filter(b => b.dyingUntil !== -1);

    render();
    requestAnimationFrame(tick);
  }

  function render() {
    drawBackground();
    drawBugs();
    drawCrab();
    drawFlashes();
    drawHUD();
    drawCursor();
  }

  // ---------- input ----------
  function canvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    return { x, y };
  }

  canvas.addEventListener('mousemove', (e) => {
    const c = canvasCoords(e);
    state.cursor.x = c.x;
    state.cursor.y = c.y;
  });

  canvas.addEventListener('mousedown', (e) => {
    if (!state.running || state.fading) return;
    const c = canvasCoords(e);
    state.flashes.push({ x: c.x, y: c.y, until: performance.now() + 90 });
    let hit = null;
    // check topmost (last drawn) first
    for (let i = state.bugs.length - 1; i >= 0; i--) {
      const b = state.bugs[i];
      if (!b.alive) continue;
      if (c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h) {
        hit = b; break;
      }
    }
    if (hit) {
      hit.alive = false;
      hit.vx = 0;
      hit.vy = -120;
      state.score += hit.points;
      state.crabMode = 'hold';
      state.crabUntil = performance.now() + 800;
    }
  });

  // ---------- show / hide / fade ----------
  function setPromptBanner(prompt) {
    const el = document.getElementById('prompt-text');
    if (!el) return;
    if (!prompt || !prompt.trim()) {
      el.textContent = 'claude is thinking…';
      return;
    }
    // Use the first non-empty line, truncate to 80 chars.
    const firstLine = prompt.split(/\r?\n/).find(l => l.trim()) || prompt;
    const trimmed = firstLine.trim();
    el.textContent = trimmed.length > 80 ? trimmed.slice(0, 79) + '…' : trimmed;
  }

  function showAndStart(prompt) {
    document.getElementById('fade').classList.remove('on');
    document.getElementById('tally').classList.remove('on');
    setPromptBanner(prompt);
    reset();
  }

  function hideWithTally() {
    if (state.fading) return;
    state.fading = true;
    document.getElementById('tally-count').textContent = String(state.score);
    document.getElementById('fade').classList.add('on');
    document.getElementById('tally').classList.add('on');
    setTimeout(() => {
      if (window.crabHunt && window.crabHunt.notifyHidden) {
        window.crabHunt.notifyHidden();
      }
      // also reset for next show
      reset();
      document.getElementById('fade').classList.remove('on');
      document.getElementById('tally').classList.remove('on');
    }, 1400);
  }

  // wire up Electron IPC if present
  if (window.crabHunt) {
    window.crabHunt.onShow((prompt) => showAndStart(prompt));
    window.crabHunt.onHide(() => hideWithTally());
  }

  document.getElementById('close-btn').addEventListener('click', () => {
    if (window.crabHunt && window.crabHunt.closeWindow) window.crabHunt.closeWindow();
    else hideWithTally();
  });

  // standalone preview convenience: 'h' to trigger hide, 's' to start fresh
  window.addEventListener('keydown', (e) => {
    if (e.key === 'h') hideWithTally();
    if (e.key === 's') showAndStart('how do i refactor this auth middleware to use the new session API?');
  });

  reset();
  requestAnimationFrame(tick);
})();
