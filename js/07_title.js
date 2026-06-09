// =====================================================
// 07_title.js
// 타이틀 / 튜토리얼 / 시작 연출
// =====================================================

const TUTORIAL_PAGES = [
  {
    title: "기본 조작",
    body: "WASD: 이동\nE: 인벤토리\nSpace: 일시정지\n마우스 클릭: 공격\nF: 방패 들기 / 소형 방패는 순간 패링\nShift: 구르기 / 무적 회피",
  },
  {
    title: "전투 규칙",
    body: "보스의 패턴을 피하면서 근접 공격을 넣는 게임입니다.\n이동형 보스는 몸에 닿아도 기본 피해가 없고, 고정형 보스는 돌진/내려찍기 중 접촉 피해가 생깁니다.",
  },
  {
    title: "스태미나",
    body: "구르기, 가드, 일부 무기 공격은 스태미나를 사용합니다.\n구르기만 계속 누르면 금방 탈진하므로 공격 타이밍과 회피 타이밍을 나눠야 합니다.",
  },
  {
    title: "저장",
    body: "일시정지 메뉴에서 저장/불러오기를 할 수 있습니다.\n저장 정보: 위치, HP/스태미나, 장비, 인벤토리, 클리어한 보스 목록입니다.",
  },
];

const PROLOGUE_LINES = [
  "화톳불에 앉은 한 스승이 말하니.",
  "왕은 사라졌고, 탑을 중심으로 번영했던 왕국은 암흑에 둘러싸였다.",
  "왕의 뒤를 이을, 왕관은 왕좌에 방치되었고, 그것을 지키고자 탑은 굳게 닫혔다.",
  "그렇기에, 야망을 가진 야망가들이여. 왕관은 다음 왕을 맞이하고자 그대들을 기다린다.",
  "서로 싸우고, 탑 안에서의 시련을 이겨내 왕관을 쟁취해라.",
  "그러면 새로운 왕이 탄생할 것이니.",
  "...",
  "한때 고명한 선봉대였던 우리는 탑을 올랐고, 전멸했다. 나는 동료들의 장비와, 본래 내 손에 남은 무기를 들고 다시 탑을 오른다."
];


function drawCrownBackdrop() {
  push();
  noFill();
  stroke(255, 18);
  strokeWeight(2);
  for (let i = 0; i < 18; i++) {
    let r = 80 + i * 45 + sin(game.time * 0.02 + i) * 12;
    ellipse(width / 2, height / 2, r, r * 0.6);
  }
  stroke(255, 8);
  for (let y = 0; y < height; y += 34) line(0, y, width, y);
  pop();
}

function drawTitleScreen() {
  background(4, 4, 6);
  drawCrownBackdrop();

  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(76);
  text(GAME_TITLE, width / 2, height / 2 - 240);
  textSize(20);
  fill(180);
  text(`현재 로그인: ${currentUser || "없음"}`, width / 2, height / 2 - 178);

  drawButton("게임 시작", width / 2, height / 2 - 80, 250, 62);
  drawButton("게임 방법", width / 2, height / 2, 250, 62);
  drawButton("불러오기", width / 2, height / 2 + 80, 250, 62);
  drawButton("로그아웃", width / 2, height / 2 + 160, 250, 62);

  fill(150);
  textSize(16);
  textAlign(LEFT, BOTTOM);
  text("제작자 : 송이버섯(송지운, 이진규)", 24, height - 24);

  fill(110);
  textAlign(CENTER, CENTER);
  textSize(16);
  text("0: 전체화면 전환", width / 2, height - 55);
}

function handleTitleMouse() {
  if (rectContains(mouseX, mouseY, width / 2, height / 2 - 80, 250, 62)) {
    playUiSfx();
    startNewGameIntro();
  } else if (rectContains(mouseX, mouseY, width / 2, height / 2, 250, 62)) {
    playUiSfx();
    tutorial.page = 0;
    screen = SCREEN.TUTORIAL;
  } else if (rectContains(mouseX, mouseY, width / 2, height / 2 + 80, 250, 62)) {
    playUiSfx();
    loadGame(true);
  } else if (rectContains(mouseX, mouseY, width / 2, height / 2 + 160, 250, 62)) {
    playUiSfx();
    logoutLocalUser();
  }
}

function startNewGameIntro() {
  resetPlayerForNewGame();
  game.prologueT = 0;
  game.prologueIndex = 0;
  screen = SCREEN.PROLOGUE;
}

function beginIntroFade() {
  game.started = true;
  game.fade = 255;
  game.introT = 0;
  player.worldX = 0;
  player.worldY = -80;
  screen = SCREEN.INTRO;
}

function advancePrologue() {
  if (screen !== SCREEN.PROLOGUE) return;
  if (game.prologueIndex < PROLOGUE_LINES.length - 1) {
    game.prologueIndex++;
    game.prologueT = 0;
  } else {
    beginIntroFade();
  }
}

function updatePrologue() {
  game.prologueT++;
  background(0);

  push();
  resetMatrix();
  textAlign(CENTER, CENTER);
  noStroke();

  const idx = clampValue(game.prologueIndex || 0, 0, PROLOGUE_LINES.length - 1);
  const line = PROLOGUE_LINES[idx];
  const appear = clampValue(game.prologueT / 45, 0, 1);
  const alpha = 255 * appear;

  fill(255, alpha);
  textSize(30);
  textLeading(44);
  text(line, width / 2, height / 2, width * 0.72, 220);

  fill(150, alpha);
  textSize(15);
  text(`${idx + 1} / ${PROLOGUE_LINES.length}`, width / 2, height - 130);
  text("클릭 / Enter / Space: 넘기기", width / 2, height - 92);

  // 동료 장비 실루엣
  const baseY = height * 0.68;
  const gap = 74;
  for (let i = -2; i <= 2; i++) {
    const a = 55 * appear - abs(i) * 7;
    fill(180, 180, 190, a);
    rect(width / 2 + i * gap, baseY, 34, 72, 4);
    fill(230, 230, 240, a);
    rect(width / 2 + i * gap + 18, baseY - 18, 8, 82, 3);
  }
  pop();

  if (game.prologueT > 210) advancePrologue();
}

function updateIntro() {
  game.introT++;
  game.fade = max(0, 255 - game.introT * 3);

  // 플레이어가 복도 아래에서 중간 위치로 들어오는 연출
  player.worldY = lerp(-180, 0, clampValue(game.introT / 120, 0, 1));

  drawCorridor(true);
  fill(0, game.fade);
  noStroke();
  rect(width / 2, height / 2, width, height);

  if (game.introT > 145) {
    screen = SCREEN.CORRIDOR;
  }
}

function drawTutorial() {
  background(3);
  drawCrownBackdrop();
  let p = TUTORIAL_PAGES[tutorial.page];

  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(54);
  text(p.title, width / 2, height / 2 - 210);

  fill(220);
  textSize(25);
  text(p.body, width / 2, height / 2 - 40, width * 0.72, 260);

  fill(150);
  textSize(18);
  text(`${tutorial.page + 1} / ${TUTORIAL_PAGES.length}`, width / 2, height - 150);

  if (tutorial.page > 0) drawButton("이전", width / 2 - 150, height - 80, 180, 54);
  drawButton(tutorial.page === TUTORIAL_PAGES.length - 1 ? "돌아가기" : "다음", width / 2 + 150, height - 80, 180, 54);
}

function handleTutorialMouse() {
  if (tutorial.page > 0 && rectContains(mouseX, mouseY, width / 2 - 150, height - 80, 180, 54)) {
    playUiSfx();
    tutorial.page--;
  }
  if (rectContains(mouseX, mouseY, width / 2 + 150, height - 80, 180, 54)) {
    playUiSfx();
    if (tutorial.page === TUTORIAL_PAGES.length - 1) screen = SCREEN.TITLE;
    else tutorial.page++;
  }
}
