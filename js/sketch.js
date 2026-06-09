// =====================================================
// sketch.js
// setup / draw / resize
// =====================================================

function preload() {
  preloadAudio();
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  rectMode(CENTER);
  imageMode(CENTER);
  textAlign(CENTER, CENTER);
  textFont("sans-serif");

  document.body.style.margin = "0";
  document.body.style.overflow = "hidden";

  player.screenX = width / 2;
  player.screenY = height * 0.72;
  resetBattleField();
  initAudio();
  tryAutoLogin();
}

function draw() {
  updateAutoBgm();
  game.frame++;
  game.time++;

  switch (screen) {
    case SCREEN.AUTH:
      drawAuthScreen();
      break;
    case SCREEN.TITLE:
      drawTitleScreen();
      break;
    case SCREEN.PROLOGUE:
      updatePrologue();
      break;
    case SCREEN.TUTORIAL:
      drawTutorial();
      break;
    case SCREEN.INTRO:
      updateIntro();
      break;
    case SCREEN.CORRIDOR:
      updateCorridor();
      break;
    case SCREEN.WORLD_TRANSITION:
      updateWorldTransition();
      break;
    case SCREEN.DIALOG:
      drawDialogScreen();
      break;
    case SCREEN.BATTLE:
      drawBattleScreen();
      break;
    case SCREEN.INVENTORY:
      drawInventory();
      break;
    case SCREEN.PAUSE:
      drawPauseScreen();
      break;
    case SCREEN.DEATH:
      updateDeathScreen();
      break;
    case SCREEN.ENDING:
      drawEnding();
      break;
    default:
      background(0);
      fill(255);
      text("알 수 없는 화면 상태", width / 2, height / 2);
      break;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  player.screenX = width / 2;
  player.screenY = height * 0.72;
  resetBattleField();
}
