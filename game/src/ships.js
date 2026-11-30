// Saltwind Ledger — ships: the player's galleon and enemy sloops.
// One clear job: sailing physics (wind, sails, cargo weight) and the
// enemy captains that hunt the player across the charted sea.

function makePlayerShip(x, y) {
  return {
    kind: 'player', name: 'Saltwind Ledger', x, y,
    angle: -Math.PI / 2, speed: 0, sail: 2,
    hull: CFG.playerMaxHull, maxHull: CFG.playerMaxHull,
    crew: 12, gold: 40, score: 0, sunk: 0,
    cargo: { spice: 0, rum: 0, silk: 0 },
    reload: 0, wake: [],
  };
}

function makeEnemyShip(x, y, rng) {
  return {
    kind: 'enemy', name: pick(rng, ENEMY_NAMES), x, y,
    angle: rng() * Math.PI * 2, speed: 0, sail: 2,
    hull: CFG.enemyMaxHull, maxHull: CFG.enemyMaxHull,
    crew: 8, gold: 0,
    cargo: { spice: 0, rum: 0, silk: 0 },
    reload: range(rng, 1, 3), wake: [],
  };
}

function cargoUnits(ship) {
  return ship.cargo.spice + ship.cargo.rum + ship.cargo.silk;
}

function cargoPenalty(ship) {
  return 1 - cargoUnits(ship) * CFG.cargoSpeedPenalty;
}

function reloadTime(ship) {
  const base = ship.kind === 'player' ? CFG.playerReloadBase : CFG.enemyReloadBase;
  const bonus = ship.crew * CFG.crewReloadBonus;
  return Math.max(CFG.crewMinReload, base - bonus);
}

function maxSpeedOf(ship) {
  const base = ship.kind === 'player' ? CFG.playerMaxSpeed : CFG.enemyMaxSpeed;
  return base * cargoPenalty(ship);
}

// One sailing step: wind fills the sails, the helm turns, the hull moves.
function sailShip(ship, world, dt, steer) {
  const wind = world.wind;
  const sailFrac = ship.sail / 3;
  const sailFactor = pointOfSailFactor(ship.angle, wind.angle);
  const gust = 1 + 0.12 * Math.sin(world.time * 0.9 + ship.x * 0.01);
  const target = maxSpeedOf(ship) * sailFrac * sailFactor * wind.strength * gust;
  ship.speed = lerp(ship.speed, target, clamp(dt * 1.4, 0, 1));
  const turnRate = (ship.kind === 'player' ? CFG.playerTurnRate : CFG.enemyTurnRate)
    * clamp(0.35 + ship.speed / 90, 0.35, 1);
  ship.angle += steer * turnRate * dt;
  ship.x += Math.cos(ship.angle) * ship.speed * dt;
  ship.y += Math.sin(ship.angle) * ship.speed * dt;
  ship.x = clamp(ship.x, 60, CFG.worldW - 60);
  ship.y = clamp(ship.y, 60, CFG.worldH - 60);
  // Shallow water and land push the hull back out.
  const isl = islandAt(world, ship.x, ship.y);
  if (isl) {
    const d = dist(ship.x, ship.y, isl.x, isl.y) || 1;
    const push = (isl.r + CFG.islandCollidePad + 4 - d);
    ship.x += ((ship.x - isl.x) / d) * push;
    ship.y += ((ship.y - isl.y) / d) * push;
    ship.speed *= 0.4;
  }
  if (ship.reload > 0) ship.reload -= dt;
  ship.wake.push({ x: ship.x, y: ship.y, a: ship.angle, t: 0 });
  if (ship.wake.length > 26) ship.wake.shift();
  for (const w of ship.wake) w.t += dt;
}

// Enemy captains: close to cannon range, hold the weather gauge, fire.
function enemySteer(enemy, player, world, dt) {
  const d = dist(enemy.x, enemy.y, player.x, player.y);
  const toPlayer = Math.atan2(player.y - enemy.y, player.x - enemy.x);
  // Prefer a beam reach across the player's bow: aim slightly ahead.
  const lead = clamp(d / 300, 0, 1) * 0.5;
  const aim = toPlayer + lead * 0.4;
  let target = aim;
  if (d < 170) {
    // Too close: turn away and circle for another pass.
    target = toPlayer + Math.PI * 0.75;
  } else if (d > 420) {
    target = aim;
  }
  const diff = angleDiff(enemy.angle, target);
  const steer = clamp(diff * 2.2, -1, 1);
  sailShip(enemy, world, dt, steer);
  return d;
}
