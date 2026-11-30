// Saltwind Ledger — the charted sea: islands, ports, wind and trade.
// One clear job: build the world the ships sail in and keep its wind and
// prices moving. Nothing here draws; render.js does that.

function buildWorld(seed) {
  const rng = mulberry32(seed);
  const islands = [];
  // Fixed port towns, placed far apart so the sea is worth crossing.
  const ports = [
    { x: 620, y: 620, name: 'Saltwind Port', kind: 'port', buys: 'spice', sells: 'rum' },
    { x: 3560, y: 560, name: 'Brinehaven', kind: 'port', buys: 'rum', sells: 'silk' },
    { x: 3300, y: 2460, name: "Smuggler's Tooth", kind: 'port', buys: 'silk', sells: 'spice' },
  ];
  for (const p of ports) {
    islands.push({ x: p.x, y: p.y, r: range(rng, 120, 150), name: p.name, kind: 'port', buys: p.buys, sells: p.sells });
  }
  // Rocky isles and reefs scattered between the ports.
  const spots = [
    [1150, 1500, 95], [1900, 700, 70], [2350, 1500, 110], [2900, 1050, 80],
    [900, 2250, 100], [1750, 2350, 85], [2450, 2150, 65], [3850, 1600, 100],
    [1450, 1050, 60], [3150, 1950, 75],
  ];
  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    islands.push({
      x: s[0] + range(rng, -40, 40), y: s[1] + range(rng, -40, 40),
      r: s[2] + range(rng, -12, 12),
      name: ISLAND_NAMES[3 + i] || ('Reef ' + (i + 1)),
      kind: i % 3 === 2 ? 'reef' : 'isle',
    });
  }
  // Depth soundings and compass roses for the chart look, fixed by seed.
  const soundings = [];
  for (let i = 0; i < 90; i++) {
    soundings.push({
      x: range(rng, 80, CFG.worldW - 80), y: range(rng, 80, CFG.worldH - 80),
      depth: Math.floor(range(rng, 4, 42)),
    });
  }
  const roses = [
    { x: 1050, y: 2050 }, { x: 2700, y: 600 }, { x: 2100, y: 2500 }, { x: 3700, y: 2100 },
  ];
  return {
    seed, islands, soundings, roses,
    wind: { angle: -Math.PI * 0.25, strength: 0.6, timer: 0 },
    time: 0,
  };
}

// Wind slowly veers and freshens or eases; gusts ride on top of it.
function updateWind(world, dt) {
  const w = world.wind;
  w.timer += dt;
  if (w.timer >= CFG.windShiftEvery) {
    w.timer = 0;
    w.angle += range(Math.random, -0.5, 0.5);
    w.strength = clamp(w.strength + range(Math.random, -0.3, 0.3), CFG.windMinStrength, CFG.windMaxStrength);
  }
  w.angle += CFG.windDrift * 0.1 * dt * Math.sin(world.time * 0.11);
}

// How fast a heading sails in this wind: 1.0 running before it,
// 0.15 in irons straight into it.
function pointOfSailFactor(heading, windAngle) {
  const windFrom = windAngle + Math.PI;
  const d = Math.abs(angleDiff(heading, windFrom));
  return CFG.sailIrons + (CFG.sailRun - CFG.sailIrons) * (1 - Math.cos(d)) / 2;
}

// Price of a good at a port: its home port sells cheap and buys dear.
function portPrice(port, goodId) {
  const good = GOODS.find((g) => g.id === goodId);
  if (!good) return 0;
  if (port.sells === goodId) return Math.round(good.base * 0.7);
  if (port.buys === goodId) return Math.round(good.base * 1.45);
  return good.base;
}

function nearestPort(world, x, y) {
  let best = null, bestD = Infinity;
  for (const isl of world.islands) {
    if (isl.kind !== 'port') continue;
    const d = dist(x, y, isl.x, isl.y) - isl.r;
    if (d < bestD) { bestD = d; best = isl; }
  }
  return { port: best, edgeDist: bestD };
}

function islandAt(world, x, y) {
  for (const isl of world.islands) {
    if (dist(x, y, isl.x, isl.y) < isl.r + CFG.islandCollidePad) return isl;
  }
  return null;
}
