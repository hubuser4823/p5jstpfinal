// =====================================================
// 12_combat.js
// 보스 전투 / 패턴 / 필드 / 승패 연출
// =====================================================

function startBattle(bossId) {
  let data = BOSSES[bossId];
  battle.active = true;
  battle.bossId = bossId;
  battle.phase = 1;
  battle.timer = 0;
  battle.patternTimer = 80;
  battle.currentPattern = null;
  battle.projectiles = [];
  battle.hazards = [];
  battle.effects = [];
  battle.texts = [];
  battle.skillBanner = null;
  battle.victoryTimer = 0;
  battle.deathTimer = 0;
  battle.targetField = null;
  battle.fieldLockTimer = 0;
  battle.ruleReverseTimer = 0;
  battle.ruleDarkTimer = 0;
  battle.ruleNoAttackTimer = 0;
  battle.ruleSafeX = null;
  resetBattleField();

  player.x = width / 2;
  player.y = battle.field.bottom - 70;
  player.hp = max(1, player.hp);
  player.stamina = player.maxStamina;
  player.invuln = 40;
  player.dead = false;

  battle.boss = {
    ...data,
    hp: data.maxHp,
    x: width / 2,
    y: battle.field.top + 120,
    vx: 0,
    vy: 0,
    stun: 0,
    dead: false,
    invulnerable: false,
    outsideTimer: 0,
    attackContact: false,
    dashTimer: 0,
    dashVX: 0,
    dashVY: 0,
    weaponAngle: 0,
    weaponTimer: 0,
    weaponKind: data.weaponKind || "sword",
    damageBuffTimer: 0,
    defenseBuffTimer: 0,
    resolveBuffTimer: 0,
    bleedTimer: 0,
  };

  screen = SCREEN.BATTLE;
}

function resetBattleField() {
  battle.field = {
    left: BATTLE_BASE_FIELD.marginX,
    right: width - BATTLE_BASE_FIELD.marginX,
    top: BATTLE_BASE_FIELD.marginY,
    bottom: height - BATTLE_BASE_FIELD.marginY - 60,
  };
}

function drawBattleBackgroundOnly() {
  let world = battle.boss?.world || game.currentWorld;
  let theme = WORLD_THEME[world];
  background(0);
  noFill();
  stroke(theme.accent[0], theme.accent[1], theme.accent[2], 40);
  for (let i = 0; i < 12; i++) {
    rect(width / 2, height / 2, width - 80 - i * 35, height - 80 - i * 24);
  }
}


function drawBattleFrozen() {
  drawBattleBackgroundOnly();
  drawBattleField();
  drawHazards();
  drawBoss();
  drawBattlePlayer();
  drawEffects();
  drawFloatingTexts();
  drawBattleRuleOverlay();
  drawBattleHUD();
  drawBossSkillBanner();
}

function drawBattleScreen() {
  drawBattleBackgroundOnly();

  let sx = 0;
  let sy = 0;
  if (battle.shakeTimer > 0) {
    sx = random(-battle.shakeAmount, battle.shakeAmount);
    sy = random(-battle.shakeAmount, battle.shakeAmount);
    battle.shakeTimer--;
  }

  push();
  translate(sx, sy);
  updateBattleRules();
  updateBattleField();
  drawBattleField();
  updateBattlePlayer();
  updateBoss();
  updateHazards();
  updateEffects();
  drawHazards();
  drawBoss();
  drawBattlePlayer();
  drawEffects();
  drawFloatingTexts();
  pop();

  updateBossSkillBanner();
  drawBattleHUD();
  drawBossSkillBanner();
}

function updateBattleRules() {
  if (battle.ruleReverseTimer > 0) battle.ruleReverseTimer--;
  if (battle.ruleDarkTimer > 0) battle.ruleDarkTimer--;
  if (battle.ruleNoAttackTimer > 0) battle.ruleNoAttackTimer--;
  if (battle.ruleSafeX !== null) {
    battle.ruleSafeX += sin(game.frame * 0.04) * 1.8;
    battle.ruleSafeX = clampValue(battle.ruleSafeX, battle.field.left + 75, battle.field.right - 75);
  }
}

function drawBattleRuleOverlay() {
  if (battle.ruleReverseTimer > 0) {
    fill(255, 80, 80, 30 + 20 * sin(game.frame * 0.2));
    noStroke();
    rect(width / 2, height / 2, width, height);
    fill(255, 190, 190);
    textAlign(CENTER, CENTER);
    textSize(18);
    text('명령 반전: WASD가 거꾸로 먹힌다', width / 2, battle.field.top - 24);
  }
  if (battle.ruleDarkTimer > 0) {
    noStroke();
    fill(0, 210);
    rect(width / 2, height / 2, width, height);
    erase();
    circle(player.x, player.y, 230 + sin(game.frame * 0.1) * 18);
    noErase();
    fill(190);
    textAlign(CENTER, CENTER);
    textSize(16);
    text('등불 밖은 보이지 않는다', width / 2, battle.field.top - 24);
  }
  if (battle.ruleNoAttackTimer > 0) {
    fill(245, 220, 90);
    textAlign(CENTER, CENTER);
    textSize(16);
    text('왕명: 공격 봉인', width / 2, battle.field.top - 48);
  }
  if (battle.ruleSafeX !== null) {
    noFill();
    stroke(120, 255, 180, 120);
    strokeWeight(3);
    rect(battle.ruleSafeX, (battle.field.top + battle.field.bottom) / 2, 120, battle.field.bottom - battle.field.top, 6);
  }
}

function updateBattleField() {
  if (battle.fieldLockTimer > 0) {
    battle.fieldLockTimer--;
    if (battle.targetField) {
      battle.field.left = lerp(battle.field.left, battle.targetField.left, 0.08);
      battle.field.right = lerp(battle.field.right, battle.targetField.right, 0.08);
      battle.field.top = lerp(battle.field.top, battle.targetField.top, 0.08);
      battle.field.bottom = lerp(battle.field.bottom, battle.targetField.bottom, 0.08);
    }
  } else if (battle.targetField) {
    battle.targetField = null;
  } else {
    let normal = {
      left: BATTLE_BASE_FIELD.marginX,
      right: width - BATTLE_BASE_FIELD.marginX,
      top: BATTLE_BASE_FIELD.marginY,
      bottom: height - BATTLE_BASE_FIELD.marginY - 60,
    };
    battle.field.left = lerp(battle.field.left, normal.left, 0.04);
    battle.field.right = lerp(battle.field.right, normal.right, 0.04);
    battle.field.top = lerp(battle.field.top, normal.top, 0.04);
    battle.field.bottom = lerp(battle.field.bottom, normal.bottom, 0.04);
  }
}

function drawBattleField() {
  stroke(255);
  strokeWeight(6);
  fill(0);
  rectMode(CORNER);
  rect(battle.field.left, battle.field.top, battle.field.right - battle.field.left, battle.field.bottom - battle.field.top);
  rectMode(CENTER);
}

function updateBoss() {
  let b = battle.boss;
  if (!b || b.dead) return;

  battle.timer++;
  b.attackContact = false;
  if (b.damageBuffTimer > 0) b.damageBuffTimer--;
  if (b.defenseBuffTimer > 0) b.defenseBuffTimer--;
  if (b.resolveBuffTimer > 0) b.resolveBuffTimer--;

  if (b.hp <= b.maxHp * 0.5 && battle.phase === 1) {
    battle.phase = 2;
    battle.texts.push({ text: "PHASE 2", x: width / 2, y: height / 2, life: 90 });
    // 미마스의 광폭화/불굴 계열은 함성2 효과음을 사용한다.
    if (b.id === "w4_final") playSfx("roar2");
    screenShake(10, 18);
  }

  if (b.stun > 0) {
    b.stun--;
    return;
  }

  if (b.outsideTimer > 0) {
    b.outsideTimer--;
    b.invulnerable = true;
    if (b.outsideTimer <= 0) {
      b.invulnerable = false;
      b.x = width / 2;
      b.y = battle.field.top + 120;
    }
  }

  updateBossMovement();
  updateBossPatternScheduler();
  checkBossContactDamage();
}

function updateBossMovement() {
  let b = battle.boss;
  if (b.dashTimer > 0) {
    b.dashTimer--;
    b.attackContact = true;
    b.x += b.dashVX;
    b.y += b.dashVY;
    b.x = clampValue(b.x, battle.field.left + b.size / 2, battle.field.right - b.size / 2);
    b.y = clampValue(b.y, battle.field.top + b.size / 2, battle.field.bottom - b.size / 2);
    if (b.dashTimer <= 0) { b.dashVX = 0; b.dashVY = 0; screenShake(5, 10); }
    return;
  }
  if (!b.moving || b.invulnerable) return;

  let dx = player.x - b.x;
  let dy = player.y - b.y;
  let len = max(1, sqrt(dx * dx + dy * dy));
  let speed = battle.phase === 2 ? 1.55 : 1.15;

  b.vx = lerp(b.vx, (dx / len) * speed, 0.03);
  b.vy = lerp(b.vy, (dy / len) * speed, 0.03);
  b.x += b.vx;
  b.y += b.vy;

  b.x = clampValue(b.x, battle.field.left + b.size / 2, battle.field.right - b.size / 2);
  b.y = clampValue(b.y, battle.field.top + b.size / 2, battle.field.bottom - b.size / 2);
}

function updateBossPatternScheduler() {
  battle.patternTimer--;
  if (battle.patternTimer > 0) return;

  let patterns = (battle.boss.patterns || []).filter(isBossPatternUnlocked);
  if (patterns.length === 0) patterns = battle.boss.patterns || [];
  let pattern = random(patterns);
  battle.currentPattern = pattern;
  showBossSkillBanner(pattern);
  playBossPatternSfx(pattern);
  useBossPattern(pattern);
  battle.patternTimer = random(115, 170) - battle.phase * 12;
}

function playBossPatternSfx(pattern) {
  // 보스 패턴 효과음 묶음 규칙.
  // - 휘두르기 계열: 보스 전용 휘두르기 소리
  // - 돌진 계열: 돌진 소리
  // - 폭풍 부르기: 전용 소리
  // - 기존 전용 효과음(땅울림/레이저/봉인/층 이동 등)은 유지
  switch (pattern) {
    // 휘두르기 / 베기 / 찌르기 계열
    case "valentusSpin":
    case "bossWeaponSwing":
    case "swordWave":
    case "dismountThrust":
      playSfx("boss_swing");
      break;

    // 돌진 / 급습 계열
    case "executionMassacre":
    case "telegraphDash":
    case "wolfBiteBleed":
    case "fourKnightResolve":
      playSfx("rush");
      break;

    case "phantomCharge":
      // 환영 소환 느낌의 함성과 실제 돌진 소리를 함께 사용한다.
      playSfx("roar");
      playSfx("rush", 180);
      break;

    // 함성 / 광폭화 계열
    case "battleCry":
      playSfx("roar");
      break;
    case "kingShout":
      playSfx("roar2");
      playSfx("slam", 900);
      break;
    case "mimasMemory":
      playSfx("roar2");
      break;

    // 내려찍기 / 도약 착지 계열
    case "groundSlam":
    case "jumpSlam":
      playSfx("slam", 650);
      break;
    case "brenusDoubleSlam":
      playSfx("slam", 650);
      playSfx("slam", 1800);
      break;
    case "wolfLeap":
    case "salvationLeap":
      playSfx("slam", 560);
      break;

    // 전용 패턴음
    case "tremorLine":
      playSfx("tremor", 520);
      break;
    case "stormCall":
      playSfx("storm_call");
      break;
    case "weaponSeal":
      playSfx("weapon_seal");
      break;
    case "crownBrand":
      playSfx("weapon_seal");
      break;
    case "homingOrbSummon":
      playSfx("projectile");
      break;

    // 레이저 계열
    case "crownBeams":
      playSfx("laser_chargezap");
      break;
    case "radialLaser":
      if (battle.boss && battle.boss.id === "w4_final") playSfx("laser_cannon");
      else playSfx("laser_03");
      break;
    case "royalGaze":
      playSfx("laser_charge");
      setTimeout(() => stopSfx("laser_charge"), 1950);
      playSfx("laser_03", 2000);
      break;
    case "thronePortals":
      playSfx("laser_charge");
      setTimeout(() => stopSfx("laser_charge"), 950);
      playSfx("laser_cannon", 1000);
      break;
    case "edgeLaserCross":
    case "rotatingHunterLaser":
      playSfx("laser_03");
      break;
  }
}

function isBossPatternUnlocked(pattern) {
  const b = battle.boss;
  if (!b) return true;
  const hpRate = b.hp / b.maxHp;

  // 4세계 고급 패턴은 체력 조건을 걸어 체감 페이즈가 보이게 한다.
  if (pattern === "royalGaze") {
    if (b.id === "w4_mid") return hpRate <= 0.70;
    if (b.id === "w4_final") return hpRate <= 0.35;
  }
  if (pattern === "thronePortals") {
    if (b.id === "w4_mid") return hpRate <= 0.50;
    if (b.id === "w4_final") return hpRate <= 0.20;
  }
  if (pattern === "crownBrand") {
    return b.id === "w4_final" && hpRate <= 0.15;
  }
  return true;
}


const BOSS_SKILL_LABELS = {
  slowChase: "회색 추격",
  fanKnives: "부채칼 산개",
  lineSweep: "직선 소거",
  telegraphDash: "관통 돌진",
  groundSlam: "대지 파쇄",
  crossLines: "십자 처형선",
  spearRain: "투창의 비",
  movingMine: "떠도는 지뢰",
  chainBox: "철쇄 봉쇄",
  burningFloor: "불타는 바닥",
  orbRing: "원형 탄막",
  silenceZones: "침묵의 성역",
  confessionWalls: "고해의 벽",
  selfWoundTrial: "대가의 시련",
  boxCrush: "전장 압축",
  outsideLaw: "규칙 밖의 탄환",
  crownBeams: "왕관 광휘",
  systemBreak: "시스템 파열",
  mirrorCut: "거울 베기",
  spiralOrbit: "회전 궤도",
  sawCorridor: "톱니 회랑",
  delayedEcho: "잔향 추적",
  royalCheckmate: "왕의 체크메이트",
  memoryGraves: "동료의 묘표",
  rustGear: "녹슨 톱니",
  scriptureRain: "기록의 비",
  reverseCommand: "왕명: 거꾸로 걸어라",
  falseSafeZone: "거짓 안전지대",
  darkLantern: "꺼진 등불",
  taxCollector: "스태미나 징수",
  movingExit: "움직이는 출구",
  weaponSeal: "무기 봉인",
  kingOrder: "왕명 선포",
  jumpSlam: "도약 내려찍기",
  radialLaser: "사방 광휘 난사",
  meteorRain: "메테오 낙하",
  bossWeaponSwing: "무기 휘두르기",
  swordWave: "검기 방출",
  rotatingHunterLaser: "추적 회전 레이저",
  edgeLaserCross: "외곽 격자 압박",
  gasterCircle: "외곽 포문 개방",
  valentusSpin: "회전 베기",
  battleCry: "전장의 함성",
  brenusDoubleSlam: "연속 내리치기",
  tremorLine: "땅울림",
  executionMassacre: "처형자의 학살",
  phantomCharge: "환영 돌진",
  dismountThrust: "낙마 찌르기",
  wolfLeap: "늑대의 도약",
  wolfBiteBleed: "늑대의 습격",
  fourKnightResolve: "4기사의 결의",
  salvationLeap: "구세의 도약",
  stormCall: "폭풍 부르기",
  kingShout: "왕의 외침",
  mimasMemory: "4기사의 기억",
  homingOrbSummon: "추적 영탄 소환",
};

function showBossSkillBanner(pattern) {
  if (!battle.boss) return;
  const skillName = (battle.boss && battle.boss.skillNames && battle.boss.skillNames[pattern]) || BOSS_SKILL_LABELS[pattern] || pattern || "알 수 없는 패턴";
  const boss = battle.boss;
  battle.skillBanner = {
    bossTitle: boss.title || "BOSS",
    bossName: boss.name || "이름 없는 보스",
    skillName,
    color: boss.color || [255, 255, 255],
    timer: 0,
    life: 118,
    maxLife: 118,
  };
  screenShake(1.4, 6);
  battle.texts.push({ text: skillName, x: width / 2, y: battle.field.top + 42, life: 58 });
}

function updateBossSkillBanner() {
  if (!battle.skillBanner) return;
  battle.skillBanner.timer++;
  battle.skillBanner.life--;
  if (battle.skillBanner.life <= 0) battle.skillBanner = null;
}

function drawBossSkillBanner() {
  const banner = battle.skillBanner;
  if (!banner) return;

  const c = banner.color || [255, 255, 255];
  const age = banner.timer || 0;
  const remain = clampValue(banner.life / banner.maxLife, 0, 1);
  const intro = clampValue(age / 18, 0, 1);
  const outro = clampValue(banner.life / 22, 0, 1);
  const alpha = 255 * min(intro, outro);
  const slide = (1 - intro) * -180;
  const pulse = sin(game.frame * 0.18) * 1.1;

  push();
  resetMatrix();
  rectMode(CORNER);
  textAlign(LEFT, CENTER);

  const panelW = min(620, width * 0.56);
  const panelH = 108;
  const x = 26 + slide;
  const y = height * 0.18;

  drawingContext.shadowBlur = 28;
  drawingContext.shadowColor = `rgba(${c[0]},${c[1]},${c[2]},0.55)`;

  noStroke();
  fill(0, 225 * alpha / 255);
  rect(x, y, panelW, panelH, 12);

  fill(c[0], c[1], c[2], 62 * alpha / 255);
  rect(x, y, panelW * (0.35 + 0.65 * remain), panelH, 12);

  fill(c[0], c[1], c[2], 230 * alpha / 255);
  rect(x, y, 9, panelH, 6);

  // 보스 초상화 느낌의 사이드 박스
  fill(c[0], c[1], c[2], 60 * alpha / 255);
  stroke(255, 185 * alpha / 255);
  strokeWeight(2);
  rect(x + 22, y + 18, 70, 70, 10);
  noStroke();
  fill(c[0], c[1], c[2], 210 * alpha / 255);
  rect(x + 43, y + 34, 28, 28, 5);
  fill(255, 210 * alpha / 255);
  rect(x + 50, y + 41, 14, 14, 3);

  drawingContext.shadowBlur = 0;

  fill(210, 215 * alpha / 255);
  textSize(15);
  text(banner.bossTitle, x + 112, y + 24);

  fill(255, 240 * alpha / 255);
  textSize(22);
  text(banner.bossName, x + 112, y + 51);

  fill(255, 235, 170, 255 * alpha / 255);
  textSize(33 + pulse);
  textAlign(LEFT, CENTER);
  text(`『 ${banner.skillName} 』`, x + 112, y + 86);

  // 화면 상단 중앙에도 아주 짧게 큰 스킬명 잔광
  const bigAlpha = alpha * clampValue((70 - age) / 50, 0, 1);
  if (bigAlpha > 0) {
    textAlign(CENTER, CENTER);
    drawingContext.shadowBlur = 38;
    drawingContext.shadowColor = `rgba(${c[0]},${c[1]},${c[2]},0.75)`;
    fill(c[0], c[1], c[2], 34 * bigAlpha / 255);
    textSize(58 + sin(game.frame * 0.16) * 0.8);
    text(banner.skillName, width / 2, battle.field.top + 90);
    drawingContext.shadowBlur = 0;
  }

  pop();
}

function useBossPattern(pattern) {
  switch (pattern) {
    case "slowChase": patternSlowChase(); break;
    case "fanKnives": patternFanKnives(); break;
    case "lineSweep": patternLineSweep(); break;
    case "telegraphDash": patternTelegraphDash(); break;
    case "groundSlam": patternGroundSlam(); break;
    case "crossLines": patternCrossLines(); break;
    case "spearRain": patternSpearRain(); break;
    case "movingMine": patternMovingMine(); break;
    case "chainBox": patternChainBox(); break;
    case "burningFloor": patternBurningFloor(); break;
    case "orbRing": patternOrbRing(); break;
    case "silenceZones": patternSilenceZones(); break;
    case "confessionWalls": patternConfessionWalls(); break;
    case "selfWoundTrial": patternSelfWoundTrial(); break;
    case "boxCrush": patternBoxCrush(); break;
    case "outsideLaw": patternOutsideLaw(); break;
    case "crownBeams": patternCrownBeams(); break;
    case "systemBreak": patternSystemBreak(); break;
    case "mirrorCut": patternMirrorCut(); break;
    case "spiralOrbit": patternSpiralOrbit(); break;
    case "sawCorridor": patternSawCorridor(); break;
    case "delayedEcho": patternDelayedEcho(); break;
    case "royalCheckmate": patternRoyalCheckmate(); break;
    case "memoryGraves": patternMemoryGraves(); break;
    case "rustGear": patternRustGear(); break;
    case "scriptureRain": patternScriptureRain(); break;
    case "reverseCommand": patternReverseCommand(); break;
    case "falseSafeZone": patternFalseSafeZone(); break;
    case "darkLantern": patternDarkLantern(); break;
    case "taxCollector": patternTaxCollector(); break;
    case "movingExit": patternMovingExit(); break;
    case "weaponSeal": patternWeaponSeal(); break;
    case "kingOrder": patternKingOrder(); break;
    case "jumpSlam": patternJumpSlam(); break;
    case "radialLaser": patternRadialLaser(); break;
    case "meteorRain": patternMeteorRain(); break;
    case "bossWeaponSwing": patternBossWeaponSwing(); break;
    case "swordWave": patternSwordWave(); break;
    case "rotatingHunterLaser": patternRotatingHunterLaser(); break;
    case "edgeLaserCross": patternEdgeLaserCross(); break;
    case "gasterCircle": patternGasterCircle(); break;
    case "valentusSpin": patternValentusSpin(); break;
    case "battleCry": patternBattleCry(); break;
    case "brenusDoubleSlam": patternBrenusDoubleSlam(); break;
    case "tremorLine": patternTremorLine(); break;
    case "executionMassacre": patternExecutionMassacre(); break;
    case "phantomCharge": patternPhantomCharge(); break;
    case "dismountThrust": patternDismountThrust(); break;
    case "wolfLeap": patternWolfLeap(); break;
    case "wolfBiteBleed": patternWolfBiteBleed(); break;
    case "fourKnightResolve": patternFourKnightResolve(); break;
    case "salvationLeap": patternSalvationLeap(); break;
    case "stormCall": patternStormCall(); break;
    case "kingShout": patternKingShout(); break;
    case "mimasMemory": patternMimasMemory(); break;
    case "homingOrbSummon": patternHomingOrbSummon(); break;
    case "royalGaze": patternRoyalGaze(); break;
    case "thronePortals": patternThronePortals(); break;
    case "crownBrand": patternCrownBrand(); break;
  }
}

function checkBossContactDamage() {
  let b = battle.boss;
  if (!b.contactDamage) return;
  let touching = rectRectCollide(player.x, player.y, player.size, player.size, b.x, b.y, b.size, b.size);
  if (touching && b.attackContact) {
    damagePlayer(b.contactDamage, { parryable: false });
  }
}

function adminKillBoss() {
  if (!battle.active || !battle.boss || battle.boss.dead) return;
  game.adminMessage = "관리자 처치 발동";
  game.adminMessageTimer = 120;
  battle.boss.invulnerable = false;
  damageBoss(battle.boss.maxHp * 3);
}

function drawBoss() {
  let b = battle.boss;
  if (!b) return;

  push();
  noStroke();
  let alpha = b.invulnerable ? 110 : 255;
  fill(b.color[0], b.color[1], b.color[2], alpha);
  rect(b.x, b.y, b.size, b.size, 8);

  if (b.stun > 0) {
    stroke(120, 230, 255);
    strokeWeight(4);
    noFill();
    rect(b.x, b.y, b.size + 18, b.size + 18, 8);
  }

  drawBossWeaponVisual(b);

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(14);
  text(b.name, b.x, b.y - b.size / 2 - 18);
  pop();
}

function damageBoss(amount) {
  let b = battle.boss;
  if (!b || b.dead || b.invulnerable) return;
  let realAmount = amount;
  if (b.defenseBuffTimer > 0) realAmount *= 0.5;
  b.hp -= realAmount;
  playSfx("boss_hit", 150);
  battle.texts.push({ text: `-${floor(realAmount)}`, x: b.x + random(-20, 20), y: b.y - b.size / 2, life: 35 });

  if (b.hp <= 0) {
    b.hp = 0;
    finishBossBattle();
  }
}

function finishBossBattle() {
  let b = battle.boss;
  if (!b || b.dead) return;
  b.dead = true;
  battle.hazards = [];
  battle.projectiles = [];
  addEffect(b.x, b.y, [255, 240, 180], 36, 15, { particleScale: 0.32, maxLife: 48 });
  screenShake(15, 25);

  markBossCleared(b.id);
  giveBossDrop(b);
  autoSaveAfterBoss();

  setTimeout(() => {
    battle.active = false;
    let after = b.dialogue.after || [];
    startDialog(after, () => {
      if (b.id === "w4_final") {
        startEnding();
      } else if (isWorldFinalBossId(b.id) && game.currentWorld < 4) {
        startWorldTransition(game.currentWorld + 1);
      } else {
        screen = SCREEN.CORRIDOR;
      }
    });
  }, 500);
}

function giveBossDrop(b) {
  if (!b.drop) return;
  for (let t of b.drop.tools || []) addTool(t);
  for (let it of b.drop.items || []) addItem(it);
}

function startDeathSequence() {
  player.dead = true;
  battle.active = false;
  death.timer = 0;
  death.message = "쓰러졌다. 동료들의 이름도 이제 들리지 않는건가.";
  screen = SCREEN.DEATH;
}

function updateDeathScreen() {
  death.timer++;
  background(0);
  fill(180, 0, 0, clampValue(death.timer * 3, 0, 255));
  textAlign(CENTER, CENTER);
  textSize(72);
  text("YOU DIED", width / 2, height / 2 - 60);
  fill(210);
  textSize(22);
  text(death.message, width / 2, height / 2 + 20);
  fill(120);
  textSize(16);
  text("클릭 또는 Enter: 마지막 저장 지점에서 부활", width / 2, height / 2 + 95);
}

function reviveFromSave() {
  if (!loadGame(false)) {
    resetPlayerForNewGame();
    screen = SCREEN.TITLE;
  }
  player.hp = max(1, floor(player.maxHp * 0.7));
  player.stamina = player.maxStamina;
  player.dead = false;
  battle.active = false;
}

function drawBattleHUD() {
  drawBar(24, 24, 240, 22, player.hp / player.maxHp, [50, 15, 15], [230, 40, 40], `HP ${floor(player.hp)}/${player.maxHp}`);
  drawBar(24, 54, 240, 16, player.stamina / player.maxStamina, [25, 40, 25], [75, 220, 95], `ST ${floor(player.stamina)}/${player.maxStamina}`);

  let w = currentWeapon();
  let s = currentShield();
  fill(180);
  noStroke();
  textAlign(LEFT, TOP);
  textSize(13);
  text(`${w.name} / ${s.name}`, 24, 80);

  if (game.adminMode) {
    fill(255, 230, 80);
    textSize(15);
    text("관리자 모드 ON: 체력 무한 / K = 보스 즉시 처치", 24, 104);
  }
  if (game.adminMessageTimer > 0) {
    fill(255, 240, 120);
    textSize(17);
    text(game.adminMessage, 24, game.adminMode ? 128 : 104);
  }

  if (battle.boss) {
    let bw = width * 0.72;
    let x = width / 2 - bw / 2;
    let y = height - 42;
    drawBar(x, y, bw, 24, battle.boss.hp / battle.boss.maxHp, [45, 0, 0], [220, 20, 20], "");
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(16);
    text(`${battle.boss.title}  —  ${battle.boss.name}`, width / 2, y - 18);
  }
}

function updateHazards() {
  for (let h of battle.hazards) {
    if (h.dead) continue;
    h.timer++;
    if (h.timer > h.warning + h.active + (h.after || 0)) h.dead = true;

    if (h.rotateSpeed) h.angle = (h.angle || 0) + h.rotateSpeed;
    if (h.turnTowardPlayer && (!h.turnUntil || h.timer <= h.turnUntil)) {
      const target = atan2(player.y - h.y, player.x - h.x) + (h.aimOffset || 0);
      const diff = angleDiff(target, h.angle || 0);
      h.angle = (h.angle || 0) + clampValue(diff, -(h.turnSpeed || 0.025), h.turnSpeed || 0.025);
    }
    if (h.accelX) h.vx = (h.vx || 0) + h.accelX;
    if (h.accelY) h.vy = (h.vy || 0) + h.accelY;
    if (h.vx) h.x += h.vx;
    if (h.vy) h.y += h.vy;

    if (h.home && isHazardActive(h)) {
      const dx = player.x - h.x;
      const dy = player.y - h.y;
      const len = max(1, sqrt(dx * dx + dy * dy));
      h.vx = lerp(h.vx || 0, (dx / len) * h.home, 0.025);
      h.vy = lerp(h.vy || 0, (dy / len) * h.home, 0.025);
    }

    if (h.followPlayer && h.timer < h.warning) {
      h.x = lerp(h.x, player.x, 0.055);
      h.y = lerp(h.y, player.y, 0.055);
    }

    if (h.pulse) {
      h.r = h.baseR + sin(h.timer * 0.18) * h.pulse;
    }

    // 이동형 탄환/사각 투사체는 실제 판정과 별도로 잔광을 남긴다.
    // 시야를 가리지 않도록 파편은 적게, 글로우와 잔상 위주로 처리.
    if (isHazardActive(h) && (h.vx || h.vy)) {
      const trailEvery = h.trailEvery || (h.splitChild ? 48 : 30);
      if (h.timer % trailEvery === 0) {
        addHazardTrailEffect(h);
      }
    }

    if (h.splitAt && h.timer === h.splitAt && !h.splitDone) {
      h.splitDone = true;
      for (let i = 0; i < h.splitCount; i++) {
        const a = ((Math.PI * 2) / h.splitCount) * i;
        addCircleHazard(h.x, h.y, h.splitSize || 18, 6, 90, h.damage || 12, {
          vx: cos(a) * (h.splitSpeed || 4),
          vy: sin(a) * (h.splitSpeed || 4),
          color: h.color,
          parryable: true,
          once: true,
          splitChild: true,
          trailEvery: 58,
          trailLife: 4,
          trailScale: 0.35,
        });
      }
      addEffect(h.x, h.y, h.color || [255, 255, 255], 2, 5, { particleScale: 0.3, maxLife: 24 });
    }

    if (isHazardActive(h) && hazardHitsPlayer(h)) {
      const didHit = damagePlayer(h.damage || 10, h);
      if (didHit && h.onHit) h.onHit(h);
      if (h.once) h.dead = true;
    }
  }
  battle.hazards = battle.hazards.filter((h) => !h.dead);
}

function isHazardActive(h) {
  return h.timer >= h.warning && h.timer <= h.warning + h.active;
}

function hazardHitsPlayer(h) {
  if (h.type === "circle") return circleRectCollide(h.x, h.y, h.r, player.x, player.y, player.size, player.size);
  if (h.type === "ring") {
    const d = dist(h.x, h.y, player.x, player.y);
    return d >= h.r - (h.thick || 18) && d <= h.r + (h.thick || 18);
  }
  if (h.type === "rect" || h.type === "beam") {
    if (h.angle) return rotatedRectRectCollide(player.x, player.y, player.size, h.x, h.y, h.w, h.h, h.angle);
    return rectRectCollide(player.x, player.y, player.size, player.size, h.x, h.y, h.w, h.h);
  }
  return false;
}

function addHazardTrailEffect(h) {
  const c = h.color || [255, 80, 80];
  if (h.type === "circle") {
    battle.effects.push({
      type: "orbTrailFx",
      x: h.x,
      y: h.y,
      vx: 0,
      vy: 0,
      life: h.trailLife || 5,
      maxLife: h.trailLife || 5,
      size: (h.r || 18) * (h.trailScale || 0.55),
      color: c,
      glow: true,
    });
  } else if (h.type === "rect") {
    battle.effects.push({
      type: "rectTrailFx",
      x: h.x,
      y: h.y,
      vx: 0,
      vy: 0,
      life: h.trailLife || 5,
      maxLife: h.trailLife || 5,
      w: (h.w || 30) * (h.trailScale || 0.45),
      h: (h.h || 30) * (h.trailScale || 0.45),
      angle: h.angle || atan2(h.vy || 0, h.vx || 1),
      color: c,
      glow: true,
    });
  }
}

function drawHazards() {
  for (let h of battle.hazards) {
    let active = isHazardActive(h);
    let charge = clampValue(h.timer / max(1, h.warning), 0, 1);
    const c = h.color || [255, 60, 60];

    push();
    if (h.angle) {
      translate(h.x, h.y);
      rotate(h.angle);
      translate(-h.x, -h.y);
    }

    drawingContext.shadowBlur = active ? 34 : 14 + charge * 24;
    drawingContext.shadowColor = `rgba(${c[0]},${c[1]},${c[2]},${active ? 0.88 : 0.48})`;

    if (!active) {
      noFill();
      stroke(c[0], c[1], c[2], 60 + charge * 175);
      strokeWeight(1 + charge * 7);
    } else {
      noStroke();
      fill(c[0], c[1], c[2], 155 + 80 * sin(h.timer * 0.4));
    }

    if (h.type === "circle") {
      const rr = h.r * (active ? 1 : 0.5 + charge * 0.5);

      if (!active) {
        // 원형탄 경고: 십자 조준선 + 수축 원 + 미세 입자 느낌
        circle(h.x, h.y, rr * 2);
        stroke(255, 40 + charge * 150);
        strokeWeight(1 + charge * 3);
        line(h.x - h.r, h.y, h.x + h.r, h.y);
        line(h.x, h.y - h.r, h.x, h.y + h.r);
        noFill();
        circle(h.x, h.y, h.r * 2.45 * charge);
        stroke(c[0], c[1], c[2], 35 + charge * 120);
        strokeWeight(2);
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4 + h.timer * 0.045;
          const r1 = h.r * (0.72 + charge * 0.25);
          const r2 = h.r * (1.15 + charge * 0.3);
          line(h.x + cos(a) * r1, h.y + sin(a) * r1, h.x + cos(a) * r2, h.y + sin(a) * r2);
        }
      } else {
        // 실제 원형탄: 외곽 글로우, 회전 링, 흰색 코어
        noStroke();
        fill(c[0], c[1], c[2], 42);
        circle(h.x, h.y, h.r * 3.1);
        fill(c[0], c[1], c[2], 112);
        circle(h.x, h.y, h.r * 2.05);
        fill(c[0], c[1], c[2], 210);
        circle(h.x, h.y, h.r * 1.55);
        fill(255, 255, 255, 170);
        circle(h.x, h.y, max(8, h.r * 0.58));

        noFill();
        stroke(255, 255, 255, 85 + 45 * sin(h.timer * 0.45));
        strokeWeight(2);
        arc(h.x, h.y, h.r * 2.55, h.r * 2.55, h.timer * 0.12, h.timer * 0.12 + Math.PI * 0.85);
        stroke(c[0], c[1], c[2], 145);
        strokeWeight(3);
        arc(h.x, h.y, h.r * 2.15, h.r * 2.15, -h.timer * 0.1, -h.timer * 0.1 + Math.PI * 0.65);

        if (h.vx || h.vy) {
          const a = atan2(h.vy || 0, h.vx || 0) + Math.PI;
          stroke(c[0], c[1], c[2], 80);
          strokeWeight(max(3, h.r * 0.22));
          line(h.x + cos(a) * h.r * 0.5, h.y + sin(a) * h.r * 0.5, h.x + cos(a) * h.r * 2.2, h.y + sin(a) * h.r * 2.2);
        }
      }
    } else if (h.type === "ring") {
      noFill();
      stroke(c[0], c[1], c[2], active ? 220 : 70 + charge * 150);
      strokeWeight(active ? h.thick || 18 : 3 + charge * 8);
      circle(h.x, h.y, h.r * 2);
      stroke(255, active ? 70 : 20 + charge * 110);
      strokeWeight(1);
      circle(h.x, h.y, (h.r + 18) * 2);
    } else if (h.type === "beam") {
      rect(h.x, h.y, h.w, h.h, 6);
      if (!active) {
        noFill();
        stroke(c[0], c[1], c[2], 40 + charge * 180);
        strokeWeight(2 + charge * 8);
        rect(h.x, h.y, h.w * (0.92 + charge * 0.08), h.h * (1.4 + charge * 1.2), 8);
        stroke(255, 255, 255, 30 + charge * 150);
        strokeWeight(1 + charge * 3);
        line(h.x - h.w / 2, h.y, h.x + h.w / 2, h.y);
      } else {
        fill(c[0], c[1], c[2], 90);
        rect(h.x, h.y, h.w, h.h * 2.5, 8);
        fill(255, 255, 255, 185);
        rect(h.x, h.y, h.w, max(4, h.h * 0.22), 4);
        stroke(255, 255, 255, 90 + 80 * sin(h.timer * 0.65));
        strokeWeight(2);
        line(h.x - h.w / 2, h.y - h.h * 0.85, h.x + h.w / 2, h.y - h.h * 0.85);
        line(h.x - h.w / 2, h.y + h.h * 0.85, h.x + h.w / 2, h.y + h.h * 0.85);
      }
    } else {
      // 사각 투사체/칼날류: 기존 사각형만 보이던 것을 코어+외곽광+잔상 느낌으로 강화
      const spin = h.timer * 0.1;
      if (!active) {
        noFill();
        stroke(c[0], c[1], c[2], 55 + charge * 160);
        strokeWeight(2 + charge * 5);
        rect(h.x, h.y, h.w, h.h, 5);
        stroke(255, 30 + charge * 140);
        strokeWeight(1 + charge * 3);
        line(h.x - h.w / 2, h.y, h.x + h.w / 2, h.y);
        line(h.x, h.y - h.h / 2, h.x, h.y + h.h / 2);
        stroke(c[0], c[1], c[2], 35 + charge * 90);
        rect(h.x, h.y, h.w * (1.25 + charge * 0.2), h.h * (1.25 + charge * 0.2), 6);
      } else {
        noStroke();
        fill(c[0], c[1], c[2], 62);
        rect(h.x, h.y, h.w * 1.85, h.h * 1.85, 8);
        fill(c[0], c[1], c[2], 178);
        rect(h.x, h.y, h.w, h.h, 4);
        fill(255, 255, 255, 115);
        rect(h.x, h.y, max(4, h.w * 0.44), max(4, h.h * 0.44), 3);
        noFill();
        stroke(255, 255, 255, 105 + 55 * sin(spin * 2.2));
        strokeWeight(2);
        rect(h.x, h.y, h.w * 1.18, h.h * 1.18, 5);

        if (h.vx || h.vy) {
          const a = atan2(h.vy || 0, h.vx || 0) + Math.PI;
          stroke(c[0], c[1], c[2], 90);
          strokeWeight(max(3, min(h.w, h.h) * 0.18));
          line(h.x + cos(a) * 18, h.y + sin(a) * 18, h.x + cos(a) * 90, h.y + sin(a) * 90);
        }
      }
    }
    drawingContext.shadowBlur = 0;
    pop();
  }
}

function updateEffects() {
  for (let e of battle.effects) {
    e.x += e.vx || 0;
    e.y += e.vy || 0;
    if (e.gravity) e.vy += e.gravity;
    if (e.spin) e.rot = (e.rot || 0) + e.spin;
    if (e.type === "afterImage") {
      e.size *= 0.985;
    }
    e.life--;
  }
  battle.effects = battle.effects.filter((e) => e.life > 0);
  if (game.adminMessageTimer > 0) game.adminMessageTimer--;

  for (let t of battle.texts) {
    t.y -= 0.7;
    t.life--;
  }
  battle.texts = battle.texts.filter((t) => t.life > 0);
}

function drawEffects() {
  noStroke();
  for (let e of battle.effects) {
    let ratio = clampValue(e.life / (e.maxLife || 45), 0, 1);
    let a = 245 * ratio;
    const c = e.color || [255, 255, 255];

    push();
    translate(e.x, e.y);
    rotate(e.rot || 0);

    if (e.glow) {
      noStroke();
      fill(c[0], c[1], c[2], a * 0.14);
      circle(0, 0, e.size * (3.6 - ratio));
      fill(c[0], c[1], c[2], a * 0.22);
      circle(0, 0, e.size * (2.2 - ratio * 0.4));
    }

    if (e.type === "orbTrailFx") {
      noFill();
      drawingContext.shadowBlur = 24 * ratio;
      drawingContext.shadowColor = `rgba(${c[0]},${c[1]},${c[2]},${0.45 * ratio})`;
      stroke(c[0], c[1], c[2], a * 0.38);
      strokeWeight(8 * ratio);
      circle(0, 0, e.size * (1.08 + (1 - ratio) * 0.4));
      stroke(255, 255, 255, a * 0.25);
      strokeWeight(2);
      circle(0, 0, e.size * 0.72);
      drawingContext.shadowBlur = 0;
    } else if (e.type === "rectTrailFx") {
      rotate(e.angle || 0);
      rectMode(CENTER);
      noFill();
      drawingContext.shadowBlur = 20 * ratio;
      drawingContext.shadowColor = `rgba(${c[0]},${c[1]},${c[2]},${0.42 * ratio})`;
      stroke(c[0], c[1], c[2], a * 0.36);
      strokeWeight(5 * ratio);
      rect(0, 0, e.w * (1.35 + (1 - ratio) * 0.5), e.h * (1.35 + (1 - ratio) * 0.5), 7);
      stroke(255, 255, 255, a * 0.2);
      strokeWeight(1);
      rect(0, 0, e.w, e.h, 4);
      drawingContext.shadowBlur = 0;
    } else if (e.type === "beamFx") {
      const pulse = 0.72 + 0.28 * sin((e.maxLife - e.life) * 0.55);
      rotate(e.angle || 0);
      rectMode(CENTER);
      drawingContext.shadowBlur = 34 * ratio + 16;
      drawingContext.shadowColor = `rgba(${c[0]},${c[1]},${c[2]},${0.75 * ratio})`;
      noStroke();
      fill(c[0], c[1], c[2], a * 0.13);
      rect(0, 0, e.w * 1.04, e.h * (5.4 - ratio * 2.2) * pulse, 12);
      fill(c[0], c[1], c[2], a * 0.28);
      rect(0, 0, e.w * 1.02, e.h * (2.8 - ratio) * pulse, 9);
      fill(255, 255, 255, a * 0.82);
      rect(0, 0, e.w, max(3, e.h * 0.28) * pulse, 6);
      stroke(255, 255, 255, a * 0.55);
      strokeWeight(2);
      line(-e.w / 2, -e.h * 0.92, e.w / 2, -e.h * 0.92);
      line(-e.w / 2, e.h * 0.92, e.w / 2, e.h * 0.92);
      drawingContext.shadowBlur = 0;
    } else if (e.type === "ringFx") {
      noFill();
      stroke(c[0], c[1], c[2], a);
      strokeWeight(2 + 8 * ratio);
      circle(0, 0, e.size * (1.25 - ratio * 0.25));
      stroke(255, 255, 255, a * 0.5);
      strokeWeight(1);
      circle(0, 0, e.size * 1.14);
    } else if (e.type === "slashFx") {
      noFill();
      rotate(e.angle || 0);
      stroke(c[0], c[1], c[2], a);
      strokeWeight((e.width || 34) * ratio);
      arc(0, 0, e.size, e.size * 0.56, -0.78, 0.78);
      stroke(255, 255, 255, a * 0.8);
      strokeWeight(2);
      arc(0, 0, e.size * 1.05, e.size * 0.6, -0.62, 0.62);
    } else if (e.type === "afterImage") {
      rectMode(CENTER);
      noStroke();
      fill(c[0], c[1], c[2], a * 0.28);
      rect(0, 0, e.size, e.size, 4);
      stroke(c[0], c[1], c[2], a * 0.5);
      strokeWeight(2);
      noFill();
      rect(0, 0, e.size + 8, e.size + 8, 5);
    } else if (e.type === "spark") {
      stroke(c[0], c[1], c[2], a);
      strokeWeight(max(1, e.size * 0.16));
      line(-e.size * 0.9, 0, e.size * 0.9, 0);
      stroke(255, 255, 255, a * 0.65);
      line(0, -e.size * 0.45, 0, e.size * 0.45);
    } else {
      rectMode(CENTER);
      noStroke();
      fill(c[0], c[1], c[2], a);
      rect(0, 0, e.size, e.size, 2);
      fill(255, 255, 255, a * 0.5);
      rect(0, 0, e.size * 0.42, e.size * 0.42, 2);
    }
    pop();
  }
}

function drawFloatingTexts() {
  textAlign(CENTER, CENTER);
  textSize(22);
  for (let t of battle.texts) {
    fill(255, map(t.life, 0, 90, 0, 255));
    text(t.text, t.x, t.y);
  }
}

// -------------------------
// 패턴 생성 함수들
// -------------------------

function addRectHazard(x, y, w, h, warning, active, damage, options = {}) {
  battle.hazards.push({ type: "rect", x, y, w, h, warning, active, damage, timer: 0, parryable: false, ...options });
}

function addBeamHazard(x, y, w, h, warning, active, damage, options = {}) {
  battle.hazards.push({ type: "beam", x, y, w, h, warning, active, damage, timer: 0, parryable: false, ...options });
}

function addCircleHazard(x, y, r, warning, active, damage, options = {}) {
  battle.hazards.push({ type: "circle", x, y, r, baseR: r, warning, active, damage, timer: 0, parryable: false, ...options });
}

function addRingHazard(x, y, r, thick, warning, active, damage, options = {}) {
  battle.hazards.push({ type: "ring", x, y, r, thick, warning, active, damage, timer: 0, parryable: false, ...options });
}

function patternSlowChase() {
  let b = battle.boss;
  b.stun = 18;
  for (let i = 0; i < 2 + battle.phase; i++) {
    addCircleHazard(random(battle.field.left + 40, battle.field.right - 40), random(battle.field.top + 40, battle.field.bottom - 40), 32, 45 + i * 8, 28, 12, { color: [180, 180, 190], parryable: true });
  }
}

function patternFanKnives() {
  let b = battle.boss;
  let base = atan2(player.y - b.y, player.x - b.x);
  let count = battle.phase === 1 ? 5 : 7;
  for (let i = 0; i < count; i++) {
    let a = base + map(i, 0, count - 1, -0.7, 0.7);
    addRectHazard(b.x + cos(a) * 55, b.y + sin(a) * 55, 18, 58, 34, 80, 13, {
      vx: cos(a) * 5,
      vy: sin(a) * 5,
      color: [230, 230, 230],
      trailEvery: 24,
      trailLife: 7,
      trailScale: 0.65,
      parryable: true,
      once: true,
    });
  }
}

function patternLineSweep() {
  let vertical = random() < 0.5;
  let lanes = battle.phase === 1 ? 3 : 4;
  for (let i = 0; i < lanes; i++) {
    if (vertical) {
      let x = lerp(battle.field.left + 80, battle.field.right - 80, i / max(1, lanes - 1));
      addRectHazard(x, (battle.field.top + battle.field.bottom) / 2, 34, battle.field.bottom - battle.field.top, 42 + i * 8, 28, 17, { color: [150, 170, 255] });
    } else {
      let y = lerp(battle.field.top + 70, battle.field.bottom - 70, i / max(1, lanes - 1));
      addRectHazard((battle.field.left + battle.field.right) / 2, y, battle.field.right - battle.field.left, 34, 42 + i * 8, 28, 17, { color: [150, 170, 255] });
    }
  }
}

function patternTelegraphDash() {
  let b = battle.boss;
  battle.texts.push({ text: "돌진", x: b.x, y: b.y - b.size / 2 - 35, life: 45 });
  addBurstEffect(b.x, b.y, b.color, { count: 14, size: 13, ringSize: 98, rings: 3, particleScale: 0.55 });
  let a = atan2(player.y - b.y, player.x - b.x);
  let len = min(560, dist(b.x, b.y, player.x, player.y) + 230);

  addRectHazard(b.x + cos(a) * len * 0.43, b.y + sin(a) * len * 0.43, len * 0.86, 52, 48, 16, b.contactDamage || 24, {
    color: [255, 70, 55],
    parryable: false,
    angle: a,
  });

  setTimeout(() => {
    if (!battle.boss || battle.boss.dead) return;
    battle.boss.dashTimer = 14;
    battle.boss.dashVX = cos(a) * 24;
    battle.boss.dashVY = sin(a) * 24;
    battle.boss.attackContact = true;
  }, 520);
}


function patternGroundSlam() {
  let b = battle.boss;
  battle.texts.push({ text: "내려찍기", x: player.x, y: player.y - 70, life: 50 });
  b.attackContact = true;
  let x = player.x;
  let y = player.y;
  addCircleHazard(x, y, 82, 58, 24, b.contactDamage || 25, { color: [255, 90, 60] });
  addCircleHazard(x, y, 145, 74, 18, 14, { color: [255, 160, 90] });
  addLaserCharge(x, y, [255, 130, 70], { rings: 3, size: 82, life: 42 });
  setTimeout(() => {
    if (!battle.boss || battle.boss.dead) return;
    screenShake(15, 18);
    addBurstEffect(x, y, [255, 140, 70], { count: 17, size: 18, ringSize: 150, rings: 4, particleScale: 0.55, palette: [[255,140,70], [255,230,140], [255,255,255]] });
  }, 720);
}

function patternCrossLines() {
  addRectHazard(width / 2, height / 2, battle.field.right - battle.field.left, 34, 45, 28, 18, { color: [220, 220, 240] });
  addRectHazard(width / 2, height / 2, 34, battle.field.bottom - battle.field.top, 45, 28, 18, { color: [220, 220, 240] });
}

function patternSpearRain() {
  for (let i = 0; i < 9 + battle.phase * 3; i++) {
    let x = random(battle.field.left + 30, battle.field.right - 30);
    addRectHazard(x, battle.field.top - 40, 20, 80, 25 + i * 9, 70, 16, { vy: 6.2, color: [255, 140, 80], parryable: true, once: true });
  }
}

function patternMovingMine() {
  for (let i = 0; i < 4 + battle.phase; i++) {
    addCircleHazard(random(battle.field.left + 50, battle.field.right - 50), random(battle.field.top + 50, battle.field.bottom - 50), 38, 65, 55, 18, {
      followPlayer: true,
      color: [230, 120, 50],
    });
  }
}

function patternChainBox() {
  addRectHazard(battle.field.left + 35, height / 2, 70, battle.field.bottom - battle.field.top, 45, 45, 18, { color: [190, 60, 50] });
  addRectHazard(battle.field.right - 35, height / 2, 70, battle.field.bottom - battle.field.top, 65, 45, 18, { color: [190, 60, 50] });
  addRectHazard(width / 2, battle.field.top + 35, battle.field.right - battle.field.left, 70, 85, 45, 18, { color: [190, 60, 50] });
  addRectHazard(width / 2, battle.field.bottom - 35, battle.field.right - battle.field.left, 70, 105, 45, 18, { color: [190, 60, 50] });
}

function patternBurningFloor() {
  let cols = 5;
  let chosen = floor(random(cols));
  let cellW = (battle.field.right - battle.field.left) / cols;
  for (let i = 0; i < cols; i++) {
    if (i === chosen) continue;
    addRectHazard(battle.field.left + cellW * i + cellW / 2, (battle.field.top + battle.field.bottom) / 2, cellW - 8, battle.field.bottom - battle.field.top, 70, 80, 13, { color: [255, 95, 40] });
  }
}

function patternOrbRing() {
  let b = battle.boss;
  let count = battle.phase === 1 ? 10 : 14;
  for (let i = 0; i < count; i++) {
    let a = ((Math.PI * 2) / count) * i;
    addCircleHazard(b.x, b.y, 18, 28, 85, 13, {
      vx: cos(a) * 4.2,
      vy: sin(a) * 4.2,
      color: [100, 150, 255],
      parryable: true,
      once: true,
    });
  }
}

function patternSilenceZones() {
  for (let i = 0; i < 3; i++) {
    addCircleHazard(random(battle.field.left + 80, battle.field.right - 80), random(battle.field.top + 80, battle.field.bottom - 80), 95, 55, 110, 7, { color: [90, 110, 230] });
  }
}

function patternConfessionWalls() {
  let gapY = random(battle.field.top + 120, battle.field.bottom - 120);
  addRectHazard(width / 2, gapY - 150, battle.field.right - battle.field.left, 80, 55, 70, 20, { vx: random([-3, 3]), color: [80, 100, 230] });
  addRectHazard(width / 2, gapY + 150, battle.field.right - battle.field.left, 80, 55, 70, 20, { vx: random([-3, 3]), color: [80, 100, 230] });
}

function patternSelfWoundTrial() {
  battle.texts.push({ text: "버텨라", x: width / 2, y: height / 2 - 60, life: 70 });
  for (let i = 0; i < 12; i++) {
    addCircleHazard(player.x + random(-160, 160), player.y + random(-120, 120), 34, 25 + i * 10, 22, 16, { color: [120, 120, 255] });
  }
  setTimeout(() => {
    if (battle.boss && !battle.boss.dead) damageBoss(24); // 시련을 버티면 보스도 자기 힘에 상처 입음
  }, 1600);
}

function patternBoxCrush() {
  screenShake(5, 18);
  let shrink = battle.phase === 1 ? 90 : 150;
  battle.targetField = {
    left: BATTLE_BASE_FIELD.marginX + shrink,
    right: width - BATTLE_BASE_FIELD.marginX - shrink,
    top: BATTLE_BASE_FIELD.marginY + shrink * 0.45,
    bottom: height - BATTLE_BASE_FIELD.marginY - 60 - shrink * 0.45,
  };
  battle.fieldLockTimer = 170;
  battle.texts.push({ text: "공간 압축", x: width / 2, y: battle.field.top + 40, life: 70 });
}

function patternOutsideLaw() {
  let b = battle.boss;
  b.outsideTimer = 130;
  b.invulnerable = true;
  b.x = battle.field.right + 90;
  b.y = random(battle.field.top + 80, battle.field.bottom - 80);
  battle.texts.push({ text: "규칙 밖으로", x: width / 2, y: height / 2, life: 70 });
  for (let i = 0; i < 7 + battle.phase * 2; i++) {
    addRectHazard(battle.field.right + 30, random(battle.field.top + 30, battle.field.bottom - 30), 60, 18, 35 + i * 12, 85, 18, { vx: -6, color: [245, 220, 90], parryable: true, once: true });
  }
}

function patternCrownBeams() {
  let count = battle.phase === 1 ? 4 : 6;
  for (let i = 0; i < count; i++) {
    let vertical = i % 2 === 0;
    if (vertical) {
      let x = random(battle.field.left + 40, battle.field.right - 40);
      addRectHazard(x, (battle.field.top + battle.field.bottom) / 2, 28, battle.field.bottom - battle.field.top, 42 + i * 12, 32, 22, { color: [245, 220, 90] });
    } else {
      let y = random(battle.field.top + 40, battle.field.bottom - 40);
      addRectHazard((battle.field.left + battle.field.right) / 2, y, battle.field.right - battle.field.left, 28, 42 + i * 12, 32, 22, { color: [245, 220, 90] });
    }
  }
}

function patternSystemBreak() {
  patternBoxCrush();
  setTimeout(() => patternOutsideLaw(), 500);
  setTimeout(() => patternCrownBeams(), 900);
}


// -------------------------
// 추가 고급 패턴들: 보스별 개성 강화
// -------------------------

function patternMirrorCut() {
  const b = battle.boss;
  battle.texts.push({ text: "거울 베기", x: width / 2, y: battle.field.top + 36, life: 70 });
  const cx = (battle.field.left + battle.field.right) / 2;
  const mirrorX = cx + (cx - player.x);
  addRectHazard(player.x, (battle.field.top + battle.field.bottom) / 2, 32, battle.field.bottom - battle.field.top, 45, 24, 17, { color: [210, 210, 220] });
  addRectHazard(mirrorX, (battle.field.top + battle.field.bottom) / 2, 32, battle.field.bottom - battle.field.top, 55, 24, 17, { color: [210, 210, 220] });
  addEffect(b.x, b.y, b.color, 22, 9);
}

function patternSpiralOrbit() {
  const b = battle.boss;
  const count = battle.phase === 1 ? 10 : 16;
  battle.texts.push({ text: "회전 궤도", x: b.x, y: b.y - b.size / 2 - 38, life: 60 });
  for (let i = 0; i < count; i++) {
    const a = ((Math.PI * 2) / count) * i;
    addRectHazard(b.x + cos(a) * 55, b.y + sin(a) * 55, 16, 52, 25 + i * 3, 120, 13, {
      vx: cos(a + 0.7) * 2.2,
      vy: sin(a + 0.7) * 2.2,
      rotateSpeed: 0.16,
      angle: a,
      color: [170, 200, 255],
      parryable: true,
      once: true,
    });
  }
}

function patternSawCorridor() {
  const dir = random() < 0.5 ? 1 : -1;
  battle.texts.push({ text: "톱니 회랑", x: width / 2, y: battle.field.top + 36, life: 60 });
  // 너프: 선딜을 늘리고 수/속도/피해량을 낮춰서 보고 피할 수 있게 조정
  const count = 4 + battle.phase;
  for (let i = 0; i < count; i++) {
    const y = lerp(battle.field.top + 82, battle.field.bottom - 82, i / max(1, count - 1));
    addRectHazard(dir > 0 ? battle.field.left - 60 : battle.field.right + 60, y, 84, 24, 48 + i * 10, 92, 11, {
      vx: dir * (3.2 + battle.phase * 0.35),
      rotateSpeed: 0.25 * dir,
      angle: i * 0.35,
      color: [255, 145, 70],
      parryable: true,
      once: true,
      trailEvery: 95,
      trailLife: 4,
      trailScale: 0.34,
    });
  }
}

function patternDelayedEcho() {
  battle.texts.push({ text: "잔향 위치 추적", x: width / 2, y: battle.field.top + 36, life: 70 });
  const points = [];
  for (let i = 0; i < 5 + battle.phase; i++) {
    points.push({ x: player.x + random(-80, 80), y: player.y + random(-80, 80) });
  }
  points.forEach((p, i) => {
    addCircleHazard(p.x, p.y, 48 + i * 3, 45 + i * 14, 20, 16, { color: [130, 160, 255], pulse: 7 });
  });
}

function patternRoyalCheckmate() {
  battle.texts.push({ text: "왕의 체크메이트", x: width / 2, y: battle.field.top + 36, life: 80 });
  const cols = 7;
  const rows = 5;
  const cellW = (battle.field.right - battle.field.left) / cols;
  const cellH = (battle.field.bottom - battle.field.top) / rows;
  const safeCol = floor(map(player.x, battle.field.left, battle.field.right, 0, cols));
  const safeRow = floor(map(player.y, battle.field.top, battle.field.bottom, 0, rows));
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const distSafe = abs(c - safeCol) + abs(r - safeRow);
      if (distSafe <= 1) continue;
      if ((c + r + floor(random(2))) % 2 === 0) {
        addRectHazard(battle.field.left + c * cellW + cellW / 2, battle.field.top + r * cellH + cellH / 2, cellW - 8, cellH - 8, 64, 42, 20, { color: [245, 220, 90] });
      }
    }
  }
}

function patternMemoryGraves() {
  battle.texts.push({ text: "동료의 묘표", x: width / 2, y: battle.field.top + 36, life: 70 });
  const names = ["검", "창", "방패", "기도", "망치"];
  for (let i = 0; i < names.length; i++) {
    const x = lerp(battle.field.left + 80, battle.field.right - 80, i / (names.length - 1));
    const y = random(battle.field.top + 90, battle.field.bottom - 90);
    battle.texts.push({ text: names[i], x, y, life: 95 });
    addRectHazard(x, y, 42, 115, 50 + i * 10, 36, 18, { color: [180, 180, 210] });
    addRingHazard(x, y, 78, 13, 82 + i * 10, 45, 13, { color: [180, 180, 210] });
  }
}

function patternRustGear() {
  battle.texts.push({ text: "녹슨 톱니", x: width / 2, y: battle.field.top + 36, life: 70 });
  // 발표 중 렉을 줄이기 위해 톱니 개수와 분열탄 수를 줄임
  for (let i = 0; i < 2 + battle.phase; i++) {
    const fromLeft = i % 2 === 0;
    const y = random(battle.field.top + 60, battle.field.bottom - 60);
    addCircleHazard(fromLeft ? battle.field.left - 40 : battle.field.right + 40, y, 34, 25 + i * 8, 120, 16, {
      vx: fromLeft ? 4.4 : -4.4,
      rotateSpeed: fromLeft ? 0.2 : -0.2,
      color: [220, 110, 60],
      splitAt: 70,
      splitCount: 4,
      splitSpeed: 2.6,
      splitSize: 10,
      trailEvery: 62,
      trailLife: 4,
      trailScale: 0.35,
      parryable: true,
      once: false,
    });
  }
}

function patternScriptureRain() {
  battle.texts.push({ text: "기록의 비", x: width / 2, y: battle.field.top + 36, life: 70 });
  for (let i = 0; i < 18 + battle.phase * 4; i++) {
    const x = random(battle.field.left + 25, battle.field.right - 25);
    addRectHazard(x, battle.field.top - random(40, 250), 18, random(45, 90), 20 + i * 4, 100, 12, {
      vy: random(3.8, 6.5),
      color: [110, 150, 255],
      parryable: true,
      once: true,
    });
  }
}


function patternReverseCommand() {
  battle.ruleReverseTimer = 210;
  battle.texts.push({ text: "왕명: 거꾸로 걸어라", x: width / 2, y: battle.field.top + 42, life: 90 });
  screenShake(4, 20);
  for (let i = 0; i < 6; i++) {
    addCircleHazard(random(battle.field.left + 60, battle.field.right - 60), random(battle.field.top + 70, battle.field.bottom - 70), 34, 55 + i * 16, 35, 14, { color: [255, 90, 90], pulse: 9 });
  }
}

function patternFalseSafeZone() {
  battle.texts.push({ text: "안전지대가 거짓말한다", x: width / 2, y: battle.field.top + 42, life: 90 });
  const cols = 5;
  const cellW = (battle.field.right - battle.field.left) / cols;
  const fake = floor(random(cols));
  for (let i = 0; i < cols; i++) {
    const x = battle.field.left + cellW * i + cellW / 2;
    if (i === fake) {
      // 초록색으로 안전해 보이다가 마지막에 터짐
      addRectHazard(x, (battle.field.top + battle.field.bottom) / 2, cellW - 12, battle.field.bottom - battle.field.top, 85, 40, 24, { color: [80, 255, 140] });
    } else if (random() < 0.55) {
      addRectHazard(x, (battle.field.top + battle.field.bottom) / 2, cellW - 12, battle.field.bottom - battle.field.top, 45, 35, 15, { color: [255, 80, 80] });
    }
  }
}

function patternDarkLantern() {
  battle.ruleDarkTimer = 230;
  battle.texts.push({ text: "불을 꺼라", x: width / 2, y: battle.field.top + 42, life: 90 });
  for (let i = 0; i < 10 + battle.phase * 3; i++) {
    addCircleHazard(random(battle.field.left + 40, battle.field.right - 40), random(battle.field.top + 40, battle.field.bottom - 40), 24, 30 + i * 12, 80, 13, { color: [100, 100, 255], home: 2.8, parryable: true, once: true });
  }
}

function patternTaxCollector() {
  battle.texts.push({ text: "대가 징수: 스태미나를 바쳐라", x: width / 2, y: battle.field.top + 42, life: 90 });
  player.stamina = max(0, player.stamina - 32);
  addEffect(player.x, player.y, [80, 255, 120], 30, 16);
  for (let i = 0; i < 5; i++) {
    addRingHazard(player.x, player.y, 70 + i * 38, 10, 35 + i * 14, 35, 12, { color: [80, 255, 120] });
  }
}

function patternMovingExit() {
  battle.ruleSafeX = player.x;
  battle.texts.push({ text: "움직이는 출구", x: width / 2, y: battle.field.top + 42, life: 90 });
  const cellW = 70;
  for (let i = 0; i < 10; i++) {
    const x = lerp(battle.field.left + 40, battle.field.right - 40, i / 9);
    addRectHazard(x, (battle.field.top + battle.field.bottom) / 2, cellW, battle.field.bottom - battle.field.top, 70, 95, 18, { color: [245, 220, 90] });
  }
  setTimeout(() => { battle.ruleSafeX = null; }, 2600);
}

function patternWeaponSeal() {
  battle.ruleNoAttackTimer = 180;
  battle.texts.push({ text: "왕명: 공격 봉인", x: width / 2, y: battle.field.top + 42, life: 100 });
  screenShake(5, 12);

  const b = battle.boss || { x: width / 2, y: height / 2 };
  addLaserCharge(b.x, b.y, [178, 96, 255], { rings: 4, size: 88, life: 58 });
  addBurstEffect(b.x, b.y, [178, 96, 255], {
    count: 10,
    size: 11,
    rings: 2,
    ringSize: 80,
    particleScale: 0.18,
    palette: [[178,96,255], [255,218,105], [245,245,255]],
  });

  // 보라색 봉인 사슬 + 금색 족쇄 느낌. 맞으면 피해보다 압박 위주.
  for (let i = 0; i < 10; i++) {
    const fromTop = i % 2 === 0;
    addRectHazard(
      random(battle.field.left + 60, battle.field.right - 60),
      fromTop ? battle.field.top - 55 : battle.field.bottom + 55,
      22,
      82,
      34 + i * 9,
      112,
      10,
      {
        vy: fromTop ? 3.5 : -3.5,
        color: i % 3 === 0 ? [255, 210, 85] : [164, 80, 235],
        parryable: true,
        once: true,
        trailEvery: 54,
      }
    );
  }
}

function patternKingOrder() {
  const r = random();
  if (r < 0.33) patternReverseCommand();
  else if (r < 0.66) patternWeaponSeal();
  else patternFalseSafeZone();
  setTimeout(() => patternDarkLantern(), 800);
}

function drawBossWeaponVisual(b) {
  const kind = b.weaponKind || "sword";
  const sizeMul = { spear: 1.35, greatsword: 1.15, axe: 1.05, hammer: 0.95, halberd: 1.35, rapier: 1.25, sword: 1.0 }[kind] || 1;
  const weaponLen = b.size * sizeMul;
  const weaponW = { greatsword: 18, axe: 16, hammer: 20, halberd: 12, spear: 10, rapier: 7, sword: 11 }[kind] || 10;
  const baseAngle = b.weaponAngle || 0.35;
  push();
  translate(b.x, b.y);
  rotate(baseAngle);
  stroke(245, 245, 245, b.invulnerable ? 100 : 215);
  strokeWeight(weaponW);
  line(b.size * 0.32, -b.size * 0.08, b.size * 0.32 + weaponLen, -b.size * 0.08);
  noStroke();
  fill(255, 230);
  if (kind === "spear" || kind === "halberd" || kind === "rapier") {
    triangle(b.size * 0.32 + weaponLen + 22, -b.size * 0.08, b.size * 0.32 + weaponLen, -b.size * 0.08 - 16, b.size * 0.32 + weaponLen, -b.size * 0.08 + 16);
  } else if (kind === "axe") {
    rect(b.size * 0.32 + weaponLen, -b.size * 0.08, 34, 42, 6);
  } else if (kind === "hammer") {
    rect(b.size * 0.32 + weaponLen, -b.size * 0.08, 46, 32, 5);
  } else {
    rect(b.size * 0.32 + weaponLen, -b.size * 0.08, 18, 30, 3);
  }
  pop();
}

function patternJumpSlam() {
  const b = battle.boss;
  const tx = player.x;
  const ty = player.y;
  battle.texts.push({ text: "도약 내려찍기", x: tx, y: ty - 80, life: 70 });
  b.invulnerable = true;
  addRingHazard(tx, ty, 52, 10, 28, 18, 10, { color: [255, 210, 80] });
  addRingHazard(tx, ty, 112, 14, 54, 24, 18, { color: [255, 120, 60] });
  addCircleHazard(tx, ty, 76, 66, 24, b.contactDamage || 26, { color: [255, 80, 50] });
  setTimeout(() => {
    if (!battle.boss || battle.boss.dead) return;
    battle.boss.x = clampValue(tx, battle.field.left + b.size / 2, battle.field.right - b.size / 2);
    battle.boss.y = clampValue(ty, battle.field.top + b.size / 2, battle.field.bottom - b.size / 2);
    battle.boss.invulnerable = false;
    battle.boss.attackContact = true;
    screenShake(22, 26);
    addBurstEffect(tx, ty, [255, 210, 110], {
      count: 12, size: 20, ringSize: 155, rings: 5, particleScale: 0.55,
      palette: [[255,210,110], [255,100,60], [255,255,255]],
      maxSpeed: 13,
    });
    addLaserCharge(tx, ty, [255, 120, 70], { rings: 4, size: 120, life: 56 });
  }, 720);
}

function patternRadialLaser() {
  const b = battle.boss;
  const count = battle.phase === 1 ? 10 : 16;
  battle.texts.push({ text: "왕관 광휘 난사", x: b.x, y: b.y - b.size / 2 - 35, life: 80 });
  screenShake(8, 16);
  addLaserCharge(b.x, b.y, [255, 230, 90], { rings: 5, size: 95, life: 62 });
  for (let i = 0; i < count; i++) {
    const a = ((Math.PI * 2) / count) * i + (battle.phase === 2 ? game.frame * 0.012 : 0);
    const bx = b.x + cos(a) * 250;
    const by = b.y + sin(a) * 250;
    addBeamFlash(bx, by, 560, 44, a, [255, 230, 90], { life: 92 });
    addBeamHazard(bx, by, 560, 26, 54 + (i % 2) * 9, 34, 20, {
      color: [255, 230, 90],
      angle: a,
    });
  }
}

function patternMeteorRain() {
  battle.texts.push({ text: "메테오 낙하", x: width / 2, y: battle.field.top + 42, life: 80 });
  screenShake(7, 18);
  const count = battle.phase === 1 ? 5 : 8;
  for (let i = 0; i < count; i++) {
    const x = random(battle.field.left + 50, battle.field.right - 50);
    const y = random(battle.field.top + 60, battle.field.bottom - 60);
    const rr = random(42, 68);
    addCircleHazard(x, y, rr, 55 + i * 10, 20, 18, { color: [255, 115, 35] });
    addRingHazard(x, y, rr + 20, 7, 47 + i * 10, 20, 12, { color: [255, 190, 80] });
    addRectHazard(x - 35, y - 190, 20, 78, 18 + i * 10, 48, 10, { vy: 8, color: [255, 170, 70], once: true, trailEvery: 999 });
  }
}

function patternBossWeaponSwing() {
  const b = battle.boss;
  const a = atan2(player.y - b.y, player.x - b.x);
  battle.texts.push({ text: "무기 휘두르기", x: b.x, y: b.y - b.size / 2 - 34, life: 60 });
  addLaserCharge(b.x, b.y, [245, 245, 255], { rings: 2, size: 70, life: 34 });
  addSlashEffect(b.x, b.y, a, [245, 245, 255], { len: 300, width: 66, sparks: 14, particleScale: 0.52 });
  b.weaponAngle = a - 0.9;
  const swingCount = b.weaponKind === "axe" ? 3 : 5;
  const startAngle = b.weaponKind === "axe" ? -0.62 : -0.95;
  const stepAngle = b.weaponKind === "axe" ? 0.62 : 0.48;
  const warnBase = b.weaponKind === "axe" ? 58 : 34;
  const swingDamage = b.weaponKind === "axe" ? 16 : 21;
  for (let i = 0; i < swingCount; i++) {
    const aa = a + startAngle + i * stepAngle;
    addRectHazard(b.x + cos(aa) * 115, b.y + sin(aa) * 115, 190, 34, warnBase + i * 9, 18, swingDamage, {
      angle: aa,
      color: [235, 235, 245],
      parryable: true,
    });
  }
  setTimeout(() => { if (battle.boss) battle.boss.weaponAngle = a + 0.85; }, 360);
  setTimeout(() => { if (battle.boss) battle.boss.weaponAngle = 0.35; }, 700);
}

function patternSwordWave() {
  const b = battle.boss;
  const a = atan2(player.y - b.y, player.x - b.x);
  battle.texts.push({ text: "검기", x: b.x, y: b.y - b.size / 2 - 34, life: 55 });
  addLaserCharge(b.x, b.y, [150, 210, 255], { rings: 2, size: 62, life: 32 });
  addSlashEffect(b.x, b.y, a, [150, 210, 255], { len: 260, width: 50, sparks: 12, particleScale: 0.5 });
  b.weaponAngle = a;
  for (let i = -1; i <= 1; i++) {
    const aa = a + i * 0.18;
    addBeamFlash(b.x + cos(aa) * 165, b.y + sin(aa) * 165, 330, 30, aa, [160, 210, 255], { life: 92 });
    addRectHazard(b.x + cos(aa) * 80, b.y + sin(aa) * 80, 88, 22, 24 + abs(i) * 8, 110, 17, {
      vx: cos(aa) * 6.8,
      vy: sin(aa) * 6.8,
      angle: aa,
      color: [160, 210, 255],
      parryable: true,
      once: true,
    });
  }
  setTimeout(() => { if (battle.boss) battle.boss.weaponAngle = 0.35; }, 500);
}


function patternRotatingHunterLaser() {
  const b = battle.boss;
  const a = atan2(player.y - b.y, player.x - b.x) - 0.8;
  battle.texts.push({ text: "추적 회전 레이저", x: b.x, y: b.y - b.size / 2 - 36, life: 90 });
  screenShake(5, 14);
  addLaserCharge(b.x, b.y, [255, 230, 90], { rings: 5, size: 88, life: 70 });
  addBurstEffect(b.x, b.y, [255, 230, 90], {
    count: 12, size: 13, ringSize: 110, rings: 2, particleScale: 0.45,
    palette: [[255,230,90], [255,255,255], [255,140,60]],
  });
  addBeamFlash(b.x, b.y, max(width, height) * 1.45, 52, a, [255, 230, 80], { life: 190 });
  addBeamHazard(b.x, b.y, max(width, height) * 1.35, 30, 66, 158, 22, {
    angle: a,
    turnTowardPlayer: true,
    turnSpeed: battle.phase === 1 ? 0.0035 : 0.005,
    color: [255, 230, 80],
  });
  addBeamFlash(b.x, b.y, max(width, height) * 1.25, 34, a + Math.PI / 2, [255, 160, 70], { life: 150 });
  addBeamHazard(b.x, b.y, max(width, height) * 1.2, 20, 96, 106, 16, {
    angle: a + Math.PI / 2,
    turnTowardPlayer: true,
    turnSpeed: battle.phase === 1 ? 0.0025 : 0.0038,
    color: [255, 170, 70],
  });
}

function patternEdgeLaserCross() {
  battle.texts.push({ text: "외곽 격자 압박", x: width / 2, y: battle.field.top + 42, life: 90 });
  screenShake(6, 16);
  const midY = player.y;
  const midX = player.x;
  const fw = battle.field.right - battle.field.left;
  const fh = battle.field.bottom - battle.field.top;
  const beams = [
    { x: battle.field.left - 90, y: midY, w: fw * 0.95, h: 30, vx: 4.0, c: [255, 80, 90], warn: 50, angle: 0 },
    { x: battle.field.right + 90, y: midY + random(-70, 70), w: fw * 0.95, h: 30, vx: -4.0, c: [255, 80, 90], warn: 62, angle: 0 },
    { x: midX, y: battle.field.top - 90, w: fh * 0.95, h: 30, vy: 3.8, c: [110, 190, 255], warn: 74, angle: Math.PI / 2 },
    { x: midX + random(-90, 90), y: battle.field.bottom + 90, w: fh * 0.95, h: 30, vy: -3.8, c: [110, 190, 255], warn: 86, angle: Math.PI / 2 },
  ];
  for (const beam of beams) {
    addBeamFlash(beam.x, beam.y, beam.w, 58, beam.angle, beam.c, { life: 140 });
    addBeamHazard(beam.x, beam.y, beam.angle ? 30 : beam.w, beam.angle ? beam.w : 30, beam.warn, 132, 19, {
      vx: beam.vx || 0,
      vy: beam.vy || 0,
      color: beam.c,
    });
  }
}

function patternGasterCircle() {
  const cx = (battle.field.left + battle.field.right) / 2;
  const cy = (battle.field.top + battle.field.bottom) / 2;
  const radius = max(battle.field.right - battle.field.left, battle.field.bottom - battle.field.top) * 0.62;
  const count = battle.phase === 1 ? 10 : 15;
  battle.texts.push({ text: "외곽 포문 개방", x: width / 2, y: battle.field.top + 42, life: 100 });
  screenShake(9, 18);
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 / count) * i + random(-0.06, 0.06);
    const x = cx + cos(a) * radius;
    const y = cy + sin(a) * radius;
    const aim = atan2(player.y - y, player.x - x);
    addLaserCharge(x, y, [235, 245, 255], { rings: 3, size: 54, life: 66 + i * 2 });
    addEffect(x, y, [235, 245, 255], 5, 8, { spread: 12, minSpeed: 0.4, maxSpeed: 2.6, particleScale: 0.45, palette: [[235,245,255], [120,190,255], [255,255,255]] });
    addBeamFlash(x + cos(aim) * 285, y + sin(aim) * 285, 690, 42, aim, [235, 245, 255], { life: 92 + i * 5 });
    addBeamHazard(x + cos(aim) * 285, y + sin(aim) * 285, 690, 24, 74 + i * 5, 38, 21, {
      angle: aim,
      color: [235, 245, 255],
    });
  }
}


function bossScaledDamage(base) {
  const b = battle.boss;
  let mult = 1;
  if (b && b.damageBuffTimer > 0) mult *= 1.65;
  if (b && b.resolveBuffTimer > 0) mult *= 2.0;
  return base * mult;
}

function bossAnnounce(txt, life = 60) {
  if (!battle.boss) return;
  battle.texts.push({ text: txt, x: battle.boss.x, y: battle.boss.y - battle.boss.size / 2 - 38, life });
}

function aimAtPlayerFrom(x, y) {
  return atan2(player.y - y, player.x - x);
}

function patternValentusSpin() {
  const b = battle.boss;
  bossAnnounce("회전 베기", 60);
  addLaserCharge(b.x, b.y, [235, 235, 240], { rings: 2, size: b.size * 0.9, life: 36 });
  addRingHazard(b.x, b.y, b.size * 1.15, 34, 42, 22, bossScaledDamage(20), { color: [230, 230, 240], parryable: true });
  addRingHazard(b.x, b.y, b.size * 1.75, 24, 52, 18, bossScaledDamage(14), { color: [190, 200, 220], parryable: true });
  addSlashEffect(b.x, b.y, 0, [240, 240, 245], { len: b.size * 3.2, width: 72, sparks: 7, life: 28, particleScale: 0.25 });
  b.weaponAngle = game.frame * 0.04;
  setTimeout(() => { if (battle.boss) battle.boss.weaponAngle = 0.35; }, 720);
}

function patternBattleCry() {
  const b = battle.boss;
  bossAnnounce("전장의 함성", 85);
  b.damageBuffTimer = 360;
  addRingHazard(b.x, b.y, 120, 18, 26, 18, 8, { color: [255, 80, 55] });
  addBurstEffect(b.x, b.y, [255, 70, 50], { count: 8, size: 14, rings: 3, ringSize: 100, particleScale: 0.25, maxLife: 38 });
  battle.texts.push({ text: "공격력 증가", x: b.x, y: b.y - b.size / 2 - 72, life: 95 });
}

function patternBrenusDoubleSlam() {
  const b = battle.boss;
  bossAnnounce("연속 내리치기", 80);
  patternJumpSlam();
  setTimeout(() => {
    if (!battle.boss || battle.boss.dead) return;
    bossAnnounce("추격 낙검", 50);
    patternJumpSlam();
  }, 1150);
}

function patternTremorLine() {
  const b = battle.boss;
  const a = aimAtPlayerFrom(b.x, b.y);
  const len = min(680, dist(b.x, b.y, player.x, player.y) + 260);
  bossAnnounce("땅울림", 70);
  addSlashEffect(b.x, b.y, a, [255, 120, 70], { len: 230, width: 48, sparks: 6, particleScale: 0.22 });
  addRectHazard(b.x + cos(a) * len * 0.45, b.y + sin(a) * len * 0.45, len, 78, 55, 20, bossScaledDamage(19), {
    angle: a,
    color: [255, 110, 65],
    stunDuration: 30,
    parryable: false,
  });
  setTimeout(() => { if (battle.boss && !battle.boss.dead) screenShake(13, 16); }, 680);
}

function patternExecutionMassacre() {
  const b = battle.boss;
  bossAnnounce("처형자의 학살", 100);

  // 너프: 돌진 전 경고 시간이 길고, 돌진 거리/속도를 줄였다.
  // 맞았을 때 추가 돌진은 남기되 최대 횟수와 속도를 낮춤.
  let count = battle.phase === 1 ? 2 : 3;
  b._massacreBonus = 0;
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      if (!battle.boss || battle.boss.dead) return;
      const bb = battle.boss;
      const a = aimAtPlayerFrom(bb.x, bb.y);
      const len = min(500, dist(bb.x, bb.y, player.x, player.y) + 170);
      addRectHazard(bb.x + cos(a) * len * 0.40, bb.y + sin(a) * len * 0.40, len * 0.80, 54, 58, 18, bossScaledDamage(17), {
        angle: a,
        color: [210, 60, 45],
        parryable: false,
        onHit: () => {
          if (battle.boss && battle.boss._massacreBonus < 1) {
            battle.boss._massacreBonus = (battle.boss._massacreBonus || 0) + 1;
            setTimeout(() => patternExecutionMassacreStep(), 330);
          }
        },
      });
      bb.dashTimer = 10;
      bb.dashVX = cos(a) * 17;
      bb.dashVY = sin(a) * 17;
    }, i * 880);
  }
  setTimeout(() => { if (battle.boss) battle.boss._massacreBonus = 0; }, 3600);
}

function patternExecutionMassacreStep() {
  const b = battle.boss;
  if (!b || b.dead) return;
  const a = aimAtPlayerFrom(b.x, b.y);
  bossAnnounce("추가 돌진", 45);
  addRectHazard(b.x + cos(a) * 180, b.y + sin(a) * 180, 360, 52, 42, 16, bossScaledDamage(15), {
    angle: a,
    color: [255, 75, 55],
    parryable: false,
  });
  b.dashTimer = 9;
  b.dashVX = cos(a) * 18;
  b.dashVY = sin(a) * 18;
}

function patternPhantomCharge() {
  const b = battle.boss;
  bossAnnounce("환영 돌진", 80);
  const starts = [-0.45, 0, 0.45];
  const base = aimAtPlayerFrom(b.x, b.y);
  starts.forEach((off, i) => {
    const a = base + off;
    const sx = b.x + cos(a + Math.PI) * 80 + (i - 1) * 45;
    const sy = b.y + sin(a + Math.PI) * 80;
    addCircleHazard(sx, sy, 30, 28 + i * 10, 240, bossScaledDamage(16), {
      color: [255, 170, 90],
      home: 3.8,
      parryable: false,
      once: false,
      trailEvery: 70,
    });
  });
}

function patternDismountThrust() {
  const b = battle.boss;
  const a = aimAtPlayerFrom(b.x, b.y);
  bossAnnounce("낙마 찌르기", 80);
  addLaserCharge(b.x, b.y, [255, 180, 80], { rings: 2, size: 74, life: 40 });
  addRectHazard(b.x + cos(a) * 245, b.y + sin(a) * 245, 490, 44, 56, 22, bossScaledDamage(22), {
    angle: a,
    color: [255, 180, 90],
    stunDuration: 60,
    knockX: cos(a) * 58,
    knockY: sin(a) * 58,
    parryable: true,
  });
  addSlashEffect(b.x, b.y, a, [255, 180, 90], { len: 420, width: 38, sparks: 5, life: 24, particleScale: 0.22 });
}

function patternWolfLeap() {
  const b = battle.boss;
  const tx = player.x;
  const ty = player.y;
  bossAnnounce("늑대의 도약", 70);
  addCircleHazard(tx, ty, 72, 46, 22, bossScaledDamage(18), {
    color: [90, 150, 255],
    knockX: (player.x - b.x) * 0.12,
    knockY: (player.y - b.y) * 0.12,
    onHit: () => { if (battle.boss) battle.boss.hp = min(battle.boss.maxHp, battle.boss.hp + 22); },
  });
  setTimeout(() => {
    if (!battle.boss || battle.boss.dead) return;
    battle.boss.x = clampValue(tx, battle.field.left + b.size / 2, battle.field.right - b.size / 2);
    battle.boss.y = clampValue(ty, battle.field.top + b.size / 2, battle.field.bottom - b.size / 2);
    addBurstEffect(tx, ty, [90, 150, 255], { count: 6, size: 13, rings: 2, ringSize: 95, particleScale: 0.22 });
  }, 560);
}

function patternWolfBiteBleed() {
  const b = battle.boss;
  const a = aimAtPlayerFrom(b.x, b.y);
  bossAnnounce("늑대의 습격", 70);
  addRectHazard(b.x + cos(a) * 210, b.y + sin(a) * 210, 420, 50, 34, 18, bossScaledDamage(16), {
    angle: a,
    color: [80, 130, 230],
    bleedDuration: 120,
    parryable: true,
  });
  b.dashTimer = 10;
  b.dashVX = cos(a) * 22;
  b.dashVY = sin(a) * 22;
}

function patternFourKnightResolve() {
  const b = battle.boss;
  bossAnnounce("4기사의 결의", 85);
  b.resolveBuffTimer = 260;
  b.defenseBuffTimer = 260;
  addBurstEffect(b.x, b.y, [90, 130, 255], { count: 7, size: 13, rings: 3, ringSize: 82, particleScale: 0.22 });
  setTimeout(() => patternTelegraphDash(), 360);
  setTimeout(() => patternTelegraphDash(), 980);
}

function patternSalvationLeap() {
  const b = battle.boss;
  const tx = player.x;
  const ty = player.y;
  bossAnnounce("구세의 도약", 80);
  addRectHazard(tx, ty, 36, 170, 34, 32, bossScaledDamage(17), {
    angle: -Math.PI / 2,
    color: [120, 160, 255],
    parryable: true,
  });
  setTimeout(() => {
    if (!battle.boss || battle.boss.dead) return;
    addCircleHazard(tx, ty, 68, 20, 24, bossScaledDamage(20), { color: [95, 130, 255] });
    battle.boss.x = clampValue(tx, battle.field.left + b.size / 2, battle.field.right - b.size / 2);
    battle.boss.y = clampValue(ty, battle.field.top + b.size / 2, battle.field.bottom - b.size / 2);
    screenShake(14, 16);
  }, 620);
  setTimeout(() => {
    if (!battle.boss || battle.boss.dead) return;
    const tx2 = player.x, ty2 = player.y;
    addCircleHazard(tx2, ty2, 58, 28, 20, bossScaledDamage(16), { color: [120, 160, 255] });
  }, 1180);
}

function patternStormCall() {
  const b = battle.boss;
  const a = aimAtPlayerFrom(b.x, b.y);
  bossAnnounce("폭풍 부르기", 80);
  for (let i = -1; i <= 1; i++) {
    const aa = a + i * 0.28;
    addRectHazard(b.x + cos(aa) * 210, b.y + sin(aa) * 210, 420, 72, 44 + abs(i) * 10, 54, bossScaledDamage(13), {
      angle: aa,
      color: [210, 230, 255],
      knockX: cos(aa) * 46,
      knockY: sin(aa) * 46,
    });
  }
  addSlashEffect(b.x, b.y, a, [210, 230, 255], { len: 390, width: 64, sparks: 5, particleScale: 0.2 });
}

function patternKingShout() {
  const b = battle.boss;
  bossAnnounce("왕의 외침", 100);

  // 리워크: 전범위 확정 피격이 아니라 안전지대로 피하는 패턴.
  // 초록빛 원이 보이는 곳으로 들어가면 회피 가능하고, 대방패 가드로도 어느 정도 버틸 수 있다.
  const fw = battle.field.right - battle.field.left;
  const fh = battle.field.bottom - battle.field.top;
  const safeR = 92;
  const safeX = clampValue(player.x + random(-170, 170), battle.field.left + safeR + 18, battle.field.right - safeR - 18);
  const safeY = clampValue(player.y + random(-125, 125), battle.field.top + safeR + 18, battle.field.bottom - safeR - 18);
  battle.texts.push({ text: "초록 원 안으로!", x: safeX, y: safeY - safeR - 26, life: 120 });

  // 안전지대 표시용 이펙트만 추가. 데미지 판정 없음.
  addLaserCharge(safeX, safeY, [90, 255, 150], { rings: 4, size: safeR * 1.25, life: 95 });
  addBurstEffect(safeX, safeY, [90, 255, 150], { count: 4, size: 9, rings: 2, ringSize: safeR * 2, particleScale: 0.16, maxLife: 48 });

  const warn = 96;
  const active = 24;
  const dmg = bossScaledDamage(18);
  const c = [245, 210, 90];

  // 안전지대 사각형 주변 4방향만 공격 판정으로 덮는다.
  const leftW = max(0, safeX - safeR - battle.field.left);
  const rightW = max(0, battle.field.right - (safeX + safeR));
  const topH = max(0, safeY - safeR - battle.field.top);
  const bottomH = max(0, battle.field.bottom - (safeY + safeR));
  if (leftW > 8) addRectHazard(battle.field.left + leftW / 2, (battle.field.top + battle.field.bottom) / 2, leftW, fh, warn, active, dmg, { color: c, stunDuration: 34 });
  if (rightW > 8) addRectHazard(safeX + safeR + rightW / 2, (battle.field.top + battle.field.bottom) / 2, rightW, fh, warn, active, dmg, { color: c, stunDuration: 34 });
  if (topH > 8) addRectHazard(safeX, battle.field.top + topH / 2, safeR * 2, topH, warn, active, dmg, { color: c, stunDuration: 34 });
  if (bottomH > 8) addRectHazard(safeX, safeY + safeR + bottomH / 2, safeR * 2, bottomH, warn, active, dmg, { color: c, stunDuration: 34 });

  setTimeout(() => { if (battle.boss && !battle.boss.dead) screenShake(16, 20); }, warn * 16);
}

function patternHomingOrbSummon() {
  const b = battle.boss;
  bossAnnounce("추적 영탄 소환", 85);
  const count = battle.phase === 1 ? 7 : 10;
  const cx = (battle.field.left + battle.field.right) / 2;
  const cy = (battle.field.top + battle.field.bottom) / 2;
  const rx = (battle.field.right - battle.field.left) * 0.44;
  const ry = (battle.field.bottom - battle.field.top) * 0.38;
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 / count) * i + random(-0.12, 0.12);
    const x = clampValue(cx + cos(a) * rx, battle.field.left + 46, battle.field.right - 46);
    const y = clampValue(cy + sin(a) * ry, battle.field.top + 46, battle.field.bottom - 46);
    addLaserCharge(x, y, [120, 160, 255], { rings: 2, size: 38, life: 42 + i * 2 });
    addCircleHazard(x, y, 19, 54 + i * 5, 150, bossScaledDamage(12), {
      color: [115, 155, 255],
      home: battle.phase === 1 ? 2.35 : 2.75,
      parryable: true,
      once: true,
      trailEvery: 76,
      trailLife: 4,
      trailScale: 0.28,
    });
  }
}

function patternMimasMemory() {
  const b = battle.boss;
  bossAnnounce("4기사의 기억", 95);
  addBurstEffect(b.x, b.y, [210, 200, 170], { count: 7, size: 14, rings: 4, ringSize: 95, particleScale: 0.22 });
  const hpRate = b.hp / b.maxHp;
  if (hpRate < 0.18) {
    patternValentusSpin();
    setTimeout(() => patternDismountThrust(), 720);
    setTimeout(() => patternSalvationLeap(), 1380);
  } else if (hpRate < 0.35) {
    patternFourKnightResolve();
  } else if (hpRate < 0.55) {
    patternDismountThrust();
  } else {
    patternValentusSpin();
  }
}



function patternRoyalGaze() {
  const b = battle.boss;
  const isMimas = b && b.id === "w4_final";
  const hpRate = b ? b.hp / b.maxHp : 1;
  const col = isMimas ? [184, 92, 255] : [255, 220, 75];
  const name = isMimas ? "거인의 왕안" : "왕의 시선";
  bossAnnounce(name, 95);
  screenShake(isMimas ? 8 : 6, 14);

  // patch29: 추적 속도는 patch27 수준으로 되돌리고, 대신 광선을 3갈래로 늘린다.
  // 미마스는 15% 이하에서 5갈래로 강화된다. 발사 직전 고정 시간은 유지해서 보고 피할 수 있게 한다.
  const warning = isMimas ? 112 : 126;
  const active = isMimas ? 24 : 22;
  const turnSpeed = isMimas ? 0.018 : 0.014;
  const turnUntil = warning - (isMimas ? 36 : 42);
  const len = max(battle.field.right - battle.field.left, battle.field.bottom - battle.field.top) * 1.18;
  const beamW = isMimas ? 20 : 17;
  const damage = isMimas ? 15 : 12;
  const baseAngle = atan2(player.y - b.y, player.x - b.x);
  const offsets = (isMimas && hpRate <= 0.15)
    ? [-0.54, -0.27, 0, 0.27, 0.54]
    : [-0.36, 0, 0.36];

  addLaserCharge(b.x, b.y, col, { rings: isMimas ? 5 : 4, size: isMimas ? 96 : 82, life: warning - 10 });

  for (let off of offsets) {
    addBeamFlash(b.x, b.y, len, beamW * 1.55, baseAngle + off, col, { life: warning + active + 12 });
    addBeamHazard(b.x, b.y, len, beamW, warning, active, damage, {
      angle: baseAngle + off,
      aimOffset: off,
      turnTowardPlayer: true,
      turnUntil,
      turnSpeed,
      color: col,
      parryable: true,
    });
  }

  battle.texts.push({
    text: offsets.length >= 5 ? "왕의 시선이 다섯 갈래로 갈라진다" : "시선이 세 갈래로 고정된다",
    x: b.x,
    y: b.y - b.size / 2 - 86,
    life: 90,
  });
}

function patternThronePortals() {
  const b = battle.boss;
  const isMimas = b && b.id === "w4_final";
  const cx = (battle.field.left + battle.field.right) / 2;
  const cy = (battle.field.top + battle.field.bottom) / 2;
  const radius = max(battle.field.right - battle.field.left, battle.field.bottom - battle.field.top) * 0.63;
  const count = isMimas ? 12 : 9;
  const baseCol = isMimas ? [170, 82, 255] : [255, 218, 82];
  const coreCol = isMimas ? [255, 214, 110] : [255, 255, 240];

  bossAnnounce("왕좌의 포문", 105);
  screenShake(isMimas ? 10 : 7, 18);

  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 / count) * i + random(-0.04, 0.04);
    const x = cx + cos(a) * radius;
    const y = cy + sin(a) * radius;
    const aim = atan2(player.y - y, player.x - x);
    const delay = 68 + i * (isMimas ? 3 : 4);
    addLaserCharge(x, y, baseCol, { rings: 3, size: isMimas ? 56 : 50, life: delay - 4 });
    addEffect(x, y, baseCol, 4, 7, {
      spread: 10,
      minSpeed: 0.2,
      maxSpeed: 1.6,
      particleScale: 0.12,
      palette: [baseCol, coreCol, [255,255,255]],
    });
    addBeamFlash(x + cos(aim) * 285, y + sin(aim) * 285, 700, isMimas ? 48 : 42, aim, baseCol, { life: delay + 52 });
    addBeamHazard(x + cos(aim) * 285, y + sin(aim) * 285, 700, isMimas ? 24 : 21, delay, 35, isMimas ? 22 : 18, {
      angle: aim,
      color: baseCol,
      parryable: true,
    });
  }
}

function patternCrownBrand() {
  const b = battle.boss;
  bossAnnounce("왕의 낙인", 95);
  screenShake(6, 14);

  // 플레이어 머리 위 금관 표식이 따라오다가 폭발한다.
  const x = player.x;
  const y = player.y;
  battle.texts.push({ text: "금관의 표식이 새겨졌다", x: player.x, y: player.y - 58, life: 80 });
  addLaserCharge(x, y - 40, [255, 212, 75], { rings: 4, size: 58, life: 72 });
  addCircleHazard(x, y, 62, 82, 30, 27, {
    followPlayer: true,
    color: [255, 212, 75],
    parryable: false,
    stunDuration: 18,
    once: true,
    after: 10,
  });

  // 폭발 직전 바깥 링. 무조건 피격이 아니라 구르기/이탈로 피할 수 있게 범위는 과하지 않게 둔다.
  addRingHazard(x, y, 95, 16, 86, 24, 18, {
    followPlayer: true,
    color: [172, 85, 255],
    parryable: true,
    once: true,
  });
}


function startEnding() {
  game.endingSeen = true;
  autoSaveAfterBoss();
  ending.timer = 0;
  screen = SCREEN.ENDING;
}

function drawEnding() {
  ending.timer++;
  background(0);
  drawCrownBackdrop();

  push();
  resetMatrix();
  textAlign(CENTER, CENTER);
  noStroke();

  const t = ending.timer;
  const endingLines = [
    "동료들의 장비는 조용히 빛을 잃었다.",
    "주인공은 잠시 그 이름들을 떠올렸다.",
    "발렌투스와 브레누스의 약속, 스트라게스의 끝나지 못한 처형, 마크로의 찢어진 깃발.",
    "보메흔의 사냥, 보롱테의 푸른 맹세, 아우로스의 환영, 미마스의 불굴까지.",
    "모든 시련이 끝난 뒤, 금관은 주인공을 반기듯 영롱한 빛을 내뿜었다.",
    "주인공은 그것을 머리에 썼다. 그것은 새로운 왕의 탄생이자, 새로운 암흑의 상징이었다."
  ];

  if (t < 900) {
    const idx = clampValue(floor(t / 145), 0, endingLines.length - 1);
    const local = t % 145;
    const alpha = 255 * clampValue(local / 32, 0, 1) * clampValue((145 - local) / 32, 0, 1);
    fill(255, alpha);
    textSize(27);
    textLeading(40);
    text(endingLines[idx], width / 2, height / 2, width * 0.74, 220);

    // 금관 실루엣
    fill(245, 210, 80, 60 + 80 * sin(t * 0.04));
    beginShape();
    vertex(width / 2 - 110, height * 0.28 + 50);
    vertex(width / 2 - 72, height * 0.28 - 24);
    vertex(width / 2 - 22, height * 0.28 + 28);
    vertex(width / 2, height * 0.28 - 42);
    vertex(width / 2 + 22, height * 0.28 + 28);
    vertex(width / 2 + 72, height * 0.28 - 24);
    vertex(width / 2 + 110, height * 0.28 + 50);
    endShape(CLOSE);
  } else {
    const scroll = t - 900;
    fill(255);
    textSize(48);
    text("THANK YOU FOR PLAYING", width / 2, height * 0.28);

    fill(245, 215, 105);
    textSize(34);
    text(GAME_TITLE, width / 2, height * 0.40);

    fill(220);
    textSize(22);
    text("후일담", width / 2, height * 0.51);

    fill(185);
    textSize(17);
    textLeading(27);
    const epilogue = "새 왕은 탄생했으나, 그것이 구원인지 속박인지는 아무도 알지 못했다.\n탑은 다시 침묵했고, 왕의 4기사들이 남긴 무기만이 다음 세대의 이야기를 기다렸다.";
    text(epilogue, width / 2, height * 0.60, width * 0.68, 90);

    fill(255, 230);
    textSize(20);
    text("제작자 : 송이버섯", width / 2, height * 0.75);
    fill(190);
    textSize(18);
    text("송지운, 이진규", width / 2, height * 0.80);

    drawButton("타이틀로 돌아가기", width / 2, height - 70, 260, 52);
  }

  pop();
}
