// =====================================================
// 08_corridor.js
// 복도 탐색 / 보스방 진입 / 세계 전환
// =====================================================

const WORLD_BOSS_ROOMS = {
  1: [
    { bossId: "w1_mid", world: 1, y: -820, roomW: 720, roomH: 460, gate: "발렌투스의 초소" },
    { bossId: "w1_final", world: 1, y: -1760, roomW: 840, roomH: 530, gate: "브레누스의 기사전당" },
  ],
  2: [
    { bossId: "w2_mid", world: 2, y: -820, roomW: 780, roomH: 500, gate: "스트라게스의 처형장" },
    { bossId: "w2_final", world: 2, y: -1760, roomW: 920, roomH: 570, gate: "마크로의 군창 전당" },
  ],
  3: [
    { bossId: "w3_mid", world: 3, y: -820, roomW: 820, roomH: 520, gate: "보메흔의 늑대길" },
    { bossId: "w3_final", world: 3, y: -1760, roomW: 980, roomH: 600, gate: "보롱테의 기도실" },
  ],
  4: [
    { bossId: "w4_mid", world: 4, y: -820, roomW: 920, roomH: 580, gate: "아우로스의 황금 환영" },
    { bossId: "w4_final", world: 4, y: -1760, roomW: 1100, roomH: 650, gate: "미마스의 불굴 왕좌" },
  ],
};

const BOSS_ROOMS = Object.values(WORLD_BOSS_ROOMS).flat();
const BOSS_ORDER = BOSS_ROOMS.map((room) => room.bossId);

function currentWorldRooms() {
  return WORLD_BOSS_ROOMS[game.currentWorld] || WORLD_BOSS_ROOMS[1];
}

function updateCorridor() {
  updateCorridorMovement();
  drawCorridor(false);
  checkBossRoomEntry();
  drawExplorationHUD();
}

function updateCorridorMovement() {
  let vx = 0;
  let vy = 0;

  if (keyIsDown(KEY.W)) vy -= player.moveSpeed;
  if (keyIsDown(KEY.S)) vy += player.moveSpeed;
  if (keyIsDown(KEY.A)) vx -= player.moveSpeed;
  if (keyIsDown(KEY.D)) vx += player.moveSpeed;

  if (vx !== 0 && vy !== 0) {
    vx *= 0.707;
    vy *= 0.707;
  }

  const oldX = player.worldX;
  const oldY = player.worldY;

  player.worldX += vx;
  player.worldY += vy;

  player.worldY = clampValue(player.worldY, -corridor.length, 0);

  // 현재 세계의 다음 보스를 쓰러뜨리기 전에는 그 이후 복도를 못 지나간다.
  let nextRoom = getNextUnclearedRoom();
  if (nextRoom) {
    let gateLine = nextRoom.y - nextRoom.roomH / 2 - 120;
    if (player.worldY < gateLine) player.worldY = gateLine;
  }

  applyExplorationBounds(oldX, oldY);

  updateFootstepSfx(vx !== 0 || vy !== 0);
}

function getWorldFromY() {
  return game.currentWorld;
}


function findRoomAtWorldPosition(wx, wy) {
  for (let room of currentWorldRooms()) {
    if (hasClearedBoss(room.bossId)) continue;
    if (!canEnterBossRoom(room)) continue;
    const halfW = room.roomW / 2 - 24;
    const halfH = room.roomH / 2 - 24;
    if (wx >= -halfW && wx <= halfW && wy >= room.y - halfH && wy <= room.y + halfH) {
      return room;
    }
  }
  return null;
}

function applyExplorationBounds(oldX, oldY) {
  const corridorHalf = corridor.width / 2 - 20;
  const activeRoom = findRoomAtWorldPosition(player.worldX, player.worldY) ||
    (corridor.explorationRoom ? findRoomById(corridor.explorationRoom.bossId) : null);

  if (activeRoom && !hasClearedBoss(activeRoom.bossId) && canEnterBossRoom(activeRoom)) {
    const roomHalfW = activeRoom.roomW / 2 - 26;
    const roomTop = activeRoom.y - activeRoom.roomH / 2 + 26;
    const roomBottom = activeRoom.y + activeRoom.roomH / 2 - 26;
    const inRoomY = player.worldY >= roomTop && player.worldY <= roomBottom;

    if (inRoomY || (oldY >= roomTop && oldY <= roomBottom)) {
      corridor.explorationRoom = activeRoom;

      // 방 위/아래 끝은 텔레포트하지 않고 벽처럼 막는다.
      // 단, 복도 중앙 통로 안에 있을 때만 방 밖으로 나갈 수 있다.
      if (Math.abs(player.worldX) > corridorHalf) {
        player.worldY = clampValue(player.worldY, roomTop, roomBottom);
      }

      // 방 안에서는 방 크기만큼 이동, 복도에서는 복도 폭만큼 이동한다.
      if (player.worldY >= roomTop && player.worldY <= roomBottom) {
        player.worldX = clampValue(player.worldX, -roomHalfW, roomHalfW);
        return;
      }
    }
  }

  corridor.explorationRoom = null;
  player.worldX = clampValue(player.worldX, -corridorHalf, corridorHalf);
}

function findRoomById(bossId) {
  for (let room of currentWorldRooms()) {
    if (room.bossId === bossId) return room;
  }
  return null;
}

function getNextUnclearedRoom() {
  for (let room of currentWorldRooms()) {
    if (!hasClearedBoss(room.bossId)) return room;
  }
  return null;
}

function canEnterBossRoom(room) {
  const rooms = WORLD_BOSS_ROOMS[room.world] || [];
  let idx = rooms.findIndex((r) => r.bossId === room.bossId);
  if (idx <= 0) return true;
  return hasClearedBoss(rooms[idx - 1].bossId);
}

function isWorldFinalBossId(bossId) {
  for (let w = 1; w <= 4; w++) {
    const rooms = WORLD_BOSS_ROOMS[w] || [];
    if (rooms.length && rooms[rooms.length - 1].bossId === bossId) return true;
  }
  return false;
}

function drawCorridor(isIntro = false) {
  let theme = WORLD_THEME[game.currentWorld] || WORLD_THEME[1];
  background(theme.bg[0], theme.bg[1], theme.bg[2]);

  drawCorridorDepth(theme);
  drawBossRooms(theme);
  drawWorldGate(theme);
  drawCorridorPlayer(isIntro);
}

function drawCorridorDepth(theme) {
  push();
  rectMode(CENTER);
  noStroke();

  for (let i = 0; i < 22; i++) {
    fill(theme.accent[0], theme.accent[1], theme.accent[2], 3 + i * 0.25);
    ellipse(width / 2, height * 0.55, 260 + i * 110, 110 + i * 38);
  }

  let start = worldToScreen(0, -corridor.length / 2);
  fill(theme.corridor[0], theme.corridor[1], theme.corridor[2]);
  rect(start.x, start.y, corridor.width, corridor.length);

  let bottomCap = worldToScreen(0, 0);
  let topCap = worldToScreen(0, -corridor.length);
  fill(0, 170);
  rect(bottomCap.x, bottomCap.y + 55, corridor.width + 80, 40, 8);
  rect(topCap.x, topCap.y - 55, corridor.width + 80, 40, 8);

  stroke(255, 35);
  strokeWeight(4);
  let leftTop = worldToScreen(-corridor.width / 2, 0);
  let leftBottom = worldToScreen(-corridor.width / 2, -corridor.length);
  let rightTop = worldToScreen(corridor.width / 2, 0);
  let rightBottom = worldToScreen(corridor.width / 2, -corridor.length);
  line(leftTop.x, leftTop.y, leftBottom.x, leftBottom.y);
  line(rightTop.x, rightTop.y, rightBottom.x, rightBottom.y);

  stroke(255, 18);
  strokeWeight(1);
  for (let y = 0; y > -corridor.length; y -= 120) {
    let p = worldToScreen(0, y);
    line(p.x - corridor.width / 2, p.y, p.x + corridor.width / 2, p.y);
  }

  noStroke();
  for (let i = 0; i < 9; i++) {
    const y = -180 - i * 250;
    let p = worldToScreen(0, y);
    fill(theme.accent[0], theme.accent[1], theme.accent[2], 16 + 10 * sin(game.frame * 0.035 + i));
    rect(p.x, p.y, corridor.width + 54, 18, 8);
  }
  pop();
}

function drawBossRooms(theme) {
  for (let room of currentWorldRooms()) {
    if (hasClearedBoss(room.bossId)) continue;

    let p = worldToScreen(0, room.y);
    if (p.y < -500 || p.y > height + 500) continue;

    fill(theme.corridor[0] + 20, theme.corridor[1] + 20, theme.corridor[2] + 20);
    stroke(255, 55);
    strokeWeight(5);
    rect(p.x, p.y, room.roomW, room.roomH, 10);

    noStroke();
    fill(WORLD_THEME[room.world].accent[0], WORLD_THEME[room.world].accent[1], WORLD_THEME[room.world].accent[2], 80);
    rect(p.x, p.y - room.roomH / 2 + 30, room.roomW * 0.65, 20);

    fill(255);
    textAlign(CENTER, CENTER);
    textSize(20);
    text(room.gate, p.x, p.y - room.roomH / 2 + 70);

    if (!canEnterBossRoom(room)) {
      fill(0, 210);
      stroke(255, 80);
      strokeWeight(3);
      rect(p.x, p.y, room.roomW, room.roomH, 10);
      noStroke();
      fill(200);
      textSize(18);
      text("이전 보스를 쓰러뜨려야 문이 열린다", p.x, p.y);
      continue;
    }

    let boss = BOSSES[room.bossId];
    fill(boss.color[0], boss.color[1], boss.color[2]);
    noStroke();
    rect(p.x, p.y + 55, 90, 90, 6);
  }
}

function drawWorldGate(theme) {
  const rooms = currentWorldRooms();
  const allCleared = rooms.every((room) => hasClearedBoss(room.bossId));
  if (!allCleared || game.currentWorld >= 4) return;

  const p = worldToScreen(0, -corridor.length + 180);
  if (p.y < -400 || p.y > height + 400) return;

  push();
  rectMode(CENTER);
  noFill();
  drawingContext.shadowBlur = 30;
  drawingContext.shadowColor = `rgba(${theme.accent[0]},${theme.accent[1]},${theme.accent[2]},0.8)`;
  stroke(theme.accent[0], theme.accent[1], theme.accent[2], 180 + 60 * sin(game.frame * 0.08));
  strokeWeight(5);
  rect(p.x, p.y, 180, 180, 18);
  rotate(0);
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(17);
  text("다음 세계로 이어지는 회전문", p.x, p.y + 130);
  drawingContext.shadowBlur = 0;
  pop();

  if (Math.abs(player.worldY - (-corridor.length + 180)) < 70 && Math.abs(player.worldX) < 80) {
    startWorldTransition(game.currentWorld + 1);
  }
}

function drawCorridorPlayer(isIntro = false) {
  let sx = width / 2;
  let sy = height * 0.72;
  if (isIntro) sy = map(game.introT, 0, 120, height + 50, height * 0.72);

  push();
  noStroke();
  fill(255);
  rect(sx, sy, PLAYER_SIZE, PLAYER_SIZE, 3);
  pop();
}

function checkBossRoomEntry() {
  for (let room of currentWorldRooms()) {
    if (hasClearedBoss(room.bossId)) continue;
    if (!canEnterBossRoom(room)) continue;
    if (Math.abs(player.worldY - (room.y + 55)) < 60 && Math.abs(player.worldX) < 70) {
      corridor.currentRoom = room;
      startBossEncounter(room.bossId);
      return;
    }
  }
}

function startBossEncounter(bossId) {
  let boss = BOSSES[bossId];
  if (!boss) return;
  if (currentUser) saveGame(false);
  const lines = boss.dialogue && boss.dialogue.before ? boss.dialogue.before : [
    { speaker: boss.name || "보스", text: "여기서부터는 지나갈 수 없다." },
    { speaker: "주인공", text: "그렇다면 길을 열겠다." },
  ];
  player.worldY += 70;
  startDialog(lines, () => startBattle(bossId), SCREEN.CORRIDOR);
}

function startWorldTransition(nextWorld) {
  if (nextWorld > 4) return;
  if (worldTransition.active) return;

  worldTransition.active = true;
  playSfx("world_transition");
  worldTransition.from = game.currentWorld;
  worldTransition.to = nextWorld;
  worldTransition.timer = 0;
  worldTransition.duration = 156;
  screen = SCREEN.WORLD_TRANSITION;
}

function updateWorldTransition() {
  worldTransition.timer++;
  const t = clampValue(worldTransition.timer / worldTransition.duration, 0, 1);
  const fromTheme = WORLD_THEME[worldTransition.from] || WORLD_THEME[1];
  const toTheme = WORLD_THEME[worldTransition.to] || WORLD_THEME[1];

  // 의도: 복도를 돌리지 않고, 세계 문장/아이콘이 정육면체 옆면처럼
  // 수직 회전축을 기준으로 옆으로 넘어가며 다음 세계를 드러내는 연출.
  const fadeInEnd = 0.24;
  const rotateStart = 0.28;
  const rotateEnd = 0.82;
  const fadeOutStart = 0.88;

  background(0);

  const spinT = clampValue((t - rotateStart) / (rotateEnd - rotateStart), 0, 1);
  const spin = easeInOutCubic(spinT);
  const flash = sin(t * Math.PI);

  push();
  resetMatrix();
  rectMode(CORNER);
  noStroke();

  // 전체 암전 후 새 세계 색이 뒤에서 올라오는 느낌
  const blackAlpha = t < fadeInEnd
    ? map(t, 0, fadeInEnd, 0, 245)
    : t > fadeOutStart
      ? map(t, fadeOutStart, 1, 245, 0)
      : 245;

  fill(0, blackAlpha);
  rect(0, 0, width, height);

  // 배경은 카드가 넘어가는 방향으로 흐르는 안개/광원만 보여준다.
  for (let i = 0; i < 18; i++) {
    const k = i / 17;
    const sx = width * (0.12 + k * 0.76) + sin(game.frame * 0.015 + i) * 24;
    const sy = height * (0.5 + sin(i * 1.7 + game.frame * 0.012) * 0.18);
    const rr = 90 + 260 * k + 80 * flash;
    fill(toTheme.accent[0], toTheme.accent[1], toTheme.accent[2], (6 + 28 * spin) * (1 - k * 0.45));
    ellipse(sx, sy, rr, rr * 0.55);
  }
  pop();

  drawSideCubeWorldTurn(fromTheme, toTheme, spin, flash);

  push();
  resetMatrix();
  textAlign(CENTER, CENTER);
  noStroke();
  fill(255, 230);
  textSize(25 + 2 * flash);
  text(`${fromTheme.name} 클리어`, width / 2, height * 0.18);
  fill(210, 210);
  textSize(16);
  text("세계의 문장이 옆면처럼 넘어가며 다음 세계를 드러낸다", width / 2, height * 0.84);
  pop();

  if (worldTransition.timer >= worldTransition.duration) {
    game.currentWorld = worldTransition.to;
    game.currentStage = (game.currentWorld - 1) * 2 + 1;
    player.worldX = 0;
    player.worldY = 0;
    corridor.currentRoom = null;
    worldTransition.active = false;
    if (currentUser) saveGame(false);
    screen = SCREEN.CORRIDOR;
  }
}

function drawSideCubeWorldTurn(fromTheme, toTheme, spin, flash) {
  push();
  resetMatrix();
  translate(width / 2, height / 2 + 4);

  const W = min(width * 0.54, 560);
  const H = min(height * 0.48, 390);
  const depth = 135;

  // spin 0 -> 세계1 정면, spin 1 -> 세계2 정면.
  // 정육면체를 옆에서 봤을 때의 가짜 3D 투영: 앞면은 줄어들고 오른쪽 면이 커진다.
  const frontW = W * Math.cos(spin * Math.PI / 2);
  const sideW = W * Math.sin(spin * Math.PI / 2);
  const lean = depth * Math.sin(spin * Math.PI / 2);
  const lift = 32 * Math.sin(spin * Math.PI);

  // 바닥 그림자
  noStroke();
  fill(0, 160);
  ellipse(0, H / 2 + 52, W * 0.92, 58 + 22 * Math.sin(spin * Math.PI));

  // 회전축: 윗면 중심에 박힌 축 느낌
  stroke(255, 80 + 80 * flash);
  strokeWeight(3);
  line(0, -H / 2 - 82, 0, -H / 2 + 32);
  noStroke();
  fill(255, 150 + 80 * flash);
  ellipse(0, -H / 2 - 82, 12, 12);

  // 윗면: 큐브가 옆으로 넘어갈 때 보이는 얇은 윗면
  const topA = 34 + 42 * Math.sin(spin * Math.PI);
  fill(255, 24 + 18 * flash);
  stroke(255, 75);
  strokeWeight(2);
  quad(
    -frontW / 2, -H / 2,
    frontW / 2, -H / 2,
    frontW / 2 + sideW * 0.42, -H / 2 - topA,
    -frontW / 2 + sideW * 0.42, -H / 2 - topA
  );

  // 세계1 면: 왼쪽으로 접혀 들어가며 폭이 줄어든다.
  if (frontW > 8) {
    push();
    translate(-sideW * 0.22, -lift * 0.18);
    const shade = map(spin, 0, 1, 1, 0.28);
    drawWorldFacePanel(fromTheme, "CLEAR", frontW, H, shade, 1 - spin * 0.28, true);
    pop();
  }

  // 세계2 면: 오른쪽 옆면에서 시작해 정면으로 펼쳐진다.
  if (sideW > 8) {
    push();
    translate(frontW / 2 + sideW / 2 - W / 2 + lean * 0.12, -lift * 0.12);
    const shade = map(spin, 0, 1, 0.38, 1);
    drawWorldFacePanel(toTheme, "NEXT", sideW, H, shade, spin, false);
    pop();
  }

  // 회전 방향 표시: 평면 회전이 아니라 옆으로 넘어가는 궤적
  noFill();
  stroke(toTheme.accent[0], toTheme.accent[1], toTheme.accent[2], 90 + 100 * flash);
  strokeWeight(4);
  arc(0, -H / 2 - 58, 210, 58, 0.05, Math.PI - 0.05);
  fill(toTheme.accent[0], toTheme.accent[1], toTheme.accent[2], 140 + 70 * flash);
  noStroke();
  triangle(100, -H / 2 - 58, 82, -H / 2 - 70, 82, -H / 2 - 46);

  pop();
}

function drawWorldFacePanel(theme, subtitle, w, h, shade, alphaRatio, oldWorld) {
  const a = clampValue(alphaRatio, 0, 1);
  const minVisible = max(1, Math.abs(w));

  push();
  rectMode(CENTER);
  noStroke();

  drawingContext.shadowBlur = 38 * a;
  drawingContext.shadowColor = `rgba(${theme.accent[0]},${theme.accent[1]},${theme.accent[2]},${0.7 * a})`;

  fill(3, 3, 8, 238 * a);
  rect(0, 0, minVisible, h, 24);

  fill(theme.accent[0], theme.accent[1], theme.accent[2], 32 * shade * a);
  rect(0, 0, minVisible, h, 24);

  stroke(theme.accent[0], theme.accent[1], theme.accent[2], 215 * shade * a);
  strokeWeight(5);
  noFill();
  rect(0, 0, minVisible, h, 24);

  // 폭이 너무 좁을 때 텍스트가 뭉개지지 않게 아이콘만 압축해서 보여준다.
  const safeScale = clampValue(minVisible / 360, 0.08, 1);
  push();
  scale(safeScale, 1);

  const pulse = 0.75 + 0.25 * sin(game.frame * 0.08);
  drawingContext.shadowBlur = 28 * a;
  drawingContext.shadowColor = `rgba(${theme.accent[0]},${theme.accent[1]},${theme.accent[2]},${0.9 * a})`;

  fill(theme.accent[0], theme.accent[1], theme.accent[2], 48 * a);
  stroke(theme.accent[0], theme.accent[1], theme.accent[2], 190 * a);
  strokeWeight(4);
  ellipse(0, -20, 160 + 16 * pulse, 160 + 16 * pulse);

  stroke(255, 160 * a);
  strokeWeight(3);
  for (let i = 0; i < 4; i++) {
    const ang = i * (Math.PI / 2) + game.frame * 0.01;
    const x1 = cos(ang) * 32;
    const y1 = -20 + sin(ang) * 32;
    const x2 = cos(ang) * 90;
    const y2 = -20 + sin(ang) * 90;
    line(x1, y1, x2, y2);
  }

  noStroke();
  fill(255, 235 * a * shade);
  textAlign(CENTER, CENTER);
  textSize(46);
  text(oldWorld ? "Ⅰ" : "Ⅱ", 0, -20);

  fill(255, 230 * a * shade);
  textSize(32);
  text(theme.name, 0, 126);
  fill(oldWorld ? 190 : 255, oldWorld ? 190 : 235, oldWorld ? 190 : 120, 210 * a);
  textSize(18);
  text(subtitle, 0, 162);

  pop();

  drawingContext.shadowBlur = 0;
  pop();
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2;
}

function drawExplorationHUD() {
  fill(255);
  noStroke();
  textAlign(LEFT, TOP);
  textSize(18);
  let theme = WORLD_THEME[game.currentWorld];
  text(theme.name, 24, 24);
  textSize(14);
  fill(170);
  text("W 위로 진행 / S 후퇴 | E 인벤토리 | Space 일시정지 | 전투: Shift 구르기 / F 방어", 24, 52);

  drawBar(24, 86, 220, 18, player.hp / player.maxHp, [45, 15, 15], [220, 45, 45], "HP");
  drawBar(24, 112, 220, 14, player.stamina / player.maxStamina, [25, 35, 25], [80, 220, 100], "ST");
}
