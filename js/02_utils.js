// =====================================================
// 02_utils.js
// 공용 유틸
// =====================================================

function clampValue(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function rectContains(x, y, cx, cy, w, h) {
  return x >= cx - w / 2 && x <= cx + w / 2 && y >= cy - h / 2 && y <= cy + h / 2;
}

function circleRectCollide(cx, cy, r, rx, ry, rw, rh) {
  let closestX = clampValue(cx, rx - rw / 2, rx + rw / 2);
  let closestY = clampValue(cy, ry - rh / 2, ry + rh / 2);
  return dist(cx, cy, closestX, closestY) <= r;
}

function rectRectCollide(ax, ay, aw, ah, bx, by, bw, bh) {
  return Math.abs(ax - bx) <= (aw + bw) / 2 && Math.abs(ay - by) <= (ah + bh) / 2;
}


function rotatedRectRectCollide(px, py, ps, rx, ry, rw, rh, angle) {
  // 플레이어 정사각형의 4꼭짓점을 레이저의 로컬 좌표로 돌려서 검사
  const half = ps / 2;
  const pts = [
    [px - half, py - half], [px + half, py - half],
    [px + half, py + half], [px - half, py + half],
    [px, py],
  ];
  const ca = Math.cos(-angle);
  const sa = Math.sin(-angle);
  for (const [x, y] of pts) {
    const dx = x - rx;
    const dy = y - ry;
    const lx = dx * ca - dy * sa;
    const ly = dx * sa + dy * ca;
    if (Math.abs(lx) <= rw / 2 && Math.abs(ly) <= rh / 2) return true;
  }
  return false;
}

function angleDiff(a, b) {
  let d = (a - b + Math.PI) % (Math.PI * 2) - Math.PI;
  return d < -Math.PI ? d + (Math.PI * 2) : d;
}

function drawButton(label, x, y, w, h, hoverScale = 1.05) {
  let hover = rectContains(mouseX, mouseY, x, y, w, h);
  push();
  rectMode(CENTER);
  stroke(255);
  strokeWeight(hover ? 4 : 2);
  fill(hover ? 255 : 0, hover ? 255 : 0, hover ? 255 : 0, hover ? 255 : 0);
  rect(x, y, hover ? w * hoverScale : w, hover ? h * hoverScale : h, 6);
  noStroke();
  fill(hover ? 0 : 255);
  textSize(26);
  text(label, x, y + 9);
  pop();
  return hover;
}

function drawBar(x, y, w, h, ratio, bgColor, fillColor, label) {
  ratio = clampValue(ratio, 0, 1);
  push();
  rectMode(CORNER);
  noStroke();
  fill(bgColor[0], bgColor[1], bgColor[2], bgColor[3] ?? 255);
  rect(x, y, w, h, 3);
  fill(fillColor[0], fillColor[1], fillColor[2], fillColor[3] ?? 255);
  rect(x, y, w * ratio, h, 3);
  if (label) {
    fill(255);
    textAlign(LEFT, CENTER);
    textSize(14);
    text(label, x + 8, y + h / 2);
  }
  pop();
}

function addEffect(x, y, colorArr, count = 12, size = 8, options = {}) {
  // 화려한 전투 이펙트용 공용 입자. 기존 호출도 그대로 호환된다.
  // 파편은 살짝 줄이고, 대신 레이저/충격파는 별도 글로우 이펙트로 강화한다.
  const palette = options.palette || [colorArr, [255, 255, 255], [255, 230, 120]];
  const actualCount = max(1, floor(count * (options.particleScale ?? 0.38)));
  for (let i = 0; i < actualCount; i++) {
    const a = random(TWO_PI);
    const spd = random(options.minSpeed ?? 1.5, options.maxSpeed ?? 8.5);
    const life = random(options.minLife ?? 26, options.maxLife ?? 66);
    const col = palette[floor(random(palette.length))] || colorArr;
    battle.effects.push({
      type: options.type || (random() < 0.28 ? "spark" : "square"),
      x: x + random(-(options.spread ?? 8), options.spread ?? 8),
      y: y + random(-(options.spread ?? 8), options.spread ?? 8),
      vx: cos(a) * spd + (options.vx || 0),
      vy: sin(a) * spd + (options.vy || 0),
      life,
      maxLife: life,
      size: random(size * 0.45, size * 1.45),
      color: col,
      rot: random(TWO_PI),
      spin: random(-0.22, 0.22),
      gravity: options.gravity ?? 0.04,
      glow: options.glow ?? true,
    });
  }
}

function addBurstEffect(x, y, colorArr, options = {}) {
  const count = options.count || 24;
  addEffect(x, y, colorArr, count, options.size || 14, {
    minSpeed: options.minSpeed ?? 2.5,
    maxSpeed: options.maxSpeed ?? 13,
    minLife: options.minLife ?? 34,
    maxLife: options.maxLife ?? 86,
    spread: options.spread ?? 18,
    palette: options.palette || [colorArr, [255, 255, 255], [255, 210, 80]],
    gravity: options.gravity ?? 0.02,
    glow: true,
    particleScale: options.particleScale ?? 0.72,
  });
  const rings = options.rings || 1;
  for (let i = 0; i < rings; i++) {
    battle.effects.push({
      type: "ringFx",
      x, y, vx: 0, vy: 0,
      life: 32 + i * 14,
      maxLife: 32 + i * 14,
      size: (options.ringSize || 70) + i * 48,
      color: colorArr,
      glow: true,
    });
  }
}

function addSlashEffect(x, y, angle, colorArr, options = {}) {
  const len = options.len || 180;
  const life = options.life || 18;
  battle.effects.push({
    type: "slashFx",
    x, y, vx: 0, vy: 0,
    angle,
    life,
    maxLife: life,
    size: len,
    width: options.width || 34,
    color: colorArr,
    glow: true,
  });
  addEffect(x, y, colorArr, options.sparks || 10, options.sparkSize || 9, {
    vx: cos(angle) * 2,
    vy: sin(angle) * 2,
    spread: 26,
    minSpeed: 2,
    maxSpeed: 9,
    palette: [colorArr, [255, 255, 255]],
    particleScale: options.particleScale ?? 0.35,
  });
}

function addBeamFlash(x, y, w, h, angle, colorArr, options = {}) {
  // 레이저 전용 시각 이펙트. 실제 피격 판정은 hazard가 담당한다.
  const life = options.life || 34;
  battle.effects.push({
    type: "beamFx",
    x, y, w, h, angle: angle || 0,
    life, maxLife: life,
    color: colorArr,
    glow: true,
    pulse: options.pulse ?? 1,
    core: options.core ?? true,
    rot: angle || 0,
  });
}

function addLaserCharge(x, y, colorArr, options = {}) {
  const rings = options.rings || 3;
  for (let i = 0; i < rings; i++) {
    battle.effects.push({
      type: "ringFx",
      x, y, vx: 0, vy: 0,
      life: (options.life || 44) + i * 10,
      maxLife: (options.life || 44) + i * 10,
      size: (options.size || 72) + i * 42,
      color: colorArr,
      glow: true,
    });
  }
}

function screenShake(amount = 8, time = 10) {
  battle.shakeAmount = amount;
  battle.shakeTimer = time;
}

function resetPlayerForNewGame() {
  player.worldX = 0;
  player.worldY = 0;
  player.hp = player.maxHp;
  player.stamina = player.maxStamina;
  player.dead = false;
  player.invuln = 0;
  player.rollTime = 0;
  player.rollCooldown = 0;
  player.attack.active = false;
  player.guard = false;
  player.parryWindow = 0;
  player.parryCooldown = 0;
  player.equipped.weapon = "vanguard_halberd";
  player.equipped.shield = "old_kite_shield";

  inventory.items = [
    { id: "butterscotch_pie", name: "버터스카치 파이", type: "heal", amount: 1, heal: 55, desc: "동료가 마지막으로 남긴 파이. HP를 55 회복한다." },
    { id: "soongsil_water", name: "숭실의 샘물", type: "heal", amount: 2, heal: 30, desc: "이름 높은 지역인 숭실의 땅에서 가져온 물. HP를 30 회복한다." },
  ];
  inventory.tools = ["vanguard_halberd", "old_kite_shield"];

  game.currentWorld = 1;
  game.currentStage = 1;
  game.clearedBossIds = [];
  game.defeatedBossCount = 0;
  game.endingSeen = false;
  corridor.currentRoom = null;
}

function worldToScreen(wx, wy) {
  return {
    x: width / 2 + (wx - player.worldX),
    y: height * 0.72 + (wy - player.worldY),
  };
}

function currentWeapon() {
  return WEAPONS[player.equipped.weapon] || WEAPONS.vanguard_halberd;
}

function currentShield() {
  return SHIELDS[player.equipped.shield] || SHIELDS.old_kite_shield;
}

function hasClearedBoss(id) {
  return game.clearedBossIds.includes(id);
}

function markBossCleared(id) {
  if (!game.clearedBossIds.includes(id)) {
    game.clearedBossIds.push(id);
    game.defeatedBossCount = game.clearedBossIds.length;
  }
}
