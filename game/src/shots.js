// Saltwind Ledger — screenshot scenes: four fixed moments of the game.
// One clear job: arrange the world exactly so a screenshot shows the
// game at its best. Used only when the page opens with ?shot=1..4.
// Nothing here runs during normal play.

function applyShot(game, n) {
  const rng = mulberry32(20261130 + n * 77);
  game.frozenTime = 12.5;
  game.time = 12.5;
  game.toasts = [];
  game.balls = [];
  game.splashes = [];
  game.enemies = [];
  game.storm = 0;
  if (n === 1) {
    // The cover: under sail on the charted sea, enemy on the horizon,
    // the cannon arc on the water, crew and cargo panel at the ready.
    // The title sits in the middle, so the ship sails low-left and the
    // enemy waits high-right, both clear of the text.
    game.state = 'title';
    game.player = makePlayerShip(1500, 1500);
    game.player.angle = -Math.PI * 0.3;
    game.player.sail = 3;
    game.player.speed = 90;
    game.world.wind.angle = -Math.PI * 0.7;
    game.world.wind.strength = 0.7;
    const e = makeEnemyShip(2260, 1080, rng);
    e.angle = Math.PI * 0.8;
    e.speed = 70;
    game.enemies.push(e);
    game.arcSide = 'starboard';
    game.camera = { x: 1250, y: 940 };
  } else if (n === 2) {
    // Broadside battle: balls in the air, splashes, two sloops closing in.
    game.state = 'play';
    game.player = makePlayerShip(2000, 1500);
    game.player.angle = -Math.PI / 2;
    game.player.sail = 2;
    game.player.speed = 80;
    game.player.hull = 68;
    game.player.score = 340;
    game.player.sunk = 2;
    game.player.gold = 180;
    game.player.cargo = { spice: 4, rum: 3, silk: 1 };
    game.world.wind.angle = -Math.PI * 0.2;
    game.world.wind.strength = 0.8;
    const e1 = makeEnemyShip(2280, 1420, rng);
    e1.angle = Math.PI * 0.9;
    e1.hull = 20;
    const e2 = makeEnemyShip(1800, 1250, rng);
    e2.angle = Math.PI * 0.25;
    e2.hull = 34;
    game.enemies.push(e1, e2);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + (i - 2) * 0.06;
      game.balls.push({
        x: 2040 + i * 12, y: 1470 - i * 6,
        vx: Math.cos(a) * CFG.ballSpeed, vy: Math.sin(a) * CFG.ballSpeed,
        life: 0.8 - i * 0.08, from: 'player',
      });
    }
    game.splashes.push(
      { x: 2260, y: 1380, t: 0.3, hit: false },
      { x: 2180, y: 1520, t: 0.55, hit: false },
      { x: 2300, y: 1440, t: 0.15, hit: true },
    );
    game.toasts.push({ text: 'Sunk the Black Gull!  +120 gold', life: 4 });
    game.arcSide = 'starboard';
    game.camera = { x: 2000 - CFG.viewW / 2, y: 1500 - CFG.viewH / 2 };
  } else if (n === 3) {
    // At anchor in Saltwind Port: the trade ledger open, hold half full.
    // The ledger covers the middle, so the ship sits low-left and the
    // port shows beside it, with a sloop waiting high-right.
    game.state = 'trade';
    const port = game.world.islands.find((i) => i.name === 'Saltwind Port');
    game.player = makePlayerShip(port.x + 60, port.y + port.r + 60);
    game.player.angle = Math.PI * 0.6;
    game.player.sail = 0;
    game.player.speed = 0;
    game.player.gold = 230;
    game.player.cargo = { spice: 6, rum: 4, silk: 0 };
    game.player.score = 520;
    game.player.sunk = 3;
    game.tradePort = port;
    game.world.wind.angle = Math.PI * 0.1;
    game.world.wind.strength = 0.4;
    const e = makeEnemyShip(port.x + 930, port.y - 205, rng);
    e.angle = Math.PI * 0.7;
    game.enemies.push(e);
    game.arcSide = 'port';
    game.camera = { x: game.player.x - 180, y: game.player.y - 600 };
  } else {
    // Storm chase: heavy weather, two sloops on the stern, rain and swell.
    game.state = 'play';
    game.storm = 1;
    game.player = makePlayerShip(2100, 1600);
    game.player.angle = -Math.PI * 0.35;
    game.player.sail = 3;
    game.player.speed = 135;
    game.player.hull = 55;
    game.player.score = 610;
    game.player.sunk = 4;
    game.player.gold = 310;
    game.world.wind.angle = -Math.PI * 0.35;
    game.world.wind.strength = 1.0;
    const e1 = makeEnemyShip(1750, 1850, rng);
    e1.angle = -Math.PI * 0.3;
    e1.speed = 110;
    const e2 = makeEnemyShip(1900, 1900, rng);
    e2.angle = -Math.PI * 0.35;
    e2.speed = 105;
    game.enemies.push(e1, e2);
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI * 0.5 + (i - 1) * 0.1;
      game.balls.push({
        x: 1850 + i * 20, y: 1900 - i * 14,
        vx: Math.cos(a) * CFG.ballSpeed, vy: Math.sin(a) * CFG.ballSpeed,
        life: 0.7, from: 'enemy',
      });
    }
    game.splashes.push({ x: 2050, y: 1700, t: 0.4, hit: false });
    game.toasts.push({ text: 'Storm ahead — hold your course!', life: 4 });
    game.arcSide = 'port';
    game.camera = { x: 2100 - CFG.viewW / 2, y: 1600 - CFG.viewH / 2 };
  }
  // Keep the camera inside the chart.
  game.camera.x = clamp(game.camera.x, 0, CFG.worldW - CFG.viewW);
  game.camera.y = clamp(game.camera.y, 0, CFG.worldH - CFG.viewH);
}
