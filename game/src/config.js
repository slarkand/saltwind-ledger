// Saltwind Ledger — tuning constants, palette and names.
// One clear job: every number the game balances on lives here.

const CFG = {
  viewW: 1280,
  viewH: 720,
  worldW: 4200,
  worldH: 3000,

  // Player ship.
  playerMaxHull: 100,
  playerMaxSpeed: 150,
  playerTurnRate: 1.55,
  playerCannonRange: 270,
  playerCannonDamage: 14,
  playerCannonCount: 5,
  playerReloadBase: 2.3,

  // Enemy sloops.
  enemyMaxHull: 42,
  enemyMaxSpeed: 128,
  enemyTurnRate: 1.35,
  enemyCannonRange: 240,
  enemyCannonDamage: 9,
  enemyCannonCount: 3,
  enemyReloadBase: 3.4,
  enemyMaxAlive: 3,
  enemySpawnEvery: 24,

  // Cannonballs.
  ballSpeed: 540,
  ballLife: 1.15,
  ballSpread: 0.055,

  // Cargo and crew economy.
  cargoCapacity: 20,
  cargoSpeedPenalty: 0.016,
  crewMax: 24,
  crewHireCost: 10,
  crewReloadBonus: 0.055,
  crewMinReload: 0.9,
  wageEvery: 45,
  wagePerCrew: 1,

  // Wind.
  windMinStrength: 0.25,
  windMaxStrength: 1.0,
  windDrift: 0.05,
  windShiftEvery: 26,

  // Sailing: speed factor by point of sail.
  // 0.15 in irons (straight into the wind) up to 1.0 running before it.
  sailIrons: 0.15,
  sailRun: 1.0,

  // World.
  islandCollidePad: 6,
  portDockRange: 150,
  portDockSpeed: 45,
};

// Parchment-chart palette: deep chartreuse sea, ink, sand, sailcloth.
const PALETTE = {
  seaDeep: '#0d3b4c',
  seaShallow: '#16607a',
  seaLine: 'rgba(214, 196, 150, 0.20)',
  ink: '#2b2118',
  parchment: '#e8d9b0',
  parchmentDark: '#d9c48d',
  sand: '#d9c48d',
  sandEdge: '#8a6f3f',
  palm: '#3f6b34',
  sailCloth: '#f2e8c9',
  sailShade: '#cfc09a',
  playerHull: '#6b3a1f',
  playerTrim: '#d9a441',
  enemyHull: '#23211f',
  enemySail: '#2e2a26',
  merchantHull: '#7a5a2e',
  merchantSail: '#c9b183',
  cannonArc: 'rgba(242, 232, 201, 0.30)',
  cannonArcEdge: 'rgba(242, 232, 201, 0.85)',
  gold: '#d9a441',
  danger: '#b03a2e',
  ok: '#3f6b34',
};

// Original names for this game's sea.
const ISLAND_NAMES = [
  "Gull Rock", "Cask Cay", "Widow's Reef", "Saltwind Port",
  "Brinehaven", "Turtle Back", "Smuggler's Tooth", "Coral Steps",
  "Farlight Isle", "Drowned Bell",
];

const GOODS = [
  { id: 'spice', name: 'Spice', base: 22, color: '#b03a2e' },
  { id: 'rum', name: 'Rum', base: 14, color: '#7a4a21' },
  { id: 'silk', name: 'Silk', base: 30, color: '#4a6b8a' },
];

const ENEMY_NAMES = [
  'Black Gull', 'Widow\'s Cry', 'Salt Hag', 'Gallows Bird',
  'Red Wake', 'Drowned King', 'Pale Mermaid', 'Storm Crow',
];
