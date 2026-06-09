// =====================================================
// 09_player.js
// 플레이어 전투 / 무기 / 방패 / 회피 / 패링
// =====================================================

const WEAPONS = {
  vanguard_halberd: {
    id: "vanguard_halberd",
    name: "선봉대의 할버드",
    category: "할버드",
    damage: 14,
    range: 92,
    arc: (55 * Math.PI / 180),
    staminaCost: 12,
    attackSpeed: 0.045,
    desc: "주인공이 본래 사용하던 무기. 베기와 찌르기가 모두 안정적이다.",
    lore: "전멸한 선봉대에서 유일하게 주인의 손에 남은 무기. 마지막 전투를 앞두고 쓰러진 동료들의 이름을 대신 짊어지고 있다.",
  },
  knight_greatsword: {
    id: "knight_greatsword",
    name: "기사의 대검",
    category: "대검",
    damage: 25,
    range: 104,
    arc: (74 * Math.PI / 180),
    staminaCost: 25,
    attackSpeed: 0.027,
    desc: "느리지만 넓게 휘두르는 대검. 한 방의 위력이 높다.",
    lore: "왕을 가장 가까이에서 지켰다던 4명의 기사 중 한 명이 사용하던 대검. 발렌투스는 이 검으로 수많은 야망가들을 쓰러트렸다. 오랜 세월이 지난 지금도 녹슨 흔적은 없다. 왕이 사라졌을 때 평범한 근위병과 왕의 기사는 서로의 무기를 바꾸어 탑을 지키기로 했다.",
  },
  royal_guard_halberd: {
    id: "royal_guard_halberd",
    name: "근위병의 할버드",
    category: "할버드",
    damage: 17,
    range: 118,
    arc: (48 * Math.PI / 180),
    staminaCost: 14,
    attackSpeed: 0.048,
    desc: "긴 사정거리를 가진 안정적인 근위병 지급 무기.",
    lore: "왕실 근위병들에게 지급되는 할버드. 창날과 도끼날을 함께 갖춘, 보잘것 없으면서도 긴 사정거리를 가진 일반적인 무기. 특별히 뛰어난 성능은 없지만 적당한 기량만 있어도 충분히 사용 가능하다.",
  },
  executioner_axe: {
    id: "executioner_axe",
    name: "처형자의 대형 도끼",
    category: "도끼",
    damage: 31,
    range: 92,
    arc: (88 * Math.PI / 180),
    staminaCost: 30,
    attackSpeed: 0.024,
    desc: "매우 느리지만 넓고 강한 도끼. 빈틈이 크다.",
    lore: "양쪽 중 한쪽 날이 부서진 스트라게스의 도끼. 그는 이 도끼로 수많은 처형을 집행했다. 도끼날이 부서진 것은 금안을 가진 한 사형수 때문이라고 전해진다. 그날 예정되어 있던 사형은 끝내 집행되지 않았다.",
  },
  commander_lance: {
    id: "commander_lance",
    name: "지휘관의 군창",
    category: "창",
    damage: 19,
    range: 138,
    arc: (24 * Math.PI / 180),
    staminaCost: 16,
    attackSpeed: 0.049,
    desc: "사정거리가 매우 긴 찌르기 무기. 각도 조절이 중요하다.",
    lore: "기병들이 돌격할 때 사용하던 기다란 원뿔 형태의 창. 손잡이에 찢어진 왕국의 깃발이 묶여 있다. 마크로는 한때 이름 높은 기병이었고, 왕에게 인정받아 4기사가 되었다. 그러나 왕이 사라진 날, 그의 손에 들어온 것은 금관이 아닌 족쇄였다.",
  },
  wolf_blade: {
    id: "wolf_blade",
    name: "보메흔의 늑대검",
    category: "곡검",
    damage: 16,
    range: 82,
    arc: (68 * Math.PI / 180),
    staminaCost: 11,
    attackSpeed: 0.066,
    desc: "가볍고 빠른 근접 무기. 연속 공격에 좋다.",
    lore: "늑대기사 보메흔이 사냥감의 숨을 끊을 때 쓰던 검. 검날보다 검을 쥔 손이 먼저 달려드는 듯한 흔적이 남아 있다.",
  },
  volonte_straight_sword: {
    id: "volonte_straight_sword",
    name: "보롱테의 직검",
    category: "직검",
    damage: 18,
    range: 86,
    arc: (62 * Math.PI / 180),
    staminaCost: 10,
    attackSpeed: 0.072,
    desc: "날렵한 연속 공격에 특화된 직검. 체감 속도가 빠르다.",
    lore: "왕의 4기사 중 한 명인 맹세의 기사 보롱테가 사용하던 직검. 손잡이에 색이 바래지 않는 푸른 보석이 박혀 있다. 그녀는 노력만 한다면 누구나 뛰어나고 좋은 사람이 될 수 있다고 믿었다. 그녀의 검에 그렇게 적혀 있다.",
  },
  mimas_greatsword: {
    id: "mimas_greatsword",
    name: "미마스의 대검",
    category: "특대검",
    damage: 42,
    range: 112,
    arc: (82 * Math.PI / 180),
    staminaCost: 38,
    attackSpeed: 0.018,
    desc: "인간의 한계를 넘긴 자만이 다룰 수 있을 만큼 무거운 특대검.",
    lore: "불굴의 기사 미마스가 사용하던, 마력이 담긴 대검. 관리된 흔적이 없어 매우 거칠고 녹슬었으나, 비대한 크기와 파괴적인 위력을 가져 인간의 한계를 넘긴 자만이 휘두를 수 있다. 미마스는 멸망한 거인족의 몇 안 되는 후예였다.",
  },

  // 이전 저장 파일 호환용 ID
  grey_oath_sword: {
    id: "grey_oath_sword", name: "기사의 대검", category: "대검", damage: 25, range: 104,
    arc: (74 * Math.PI / 180), staminaCost: 25, attackSpeed: 0.027,
    desc: "이전 버전 호환 장비. 현재는 기사의 대검과 같은 성능이다.", lore: "오래된 저장 데이터를 위한 장비 ID다."
  },
  sentinel_greatsword: {
    id: "sentinel_greatsword", name: "기사의 대검", category: "대검", damage: 25, range: 104,
    arc: (74 * Math.PI / 180), staminaCost: 25, attackSpeed: 0.027,
    desc: "이전 버전 호환 장비. 현재는 기사의 대검과 같은 성능이다.", lore: "오래된 저장 데이터를 위한 장비 ID다."
  },
  rust_spear: {
    id: "rust_spear", name: "지휘관의 군창", category: "창", damage: 19, range: 138,
    arc: (24 * Math.PI / 180), staminaCost: 16, attackSpeed: 0.049,
    desc: "이전 버전 호환 장비.", lore: "오래된 저장 데이터를 위한 장비 ID다."
  },
  ironbreaker_axe: {
    id: "ironbreaker_axe", name: "처형자의 대형 도끼", category: "도끼", damage: 31, range: 92,
    arc: (88 * Math.PI / 180), staminaCost: 30, attackSpeed: 0.024,
    desc: "이전 버전 호환 장비.", lore: "오래된 저장 데이터를 위한 장비 ID다."
  },
  chapel_rapier: {
    id: "chapel_rapier", name: "보롱테의 직검", category: "직검", damage: 18, range: 86,
    arc: (62 * Math.PI / 180), staminaCost: 10, attackSpeed: 0.072,
    desc: "이전 버전 호환 장비.", lore: "오래된 저장 데이터를 위한 장비 ID다."
  },
  oath_hammer: {
    id: "oath_hammer", name: "미마스의 대검", category: "특대검", damage: 42, range: 112,
    arc: (82 * Math.PI / 180), staminaCost: 38, attackSpeed: 0.018,
    desc: "이전 버전 호환 장비.", lore: "오래된 저장 데이터를 위한 장비 ID다."
  },
  crown_halberd: {
    id: "crown_halberd", name: "근위병의 할버드", category: "할버드", damage: 17, range: 118,
    arc: (48 * Math.PI / 180), staminaCost: 14, attackSpeed: 0.048,
    desc: "이전 버전 호환 장비.", lore: "오래된 저장 데이터를 위한 장비 ID다."
  },
};

const SHIELDS = {
  old_kite_shield: {
    id: "old_kite_shield",
    name: "낡은 카이트 실드",
    category: "일반 방패",
    guardRate: 0.45,
    staminaDrain: 0.35,
    parry: false,
    desc: "기본 방패. 피해를 줄이지만 패링은 불가능하다.",
    lore: "이름 없는 선봉대원이 남긴 방패. 흠집마다 동료를 대신 막아낸 흔적이 있다.",
  },
  buckler_of_echo: {
    id: "buckler_of_echo",
    name: "잔향의 소형 방패",
    category: "소형 방패",
    guardRate: 0.25,
    staminaDrain: 0.25,
    parry: true,
    parryFrames: 12,
    desc: "가드 시작 순간에 공격을 튕겨낼 수 있다.",
    lore: "베르카의 방패 조각으로 만든 버클러. 정확한 순간에 들면 지나간 전투의 잔향이 공격을 밀어낸다.",
  },
  tower_shield: {
    id: "tower_shield",
    name: "근위대 대방패",
    category: "대방패",
    guardRate: 0.7,
    staminaDrain: 0.55,
    parry: false,
    desc: "무겁지만 피해 감소량이 높다.",
    lore: "철쇄 근위대가 왕의 행렬 앞에 세우던 대방패. 한 사람보다 문 하나에 가까운 물건이다.",
  },
};

function updateBattlePlayer() {
  player.facing = atan2(mouseY - player.y, mouseX - player.x);

  if (player.stunTimer && player.stunTimer > 0) {
    player.stunTimer--;
  }
  if (player.bleedTimer && player.bleedTimer > 0) {
    player.bleedTimer--;
    if (player.bleedTimer % 30 === 0) {
      if (game.adminMode) {
        player.bleedTimer = 0;
        battle.texts.push({ text: "ADMIN 보호", x: player.x, y: player.y - 38, life: 24 });
      } else {
        player.hp = max(0, player.hp - 3);
        battle.texts.push({ text: "출혈", x: player.x, y: player.y - 38, life: 24 });
        addEffect(player.x, player.y, [180, 20, 35], 3, 5, { particleScale: 0.18, maxLife: 18 });
        if (player.hp <= 0) startDeathSequence();
      }
    }
  }

  if (player.invuln > 0) player.invuln--;
  if (player.attack.cooldown > 0) player.attack.cooldown--;
  if (player.rollCooldown > 0) player.rollCooldown--;
  if (player.parryCooldown > 0) player.parryCooldown--;
  if (player.parryWindow > 0) player.parryWindow--;

  if (player.stunTimer && player.stunTimer > 0) {
    player.guard = false;
    player.attack.active = false;
    recoverStamina();
    player.x = clampValue(player.x, battle.field.left + player.size / 2, battle.field.right - player.size / 2);
    player.y = clampValue(player.y, battle.field.top + player.size / 2, battle.field.bottom - player.size / 2);
    return;
  }

  updateGuard();
  updateRollOrMove();
  updatePlayerAttack();
  recoverStamina();

  player.x = clampValue(player.x, battle.field.left + player.size / 2, battle.field.right - player.size / 2);
  player.y = clampValue(player.y, battle.field.top + player.size / 2, battle.field.bottom - player.size / 2);
}

function updateGuard() {
  let shield = currentShield();
  let canGuard = player.rollTime <= 0 && !player.attack.active && player.stamina > 0;
  player.guard = keyIsDown(KEY.F) && canGuard;

  if (player.guard) {
    player.stamina = max(0, player.stamina - shield.staminaDrain);
    if (player.stamina <= 0) player.guard = false;
  }
}

function tryStartParry() {
  let shield = currentShield();
  if (!shield.parry || player.parryCooldown > 0 || player.stamina < 12) return;
  player.parryWindow = shield.parryFrames || 10;
  player.parryCooldown = 44;
  player.stamina -= 12;
  addEffect(player.x, player.y, [180, 220, 255], 6, 8);
}

function updateRollOrMove() {
  if (player.rollTime > 0) {
    player.x += player.rollVX;
    player.y += player.rollVY;
    player.rollTime--;
    player.invuln = max(player.invuln, 2);

    // 대쉬 중 잔상과 흰 파편. 너무 빠르게 지나가도 모션이 읽히게 한다.
    battle.effects.push({
      type: "afterImage",
      x: player.x,
      y: player.y,
      vx: -player.rollVX * 0.08,
      vy: -player.rollVY * 0.08,
      life: 18,
      maxLife: 18,
      size: player.size + 10,
      color: [255, 255, 255],
      angle: player.facing,
      glow: true,
    });
    if (frameCount % 4 === 0) {
      addEffect(player.x, player.y, [210, 235, 255], 3, 6, {
        vx: -player.rollVX * 0.15,
        vy: -player.rollVY * 0.15,
        spread: 16,
        minSpeed: 1,
        maxSpeed: 5,
        palette: [[210,235,255], [255,255,255], [130,190,255]],
      });
    }
    return;
  }

  let vx = 0;
  let vy = 0;
  const dirMul = battle.ruleReverseTimer > 0 ? -1 : 1;
  if (keyIsDown(KEY.W)) vy -= player.moveSpeed * dirMul;
  if (keyIsDown(KEY.S)) vy += player.moveSpeed * dirMul;
  if (keyIsDown(KEY.A)) vx -= player.moveSpeed * dirMul;
  if (keyIsDown(KEY.D)) vx += player.moveSpeed * dirMul;
  if (vx !== 0 && vy !== 0) {
    vx *= 0.707;
    vy *= 0.707;
  }

  player.x += vx;
  player.y += vy;
}

function tryRoll() {
  if (player.rollCooldown > 0 || player.stamina < 25 || player.rollTime > 0) return;
  playSfx("dash");

  let vx = 0;
  let vy = 0;
  const dirMul = battle.ruleReverseTimer > 0 ? -1 : 1;
  if (keyIsDown(KEY.W)) vy -= 1 * dirMul;
  if (keyIsDown(KEY.S)) vy += 1 * dirMul;
  if (keyIsDown(KEY.A)) vx -= 1 * dirMul;
  if (keyIsDown(KEY.D)) vx += 1 * dirMul;
  if (vx === 0 && vy === 0) {
    vx = cos(player.facing);
    vy = sin(player.facing);
  }

  let len = max(0.001, sqrt(vx * vx + vy * vy));
  vx /= len;
  vy /= len;

  player.rollTime = 18;
  player.rollCooldown = 28;
  player.rollVX = vx * 12;
  player.rollVY = vy * 12;
  player.invuln = 22;
  player.stamina -= 25;
  addBurstEffect(player.x, player.y, [190, 230, 255], {
    count: 18,
    size: 12,
    ringSize: 58,
    rings: 1,
    palette: [[190,230,255], [255,255,255], [120,170,255]],
  });
  screenShake(3, 6);
}

function recoverStamina() {
  if (player.rollTime > 0 || player.guard || player.attack.active) return;
  player.stamina = min(player.maxStamina, player.stamina + 0.65);
}

function tryAttack() {
  if (battle.ruleNoAttackTimer > 0) {
    battle.texts.push({ text: "봉인 중", x: player.x, y: player.y - 42, life: 32 });
    return;
  }
  let weapon = currentWeapon();
  if (player.attack.active || player.attack.cooldown > 0) return;
  if (player.stamina < weapon.staminaCost) return;

  player.stamina -= weapon.staminaCost;
  playSfx("attack");
  player.attack.active = true;
  player.attack.progress = 0;
  player.attack.hitDone = false;

  // 공격 시작 순간의 빛 궤적. 무기 위치가 오른손에 붙어 보이도록 손 위치에서 발생.
  const fx = cos(player.facing);
  const fy = sin(player.facing);
  const rx = -fy;
  const ry = fx;
  addSlashEffect(player.x + fx * 22 + rx * 18, player.y + fy * 22 + ry * 18, player.facing, [255, 235, 170], {
    len: currentWeapon().range * 1.25,
    width: 38,
    sparks: 10,
  });

  if (player.guard) {
    player.attack.type = "stab";
  } else {
    player.attack.combo = (player.attack.combo + 1) % 2;
    player.attack.type = player.attack.combo === 0 ? "swing" : "stab";
  }
}

function updatePlayerAttack() {
  if (!player.attack.active) return;
  let weapon = currentWeapon();
  player.attack.progress += weapon.attackSpeed;

  if (!player.attack.hitDone && player.attack.progress > 0.28 && player.attack.progress < 0.72) {
    tryHitBossWithWeapon();
  }

  if (player.attack.progress >= 1) {
    player.attack.active = false;
    player.attack.progress = 0;
    player.attack.cooldown = 8;
  }
}

function tryHitBossWithWeapon() {
  if (!battle.boss || battle.boss.dead || battle.boss.invulnerable) return;
  let weapon = currentWeapon();
  let b = battle.boss;
  let d = dist(player.x, player.y, b.x, b.y);
  let toBoss = atan2(b.y - player.y, b.x - player.x);
  let arc = player.attack.type === "stab" ? min(weapon.arc, (28 * Math.PI / 180)) : weapon.arc;
  let rangeBonus = player.attack.type === "stab" ? 24 : 0;

  if (d <= weapon.range + rangeBonus + b.size / 2 && abs(angleDiff(toBoss, player.facing)) <= arc) {
    let damage = weapon.damage;
    if (player.attack.type === "stab") damage *= 0.9;
    damageBoss(damage);
    player.attack.hitDone = true;
    addBurstEffect(b.x, b.y, [255, 230, 180], {
      count: 46,
      size: 15,
      ringSize: 72,
      rings: 3,
      palette: [[255,230,180], [255,255,255], [255,120,80]],
    });
    addSlashEffect(b.x, b.y, toBoss, [255, 245, 210], { len: weapon.range * 1.15, width: 46, sparks: 18 });
    screenShake(7, 12);
  }
}

function drawBattlePlayer() {
  drawPlayerShield();
  drawPlayerBody();
  drawPlayerWeapon();
}

function drawPlayerBody() {
  push();
  noStroke();
  if (player.invuln > 0 && frameCount % 4 < 2) fill(255, 180);
  else fill(255);
  rect(player.x, player.y, player.size, player.size, 3);
  pop();
}

function drawPlayerShield() {
  let shield = currentShield();
  push();
  translate(player.x, player.y);
  rotate(player.facing);

  if (player.guard || player.parryWindow > 0) {
    stroke(player.parryWindow > 0 ? color(120, 210, 255) : color(220));
    strokeWeight(5);
    fill(40, 40, 50, 210);
    let sw = shield.category === "대방패" ? 42 : shield.category === "소형 방패" ? 24 : 32;
    let sh = shield.category === "대방패" ? 58 : 42;
    rect(28, 0, sw, sh, 6);
  } else {
    noStroke();
    fill(160, 160, 170, 130);
    rect(-14, 12, 22, 30, 5);
  }
  pop();
}

function drawPlayerWeapon() {
  let weapon = currentWeapon();
  let progress = player.attack.active ? player.attack.progress : 0;
  let extraAngle = 0;
  let extraReach = 0;

  if (player.attack.active) {
    if (player.attack.type === "swing") {
      // 캐릭터 오른손 쪽에서 크게 휘두르는 느낌
      extraAngle = lerp((95 * Math.PI / 180), (-70 * Math.PI / 180), sin(progress * (Math.PI / 2)));
    } else {
      extraReach = sin(progress * Math.PI) * 58;
    }
  }

  let fx = cos(player.facing);
  let fy = sin(player.facing);
  let rx = -fy;
  let ry = fx;
  let handX = player.x + fx * 8 + rx * 18;
  let handY = player.y + fy * 8 + ry * 18;

  push();
  translate(handX, handY);
  rotate(player.facing + extraAngle);

  // 손잡이
  stroke(175);
  strokeWeight(weapon.category === "대검" || weapon.category === "대형도끼" ? 7 : 4);
  let len = weapon.range * 0.88 + extraReach;
  line(-14, 0, len, 0);

  // 날 부분
  noStroke();
  fill(235);
  let bladeH = weapon.category === "할버드" || weapon.category === "왕권무기" ? 38 : weapon.category === "대형도끼" ? 46 : 20;
  rect(len + 10, 0, 24, bladeH, 3);

  // 공격 중 잔상
  if (player.attack.active) {
    noFill();
    for (let i = 0; i < 4; i++) {
      stroke(255, 210, 120, 95 - i * 18);
      strokeWeight(8 - i);
      arc(0, 0, len * (1.15 + i * 0.13), len * (1.15 + i * 0.13), -0.62, 0.62);
    }
    stroke(255, 255, 255, 160);
    strokeWeight(2);
    arc(0, 0, len * 1.58, len * 1.58, -0.45, 0.45);
  }
  pop();
}

function damagePlayer(amount, source = null) {
  if (game.adminMode) {
    player.hp = player.maxHp;
    player.invuln = max(player.invuln || 0, 12);
    player.stunTimer = 0;
    player.bleedTimer = 0;
    battle.texts.push({ text: "ADMIN 보호", x: player.x, y: player.y - 44, life: 24 });
    return false;
  }
  if (player.invuln > 0 || player.dead) return false;

  if (player.parryWindow > 0 && source && source.parryable) {
    parrySuccess(source);
    return false;
  }

  if (player.guard) {
    let shield = currentShield();
    let blocked = amount * shield.guardRate;
    amount -= blocked;
    player.stamina = max(0, player.stamina - amount * 0.7);
    addEffect(player.x, player.y, [180, 180, 220], 7, 7);
    playSfx("guard_block");
  }

  player.hp -= amount;
  player.invuln = 24;
  if (source && source.stunDuration) {
    player.stunTimer = max(player.stunTimer || 0, source.stunDuration);
    battle.texts.push({ text: "STUN", x: player.x, y: player.y - 48, life: 42 });
  }
  if (source && source.bleedDuration) {
    player.bleedTimer = max(player.bleedTimer || 0, source.bleedDuration);
    battle.texts.push({ text: "BLEED", x: player.x, y: player.y - 48, life: 42 });
  }
  if (source && (source.knockX || source.knockY)) {
    player.x += source.knockX || 0;
    player.y += source.knockY || 0;
  }
  screenShake(7, 10);
  addEffect(player.x, player.y, [255, 80, 80], 12, 8);

  if (player.hp <= 0) {
    player.hp = 0;
    playSfx("gameover");
    startDeathSequence();
  }
  return true;
}

function parrySuccess(source) {
  player.parryWindow = 0;
  player.invuln = 18;
  addEffect(player.x, player.y, [100, 230, 255], 28, 12);
  screenShake(12, 14);
  playSfx("parry");

  if (source) source.dead = true;
  if (battle.boss) {
    battle.boss.stun = 75;
    damageBoss(8);
    battle.texts.push({ text: "PARRY", x: player.x, y: player.y - 40, life: 45 });
  }
}
