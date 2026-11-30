// Saltwind Ledger — cannons: broadsides, arcs, balls and splashes.
// One clear job: everything a cannon does, from the arc drawn on the
// water to the splash where a ball misses and the gold a sinking pays.

// The arc a broadside covers: a wedge off one side of the ship.
function broadsideArc(ship, side) {
  const perp = ship.angle + (side === 'port' ? -Math.PI / 2 : Math.PI / 2);
  const range = ship.kind === 'player' ? CFG.playerCannonRange : CFG.enemyCannonRange;
  return { angle: perp, halfWidth: 0.42, range };
}

// Which side should fire at this target, or null when out of arc.
function sideForTarget(ship, tx, ty) {
  const range = ship.kind === 'player' ? CFG.playerCannonRange : CFG.enemyCannonRange;
  const d = dist(ship.x, ship.y, tx, ty);
  if (d > range + 30) return null;
  const to = Math.atan2(ty - ship.y, tx - ship.x);
  for (const side of ['port', 'starboard']) {
    const arc = broadsideArc(ship, side);
    if (Math.abs(angleDiff(arc.angle, to)) < arc.halfWidth + 0.18) return side;
  }
  return null;
}

function fireBroadside(ship, side, balls, holdReload) {
  if (ship.reload > 0) return false;
  const count = ship.kind === 'player' ? CFG.playerCannonCount : CFG.enemyCannonCount;
  const arc = broadsideArc(ship, side);
  const perpX = Math.cos(arc.angle), perpY = Math.sin(arc.angle);
  const fwdX = Math.cos(ship.angle), fwdY = Math.sin(ship.angle);
  for (let i = 0; i < count; i++) {
    const along = (i - (count - 1) / 2) * 13;
    const spread = (Math.random() - 0.5) * CFG.ballSpread * 2;
    balls.push({
      x: ship.x + perpX * 26 + fwdX * along,
      y: ship.y + perpY * 26 + fwdY * along,
      vx: Math.cos(arc.angle + spread) * CFG.ballSpeed,
      vy: Math.sin(arc.angle + spread) * CFG.ballSpeed,
      life: CFG.ballLife, from: ship.kind,
    });
  }
  // holdReload lets one key press fire both sides before the reload bites.
  if (!holdReload) ship.reload = reloadTime(ship);
  return true;
}

// Move balls, splash the ones that die, and score hits on ships.
function updateBalls(balls, ships, splashes, dt) {
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    let hit = null;
    for (const s of ships) {
      if (s.kind === b.from) continue;
      if (dist(b.x, b.y, s.x, s.y) < 30) { hit = s; break; }
    }
    if (hit) {
      const dmg = b.from === 'player' ? CFG.playerCannonDamage : CFG.enemyCannonDamage;
      hit.hull -= dmg;
      splashes.push({ x: b.x, y: b.y, t: 0, hit: true });
      balls.splice(i, 1);
      continue;
    }
    if (b.life <= 0) {
      splashes.push({ x: b.x, y: b.y, t: 0, hit: false });
      balls.splice(i, 1);
    }
  }
  for (let i = splashes.length - 1; i >= 0; i--) {
    splashes[i].t += dt;
    if (splashes[i].t > 0.9) splashes.splice(i, 1);
  }
}
