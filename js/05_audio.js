// =====================================================
// 05_audio.js
// BGM / SFX 연결 - p5.sound(loadSound) 방식
// =====================================================

let soundVolume = {
  master: 1,
  bgm: 0.99,
  sfx: 0.85,
  ui: 0.85,
};

const AUDIO_FILES = {
  bgm: {
    title: "assets/audio/title.mp3",
    ending: "assets/audio/ending.mp3",
    w1_mid: "assets/audio/w1_mid.mp3",
    w1_final: "assets/audio/w1_final.mp3",
    w2_mid: "assets/audio/w2_mid.mp3",
    w2_final: "assets/audio/w2_final.mp3",
    w3_mid: "assets/audio/w3_mid.mp3",
    w3_final: "assets/audio/w3_final.mp3",
    w4_mid: "assets/audio/w4_mid.mp3",
    w4_final: "assets/audio/w4_final.mp3",
  },
  sfx: {
    slash: "assets/audio/sfx_slash.mp3",
    hit: "assets/audio/sfx_hit.mp3",
    guard: "assets/audio/sfx_guard.mp3",
    dash: "assets/audio/sfx_dash.mp3",
    heal: "assets/audio/sfx_heal.mp3",
    gameover: "assets/audio/sfx_gameover.mp3",
    walk1: "assets/audio/sfx_walk1.mp3",
    walk2: "assets/audio/sfx_walk2.mp3",
    ui: "assets/audio/sfx_ui.mp3",
    roar: "assets/audio/sfx_roar.mp3",
    roar2: "assets/audio/sfx_roar2.mp3",
    projectile: "assets/audio/sfx_projectile.mp3",
    rush: "assets/audio/sfx_rush.mp3",
    storm_call: "assets/audio/sfx_storm_call.mp3",
    boss_swing: "assets/audio/sfx_boss_swing.mp3",
    slam: "assets/audio/sfx_slam.mp3",
    tremor: "assets/audio/sfx_tremor.mp3",
    weapon_seal: "assets/audio/sfx_weapon_seal.mp3",
    world_transition: "assets/audio/sfx_world_transition.mp3",
    laser_03: "assets/audio/sfx_laser_03.mp3",
    laser_cannon: "assets/audio/sfx_laser_cannon.mp3",
    laser_chargezap: "assets/audio/sfx_laser_chargezap.mp3",
    laser_charge: "assets/audio/sfx_laser_charge.mp3",
  },
};

const SFX_CUE_START = {
  // 앞부분 공백/무음 보정. p5.sound의 cueStart로 안정적으로 처리한다.
  slash: 0.3,
  // 함성 파일은 앞 1초 구간을 건너뛰고 실제 포효부터 재생한다.
  roar: 1.0,
  roar2: 0.0,
  projectile: 0.0,
  rush: 0.0,
  storm_call: 0.0,
  boss_swing: 0.0,
  laser_03: 1.3,
  laser_cannon: 2.3,
  laser_chargezap: 1.6,
  laser_charge: 0.12,
};

const SFX_ALIAS = {
  attack: "slash",
  player_slash: "slash",
  boss_hit: "hit",
  player_hit: "hit",
  guard_block: "guard",
  shield_guard: "guard",
  parry: "guard",
  roll: "dash",
  dash: "dash",
  item_heal: "heal",
  heal: "heal",
  gameover: "gameover",
  walk1: "walk1",
  walk2: "walk2",
  footstep1: "walk1",
  footstep2: "walk2",
  roar: "roar",
  warcry: "roar",
  battle_cry: "roar",
  battleCry: "roar",
  boss_roar: "roar",
  king_shout: "roar2",
  kingShout: "roar2",
  royal_shout: "roar2",
  roar2: "roar2",
  enrage: "roar2",
  berserk: "roar2",
  mimas_rage: "roar2",
  unbreakable: "roar2",
  phantom_summon: "roar",
  phantomCharge: "roar",
  homing_orb: "projectile",
  homingOrbSummon: "projectile",
  projectile: "projectile",
  rush: "rush",
  boss_rush: "rush",
  charge_attack: "rush",
  dash_attack: "rush",
  storm_call: "storm_call",
  stormCall: "storm_call",
  boss_swing: "boss_swing",
  bossWeaponSwing: "boss_swing",
  valentusSpin: "boss_swing",
  swing_skill: "boss_swing",
  slam: "slam",
  boss_slam: "slam",
  tremor: "tremor",
  ground_tremor: "tremor",
  weapon_seal: "weapon_seal",
  attack_seal: "weapon_seal",
  world_transition: "world_transition",
  floor_move: "world_transition",
  laser_03: "laser_03",
  laser_fire: "laser_03",
  laser_cannon: "laser_cannon",
  laser_chargezap: "laser_chargezap",
  laser_charge: "laser_charge",
  ui: "ui",
  click: "ui",
  menu_click: "ui",
  interface: "ui",
};

let audioState = {
  bgm: {},
  sfx: {},
  currentBgm: null,
  currentBgmName: null,
  unlocked: false,
  lastScreenKey: "",
  lastUiSfxAt: 0,
  bgmStartingName: null,
  bgmStartingAt: 0,
  footstepIndex: 0,
  lastFootstepAt: 0,
};

function clampVolume(v) {
  return constrain(v, 0, 1);
}

function preloadAudio() {
  // p5.sound 방식. 짧은 효과음이 HTMLAudioElement/cloneNode보다 덜 밀리고 덜 씹힌다.
  for (let name in AUDIO_FILES.bgm) {
    audioState.bgm[name] = loadSound(AUDIO_FILES.bgm[name]);
  }
  for (let name in AUDIO_FILES.sfx) {
    audioState.sfx[name] = loadSound(AUDIO_FILES.sfx[name]);
  }
}

function initAudio() {
  // preloadAudio()에서 로딩된 SoundFile의 기본 설정만 잡는다.
  try {
    for (let name in audioState.bgm) {
      const bgm = audioState.bgm[name];
      if (!bgm) continue;
      bgm.setLoop(true);
      bgm.setVolume(clampVolume(soundVolume.master * soundVolume.bgm));
    }
    for (let name in audioState.sfx) {
      const sfx = audioState.sfx[name];
      if (!sfx) continue;
      // 같은 효과음이 매우 빠르게 중복될 때도 기존 재생이 강제로 끊기지 않게 sustain 유지.
      if (typeof sfx.playMode === "function") sfx.playMode("sustain");
      sfx.setVolume(clampVolume(soundVolume.master * (name === "ui" ? soundVolume.ui : soundVolume.sfx)));
    }
  } catch (e) {
    console.warn("audio init failed", e);
  }
}

function unlockAudio() {
  audioState.unlocked = true;
  try {
    if (typeof userStartAudio === "function") userStartAudio();
  } catch (e) {}

  const key = getDesiredBgm();
  if (key) playBgm(key, true);
}

function warmUpSfx() {
  // p5.sound는 preload에서 이미 로딩하므로 별도 warm-up 없음.
}

function setAudioVolumes() {
  for (let k in audioState.bgm) {
    if (audioState.bgm[k]) audioState.bgm[k].setVolume(clampVolume(soundVolume.master * soundVolume.bgm));
  }
  for (let k in audioState.sfx) {
    if (audioState.sfx[k]) audioState.sfx[k].setVolume(clampVolume(soundVolume.master * (k === "ui" ? soundVolume.ui : soundVolume.sfx)));
  }
}

function playSfx(name, delayMs = 0) {
  const key = SFX_ALIAS[name] || name;
  const s = audioState.sfx[key];
  if (!s || !audioState.unlocked) return;

  const run = () => {
    try {
      const amp = clampVolume(soundVolume.master * (key === "ui" ? soundVolume.ui : soundVolume.sfx));
      const cue = SFX_CUE_START[key] || 0;
      // play(startTime, rate, amp, cueStart)
      s.play(0, 1, amp, cue);
    } catch (e) {
      console.warn("sfx play failed", key, e);
    }
  };

  if (delayMs > 0) setTimeout(run, delayMs);
  else run();
}


function stopSfx(name) {
  const key = SFX_ALIAS[name] || name;
  const s = audioState.sfx[key];
  if (!s) return;
  try {
    if (typeof s.stop === "function") s.stop();
  } catch (e) {}
}

function updateFootstepSfx(isMoving) {
  if (!audioState.unlocked || !isMoving) return;
  const now = (typeof millis === "function") ? millis() : Date.now();
  const interval = 360;
  if (now - (audioState.lastFootstepAt || 0) < interval) return;
  audioState.lastFootstepAt = now;
  audioState.footstepIndex = 1 - (audioState.footstepIndex || 0);
  playSfx(audioState.footstepIndex === 0 ? "walk1" : "walk2");
}

function playUiSfx() {
  if (!audioState.unlocked) return;
  const now = millis ? millis() : Date.now();
  if (now - (audioState.lastUiSfxAt || 0) < 45) return;
  audioState.lastUiSfxAt = now;
  playSfx("ui");
}

function stopBgm() {
  // p5.SoundFile은 같은 파일에 loop()가 여러 번 걸리면 겹쳐 들릴 수 있어서
  // 현재 곡뿐 아니라 모든 BGM을 확실히 정리한다.
  try {
    for (let k in audioState.bgm) {
      const bgm = audioState.bgm[k];
      if (bgm && typeof bgm.stop === "function") bgm.stop();
    }
  } catch (e) {}
  audioState.currentBgm = null;
  audioState.currentBgmName = null;
  audioState.bgmStartingName = null;
  audioState.bgmStartingAt = 0;
}

function playBgm(name, force = false) {
  if (!name) {
    stopBgm();
    return;
  }
  if (!audioState.unlocked) return;

  const next = audioState.bgm[name];
  if (!next) return;

  const vol = clampVolume(soundVolume.master * soundVolume.bgm);
  const now = (typeof millis === "function") ? millis() : Date.now();

  // 이미 같은 BGM을 재생 중이면 볼륨만 갱신하고 절대 loop()를 다시 호출하지 않는다.
  if (audioState.currentBgmName === name && audioState.currentBgm === next) {
    try { next.setVolume(vol); } catch (e) {}

    // loop() 호출 직후 isPlaying()이 잠깐 false처럼 보일 수 있어서 중복 loop 방지용 유예를 둔다.
    if (audioState.bgmStartingName === name && now - (audioState.bgmStartingAt || 0) < 1200) {
      return;
    }

    // 정말로 멈춘 경우에만 재시작한다. force여도 이미 재생 중이면 재시작하지 않는다.
    if (!next.isPlaying()) {
      try {
        audioState.bgmStartingName = name;
        audioState.bgmStartingAt = now;
        next.loop(0, 1, vol);
      } catch (e) {}
    }
    return;
  }

  // 곡이 바뀔 때만 전체 BGM 정지 후 새 곡 시작.
  stopBgm();
  audioState.currentBgm = next;
  audioState.currentBgmName = name;
  audioState.bgmStartingName = name;
  audioState.bgmStartingAt = now;
  try {
    next.setVolume(vol);
    next.loop(0, 1, vol);
  } catch (e) {
    console.warn("bgm play failed", name, e);
  }
}

function getDesiredBgm() {
  const bgmScreen =
    screen === SCREEN.PAUSE || screen === SCREEN.INVENTORY ? previousScreen : screen;

  if (bgmScreen === SCREEN.TITLE || bgmScreen === SCREEN.PROLOGUE || bgmScreen === SCREEN.INTRO || bgmScreen === SCREEN.TUTORIAL) {
    return "title";
  }
  if (bgmScreen === SCREEN.ENDING) return "ending";
  if ((bgmScreen === SCREEN.BATTLE || bgmScreen === SCREEN.DIALOG) && battle && battle.bossId) {
    if (BOSSES[battle.bossId]) return battle.bossId;
  }
  return null;
}

function updateAutoBgm() {
  if (!audioState.bgm || !audioState.unlocked) return;
  const key = getDesiredBgm();
  if (key !== audioState.currentBgmName) {
    playBgm(key);
  } else if (key && audioState.currentBgm && !audioState.currentBgm.isPlaying()) {
    const now = (typeof millis === "function") ? millis() : Date.now();
    // loop 시작 직후 상태 확인이 흔들릴 수 있으니 바로 재호출하지 않는다.
    if (!(audioState.bgmStartingName === key && now - (audioState.bgmStartingAt || 0) < 1200)) {
      playBgm(key, true);
    }
  }
}
