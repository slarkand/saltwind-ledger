// Saltwind Ledger — rendering: the charted sea, the ships, the panels.
// One clear job: everything the player sees, drawn on one canvas.
// Screen space is 1280x720; the world is drawn through the camera.

function drawSea(ctx, game) {
  const cam = game.camera;
  const w = CFG.worldW, h = CFG.worldH;
  // Deep water with a slow vertical shade.
  const grad = ctx.createLinearGradient(0, -cam.y, 0, CFG.viewH - cam.y);
  grad.addColorStop(0, PALETTE.seaDeep);
  grad.addColorStop(1, PALETTE.seaShallow);
  ctx.fillStyle = grad;
  ctx.fillRect(-cam.x, -cam.y, w, h);
  // Chart grid: faint longitude and latitude lines every 200px.
  ctx.strokeStyle = PALETTE.seaLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 200) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
  for (let y = 0; y <= h; y += 200) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
  ctx.stroke();
  // Rhumb lines from each compass rose, long and faint.
  for (const rose of game.world.roses) {
    ctx.strokeStyle = 'rgba(214, 196, 150, 0.10)';
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.moveTo(rose.x, rose.y);
      ctx.lineTo(rose.x + Math.cos(a) * 900, rose.y + Math.sin(a) * 900);
    }
    ctx.stroke();
    drawCompassRose(ctx, rose.x, rose.y, 54);
  }
  // Depth soundings in faded chart ink.
  ctx.fillStyle = 'rgba(232, 217, 176, 0.45)';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'center';
  for (const s of game.world.soundings) {
    ctx.fillText(String(s.depth), s.x, s.y);
  }
  // Rolling swell: short curling wave marks drifting with the wind.
  const t = game.time;
  ctx.strokeStyle = 'rgba(232, 217, 176, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 70; i++) {
    const wx = ((i * 613) % w) + Math.sin(t * 0.4 + i) * 12;
    const wy = ((i * 397) % h) + Math.cos(t * 0.3 + i * 1.7) * 10;
    ctx.moveTo(wx - 14, wy);
    ctx.quadraticCurveTo(wx, wy - 7, wx + 14, wy);
  }
  ctx.stroke();
}

function drawCompassRose(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(232, 217, 176, 0.75)';
  ctx.fillStyle = 'rgba(232, 217, 176, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? r : r * 0.55;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 0, -r - 12);
  ctx.fillText('E', r + 12, 0);
  ctx.fillText('S', 0, r + 12);
  ctx.fillText('W', -r - 12, 0);
  ctx.restore();
}

function drawIsland(ctx, isl) {
  ctx.save();
  ctx.translate(isl.x, isl.y);
  // Sand with a darker chart edge.
  ctx.fillStyle = PALETTE.sand;
  ctx.strokeStyle = PALETTE.sandEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, isl.r, isl.r * 0.72, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, isl.r * 0.72, isl.r * 0.5, 0.3, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(138, 111, 63, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (isl.kind === 'reef') {
    // A reef is half-drowned: broken rock teeth in the surf.
    ctx.fillStyle = '#5d5346';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * isl.r * 0.55, Math.sin(a) * isl.r * 0.45, 9 + (i % 2) * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Palms and scrub.
    ctx.fillStyle = PALETTE.palm;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.9;
      const px = Math.cos(a) * isl.r * 0.5, py = Math.sin(a) * isl.r * 0.38;
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (isl.kind === 'port') {
    // A little town: rooftops and a jetty, with an anchor mark.
    ctx.fillStyle = '#8a4a2e';
    ctx.fillRect(-26, -14, 52, 28);
    ctx.fillStyle = '#5d2e1a';
    ctx.beginPath();
    ctx.moveTo(-30, -14); ctx.lineTo(0, -30); ctx.lineTo(30, -14); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 14); ctx.lineTo(0, isl.r * 0.72 + 16);
    ctx.stroke();
  }
  // Chart label under the landmass.
  ctx.fillStyle = 'rgba(43, 33, 24, 0.9)';
  ctx.font = 'italic bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(isl.name.toUpperCase(), 0, isl.r * 0.72 + 38);
  ctx.restore();
}

function drawWake(ctx, ship) {
  ctx.strokeStyle = 'rgba(242, 232, 201, 0.35)';
  ctx.lineWidth = 2;
  for (const w of ship.wake) {
    const age = w.t;
    if (age > 1.6) continue;
    const alpha = 0.35 * (1 - age / 1.6);
    ctx.strokeStyle = 'rgba(242, 232, 201, ' + alpha.toFixed(3) + ')';
    const bx = w.x - Math.cos(w.a) * 30, by = w.y - Math.sin(w.a) * 30;
    const px = Math.cos(w.a + Math.PI / 2), py = Math.sin(w.a + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(bx - px * 8, by - py * 8);
    ctx.lineTo(bx - px * 8 - Math.cos(w.a) * 18, by - py * 8 - Math.sin(w.a) * 18);
    ctx.moveTo(bx + px * 8, by + py * 8);
    ctx.lineTo(bx + px * 8 - Math.cos(w.a) * 18, by + py * 8 - Math.sin(w.a) * 18);
    ctx.stroke();
  }
}

function drawShip(ctx, ship) {
  drawWake(ctx, ship);
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  const isPlayer = ship.kind === 'player';
  const hullLen = isPlayer ? 62 : 48;
  const hullBeam = isPlayer ? 22 : 17;
  // Hull: a long rounded shape with a gold or iron trim.
  ctx.fillStyle = isPlayer ? PALETTE.playerHull : PALETTE.enemyHull;
  ctx.strokeStyle = isPlayer ? PALETTE.playerTrim : '#6b655c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hullLen / 2, 0);
  ctx.quadraticCurveTo(hullLen / 2 - 8, -hullBeam / 2, 0, -hullBeam / 2);
  ctx.lineTo(-hullLen / 2 + 10, -hullBeam / 2);
  ctx.quadraticCurveTo(-hullLen / 2, 0, -hullLen / 2 + 10, hullBeam / 2);
  ctx.lineTo(0, hullBeam / 2);
  ctx.quadraticCurveTo(hullLen / 2 - 8, hullBeam / 2, hullLen / 2, 0);
  ctx.fill();
  ctx.stroke();
  // Deck planks.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = -2; i <= 2; i++) {
    ctx.moveTo(-hullLen / 2 + 12, i * 4);
    ctx.lineTo(hullLen / 2 - 10, i * 4);
  }
  ctx.stroke();
  // Bowsprit and stern flag.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hullLen / 2, 0);
  ctx.lineTo(hullLen / 2 + 16, 0);
  ctx.stroke();
  const flagColor = isPlayer ? '#b03a2e' : '#111111';
  ctx.fillStyle = flagColor;
  ctx.beginPath();
  ctx.moveTo(-hullLen / 2, -2);
  ctx.lineTo(-hullLen / 2 - 14, -8);
  ctx.lineTo(-hullLen / 2 - 14, 4);
  ctx.lineTo(-hullLen / 2, 2);
  ctx.closePath();
  ctx.fill();
  if (!isPlayer) {
    // A pale skull dot on the black flag.
    ctx.fillStyle = '#f2e8c9';
    ctx.beginPath();
    ctx.arc(-hullLen / 2 - 9, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Masts and sails: cloth billowed by the wind, seen from above.
  const masts = isPlayer ? [-18, 2, 20] : [0];
  for (const mx of masts) {
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx, -hullBeam / 2 - 2);
    ctx.lineTo(mx, hullBeam / 2 + 2);
    ctx.stroke();
    const billow = 5 + ship.speed * 0.03;
    ctx.fillStyle = isPlayer ? PALETTE.sailCloth : PALETTE.enemySail;
    ctx.beginPath();
    ctx.moveTo(mx - 3, -hullBeam / 2 - 6);
    ctx.quadraticCurveTo(mx + billow, 0, mx - 3, hullBeam / 2 + 6);
    ctx.lineTo(mx + 3, hullBeam / 2 + 6);
    ctx.quadraticCurveTo(mx + 6 + billow, 0, mx + 3, -hullBeam / 2 - 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
  // Hull bar over enemy ships so the player can read the fight.
  if (!isPlayer) {
    const w = 44, pct = Math.max(0, ship.hull / ship.maxHull);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(ship.x - w / 2, ship.y - 42, w, 6);
    ctx.fillStyle = pct > 0.5 ? PALETTE.ok : PALETTE.danger;
    ctx.fillRect(ship.x - w / 2 + 1, ship.y - 41, (w - 2) * pct, 4);
    ctx.fillStyle = 'rgba(242, 232, 201, 0.9)';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ship.name, ship.x, ship.y - 48);
  }
}

// The cannon arc drawn on the water: a wedge off the firing side.
function drawCannonArc(ctx, ship, side) {
  const arc = broadsideArc(ship, side);
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(arc.angle);
  ctx.fillStyle = PALETTE.cannonArc;
  ctx.strokeStyle = PALETTE.cannonArcEdge;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, arc.range, -arc.halfWidth, arc.halfWidth);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  // Range ticks along the arc's edge.
  ctx.strokeStyle = PALETTE.cannonArcEdge;
  for (let r = 90; r <= arc.range; r += 90) {
    ctx.beginPath();
    ctx.arc(0, 0, r, -arc.halfWidth, arc.halfWidth);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBallsAndSplashes(ctx, game) {
  for (const b of game.balls) {
    ctx.fillStyle = '#141210';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(242, 232, 201, 0.7)';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of game.splashes) {
    const p = s.t / 0.9;
    ctx.strokeStyle = s.hit
      ? 'rgba(255, 120, 80, ' + (0.9 * (1 - p)).toFixed(3) + ')'
      : 'rgba(242, 232, 201, ' + (0.8 * (1 - p)).toFixed(3) + ')';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 6 + p * 26, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// ------------------------------------------------------------ HUD panels

function drawPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(232, 217, 176, 0.94)';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.rect(x + 5, y + 5, w - 10, h - 10);
  ctx.stroke();
}

function drawBar(ctx, x, y, w, h, pct, color) {
  ctx.fillStyle = 'rgba(43, 33, 24, 0.25)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, pct)), h);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
}

function drawCrewCargoPanel(ctx, game) {
  const p = game.player;
  const x = 16, y = 16, w = 252, h = 232;
  drawPanel(ctx, x, y, w, h);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('CREW & CARGO', x + 14, y + 28);
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Gold: ' + p.gold + ' doubloons', x + 14, y + 54);
  ctx.fillText('Hull', x + 14, y + 80);
  drawBar(ctx, x + 60, y + 68, 170, 13, p.hull / p.maxHull, p.hull > 40 ? PALETTE.ok : PALETTE.danger);
  ctx.fillText('Crew: ' + p.crew + ' / ' + CFG.crewMax, x + 14, y + 106);
  ctx.fillText('Sails: ' + ['Furled', 'Slow', 'Half', 'Full'][p.sail], x + 150, y + 106);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('HOLD  ' + cargoUnits(p) + ' / ' + CFG.cargoCapacity, x + 14, y + 130);
  ctx.font = '15px Georgia, serif';
  let cy = y + 152;
  for (const g of GOODS) {
    ctx.fillStyle = g.color;
    ctx.beginPath();
    ctx.arc(x + 20, cy - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(g.name + ': ' + p.cargo[g.id], x + 32, cy);
    cy += 22;
  }
  // Wind compass: a small rose with the wind arrow.
  const wx = x + w - 44, wy = y + h - 40;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(wx, wy, 22, 0, Math.PI * 2);
  ctx.stroke();
  const wa = game.world.wind.angle;
  ctx.strokeStyle = PALETTE.danger;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(wx - Math.cos(wa) * 16, wy - Math.sin(wa) * 16);
  ctx.lineTo(wx + Math.cos(wa) * 16, wy + Math.sin(wa) * 16);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WIND', wx, wy + 34);
  ctx.textAlign = 'left';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Force ' + game.world.wind.strength.toFixed(1), x + 14, y + h - 14);
}

function drawScorePanel(ctx, game) {
  const x = CFG.viewW - 268, y = 16, w = 252, h = 74;
  drawPanel(ctx, x, y, w, h);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('SCORE  ' + game.player.score, x + 14, y + 30);
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Ships sunk: ' + game.player.sunk + '    Sailed: ' + Math.floor(game.time) + 's', x + 14, y + 54);
}

function drawHints(ctx, game) {
  ctx.fillStyle = 'rgba(20, 30, 40, 0.72)';
  ctx.fillRect(0, CFG.viewH - 30, CFG.viewW, 30);
  ctx.fillStyle = 'rgba(242, 232, 201, 0.92)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  const dock = game.nearPort ? '  ·  E dock & trade' : '';
  ctx.fillText('A / D steer      W / S sails      Q port guns · E starboard guns · Space both' + dock + '      M mute', CFG.viewW / 2, CFG.viewH - 10);
}

function drawToasts(ctx, game) {
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Georgia, serif';
  let y = CFG.viewH - 92;
  for (let i = game.toasts.length - 1; i >= 0; i--) {
    const t = game.toasts[i];
    const alpha = Math.min(1, t.life / 1.2);
    ctx.fillStyle = 'rgba(20, 30, 40, ' + (0.75 * alpha).toFixed(3) + ')';
    const w = ctx.measureText(t.text).width + 24;
    ctx.fillRect(16, y - 20, w, 26);
    ctx.fillStyle = 'rgba(242, 232, 201, ' + alpha.toFixed(3) + ')';
    ctx.fillText(t.text, 28, y - 2);
    y -= 32;
  }
}

// ------------------------------------------------------------ overlays

function drawTradeOverlay(ctx, game) {
  const port = game.tradePort;
  if (!port) return;
  ctx.fillStyle = 'rgba(10, 20, 28, 0.55)';
  ctx.fillRect(0, 0, CFG.viewW, CFG.viewH);
  const w = 560, h = 400, x = (CFG.viewW - w) / 2, y = (CFG.viewH - h) / 2;
  drawPanel(ctx, x, y, w, h);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('TRADE AT ' + port.name.toUpperCase(), x + 24, y + 42);
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Gold: ' + game.player.gold + ' doubloons    Hold: ' + cargoUnits(game.player) + ' / ' + CFG.cargoCapacity, x + 24, y + 68);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('GOOD', x + 24, y + 100);
  ctx.fillText('BUY', x + 200, y + 100);
  ctx.fillText('SELL', x + 300, y + 100);
  ctx.fillText('YOU HOLD', x + 400, y + 100);
  let rowY = y + 128;
  game.tradeButtons = [];
  for (const g of GOODS) {
    const buyPrice = portPrice(port, g.id);
    const sellPrice = Math.max(1, Math.round(buyPrice * 0.85));
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = g.color;
    ctx.beginPath();
    ctx.arc(x + 30, rowY - 5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(g.name, x + 44, rowY);
    ctx.fillText(buyPrice + ' g', x + 200, rowY);
    ctx.fillText(sellPrice + ' g', x + 300, rowY);
    ctx.fillText(String(game.player.cargo[g.id]), x + 420, rowY);
    // Buy and sell buttons.
    const bb = { id: g.id, kind: 'buy', x: x + 470, y: rowY - 18, w: 30, h: 22 };
    const sb = { id: g.id, kind: 'sell', x: x + 510, y: rowY - 18, w: 30, h: 22 };
    game.tradeButtons.push(bb, sb);
    drawTradeButton(ctx, bb, '+');
    drawTradeButton(ctx, sb, '−');
    rowY += 40;
  }
  ctx.font = '14px Georgia, serif';
  ctx.fillText(port.buys === 'spice' ? 'They pay dear for Spice here.' : port.buys === 'rum' ? 'They pay dear for Rum here.' : 'They pay dear for Silk here.', x + 24, rowY + 8);
  ctx.fillText('Hire crew: 10 gold each  (H)', x + 24, rowY + 32);
  ctx.fillText('Click + to buy, − to sell.  E or Esc to cast off.', x + 24, rowY + 56);
  const crewBtn = { id: 'crew', kind: 'hire', x: x + 400, y: rowY + 14, w: 120, h: 26 };
  game.tradeButtons.push(crewBtn);
  drawTradeButton(ctx, crewBtn, 'HIRE CREW');
}

function drawTradeButton(ctx, b, label) {
  const hover = hoverIn(b.x, b.y, b.w, b.h);
  ctx.fillStyle = hover ? PALETTE.gold : PALETTE.parchmentDark;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.w, b.h);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 5);
  ctx.textAlign = 'left';
}

function drawTitleOverlay(ctx, game) {
  ctx.fillStyle = 'rgba(10, 22, 30, 0.62)';
  ctx.fillRect(0, 0, CFG.viewW, CFG.viewH);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('SALTWIND LEDGER', CFG.viewW / 2, 210);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A pirate game of wind, cargo and cannon smoke', CFG.viewW / 2, 252);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Sail the charted sea. Trade spice, rum and silk between ports.', CFG.viewW / 2, 320);
  ctx.fillText('Mind the wind: it decides how fast you sail. Mind the sloops on the horizon.', CFG.viewW / 2, 348);
  ctx.fillText('Heavy holds slow you down; a full crew fires faster.', CFG.viewW / 2, 376);
  ctx.font = 'bold 24px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(game.time * 3);
  ctx.fillStyle = 'rgba(242, 232, 201, ' + blink.toFixed(3) + ')';
  ctx.fillText('Press ENTER to set sail', CFG.viewW / 2, 450);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('A / D steer   ·   W / S sails   ·   Q / E broadsides   ·   Space both guns   ·   E dock at a port', CFG.viewW / 2, 500);
  ctx.textAlign = 'left';
}

function drawGameOverOverlay(ctx, game) {
  ctx.fillStyle = 'rgba(10, 12, 14, 0.7)';
  ctx.fillRect(0, 0, CFG.viewW, CFG.viewH);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('THE LEDGER CLOSES', CFG.viewW / 2, 260);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Your ship went down with ' + game.player.score + ' gold to her name.', CFG.viewW / 2, 310);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Ships sunk: ' + game.player.sunk + '    ·    Time at sea: ' + Math.floor(game.time) + 's', CFG.viewW / 2, 350);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Press R to sail again', CFG.viewW / 2, 420);
  ctx.textAlign = 'left';
}

function drawStorm(ctx, game) {
  const s = game.storm;
  if (s <= 0) return;
  ctx.fillStyle = 'rgba(8, 18, 34, ' + (0.28 * s).toFixed(3) + ')';
  ctx.fillRect(0, 0, CFG.viewW, CFG.viewH);
  // Rain streaks, seeded by the frame so they do not flicker wildly.
  ctx.strokeStyle = 'rgba(200, 220, 240, ' + (0.5 * s).toFixed(3) + ')';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const rx = ((i * 137 + game.time * 420) % (CFG.viewW + 40)) - 20;
    const ry = ((i * 211 + game.time * 900) % (CFG.viewH + 40)) - 20;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 8, ry + 22);
  }
  ctx.stroke();
}

// ------------------------------------------------------------ the frame

function renderGame(ctx, game) {
  ctx.clearRect(0, 0, CFG.viewW, CFG.viewH);
  const cam = game.camera;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawSea(ctx, game);
  for (const isl of game.world.islands) drawIsland(ctx, isl);
  // The firing arc lies on the water, under the ships — also on the
  // title screen, where the cover shot shows it.
  if (game.state !== 'over') {
    drawCannonArc(ctx, game.player, game.arcSide);
  }
  for (const e of game.enemies) drawShip(ctx, e);
  drawShip(ctx, game.player);
  drawBallsAndSplashes(ctx, game);
  ctx.restore();
  // Screen-space layers.
  drawStorm(ctx, game);
  drawCrewCargoPanel(ctx, game);
  drawScorePanel(ctx, game);
  drawHints(ctx, game);
  drawToasts(ctx, game);
  if (game.state === 'trade') drawTradeOverlay(ctx, game);
  if (game.state === 'title') drawTitleOverlay(ctx, game);
  if (game.state === 'over') drawGameOverOverlay(ctx, game);
}
