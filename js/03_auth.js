// =====================================================
// 03_auth.js
// 과제용 localStorage 로그인 / 회원가입
// Firebase Google 로그인은 README 참고. 여기에는 끼울 자리만 남겨둠.
// =====================================================

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || {};
  } catch (e) {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function encodePassword(pw) {
  // 과제용 최소 구현. 실제 서비스 보안용 아님.
  return btoa(unescape(encodeURIComponent(pw)));
}

function tryAutoLogin() {
  let saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  if (saved) {
    currentUser = saved;
    screen = SCREEN.TITLE;
  }
}

function registerLocalUser() {
  playUiSfx();
  let id = prompt("회원가입 ID를 입력하세요.");
  if (!id) return;
  id = id.trim();

  let pw = prompt("비밀번호를 입력하세요.");
  if (!pw) return;

  let users = loadUsers();
  if (users[id]) {
    authMessage = "이미 존재하는 ID입니다.";
    return;
  }

  users[id] = {
    id,
    password: encodePassword(pw),
    createdAt: Date.now(),
  };
  saveUsers(users);
  authMessage = "회원가입 완료. 이제 로그인하세요.";
}

function loginLocalUser() {
  playUiSfx();
  let id = prompt("ID를 입력하세요.");
  if (!id) return;
  id = id.trim();

  let pw = prompt("비밀번호를 입력하세요.");
  if (!pw) return;

  let users = loadUsers();
  if (!users[id] || users[id].password !== encodePassword(pw)) {
    authMessage = "ID 또는 비밀번호가 다릅니다.";
    return;
  }

  currentUser = id;
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, id);
  authMessage = "로그인 완료.";
  screen = SCREEN.TITLE;
  if (typeof unlockAudio === "function") unlockAudio();
}

function logoutLocalUser() {
  playUiSfx();
  currentUser = null;
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  screen = SCREEN.AUTH;
}

function drawAuthScreen() {
  background(5);
  drawCrownBackdrop();

  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(64);
  text(GAME_TITLE, width / 2, height / 2 - 190);

  textSize(22);
  fill(180);
  text("localStorage 기반 과제용 로그인", width / 2, height / 2 - 125);
  fill(255);
  text(authMessage, width / 2, height / 2 - 75);

  drawButton("로그인", width / 2 - 130, height / 2 + 10, 200, 64);
  drawButton("회원가입", width / 2 + 130, height / 2 + 10, 200, 64);

  fill(120);
  textSize(16);
  text("※ 실제 구글 로그인은 Firebase 설정이 필요해서 프로젝트 정보 입력 후 연결해야 함", width / 2, height - 80);
}

function handleAuthMouse() {
  if (rectContains(mouseX, mouseY, width / 2 - 130, height / 2 + 10, 200, 64)) {
    loginLocalUser();
  } else if (rectContains(mouseX, mouseY, width / 2 + 130, height / 2 + 10, 200, 64)) {
    registerLocalUser();
  }
}
