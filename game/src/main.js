// Saltwind Ledger — the game itself: loop, states, trade and scoring.
// One clear job: own the frame — read input, move the world, and hand
// each frame to render.js. This file is the only one that knows the
// title / play / trade / over states.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  world: buildWorld(20261130),
  player: null,
  enemies: [],
  balls: [],
  splashes: [],
  toasts: [],
  state: 'title',
  time: 0,
  frozenTime: null,
  camera: { x: 0, y: 0 },
  arcSide: 'starboard',
  nearPort: null,
  tradePort: null,
  tradeButtons: [],
  storm: 0,
  spawnTimer: 8,
  wageTimer: CFG.wageEvery,
  stormTimer: 40,
};

function toast(text) {
  game.toasts.push({ text, life: 4 });
  if (game.toasts.length > 4) game.toasts.shift();
}

function newVoyage() {
  game.player = makePlayerShip(1500, 1500);
  game.enemies = [];
  game.balls = [];
  game.splashes = [];
  game.toasts = [];
  game.state = 'play';
  game.time = 0;
  game.storm = 0;
  game.spawnTimer = 8;
  game.wageTimer = CFG.wageEvery;
  game.stormTimer = 40;
  game.tradePort = null;
  game.nearPort = null;
  const rng = mulberry32((Math.random() * 1e9) | 0);
  const e = makeEnemyShip(2150, 1050, rng);
  game.enemies.push(e);
  toast('Set sail! Find ports, trade, and mind the horizon.');
}

function sinkEnemy(enemy) {
  const loot = 60 + Math.floor(Math.random() * 70);
  game.player.gold += loot;
  game.player.score += loot + 50;
  game.player.sunk += 1;
  toast('Sunk the ' + enemy.name + '!  +' + loot + ' gold');
  playCoin();
}

function buyGood(port, goodId) {
  const p = game.player;
  const price = portPrice(port, goodId);
  if (cargoUnits(p) >= CFG.cargoCapacity) { toast('Hold is full!'); return; }
  if (p.gold < price) { toast('Not enough gold for ' + goodId + '.'); return; }
  p.gold -= price;
  p.cargo[goodId] += 1;
  playCoin();
}

function sellGood(port, goodId) {
  const p = game.player;
  if (p.cargo[goodId] <= 0) { toast('No ' + goodId + ' in the hold.'); return; }
  const price = Math.max(1, Math.round(portPrice(port, goodId) * 0.85));
  p.gold += price;
  p.score += price;
  p.cargo[goodId] -= 1;
  playCoin();
}

function hireCrew() {
  const p = game.player;
  if (p.crew >= CFG.crewMax) { toast('Crew is full.'); return; }
  if (p.gold < CFG.crewHireCost) { toast('Hiring costs 10 gold.'); return; }
  p.gold -= CFG.crewHireCost;
  p.crew += 1;
  toast('A sailor signs on. Crew: ' + p.crew);
  playClick();
}

function updatePlay(dt) {
  const p = game.player;
  const w = game.world;
  updateWind(w, dt);
  w.time += dt;

  // Storms roll in and out on their own clock.
  game.stormTimer -= dt;
  if (game.stormTimer <= 0) {
    game.stormTimer = 55 + Math.random() * 30;
    game.storm = game.storm > 0 ? 0 : 1;
    if (game.storm > 0) {
      w.wind.strength = 1.0;
      toast('Storm ahead — hold your course!');
    } else {
      w.wind.strength = 0.6;
      toast('The storm breaks. Fair winds return.');
    }
  }

  // Steering and sails.
  let steer = 0;
  if (keyDown('KeyA') || keyDown('ArrowLeft')) steer -= 1;
  if (keyDown('KeyD') || keyDown('ArrowRight')) steer += 1;
  if (keyPressed('KeyW') || keyPressed('ArrowUp')) p.sail = Math.min(3, p.sail + 1);
  if (keyPressed('KeyS') || keyPressed('ArrowDown')) p.sail = Math.max(0, p.sail - 1);
  sailShip(p, w, dt, steer);

  // The firing arc follows the nearest enemy; both guns on Space.
  let nearest = null, nearestD = Infinity;
  for (const e of game.enemies) {
    const d = dist(p.x, p.y, e.x, e.y);
    if (d < nearestD) { nearestD = d; nearest = e; }
  }
  if (nearest) {
    const side = sideForTarget(p, nearest.x, nearest.y);
    game.arcSide = side || game.arcSide;
  }
  if (keyPressed('KeyQ')) {
    if (fireBroadside(p, 'port', game.balls)) playCannonBoom();
  }
  if (keyPressed('KeyE') && !game.nearPort) {
    if (fireBroadside(p, 'starboard', game.balls)) playCannonBoom();
  }
  if (keyPressed('Space')) {
    const a = fireBroadside(p, 'port', game.balls, true);
    const b = fireBroadside(p, 'starboard', game.balls, true);
    if (a || b) {
      p.reload = reloadTime(p);
      playCannonBoom();
    }
  }

  // Enemy captains sail and shoot back.
  for (const e of game.enemies) {
    enemySteer(e, p, w, dt);
    const side = sideForTarget(e, p.x, p.y);
    if (side && e.reload <= 0) {
      if (fireBroadside(e, side, game.balls)) playCannonBoom();
    }
  }

  updateBalls(game.balls, [p].concat(game.enemies), game.splashes, dt);

  // Sinkings pay out; a hull at zero ends the voyage.
  for (let i = game.enemies.length - 1; i >= 0; i--) {
    if (game.enemies[i].hull <= 0) {
      sinkEnemy(game.enemies[i]);
      game.enemies.splice(i, 1);
    }
  }
  if (p.hull <= 0) {
    p.hull = 0;
    game.state = 'over';
    playHit();
    return;
  }

  // Fresh sloops appear on the horizon.
  game.spawnTimer -= dt;
  if (game.spawnTimer <= 0 && game.enemies.length < CFG.enemyMaxAlive) {
    game.spawnTimer = CFG.enemySpawnEvery;
    const rng = mulberry32((Math.random() * 1e9) | 0);
    const a = rng() * Math.PI * 2;
    const ex = clamp(p.x + Math.cos(a) * 950, 80, CFG.worldW - 80);
    const ey = clamp(p.y + Math.sin(a) * 950, 80, CFG.worldH - 80);
    game.enemies.push(makeEnemyShip(ex, ey, rng));
    toast('A sail on the horizon!');
  }

  // Crew wages come due.
  game.wageTimer -= dt;
  if (game.wageTimer <= 0) {
    game.wageTimer = CFG.wageEvery;
    const wages = p.crew * CFG.wagePerCrew;
    if (p.gold >= wages) {
      p.gold -= wages;
      toast('Paid the crew ' + wages + ' gold.');
    } else {
      p.crew = Math.max(4, p.crew - 2);
      toast('No gold for wages — two sailors desert!');
    }
  }

  // Docking: slow beside a port and press E (or click the panel hint).
  const found = nearestPort(w, p.x, p.y);
  game.nearPort = (found.port && found.edgeDist < CFG.portDockRange && p.speed < CFG.portDockSpeed)
    ? found.port : null;
  if (game.nearPort && keyPressed('KeyE')) {
    game.tradePort = game.nearPort;
    game.state = 'trade';
    playClick();
  }

  // Camera follows the ship, clamped to the chart.
  const tx = clamp(p.x - CFG.viewW / 2, 0, CFG.worldW - CFG.viewW);
  const ty = clamp(p.y - CFG.viewH / 2, 0, CFG.worldH - CFG.viewH);
  game.camera.x = lerp(game.camera.x, tx, clamp(dt * 3, 0, 1));
  game.camera.y = lerp(game.camera.y, ty, clamp(dt * 3, 0, 1));

  for (let i = game.toasts.length - 1; i >= 0; i--) {
    game.toasts[i].life -= dt;
    if (game.toasts[i].life <= 0) game.toasts.splice(i, 1);
  }
}

function updateTrade(dt) {
  const port = game.tradePort;
  if (!port) { game.state = 'play'; return; }
  if (keyPressed('KeyE') || keyPressed('Escape')) {
    game.state = 'play';
    game.tradePort = null;
    playClick();
    return;
  }
  if (keyPressed('KeyH')) hireCrew();
  if (Input.clicked) {
    for (const b of game.tradeButtons) {
      if (clickedIn(b.x, b.y, b.w, b.h)) {
        if (b.kind === 'buy') buyGood(port, b.id);
        else if (b.kind === 'sell') sellGood(port, b.id);
        else if (b.kind === 'hire') hireCrew();
      }
    }
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  ensureAudio();
  if (game.frozenTime !== null) {
    // Screenshot mode: a fixed moment of the game, never advanced,
    // so the shot is the same on every capture.
    game.time = game.frozenTime;
    renderGame(ctx, game);
    window.__shotReady = true;
    endInputFrame();
    return;
  }
  game.time += dt;
  if (game.state === 'title') {
    if (keyPressed('Enter') || Input.clicked) newVoyage();
    // The title still shows the sea breathing behind it.
    const demo = game.player || makePlayerShip(1500, 1500);
    game.player = demo;
    updateWind(game.world, dt);
    game.world.time += dt;
    game.camera.x = clamp(demo.x - CFG.viewW / 2, 0, CFG.worldW - CFG.viewW);
    game.camera.y = clamp(demo.y - CFG.viewH / 2, 0, CFG.worldH - CFG.viewH);
  } else if (game.state === 'play') {
    updatePlay(dt);
  } else if (game.state === 'trade') {
    updateTrade(dt);
  } else if (game.state === 'over') {
    if (keyPressed('KeyR')) newVoyage();
  }
  if (keyPressed('KeyM')) {
    audioMuted = !audioMuted;
    toast(audioMuted ? 'Sound muted.' : 'Sound on.');
  }
  renderGame(ctx, game);
  // Signal the screenshot harness that a frame has been drawn.
  window.__shotReady = true;
  endInputFrame();
}

function initGame() {
  initInput(canvas);
  const params = new URLSearchParams(window.location.search);
  const shot = parseInt(params.get('shot') || '0', 10);
  game.player = makePlayerShip(1500, 1500);
  if (shot >= 1 && shot <= 4) {
    applyShot(game, shot);
  } else {
    game.camera = { x: 1500 - CFG.viewW / 2, y: 1500 - CFG.viewH / 2 };
  }
  requestAnimationFrame(frame);
}

initGame();
