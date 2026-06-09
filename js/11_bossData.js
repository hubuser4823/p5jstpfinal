// =====================================================
// 11_bossData.js
// 사용자 설정 기반 4세계 x 중간/최종보스 = 8보스 설정 / 드랍 / 대화 / 패턴
// =====================================================

const BOSSES = {
  w1_mid: {
    id: "w1_mid",
    world: 1,
    title: "1세계 중간보스",
    name: "왕실 근위대 발렌투스",
    lore: "라틴어 valēns에서 변형된 이름. 강하고 유능하다는 뜻과 달리, 그는 특별한 영웅이 아닌 평범하지만 굳센 왕실 근위대였다. 브레누스와 무기를 바꾸고 탑을 지키는 약속을 이어 왔다.",
    moving: false,
    contactDamage: 18,
    maxHp: 220,
    size: 108,
    color: [176, 184, 190],
    weaponKind: "greatsword",
    patterns: ["valentusSpin", "battleCry", "valentusSpin", "bossWeaponSwing"],
    skillNames: {
      valentusSpin: "회전 베기",
      battleCry: "전장의 함성",
      bossWeaponSwing: "느리지만 호쾌한 일격",
    },
    drop: {
      tools: ["knight_greatsword"],
      items: [{ id: "valentus_oath", name: "발렌투스의 맹세", type: "heal", amount: 1, heal: 45, desc: "HP를 45 회복한다.", lore: "평범한 근위병이 수백 년 동안 지킨 약속의 흔적. 강함보다 버티는 의지가 먼저였음을 알려준다." }]
    },
    dialogue: {
      before: [
        { speaker: "발렌투스", text: "흥미롭구나, 야망가여. 그런 전투들을 겪었음에도 멈추지 않는다라." },
        { speaker: "주인공", text: "동료들의 희생을 헛되어 할수는 없는 법." },
        { speaker: "발렌투스", text: "동료라...이제는 잘 기억나지 않는군." },
        { speaker: "발렌투스", text: "나는 평범한 근위병 발렌투스. 그러니 평범하게, 끝까지 막겠다." },
      ],
      after: [
        { speaker: "발렌투스", text: "아무래도... 나는 여기까지인 것 같군." },
        { speaker: "발렌투스", text: "그 검은 원래 내 것이 아니다. 누군가와 나눈, 기한 없는 약속의 상징이다." },
        { speaker: "주인공", text: "약속까지 들고 가라는 뜻인가." },
        { speaker: "발렌투스", text: "네가 왕의 그릇이라면... 그 무게를 알아야 한다." },
      ],
    },
  },

  w1_final: {
    id: "w1_final",
    world: 1,
    title: "1세계 최종보스 / 왕의 4기사",
    name: "기사 브레누스",
    lore: "Brennus에서 유래한 이름. 왕의 4기사 중 한 명이며 발렌투스의 절친한 친구. 왕이 사라졌을 때 발렌투스와 무기를 바꾸고, 서로의 이름으로 탑을 지키기로 했다.",
    moving: false,
    contactDamage: 22,
    maxHp: 330,
    size: 120,
    color: [210, 210, 220],
    weaponKind: "greatsword",
    patterns: ["valentusSpin", "brenusDoubleSlam", "bossWeaponSwing", "swordWave", "valentusSpin"],
    skillNames: {
      valentusSpin: "회전 베기",
      brenusDoubleSlam: "연속 내리치기",
      bossWeaponSwing: "왕의 기사식 대검술",
      swordWave: "브레누스의 검기",
    },
    drop: {
      tools: ["royal_guard_halberd", "knight_greatsword"],
      items: []
    },
    dialogue: {
      before: [
        { speaker: "브레누스", text: "그 검은... 발렌투스가 들고 있던 나의 검이군." },
        { speaker: "주인공", text: "그는 끝까지 길을 막았다. 점차 희미해져가는 기억 속에서." },
        { speaker: "브레누스", text: "그 녀석답다. 나보다 강하지 않아도, 나보다 오래 버티는 친구였지." },
        { speaker: "브레누스", text: "왕의 4기사 브레누스. 이제 내 이름으로 너를 시험하겠다." },
      ],
      after: [
        { speaker: "브레누스", text: "발렌투스... 약속은 지켰다." },
        { speaker: "브레누스", text: "우리는 서로의 무기를 바꾸고 탑을 지켰다. 왕이 돌아올 때까지, 혹은 왕의 그릇이 나타날 때까지." },
        { speaker: "주인공", text: "그릇이라니. 나는 아직 잃은 것밖에 없다." },
        { speaker: "브레누스", text: "잃은 것을 등에 지고도 걷는 자가 왕관의 무게를 알 수 있다." },
      ],
    },
  },

  w2_mid: {
    id: "w2_mid",
    world: 2,
    title: "2세계 중간보스",
    name: "처형자 스트라게스",
    lore: "strāgēs, 학살과 참극에서 파생된 이름. 왕국 혼란기에 수많은 처형을 집행했다. 그의 도끼날은 금안을 가진 사형수 앞에서 부서졌고, 그날의 사형은 끝내 집행되지 않았다.",
    moving: false,
    contactDamage: 24,
    maxHp: 390,
    size: 126,
    color: [178, 74, 48],
    weaponKind: "axe",
    patterns: ["tremorLine", "executionMassacre", "bossWeaponSwing", "groundSlam", "tremorLine"],
    skillNames: {
      tremorLine: "땅울림",
      executionMassacre: "처형자의 학살",
      bossWeaponSwing: "참수 집행",
      groundSlam: "부러진 도끼날",
    },
    drop: {
      tools: ["executioner_axe"],
      items: [{ id: "broken_axe_fragment", name: "부서진 도끼날", type: "heal", amount: 1, heal: 55, desc: "HP를 55 회복한다.", lore: "스트라게스의 도끼에서 떨어진 조각. 금안을 가진 사형수와 미완의 처형을 떠올리게 한다." }]
    },
    dialogue: {
      before: [
        { speaker: "스트라게스", text: "죄목은 묻지 않는다. 이 탑을 오르는 것만으로도 충분하다. 죄인이여." },
        { speaker: "주인공", text: "나는 아직 심판받을 만큼 끝나지 않았다." },
        { speaker: "스트라게스", text: "그 말도 처형대 위에서 많이 들었다. 여기서 집행해주마. 네 처형을." },
      ],
      after: [
        { speaker: "스트라게스", text: "또... 끝내지 못했군." },
        { speaker: "스트라게스", text: "금안을 가진 사형수도, 너도. 처형은 늘 마지막 순간에 어긋난다." },
      ],
    },
  },

  w2_final: {
    id: "w2_final",
    world: 2,
    title: "2세계 최종보스 / 왕의 4기사",
    name: "노장 마크로",
    lore: "Tibérius 황제를 섬긴 로마의 장군에서 유래한 이름. 왕에게 인정받아 4기사가 되었고 누구보다 왕좌에 가까이 다가갔으나, 왕이 사라진 날 그에게 들어온 것은 금관이 아닌 족쇄였다.",
    moving: true,
    contactDamage: 0,
    maxHp: 470,
    size: 102,
    color: [195, 116, 66],
    weaponKind: "spear",
    patterns: ["phantomCharge", "dismountThrust", "bossWeaponSwing", "telegraphDash", "phantomCharge"],
    skillNames: {
      phantomCharge: "환영 돌진",
      dismountThrust: "낙마 찌르기",
      bossWeaponSwing: "지휘관의 휩쓸기",
      telegraphDash: "기병 돌격",
    },
    drop: { tools: ["commander_lance"], items: [] },
    dialogue: {
      before: [
        { speaker: "마크로", text: "왕좌를 노리는 자여. 그대는 나와 목적이 같은 듯 하군." },
        { speaker: "주인공", text: "그런데도 이 탑을 막고 있나." },
        { speaker: "마크로", text: "왕이 사라진 날, 나는 왕좌를 노렸다. 그리고 깨달았다. 그 이면을." },
        { speaker: "마크로", text: "무지한 자여. 지휘관의 군창. 이 깃발 아래에서 네 진로를 끊겠다." },
      ],
      after: [
        { speaker: "마크로", text: "허무하군···. 야망 따윈 없는 자에게···. 이 나를···뭘로 보고······. " },
        { speaker: "마크로", text: "아아, 왕이시여..." },
      ],
    },
  },

  w3_mid: {
    id: "w3_mid",
    world: 3,
    title: "3세계 중간보스",
    name: "늑대기사 보메흔",
    lore: "마법소녀의 무기 이름 모베흔에서 변형된 이름. 늑대처럼 거리를 좁히고, 사냥감이 흔들리는 순간 목을 노린다.",
    moving: true,
    contactDamage: 0,
    maxHp: 420,
    size: 94,
    color: [80, 125, 210],
    weaponKind: "sword",
    patterns: ["wolfLeap", "wolfBiteBleed", "homingOrbSummon", "telegraphDash", "wolfBiteBleed"],
    skillNames: {
      wolfLeap: "늑대의 도약",
      wolfBiteBleed: "늑대의 습격",
      homingOrbSummon: "그림자 영탄",
      telegraphDash: "사냥 개시",
    },
    drop: {
      tools: ["wolf_blade"],
      items: [{ id: "wolf_fang", name: "늑대의 송곳니", type: "heal", amount: 1, heal: 65, desc: "HP를 65 회복한다.", lore: "보메흔이 남긴 송곳니. 손에 쥐면 추격당하는 감각과 살아남았다는 안도감이 동시에 든다." }]
    },
    dialogue: {
      before: [
        { speaker: "보메흔", text: "네 발소리가 흔들린다. 피 냄새도 난다." },
        { speaker: "주인공", text: "내 피만은 아니다." },
        { speaker: "보메흔", text: "그렇다면 더 좋다. 무리의 냄새를 가진 사냥감은 오래 버티니까." },
      ],
      after: [
        { speaker: "보메흔", text: "물어뜯어도... 네 걸음은 멈추지 않는군." },
        { speaker: "주인공", text: "이미 너무 많은 이들이 나를 앞으로 밀고 있다." },
      ],
    },
  },

  w3_final: {
    id: "w3_final",
    world: 3,
    title: "3세계 최종보스 / 왕의 4기사",
    name: "맹세의 기사 보롱테",
    lore: "프랑스어 volonté, 의지에서 유래한 이름. 날렵한 연속 공격이 특징인 4기사. 그녀는 노력한다면 누구나 뛰어나고 좋은 사람이 될 수 있다고 믿었다.",
    moving: true,
    contactDamage: 0,
    maxHp: 360,
    size: 82,
    color: [80, 110, 245],
    weaponKind: "rapier",
    patterns: ["fourKnightResolve", "salvationLeap", "bossWeaponSwing", "homingOrbSummon", "edgeLaserCross", "telegraphDash"],
    skillNames: {
      fourKnightResolve: "4기사의 결의",
      salvationLeap: "구세의 도약",
      bossWeaponSwing: "푸른 맹세",
      telegraphDash: "비바람 연격",
      homingOrbSummon: "푸른 빗방울",
      edgeLaserCross: "폭풍의 십자선",
    },
    drop: { tools: ["volonte_straight_sword"], items: [] },
    dialogue: {
      before: [
        { speaker: "보롱테", text: "폭풍우 속에서 한 남자가 내게 손을 내밀었다." },
        { speaker: "보롱테", text: "그날부터 나는 믿었다. 노력한다면 누구나 좋은 사람이 될 수 있다고." },
        { speaker: "주인공", text: "그 믿음이 아직도 남아 있나." },
        { speaker: "보롱테", text: "그것만이 남아 있기에 검을 든다. 네 의지도 보여라." },
      ],
      after: [
        { speaker: "보롱테", text: "노력은... 배신하지 않는다고 믿었는데..." },
        { speaker: "주인공", text: "배신한 것이 아니라, 누군가에게 이어진 것일지도 모른다." },
        { speaker: "보롱테", text: "그런가... 그렇다면 내 의지도 네게... 왕의 그릇이여..." },
      ],
    },
  },

  w4_mid: {
    id: "w4_mid",
    world: 4,
    title: "4세계 중간보스",
    name: "첫 왕 아우로스의 환영",
    lore: "Aurum, 금에서 유래한 이름. 탑 위에서 처음 자격을 인정받은 왕의 환영. 지금의 그는 실체가 아니라 금관이 비추는 시험에 가깝다.",
    moving: true,
    contactDamage: 0,
    maxHp: 560,
    size: 100,
    color: [235, 202, 75],
    weaponKind: "crown",
    patterns: ["tremorLine", "stormCall", "kingShout", "valentusSpin", "crownBeams", "radialLaser", "royalGaze", "thronePortals"],
    skillNames: {
      tremorLine: "땅울림",
      stormCall: "폭풍 부르기",
      kingShout: "왕의 외침",
      valentusSpin: "왕의 회전 베기",
      crownBeams: "황금의 심판",
      radialLaser: "왕의 사방섬광",
      royalGaze: "왕의 시선",
      thronePortals: "왕좌의 포문",
    },
    drop: {
      tools: [],
      items: [{ id: "auros_gold", name: "아우로스의 금편", type: "heal", amount: 1, heal: 85, desc: "HP를 85 회복한다.", lore: "첫 왕의 환영에서 떨어진 금빛 파편. 따뜻하지만 오래 쥐면 손목에 족쇄가 감기는 느낌이 든다." }]
    },
    dialogue: {
      before: [
        { speaker: "아우로스", text: "나는 첫 왕의 이름을 빌린 환영." },
        { speaker: "아우로스", text: "왕은 사라졌고, 왕관은 다음 머리를 찾는다." },
        { speaker: "주인공", text: "나는 머리를 내밀러 온 게 아니다." },
        { speaker: "아우로스", text: "왕관은 그런 자를 가장 오래 바라본다." },
      ],
      after: [
        { speaker: "아우로스", text: "놀랍군... 말했듯 나는 왕의 환영. 왕관을 위해 나를 찾아오거라. 왕의 그릇이여." },
      ],
    },
  },

  w4_final: {
    id: "w4_final",
    world: 4,
    title: "4세계 최종보스 / 왕의 4기사",
    name: "불굴의 기사 미마스",
    lore: "거인을 뜻하는 라틴어에서 유래한 이름. 멸망한 거인족의 몇 안 되는 후예이며, 왕의 4기사 중 가장 강한 존재. 느리지만 거대한 힘과 마력으로 다른 기사들의 기술까지 구사한다.",
    moving: false,
    contactDamage: 32,
    maxHp: 780,
    size: 152,
    color: [185, 170, 135],
    weaponKind: "greatsword",
    patterns: ["groundSlam", "jumpSlam", "bossWeaponSwing", "mimasMemory", "stormCall", "kingShout", "brenusDoubleSlam", "radialLaser", "weaponSeal", "royalGaze", "thronePortals", "crownBrand"],
    skillNames: {
      groundSlam: "거인 강타",
      jumpSlam: "미마스의 낙성",
      bossWeaponSwing: "특대검 붕괴참",
      mimasMemory: "4기사의 기억",
      stormCall: "아우로스의 폭풍",
      kingShout: "왕의 외침",
      brenusDoubleSlam: "브레누스의 연속 내리치기",
      radialLaser: "거인의 사방섬광",
      weaponSeal: "왕명: 공격 봉인",
      royalGaze: "왕의 시선",
      thronePortals: "왕좌의 포문",
      crownBrand: "왕의 낙인",
    },
    drop: { tools: [], items: [] },
    dialogue: {
      before: [
        { speaker: "미마스", text: "왔느냐..." },
        { speaker: "주인공", text: "수백 년이 지났음에도, 왕은 돌아오지 않았다." },
        { speaker: "미마스", text: "알고 있다. 그래서 더 오래 기다렸다. 왕의 혈통, 왕의 그릇, 혹은 왕관을 견딜 자를." },
        { speaker: "미마스", text: "멸망한 거인의 후예, 불굴의 기사 미마스. 마지막으로 묻겠다." },
        { speaker: "미마스", text: "너는 왕이 될 것인가." },
      ],
      after: [
        { speaker: "미마스", text: "불굴은... 무너지지 않는다는 뜻이 아니다." },
        { speaker: "미마스", text: "무너진 뒤에도 다시 일어날 이유를 잃지 않는다는 뜻이다." },
        { speaker: "주인공", text: "나는 왕이 되러 온 게 아니다." },
        { speaker: "미마스", text: "그대 또한 분명 왕관을 원할 터. 자신을 받아들이거라..." },
      ],
    },
  },
};
