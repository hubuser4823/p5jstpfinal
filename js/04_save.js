// =====================================================
// 04_save.js
// 저장 / 불러오기
// =====================================================

function saveKey() {
  return `towerGameSave_${currentUser || "guest"}_v1`;
}

function createSaveData() {
  return {
    version: SAVE_VERSION,
    savedAt: Date.now(),
    user: currentUser,
    game: {
      currentWorld: game.currentWorld,
      currentStage: game.currentStage,
      clearedBossIds: [...game.clearedBossIds],
      defeatedBossCount: game.defeatedBossCount,
      endingSeen: game.endingSeen,
    },
    player: {
      worldX: player.worldX,
      worldY: player.worldY,
      hp: player.hp,
      maxHp: player.maxHp,
      stamina: player.stamina,
      maxStamina: player.maxStamina,
      equipped: { ...player.equipped },
    },
    inventory: {
      items: JSON.parse(JSON.stringify(inventory.items)),
      tools: [...inventory.tools],
      tab: inventory.tab,
      page: inventory.page,
    },
  };
}

function saveGame(manual = true) {
  if (!currentUser) {
    alert("로그인 후 저장할 수 있습니다.");
    return false;
  }

  localStorage.setItem(saveKey(), JSON.stringify(createSaveData()));
  if (manual) alert("저장 완료");
  return true;
}

function loadGame(showAlert = true) {
  if (!currentUser) {
    alert("로그인 후 불러올 수 있습니다.");
    return false;
  }

  let raw = localStorage.getItem(saveKey());
  if (!raw) {
    if (showAlert) alert("저장 데이터가 없습니다.");
    return false;
  }

  try {
    let data = JSON.parse(raw);
    if (data.version !== SAVE_VERSION) {
      alert("저장 데이터 버전이 다릅니다.");
      return false;
    }

    game.currentWorld = data.game.currentWorld;
    game.currentStage = data.game.currentStage;
    game.clearedBossIds = data.game.clearedBossIds || [];
    game.defeatedBossCount = data.game.defeatedBossCount || game.clearedBossIds.length;
    game.endingSeen = data.game.endingSeen || false;

    player.worldX = data.player.worldX ?? 0;
    player.worldY = data.player.worldY ?? 0;
    // patch14부터 세계별 복도가 분리되어 오래된 저장의 큰 음수 좌표를 현재 세계 복도 안으로 보정한다.
    player.worldX = clampValue(player.worldX, -corridor.width / 2 + 20, corridor.width / 2 - 20);
    player.worldY = clampValue(player.worldY, -corridor.length, 0);
    player.hp = data.player.hp ?? PLAYER_MAX_HP;
    player.maxHp = data.player.maxHp ?? PLAYER_MAX_HP;
    player.stamina = data.player.stamina ?? PLAYER_MAX_STAMINA;
    player.maxStamina = data.player.maxStamina ?? PLAYER_MAX_STAMINA;
    player.equipped = data.player.equipped || { weapon: "vanguard_halberd", shield: "old_kite_shield" };

    inventory.items = data.inventory.items || [];
    inventory.tools = data.inventory.tools || [];
    inventory.tab = data.inventory.tab || "items";
    inventory.page = data.inventory.page || 0;
    inventory.open = false;

    screen = SCREEN.CORRIDOR;
    if (showAlert) alert("불러오기 완료");
    return true;
  } catch (e) {
    alert("저장 데이터를 읽는 중 오류가 발생했습니다.");
    return false;
  }
}

function autoSaveAfterBoss() {
  if (currentUser) saveGame(false);
}
