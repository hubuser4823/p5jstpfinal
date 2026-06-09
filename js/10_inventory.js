// =====================================================
// 10_inventory.js
// 인벤토리 / 아이템 사용 / 장비 교체
// =====================================================

const INV_PAGE_SIZE = 6;

function toggleInventory() {
  if (screen === SCREEN.INVENTORY) {
    playUiSfx();
    screen = previousScreen;
    inventory.open = false;
  } else if (screen === SCREEN.CORRIDOR || screen === SCREEN.BATTLE) {
    playUiSfx();
    previousScreen = screen;
    screen = SCREEN.INVENTORY;
    inventory.open = true;
  }
}

function addItem(item) {
  let found = inventory.items.find((it) => it.id === item.id && it.type === item.type);
  if (found) found.amount += item.amount || 1;
  else inventory.items.push({ ...item, amount: item.amount || 1 });
}

function addTool(toolId) {
  if (!inventory.tools.includes(toolId)) inventory.tools.push(toolId);
}

function drawInventory() {
  if (previousScreen === SCREEN.BATTLE && battle.active) drawBattleScreen();
  else drawCorridor();

  fill(0, 230);
  stroke(255);
  strokeWeight(5);
  rect(width / 2, height - 180, width - 30, 330, 8);

  drawInventoryTabs();
  drawInventoryList();
  drawInventoryFooter();
  drawInventoryDetailModal();
}

function drawInventoryTabs() {
  let y = height - 315;
  let itemHover = rectContains(mouseX, mouseY, width / 4, y, width / 2 - 20, 60);
  let toolHover = rectContains(mouseX, mouseY, (width / 4) * 3, y, width / 2 - 20, 60);

  noStroke();
  fill(inventory.tab === "items" || itemHover ? 255 : 30);
  rect(width / 4, y, width / 2 - 20, 60, 6);
  fill(inventory.tab === "tools" || toolHover ? 255 : 30);
  rect((width / 4) * 3, y, width / 2 - 20, 60, 6);

  fill(inventory.tab === "items" || itemHover ? 0 : 255);
  textSize(30);
  text("아이템", width / 4, y + 10);
  fill(inventory.tab === "tools" || toolHover ? 0 : 255);
  text("도구 / 장비", (width / 4) * 3, y + 10);
}

function drawInventoryList() {
  let list = inventory.tab === "items" ? inventory.items : inventory.tools.map((id) => toolInfo(id));
  let maxPage = max(0, ceil(list.length / INV_PAGE_SIZE) - 1);
  inventory.page = clampValue(inventory.page, 0, maxPage);
  let start = inventory.page * INV_PAGE_SIZE;
  let shown = list.slice(start, start + INV_PAGE_SIZE);

  textAlign(LEFT, CENTER);
  textSize(22);
  for (let i = 0; i < shown.length; i++) {
    let x = i % 2 === 0 ? width / 4 : (width / 4) * 3;
    let y = height - 235 + floor(i / 2) * 58;
    let hover = rectContains(mouseX, mouseY, x, y, width / 2 - 70, 48);
    if (hover) {
      fill(255);
      noStroke();
      rect(x, y, width / 2 - 70, 48, 5);
      fill(0);
    } else {
      fill(255);
    }

    let obj = shown[i];
    let label = inventory.tab === "items" ? `${obj.name} x${obj.amount}` : equipmentLabel(obj);
    text(label, x - (width / 4) + 60, y + 2);
  }

  // 설명
  let hovered = getHoveredInventoryEntry();
  if (hovered) {
    fill(180);
    textSize(15);
    textAlign(CENTER, CENTER);
    let desc = inventory.tab === "items" ? hovered.desc : hovered.desc;
    text(desc, width / 2, height - 45, width - 160, 35);
  }
}

function drawInventoryFooter() {
  textAlign(CENTER, CENTER);
  textSize(16);
  fill(150);
  let listLen = inventory.tab === "items" ? inventory.items.length : inventory.tools.length;
  let maxPage = max(0, ceil(listLen / INV_PAGE_SIZE) - 1);
  text(`페이지 ${inventory.page + 1} / ${maxPage + 1}    ←/→ 또는 하단 버튼`, width / 2, height - 75);

  drawButton("이전", width - 260, height - 80, 120, 42);
  drawButton("다음", width - 120, height - 80, 120, 42);
}

function toolInfo(id) {
  return WEAPONS[id] || SHIELDS[id] || { id, name: id, category: "알 수 없음", desc: "정보 없음" };
}

function equipmentLabel(obj) {
  let eq = "";
  if (player.equipped.weapon === obj.id) eq = " [장착 무기]";
  if (player.equipped.shield === obj.id) eq = " [장착 방패]";
  return `${obj.name} / ${obj.category}${eq}`;
}

function getHoveredInventoryEntry() {
  let list = inventory.tab === "items" ? inventory.items : inventory.tools.map((id) => toolInfo(id));
  let start = inventory.page * INV_PAGE_SIZE;
  let shown = list.slice(start, start + INV_PAGE_SIZE);

  for (let i = 0; i < shown.length; i++) {
    let x = i % 2 === 0 ? width / 4 : (width / 4) * 3;
    let y = height - 235 + floor(i / 2) * 58;
    if (rectContains(mouseX, mouseY, x, y, width / 2 - 70, 48)) return shown[i];
  }
  return null;
}

function drawInventoryDetailModal() {
  if (!inventory.selected) return;
  const entry = inventory.selected.entry;
  const isItem = inventory.selected.tab === "items";

  noStroke();
  fill(0, 150);
  rect(width / 2, height / 2, width, height);

  // 설명/설정 문장이 길어도 잘리지 않도록 창을 세로로 넉넉하게 키움
  const boxW = min(820, width - 120);
  const boxH = min(520, height - 120);
  const boxX = width / 2;
  const boxY = height / 2;
  const top = boxY - boxH / 2;

  fill(0, 245);
  stroke(255);
  strokeWeight(4);
  rect(boxX, boxY, boxW, boxH, 12);

  noStroke();
  textAlign(CENTER, CENTER);
  fill(255, 225, 150);
  textSize(32);
  text(entry.name || entry.id, boxX, top + 48);

  fill(210);
  textSize(18);
  const typeText = isItem ? "소모 아이템" : `${entry.category || "장비"}`;
  text(typeText, boxX, top + 88);

  fill(255);
  textSize(19);
  textLeading(28);
  text(entry.desc || "설명이 없다.", boxX, top + 130, boxW - 90, 90);

  // '설정:' 라벨 제거. 설정 문장만 자연스럽게 표시.
  fill(175);
  textSize(16);
  textLeading(25);
  const lore = entry.lore || (isItem ? "탑 안에서 발견된 소모품. 누군가의 전투 흔적이 남아 있다." : "동료 또는 근위대가 남긴 장비. 사용자의 기억과 전투 방식이 희미하게 배어 있다.");
  text(lore, boxX, top + 235, boxW - 90, boxH - 340);

  const buttonY = top + boxH - 58;
  if (isItem) {
    drawButton("사용", boxX - 90, buttonY, 150, 48);
  } else {
    const equipped = player.equipped.weapon === entry.id || player.equipped.shield === entry.id;
    drawButton(equipped ? "장착 중" : "장착", boxX - 90, buttonY, 150, 48);
  }
  drawButton("닫기", boxX + 90, buttonY, 150, 48);
}

function handleInventoryModalMouse() {
  if (!inventory.selected) return false;
  const entry = inventory.selected.entry;
  const isItem = inventory.selected.tab === "items";

  const boxH = min(520, height - 120);
  const boxY = height / 2;
  const top = boxY - boxH / 2;
  const buttonY = top + boxH - 58;

  if (rectContains(mouseX, mouseY, width / 2 + 90, buttonY, 150, 48)) {
    playUiSfx();
    inventory.selected = null;
    return true;
  }
  if (rectContains(mouseX, mouseY, width / 2 - 90, buttonY, 150, 48)) {
    playUiSfx();
    if (isItem) useItem(entry.id);
    else equipTool(entry.id);
    inventory.selected = null;
    return true;
  }
  return true;
}

function handleInventoryMouse() {
  if (handleInventoryModalMouse()) return;
  let y = height - 315;
  if (rectContains(mouseX, mouseY, width / 4, y, width / 2 - 20, 60)) {
    playUiSfx();
    inventory.tab = "items";
    inventory.page = 0;
    return;
  }
  if (rectContains(mouseX, mouseY, (width / 4) * 3, y, width / 2 - 20, 60)) {
    playUiSfx();
    inventory.tab = "tools";
    inventory.page = 0;
    return;
  }

  if (rectContains(mouseX, mouseY, width - 260, height - 80, 120, 42)) {
    playUiSfx();
    inventory.page = max(0, inventory.page - 1);
    return;
  }
  if (rectContains(mouseX, mouseY, width - 120, height - 80, 120, 42)) {
    playUiSfx();
    inventory.page++;
    return;
  }

  let entry = getHoveredInventoryEntry();
  if (!entry) return;

  playUiSfx();
  inventory.selected = { tab: inventory.tab, entry };
}

function useItem(itemId) {
  let item = inventory.items.find((it) => it.id === itemId);
  if (!item) return;

  if (item.type === "heal") {
    if (player.hp >= player.maxHp) return;
    player.hp = min(player.maxHp, player.hp + item.heal);
    playSfx("item_heal");
    item.amount--;
    addEffect(player.x || width / 2, player.y || height / 2, [120, 255, 140], 10, 9);
    if (item.amount <= 0) inventory.items = inventory.items.filter((it) => it !== item);
  }
}

function equipTool(toolId) {
  if (WEAPONS[toolId]) player.equipped.weapon = toolId;
  if (SHIELDS[toolId]) player.equipped.shield = toolId;
}
