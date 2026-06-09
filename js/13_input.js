// =====================================================
// 13_input.js
// 마우스 / 키 입력
// =====================================================

function mousePressed() {
  unlockAudio();
  if (screen === SCREEN.AUTH) {
    handleAuthMouse();
    return;
  }
  if (screen === SCREEN.TITLE) {
    handleTitleMouse();
    return;
  }
  if (screen === SCREEN.PROLOGUE) {
    advancePrologue();
    return;
  }
  if (screen === SCREEN.TUTORIAL) {
    handleTutorialMouse();
    return;
  }
  if (screen === SCREEN.DIALOG) {
    advanceDialog();
    return;
  }
  if (screen === SCREEN.BATTLE) {
    tryAttack();
    return;
  }
  if (screen === SCREEN.INVENTORY) {
    handleInventoryMouse();
    return;
  }
  if (screen === SCREEN.PAUSE) {
    handlePauseMouse();
    return;
  }
  if (screen === SCREEN.DEATH) {
    playUiSfx();
    reviveFromSave();
    return;
  }
  if (screen === SCREEN.ENDING) {
    if (ending.timer > 900) {
      playUiSfx();
      screen = SCREEN.TITLE;
    }
  }
}

function keyPressed() {
  unlockAudio();
  if (key === "0") {
    playUiSfx();
    fullscreen(!fullscreen());
  }

  if (screen === SCREEN.DIALOG) {
    if (keyCode === 13 || keyCode === 32 || key === "z" || key === "Z") advanceDialog();
    return;
  }

  if (screen === SCREEN.DEATH && keyCode === 13) {
    playUiSfx();
    reviveFromSave();
    return;
  }

  // 발표/시연용 관리자 모드
  // F2: 관리자 모드 ON/OFF, K: 현재 보스 즉시 처치
  if (keyCode === 113) {
    playUiSfx();
    game.adminMode = !game.adminMode;
    game.adminMessage = game.adminMode ? "관리자 모드 ON" : "관리자 모드 OFF";
    game.adminMessageTimer = 140;
    return;
  }

  if ((key === "k" || key === "K") && game.adminMode && screen === SCREEN.BATTLE) {
    playUiSfx();
    adminKillBoss();
    return;
  }

  if (keyCode === KEY.E) {
    toggleInventory();
    return;
  }

  if (keyCode === KEY.SPACE) {
    togglePause();
    return;
  }

  if (screen === SCREEN.BATTLE && keyCode === KEY.SHIFT) {
    tryRoll();
    return;
  }

  if (screen === SCREEN.BATTLE && keyCode === KEY.F) {
    tryStartParry();
    return;
  }

  if (screen === SCREEN.INVENTORY) {
    if (keyCode === LEFT_ARROW) {
      playUiSfx();
      inventory.page = max(0, inventory.page - 1);
    }
    if (keyCode === RIGHT_ARROW) {
      playUiSfx();
      inventory.page++;
    }
  }
}

function togglePause() {
  if (screen === SCREEN.PAUSE) {
    playUiSfx();
    screen = previousScreen;
    return;
  }

  if (screen === SCREEN.CORRIDOR || screen === SCREEN.BATTLE) {
    playUiSfx();
    previousScreen = screen;
    screen = SCREEN.PAUSE;
  }
}

function drawPauseScreen() {
  if (previousScreen === SCREEN.BATTLE && battle.active) {
    drawBattleFrozen();
  } else {
    drawCorridor(false);
  }

  fill(0, 230);
  stroke(255);
  strokeWeight(6);
  rect(width / 2, height / 2, 520, 520, 8);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(58);
  text("일시정지", width / 2, height / 2 - 170);

  drawButton("돌아가기", width / 2, height / 2 - 70, 240, 54);
  drawButton("저장하기", width / 2, height / 2, 240, 54);
  drawButton("불러오기", width / 2, height / 2 + 70, 240, 54);
  drawButton("타이틀로", width / 2, height / 2 + 140, 240, 54);
}

function handlePauseMouse() {
  if (rectContains(mouseX, mouseY, width / 2, height / 2 - 70, 240, 54)) {
    playUiSfx();
    screen = previousScreen;
  } else if (rectContains(mouseX, mouseY, width / 2, height / 2, 240, 54)) {
    playUiSfx();
    saveGame(true);
  } else if (rectContains(mouseX, mouseY, width / 2, height / 2 + 70, 240, 54)) {
    playUiSfx();
    loadGame(true);
  } else if (rectContains(mouseX, mouseY, width / 2, height / 2 + 140, 240, 54)) {
    playUiSfx();
    battle.active = false;
    screen = SCREEN.TITLE;
  }
}
