// =====================================================
// 06_dialog.js
// 대화 / 독백 시스템
// =====================================================

function startDialog(lines, onEnd = null, backdrop = null) {
  const safeLines = Array.isArray(lines) && lines.length > 0
    ? lines.map((dlgLine) => ({
        speaker: dlgLine.speaker || "",
        text: dlgLine.text || "..."
      }))
    : [{ speaker: "", text: "..." }];

  dialog.active = true;
  dialog.lines = safeLines;
  dialog.index = 0;
  dialog.onEnd = onEnd;
  dialog.backdrop = backdrop || screen;
  dialog.wait = 2;
  dialog.charTimer = 0;
  screen = SCREEN.DIALOG;
}

function currentDialogLine() {
  return dialog.lines[dialog.index] || { speaker: "", text: "" };
}

function isDialogTextFullyShown() {
  const dlgLine = currentDialogLine();
  return floor((dialog.charTimer || 0) * 2.4) >= (dlgLine.text || "").length;
}

function advanceDialog() {
  if (!dialog.active) return;
  if ((dialog.wait || 0) > 0) return;

  const dlgLine = currentDialogLine();
  const fullText = dlgLine.text || "";

  if (!isDialogTextFullyShown()) {
    dialog.charTimer = Math.ceil(fullText.length / 2.4) + 2;
    return;
  }

  dialog.index++;
  dialog.charTimer = 0;

  if (dialog.index >= dialog.lines.length) {
    const cb = dialog.onEnd;
    const fallback = dialog.backdrop || SCREEN.CORRIDOR;

    dialog.active = false;
    dialog.lines = [];
    dialog.index = 0;
    dialog.onEnd = null;
    dialog.wait = 0;
    dialog.charTimer = 0;
    dialog.backdrop = null;

    if (cb) cb();
    else screen = fallback;
  } else {
    dialog.wait = 2;
  }
}

function wrapDialogText(str, maxW) {
  const src = String(str || "");
  const result = [];
  let currentLine = "";

  for (let ch of src) {
    if (ch === "\n") {
      result.push(currentLine);
      currentLine = "";
      continue;
    }

    const test = currentLine + ch;

    if (textWidth(test) > maxW && currentLine.length > 0) {
      result.push(currentLine);
      currentLine = ch;
    } else {
      currentLine = test;
    }
  }

  result.push(currentLine);
  return result;
}

function drawDialogScreen() {
  if (dialog.wait > 0) dialog.wait--;
  dialog.charTimer = (dialog.charTimer || 0) + 1;

  if (dialog.backdrop === SCREEN.BATTLE || (battle.active && battle.boss)) {
    drawBattleFrozen();
  } else {
    drawCorridor(false);
    drawExplorationHUD();
  }

  push();
  resetMatrix();

  rectMode(CORNER);
  textAlign(LEFT, TOP);
  noStroke();

  fill(0, 205);
  rect(0, 0, width, height);

  const boxW = constrain(width * 0.72, 620, min(width - 80, 1040));
  const boxH = constrain(height * 0.34, 250, min(height - 80, 390));

  const x = (width - boxW) / 2;
  const y = (height - boxH) / 2;
  const pad = 34;

  fill(3, 3, 5, 248);
  stroke(255, 235);
  strokeWeight(5);
  rect(x, y, boxW, boxH, 14);

  fill(255, 16);
  noStroke();
  rect(
    x + pad - 14,
    y + pad - 12,
    boxW - pad * 2 + 28,
    boxH - pad * 2 + 24,
    8
  );

  const dlgLine = currentDialogLine();
  const fullText = dlgLine.text || "";
  const shownText = fullText.slice(0, floor(dialog.charTimer * 2.4));

  fill(255, 220, 145);
  textSize(28);
  textLeading(34);
  text(dlgLine.speaker || " ", x + pad, y + pad, boxW - pad * 2, 38);

  stroke(255, 70);
  strokeWeight(2);
  line(x + pad, y + pad + 48, x + boxW - pad, y + pad + 48);

  noStroke();
  fill(255);
  textSize(22);
  textLeading(32);

  const tx = x + pad;
  const ty = y + pad + 78;
  const tw = boxW - pad * 2;
  const wrapped = wrapDialogText(shownText, tw);

  for (let i = 0; i < wrapped.length; i++) {
    const yy = ty + i * 32;

    if (yy < y + boxH - 62) {
      text(wrapped[i], tx, yy);
    }
  }

  textAlign(RIGHT, BOTTOM);
  textSize(17);
  fill(isDialogTextFullyShown() ? 255 : 150);
  text(
    isDialogTextFullyShown() ? "클릭 / Enter / Space ▶" : "...",
    x + boxW - pad,
    y + boxH - 24
  );

  textAlign(CENTER, BOTTOM);
  fill(160);
  textSize(13);
  text(`${dialog.index + 1} / ${dialog.lines.length}`, x + boxW / 2, y + boxH - 22);

  pop();
}