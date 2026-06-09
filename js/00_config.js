// =====================================================
// 00_config.js
// 전역 상수 / 키 설정 / 화면 상태
// =====================================================

const SCREEN = {
  AUTH: "AUTH",
  TITLE: "TITLE",
  PROLOGUE: "PROLOGUE",
  TUTORIAL: "TUTORIAL",
  INTRO: "INTRO",
  CORRIDOR: "CORRIDOR",
  WORLD_TRANSITION: "WORLD_TRANSITION",
  DIALOG: "DIALOG",
  BATTLE: "BATTLE",
  PAUSE: "PAUSE",
  INVENTORY: "INVENTORY",
  DEATH: "DEATH",
  ENDING: "ENDING",
};

const SAVE_VERSION = 1;
const GAME_TITLE = "잊힌 왕관의 탑";

const KEY = {
  W: 87,
  A: 65,
  S: 83,
  D: 68,
  Q: 81,
  E: 69,
  F: 70,
  R: 82,
  SPACE: 32,
  SHIFT: 16,
  ESC: 27,
};

const PLAYER_MAX_HP = 120;
const PLAYER_MAX_STAMINA = 100;
const PLAYER_SIZE = 30;
const BASE_MOVE_SPEED = 5;

const BATTLE_BASE_FIELD = {
  marginX: 115,
  marginY: 75,
};

const STORAGE_KEYS = {
  USERS: "towerGameUsers_v1",
  CURRENT_USER: "towerGameCurrentUser_v1",
};

const WORLD_THEME = [
  null,
  { name: "1세계: 기한 없는 약속의 최하층", bg: [15, 16, 18], corridor: [92, 95, 99], accent: [205, 205, 190] },
  { name: "2세계: 처형장과 군창의 전당", bg: [22, 14, 12], corridor: [118, 78, 58], accent: [225, 118, 58] },
  { name: "3세계: 왕을 기다리는 예배당", bg: [10, 15, 24], corridor: [64, 82, 118], accent: [120, 170, 255] },
  { name: "4세계: 최상층", bg: [8, 7, 13], corridor: [122, 112, 154], accent: [245, 218, 84] },
];
