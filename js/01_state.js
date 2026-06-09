// =====================================================
// 01_state.js
// 게임 전체 상태
// =====================================================

let screen = SCREEN.AUTH;
let previousScreen = SCREEN.TITLE;

let currentUser = null;
let authMessage = "로그인하거나 회원가입을 해주세요.";

let game = {
  started: false,
  fade: 255,
  introT: 0,
  prologueT: 0,
  prologueIndex: 0,
  frame: 0,
  time: 0,
  currentWorld: 1,
  currentStage: 1,
  clearedBossIds: [],
  defeatedBossCount: 0,
  endingSeen: false,
  adminMode: false,
  adminMessage: "",
  adminMessageTimer: 0,
};

let player = {
  // 복도 월드 좌표. 화면상의 플레이어는 거의 고정되고, 배경이 움직인다.
  worldX: 0,
  worldY: 0,
  screenX: 0,
  screenY: 0,

  // 전투 좌표
  x: 0,
  y: 0,
  size: PLAYER_SIZE,
  hp: PLAYER_MAX_HP,
  maxHp: PLAYER_MAX_HP,
  stamina: PLAYER_MAX_STAMINA,
  maxStamina: PLAYER_MAX_STAMINA,
  invuln: 0,
  dead: false,

  moveSpeed: BASE_MOVE_SPEED,
  rollTime: 0,
  rollCooldown: 0,
  rollVX: 0,
  rollVY: 0,
  facing: -Math.PI / 2,

  attack: {
    active: false,
    type: "swing",
    progress: 0,
    cooldown: 0,
    hitDone: false,
    combo: 0,
  },

  guard: false,
  parryWindow: 0,
  parryCooldown: 0,
  stunTimer: 0,
  bleedTimer: 0,

  equipped: {
    weapon: "vanguard_halberd",
    shield: "old_kite_shield",
  },
};

let inventory = {
  open: false,
  tab: "items",
  page: 0,
  items: [
    { id: "butterscotch_pie", name: "버터스카치 파이", type: "heal", amount: 1, heal: 55, desc: "동료가 마지막으로 남긴 파이. HP를 55 회복한다." },
    { id: "soongsil_water", name: "숭실의 샘물", type: "heal", amount: 2, heal: 30, desc: "이름 높은 지역인 숭실의 땅에서 가져온 물. HP를 30 회복한다." },
  ],
  tools: ["vanguard_halberd", "old_kite_shield"],
  selected: null,
};

let tutorial = {
  page: 0,
};

let worldTransition = {
  active: false,
  from: 1,
  to: 1,
  timer: 0,
  duration: 150,
};

let corridor = {
  cameraX: 0,
  cameraY: 0,
  length: 2400,
  width: 220,
  currentRoom: null,
  explorationRoom: null,
};

let battle = {
  active: false,
  bossId: null,
  boss: null,
  phase: 1,
  timer: 0,
  patternTimer: 0,
  currentPattern: null,
  projectiles: [],
  hazards: [],
  effects: [],
  texts: [],
  skillBanner: null,
  field: { left: 100, right: 1000, top: 80, bottom: 700 },
  targetField: null,
  fieldLockTimer: 0,
  victoryTimer: 0,
  deathTimer: 0,
  slowMo: 0,
  ruleReverseTimer: 0,
  ruleDarkTimer: 0,
  ruleNoAttackTimer: 0,
  ruleSafeX: null,
};

let dialog = {
  active: false,
  lines: [],
  index: 0,
  onEnd: null,
  speaker: "",
};

let pause = {
  reason: "",
};

let death = {
  timer: 0,
  message: "",
};

let ending = {
  timer: 0,
};
