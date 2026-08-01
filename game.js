// ============================================================
// PIXEL DASH — engine: input, physics, entities, rendering, main loop
// Loads last. Everything game-state lives here.
// ============================================================
'use strict';

// ============================================================
// INPUT
// ============================================================
const keys = {};
const pressed = {};   // true only on the frame the key went down
window.addEventListener('keydown', e => {
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
  if (!keys[e.code]) pressed[e.code] = true;
  keys[e.code] = true;
  anyKey = true;
  Audio2.unlock();
});
// clicking the title screen starts the calm theme without starting a run
canvas.addEventListener('pointerdown', () => {
  Audio2.unlock();
  if (state === 'title' && !Music.playing) Music.play('title');
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

// gamepad state, refreshed once per frame by pollGamepad()
const pad = {
  left: false, right: false, jumpHeld: false, jumpPressed: false,
  dashPressed: false, pausePressed: false, restartPressed: false,
  leftPressed: false, rightPressed: false, upPressed: false, downPressed: false,
  selPrev: false, selNext: false, anyEdge: false, connected: false,
};
let padPrev = {};
function pollGamepad() {
  pad.left = pad.right = pad.jumpHeld = pad.jumpPressed = pad.dashPressed = false;
  pad.pausePressed = pad.restartPressed = pad.selPrev = pad.selNext = pad.anyEdge = false;
  pad.leftPressed = pad.rightPressed = pad.upPressed = pad.downPressed = false;
  pad.connected = false;
  const gps = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null;
  for (const g of gps) if (g && g.connected) { gp = g; break; }
  if (!gp) { padPrev = {}; return; }
  pad.connected = true;
  const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
  const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
  const left = ax < -0.35 || b(14), right = ax > 0.35 || b(15);
  const up = ay < -0.5 || b(12), down = ay > 0.5 || b(13);
  const jump = b(0), dash = b(1) || b(2) || b(5);      // A jump; B/X/RB dash
  const start = b(9), select = b(8);                    // Start pause; Select restart
  pad.left = left; pad.right = right;
  pad.jumpHeld = jump;
  pad.jumpPressed = jump && !padPrev.jump;
  pad.dashPressed = dash && !padPrev.dash;
  pad.pausePressed = start && !padPrev.start;
  pad.restartPressed = select && !padPrev.select;
  pad.leftPressed = left && !padPrev.left;
  pad.rightPressed = right && !padPrev.right;
  pad.upPressed = up && !padPrev.up;
  pad.downPressed = down && !padPrev.down;
  pad.selPrev = pad.leftPressed || pad.upPressed;
  pad.selNext = pad.rightPressed || pad.downPressed;
  pad.anyEdge = pad.jumpPressed || pad.dashPressed || pad.pausePressed;
  padPrev = { jump, dash, start, select, left, right, up, down };
}

// ---- touch controls: virtual d-pad + A/B, shown after the first touch ----
let touchUI = false;
const touch = {
  left: false, right: false, up: false, down: false, jump: false, dash: false, pause: false,
  jumpPressed: false, dashPressed: false, pausePressed: false,
  leftPressed: false, rightPressed: false, upPressed: false, downPressed: false,
  restartPressed: false, tapped: false,
};
let touchPrev = {};
const activeTouches = new Map();               // touch identifier -> game-space point
const TOUCH_BTNS = {                           // hit boxes in game coords (drawn by drawTouchUI)
  up:    { x: 32,  y: 178, w: 34, h: 34 },
  left:  { x: 4,   y: 214, w: 36, h: 44 },
  right: { x: 58,  y: 214, w: 36, h: 44 },
  down:  { x: 32,  y: 244, w: 34, h: 24 },
  dash:  { x: 372, y: 224, w: 42, h: 42 },
  jump:  { x: 424, y: 212, w: 48, h: 52 },
  pause: { x: 448, y: 4,   w: 28, h: 22 },
};
function touchPos(t) {
  const r = canvas.getBoundingClientRect();
  return { x: (t.clientX - r.left) / r.width * VIEW_W, y: (t.clientY - r.top) / r.height * VIEW_H };
}
function refreshTouchHeld() {
  for (const k in TOUCH_BTNS) touch[k] = false;
  for (const p of activeTouches.values())
    for (const k in TOUCH_BTNS) {
      const b = TOUCH_BTNS[k];
      if (p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6) touch[k] = true;
    }
}
canvas.addEventListener('touchstart', e => {
  e.preventDefault();
  touchUI = true;
  Audio2.unlock();
  anyKey = true;
  touch.tapped = true;
  for (const t of e.changedTouches) activeTouches.set(t.identifier, touchPos(t));
  refreshTouchHeld();
  if (state === 'title' && !Music.playing) Music.play('title');
}, { passive: false });
canvas.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches)
    if (activeTouches.has(t.identifier)) activeTouches.set(t.identifier, touchPos(t));
  refreshTouchHeld();
}, { passive: false });
const _endTouch = e => {
  e.preventDefault();
  for (const t of e.changedTouches) activeTouches.delete(t.identifier);
  refreshTouchHeld();
};
canvas.addEventListener('touchend', _endTouch, { passive: false });
canvas.addEventListener('touchcancel', _endTouch, { passive: false });
// portrait on a touch device: the CSS rotate card covers the screen — pause so nothing dies off-camera
const _portraitMq = window.matchMedia('(orientation: portrait) and (pointer: coarse)');
const _onPortraitFlip = () => {
  if (_portraitMq.matches && state === 'play' && !paused) { paused = true; pauseSel = 0; settingsOpen = false; }
};
if (_portraitMq.addEventListener) _portraitMq.addEventListener('change', _onPortraitFlip);
function pollTouch() {
  touch.jumpPressed = touch.jump && !touchPrev.jump;
  touch.dashPressed = touch.dash && !touchPrev.dash;
  touch.pausePressed = touch.pause && !touchPrev.pause;
  touch.leftPressed = touch.left && !touchPrev.left;
  touch.rightPressed = touch.right && !touchPrev.right;
  touch.upPressed = touch.up && !touchPrev.up;
  touch.downPressed = touch.down && !touchPrev.down;
  touch.restartPressed = state === 'win' && touch.tapped;   // any tap leaves the victory screen
  touch.tapped = false;
  touchPrev = { jump: touch.jump, dash: touch.dash, pause: touch.pause,
                left: touch.left, right: touch.right, up: touch.up, down: touch.down };
  // synthesize the keys the menus read, so every menu works untouched
  if (touch.leftPressed) pressed['ArrowLeft'] = true;
  if (touch.rightPressed) pressed['ArrowRight'] = true;
  if (touch.upPressed) pressed['ArrowUp'] = true;
  if (touch.downPressed) pressed['ArrowDown'] = true;
  if (touch.jumpPressed) pressed['Space'] = true;
}

const Input = {
  left:  () => keys['ArrowLeft'] || keys['KeyA'] || pad.left || touch.left,
  right: () => keys['ArrowRight'] || keys['KeyD'] || pad.right || touch.right,
  up:    () => keys['ArrowUp'] || keys['KeyW'] || touch.up,
  down:  () => keys['ArrowDown'] || keys['KeyS'] || touch.down,
  jumpPressed: () => pressed['Space'] || pressed['ArrowUp'] || pressed['KeyW'] || pressed['KeyZ'] || pad.jumpPressed,
  jumpHeld: () => keys['Space'] || keys['ArrowUp'] || keys['KeyW'] || keys['KeyZ'] || pad.jumpHeld || touch.jump,
  dashPressed: () => pressed['ShiftLeft'] || pressed['ShiftRight'] || pressed['KeyX'] || pad.dashPressed || touch.dashPressed,
  restartPressed: () => pressed['KeyR'] || pad.restartPressed || touch.restartPressed,
  mutePressed: () => pressed['KeyM'],
  pausePressed: () => pressed['KeyP'] || pad.pausePressed || touch.pausePressed,
};

// tile queries
let solids = [];        // 2d array: 0 empty, 1 solid, 2 one-way, 3 spike
function bakeSolids() {
  solids = [];
  for (let r = 0; r < LVL_H; r++) {
    solids[r] = [];
    for (let c = 0; c < LVL_W; c++) {
      const ch = grid[r][c];
      solids[r][c] = ch === '#' ? 1 : ch === '=' ? 2 : ch === '^' ? 3 : 0;
    }
  }
}
function tileAt(px, py) {
  const c = Math.floor(px / TILE), r = Math.floor(py / TILE);
  if (c < 0 || c >= LVL_W) return 1;          // walls at level edges
  if (r < 0) return 0;
  if (r >= LVL_H) return 0;                    // fall out the bottom
  return solids[r][c];
}

// ============================================================
// ENTITIES
// ============================================================
let player, enemies, coins, platforms, checkpoints, flag, particles;
let camX = 0, camY = 0, shake = 0;
let score = 0, deaths = 0, elapsed = 0;
let state = 'play';                  // 'title' | 'play' | 'clear' | 'win'
let paused = false;
let pauseSel = 0;                    // pause menu: 0 resume, 1 restart, 2 settings, 3 quit
let settingsOpen = false;            // shared settings panel (title & pause)
let settingsSel = 0;                 // 0 music, 1 sfx, 2 shake, 3 reset save, 4 back
let resetArm = false;                // "are you sure?" state for reset save data
let volMusic = 1, volSfx = 1, optShake = true;
try {
  const v = JSON.parse(localStorage.getItem('pixelDash.volume') || '{}');
  if (typeof v.music === 'number') volMusic = Math.min(1, Math.max(0, v.music));
  if (typeof v.sfx === 'number') volSfx = Math.min(1, Math.max(0, v.sfx));
  if (typeof v.shake === 'boolean') optShake = v.shake;
} catch (e) {}
Audio2.sfxVol = volSfx;
function saveVolumes() {
  try { localStorage.setItem('pixelDash.volume', JSON.stringify({ music: volMusic, sfx: volSfx, shake: optShake })); } catch (e) {}
}
function wipeSaveData() {
  unlocked = 0;
  bestTimes = new Array(LEVELS.length).fill(null);
  stars = new Array(LEVELS.length).fill(false);
  srBest = null; srBestSplits = null;
  ngWind = false; ngOneHeart = false;
  coinBest = new Array(LEVELS.length).fill(null);
  // unlockable gear re-locks with the save
  validateStyle();
  refreshPlayerStyle();
  saveStyle();
  titleSel = 0;
  try {
    localStorage.removeItem('pixelDash.unlocked');
    localStorage.removeItem('pixelDash.best');
    localStorage.removeItem('pixelDash.stars');
    localStorage.removeItem('pixelDash.speedrun');
    localStorage.removeItem('pixelDash.ngplus');
    localStorage.removeItem('pixelDash.coins');
  } catch (e) {}
  Audio2.stomp();
}
let titleT = 0, anyKey = false, titleBzztT = 3;
let levelIndex = 0;
let levelSnapshot = { score: 0, deaths: 0, elapsed: 0 };   // run stats at level start, for R-restart
let springs = [], crumbles = [], socks = [], icicles = [], belts = [], caps = [], pistons = [], vents = [], zappers = [], bolts = [];
let titleSel = 0;
const MENU_SETTINGS = -1, MENU_SPEEDRUN = -2, MENU_WARDROBE = -3;   // title menu sentinels (levels use their index)
let unlocked = 0;
try { unlocked = Math.min(parseInt(localStorage.getItem('pixelDash.unlocked') || '0', 10) || 0, LEVELS.length - 1); } catch (e) {}
function saveUnlock(n) {
  if (n > unlocked) {
    unlocked = n;
    try { localStorage.setItem('pixelDash.unlocked', String(n)); } catch (e) {}
  }
}
let bestTimes = new Array(LEVELS.length).fill(null);
try {
  const b = JSON.parse(localStorage.getItem('pixelDash.best') || '[]');
  if (Array.isArray(b)) b.forEach((v, i) => { if (typeof v === 'number' && i < LEVELS.length) bestTimes[i] = v; });
} catch (e) {}
let lastLevelTime = 0, newRecord = false, lastDeathless = false, lastWorldComplete = false;
let clearT = 0;                      // time spent on the clear interstitial (speedrun auto-advance)
// ---- speedrun mode: all 20 campaign levels on one global clock ----
let speedrun = false, splits = [], srNewRecord = false;
let srBest = null, srBestSplits = null;
try {
  const sr = JSON.parse(localStorage.getItem('pixelDash.speedrun') || 'null');
  if (sr && typeof sr.best === 'number') {
    srBest = sr.best;
    if (Array.isArray(sr.splits)) srBestSplits = sr.splits;
  }
} catch (e) {}
function saveSpeedrun() {
  try { localStorage.setItem('pixelDash.speedrun', JSON.stringify({ best: srBest, splits: srBestSplits })); } catch (e) {}
}
// ---- NG+ modifiers (post-game unlocks; suspended during speedruns for fair times) ----
let ngWind = false, ngOneHeart = false;
try {
  const ng = JSON.parse(localStorage.getItem('pixelDash.ngplus') || '{}');
  ngWind = ng.wind === true; ngOneHeart = ng.oneHeart === true;
} catch (e) {}
function saveNgPlus() {
  try { localStorage.setItem('pixelDash.ngplus', JSON.stringify({ wind: ngWind, oneHeart: ngOneHeart })); } catch (e) {}
}
function ngWindActive() { return ngWind && !speedrun; }
function ngOneHeartActive() { return ngOneHeart && !speedrun; }
// ---- game-feel state ----
let hitstop = 0;                     // brief freeze-frames on impacts
let hurtFlash = 0;                   // red edge flash when taking damage
let coinPopT = 0;                    // HUD coin counter pop on pickup
let coinStreak = 0, coinStreakT = 0; // quick pickups climb in pitch
let runDustT = 0;                    // footstep dust cadence
let introT = 0;                      // level name banner countdown
let floaters = [];                   // rising world-space text popups
let fwT = 0;                         // fireworks timer for the victory screen
function spawnFireworks() {
  fwT -= dt;
  if (fwT > 0) return;
  fwT = 0.35 + Math.random() * 0.5;
  const cx = camX + 60 + Math.random() * (VIEW_W - 120);
  const cy = camY + 30 + Math.random() * 110;
  const col = ['#ffd24a', '#ff6a6a', '#6ae8ff', '#8aff6a', '#e88fff'][Math.floor(Math.random() * 5)];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, s = 50 + Math.random() * 60;
    particles.push({
      x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      life: 0.7 + Math.random() * 0.5, col, size: Math.random() < 0.4 ? 2 : 1, g: 0.35,
    });
  }
  Audio2.tone(220 + Math.random() * 320, 60, 0.3, 'square', 0.05 + Math.random() * 0.03);
}
let stars = new Array(LEVELS.length).fill(false);   // deathless-clear star per level
try {
  const s = JSON.parse(localStorage.getItem('pixelDash.stars') || '[]');
  if (Array.isArray(s)) s.forEach((v, i) => { if (v === true && i < LEVELS.length) stars[i] = true; });
} catch (e) {}
let coinBest = new Array(LEVELS.length).fill(null); // most coins grabbed in one clear, per level
try {
  const cb = JSON.parse(localStorage.getItem('pixelDash.coins') || '[]');
  if (Array.isArray(cb)) cb.forEach((v, i) => { if (typeof v === 'number' && i < LEVELS.length) coinBest[i] = v; });
} catch (e) {}
let lastCoins = 0, lastCoinTotal = 0, newCoinBest = false;
// ---- wardrobe: bandana + shirt colors (GOLD gated behind 100%) ----
let styleBandana = 0, styleShirt = 1, stylePants = -1, styleBoots = -1, styleSkin = 0, styleOutfit = 0;
let wardrobeOpen = false, wardrobeSel = 0;
try {
  const st = JSON.parse(localStorage.getItem('pixelDash.style') || '{}');
  if (typeof st.bandana === 'number' && STYLE_COLORS[st.bandana]) styleBandana = st.bandana;
  if (typeof st.shirt === 'number' && STYLE_COLORS[st.shirt]) styleShirt = st.shirt;
  if (typeof st.pants === 'number' && (st.pants === -1 || STYLE_COLORS[st.pants])) stylePants = st.pants;
  if (typeof st.boots === 'number' && (st.boots === -1 || STYLE_COLORS[st.boots])) styleBoots = st.boots;
  if (typeof st.skin === 'number' && SKIN_TONES[st.skin]) styleSkin = st.skin;
  if (typeof st.outfit === 'number' && OUTFITS[st.outfit]) styleOutfit = st.outfit;
} catch (e) {}
function saveStyle() {
  try {
    localStorage.setItem('pixelDash.style', JSON.stringify({
      bandana: styleBandana, shirt: styleShirt, pants: stylePants,
      boots: styleBoots, skin: styleSkin, outfit: styleOutfit,
    }));
  } catch (e) {}
}
function styleUnlocked(i) { return i !== GOLD_STYLE || campaignDone(); }
function worldCrowned(w) { return stars.slice(w * WORLD_SIZE, (w + 1) * WORLD_SIZE).every(s2 => s2); }
function outfitUnlocked(i) { return OUTFITS[i].world === undefined || worldCrowned(OUTFITS[i].world); }
function validateStyle() {           // locked gear on a save that lost its unlock? fall back
  if (!styleUnlocked(styleBandana)) styleBandana = 0;
  if (!styleUnlocked(styleShirt)) styleShirt = 1;
  if (stylePants >= 0 && !styleUnlocked(stylePants)) stylePants = -1;
  if (styleBoots >= 0 && !styleUnlocked(styleBoots)) styleBoots = -1;
  if (!outfitUnlocked(styleOutfit)) styleOutfit = 0;
}
function refreshPlayerStyle() {
  applyPlayerStyle(styleBandana, styleShirt, stylePants, styleBoots, styleSkin, styleOutfit);
}
validateStyle();
refreshPlayerStyle();
const LAVA_BASE = LVL_H * TILE - 8, LAVA_RISE = 0.8, LAVA_CAP = 200;
let lavaY = LAVA_BASE;               // rises (y decreases) during Molten Core
let windCur = 0;                     // horizontal gust force (Sky Fortress)
let howlT = 2;                       // wind moan timer
function fmtTime(t) {
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`;
}
let spawnPoint = { x: 0, y: 0 };
let totalCoins = 0;

function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function makePlayer(x, y) {
  return {
    x, y, w: 10, h: 14, vx: 0, vy: 0,
    facing: 1, grounded: false, wallDir: 0,
    coyote: 0, jumpBuffer: 0, airJumps: 1,
    dashTime: 0, dashDir: 1, canDash: true,
    hp: ngOneHeartActive() ? 1 : 3, invuln: 0, animT: 0, squash: 0, springT: 0,
  };
}

function loadLevel() {
  const L = LEVELS[levelIndex];
  applyTheme(L.theme);
  LVL_W = L.width;
  grid = Array.from({ length: LVL_H }, () => '.'.repeat(LVL_W));
  L.build();
  bakeSolids();
  enemies = []; coins = []; platforms = []; checkpoints = []; particles = [];
  springs = []; crumbles = []; socks = []; icicles = []; belts = []; caps = []; pistons = []; vents = []; zappers = []; bolts = [];
  flag = null;
  for (let r = 0; r < LVL_H; r++)
    for (let c = 0; c < LVL_W; c++) {
      const ch = grid[r][c];
      const x = c * TILE, y = r * TILE;
      if (ch === 'P') spawnPoint = { x: x + 3, y: y };
      if (ch === 'E') enemies.push({ type: 'walker', x: x + 1, y: y + 6, w: 14, h: 10, dir: -1, speed: 30, animT: 0, dead: false });
      if (ch === 'S') enemies.push({ type: 'spiky', x: x + 1, y: y + 6, w: 14, h: 10, dir: -1, speed: 24, animT: 0, dead: false });
      if (ch === 'Z') enemies.push({ type: 'saw', x: x + 2, y: y + 4, w: 12, h: 12, dir: -1, speed: 70, animT: 0, dead: false });
      if (ch === 'G') enemies.push({ type: 'ghost', x: x + 2, y: y + 1, w: 12, h: 14, baseX: x + 2, baseY: y + 1, dir: -1, speed: 34, animT: 0, t: 0, frozen: false, dead: false });
      if (ch === 'B') enemies.push({ type: 'bat', x: x + 2, y: y + 4, w: 12, h: 8, baseX: x + 2, baseY: y + 4, t: (c % 7) * 0.9, dir: 1, animT: 0, dead: false });
      if (ch === 'J') springs.push({ x, y: y + 8, w: 16, h: 8, anim: 0 });
      if (ch === 'W') socks.push({ x, y });
      if (ch === 'I') icicles.push({ x: x + 4, y, baseY: y, state: 'idle', t: 0, vy: 0 });
      if (ch === '<' || ch === '>') belts.push({ x, y, dir: ch === '>' ? 1 : -1 });
      if (ch === 'U') caps.push({ x: x - 8, y, anim: 0 });   // 32px-wide mushroom cap
      if (ch === 'H') {                                       // ceiling piston crusher
        let fr = r + 1;
        while (fr < LVL_H && grid[fr][c] !== '#' && grid[fr][c] !== '=') fr++;
        pistons.push({ x, topY: y, maxLen: fr * TILE - y - 6, len: 0, t: pistons.length * 0.6 });
      }
      if (ch === 'L') {                                       // telegraphed lightning strike
        let br = r + 1;
        while (br < LVL_H && grid[br][c] !== '#' && grid[br][c] !== '=') br++;
        bolts.push({ x, topY: y, botY: br * TILE, t: bolts.length * 0.9, phase: 0, boomed: false, strikeT: 0 });
      }
      if (ch === 'X') {                                       // cycling electric barrier
        let br = r + 1;
        while (br < LVL_H && grid[br][c] !== '#' && grid[br][c] !== '=') br++;
        zappers.push({ x, topY: y, botY: br * TILE, t: zappers.length * 0.6, on: false, zapped: false });
      }
      if (ch === 'T') {                                       // steam vent (sits like a spring)
        let tr = r;
        while (tr > 0 && grid[tr - 1][c] !== '#') tr--;
        const mouth = y + 16;
        vents.push({ x, mouth, topY: Math.max(tr * TILE, mouth - 144), t: vents.length * 0.5, on: false, hissed: false });
      }
      if (ch === 'D') crumbles.push({ x, y, baseY: y, w: 16, h: 8, state: 'idle', t: 0, vy: 0 });
      if (ch === 'o') coins.push({ x: x + 4, y: y + 4, w: 8, h: 8, animT: (c * 13 + r * 7) % 4 * 0.15, got: false });
      if (ch === 'M') platforms.push({ x, y, w: 48, h: 8, baseX: x, baseY: y, ampX: 40, ampY: 0, t: 0, px: x, py: y });
      if (ch === 'V') platforms.push({ x, y, w: 48, h: 8, baseX: x, baseY: y, ampX: 0, ampY: 36, t: 0, px: x, py: y });
      if (ch === 'C') checkpoints.push({ x, y: y - TILE, w: 16, h: 32, active: false });
      if (ch === 'F') flag = { x, y: y - TILE, w: 16, h: 32, animT: 0 };
    }
  levelSnapshot = { score, deaths, elapsed };
  lavaY = LAVA_BASE;
  introT = 2.4; floaters = []; hitstop = 0; hurtFlash = 0;
  coinStreak = 0; coinStreakT = 0;
  totalCoins = coins.length + score; // run total = collected so far + remaining here
  player = makePlayer(spawnPoint.x, spawnPoint.y);
  camX = player.x - VIEW_W / 2; camY = 0;
  state = 'play';
}
function startRun(fromLevel = 0) {
  levelIndex = fromLevel;
  score = 0; deaths = 0; elapsed = 0;
  loadLevel();
}
function restartLevel() {     // R: retry the current level, rolling back its stats
  score = levelSnapshot.score;
  deaths = levelSnapshot.deaths;
  elapsed = levelSnapshot.elapsed;
  loadLevel();
}

// ============================================================
// PHYSICS — tile collision, per axis
// ============================================================
function collideX(e) {
  const step = Math.sign(e.vx);
  if (e.vx === 0) return false;
  const nx = e.x + e.vx * dt;
  if (!tileHitX(nx, e)) { e.x = nx; return false; }
  // snap to tile edge
  if (step > 0) e.x = Math.floor((nx + e.w) / TILE) * TILE - e.w - 0.01;
  else e.x = Math.floor(nx / TILE) * TILE + TILE + 0.01;
  e.vx = 0;
  return true;
}
function tileHitX(nx, e) {
  const xs = [nx, nx + e.w];
  for (const px of xs)
    for (let py = e.y + 0.5; py < e.y + e.h; py += Math.min(6, e.h - 1))
      if (tileAt(px, py) === 1) return true;
  // also check bottom corner
  if (tileAt(xs[0], e.y + e.h - 0.5) === 1 || tileAt(xs[1], e.y + e.h - 0.5) === 1) return true;
  return false;
}
function collideY(e, oneWay) {
  const ny = e.y + e.vy * dt;
  const falling = e.vy > 0;
  const yEdge = falling ? ny + e.h : ny;
  let blocked = false;
  for (const px of [e.x + 1, e.x + e.w - 1]) {
    const t = tileAt(px, yEdge);
    if (t === 1) blocked = true;
    if (t === 2 && oneWay && falling) {
      // one-way platform: only if we were above it
      const platTop = Math.floor(yEdge / TILE) * TILE;
      if (e.y + e.h <= platTop + 4) blocked = true;
    }
  }
  if (!blocked) { e.y = ny; return false; }
  if (falling) e.y = Math.floor((ny + e.h) / TILE) * TILE - e.h - 0.01;
  else e.y = Math.floor(ny / TILE) * TILE + TILE + 0.01;
  e.vy = 0;
  return falling ? 'floor' : 'ceil';
}

// ============================================================
// PLAYER UPDATE
// ============================================================
const GRAV = 820, MAX_FALL = 270, RUN = 112, ACC = 1000, FRIC = 1300, AIR_ACC = 700;
const JUMP_V = -260, WALL_JUMP_VX = 150, WALL_JUMP_VY = -235, WALL_SLIDE = 62;
const DASH_SPEED = 250, DASH_TIME = 0.15;

function hurtPlayer(fromX) {
  if (player.invuln > 0 || state !== 'play') return;
  player.hp--;
  player.invuln = 1.2;
  player.vy = -150;
  player.vx = (player.x + player.w / 2 < fromX ? -1 : 1) * 130;
  shake = 5;
  hitstop = 0.06;
  hurtFlash = 0.2;
  Audio2.hurt();
  burst(player.x + 5, player.y + 7, '#e23b46', 10);
  if (player.hp <= 0) killPlayer();
}
function killPlayer() {
  deaths++;
  shake = 8;
  hitstop = 0.09;
  hurtFlash = 0.25;
  lavaY = LAVA_BASE;                 // rising lava resets for a fair retry
  burst(player.x + 5, player.y + 7, '#e23b46', 20);
  player = makePlayer(spawnPoint.x, spawnPoint.y);
  player.invuln = 1.5;
}

function updatePlayer() {
  const p = player;
  p.animT += dt;
  if (p.invuln > 0) p.invuln -= dt;
  if (p.squash > 0) p.squash -= dt * 4;

  // ---- dash ----
  if (p.dashTime > 0) {
    p.dashTime -= dt;
    p.vx = p.dashDir * DASH_SPEED;
    p.vy = 0;
    if (Math.random() < 0.6) puff(p.x + 5 - p.dashDir * 6, p.y + 10, STYLE_COLORS[styleBandana].a);
    collideX(p);
    collideY(p, true);
    postMove();
    return;
  }
  if (Input.dashPressed() && p.canDash) {
    p.canDash = false;
    p.dashTime = DASH_TIME;
    p.dashDir = Input.left() ? -1 : Input.right() ? 1 : p.facing;
    p.facing = p.dashDir;
    shake = 2;
    Audio2.dash();
  }

  // ---- water state (mid-body below the waterline) ----
  const waterY = CUR_THEME.water;
  const inWater = waterY !== undefined && p.y + p.h / 2 > waterY;

  // ---- horizontal (ice is slippery, water is sluggish) ----
  const onIce = CUR_THEME.ice && p.grounded;
  let acc = p.grounded ? (onIce ? ACC * 0.45 : ACC) : AIR_ACC;
  if (inWater) acc *= 0.6;
  if (Input.left())  { p.vx -= acc * dt; p.facing = -1; }
  else if (Input.right()) { p.vx += acc * dt; p.facing = 1; }
  else if (p.grounded) {
    const s = Math.sign(p.vx);
    p.vx -= s * (onIce ? FRIC * 0.12 : FRIC) * dt;
    if (Math.sign(p.vx) !== s) p.vx = 0;
  } else p.vx *= (1 - 1.5 * dt);
  const maxRun = inWater ? RUN * 0.7 : RUN;
  p.vx = Math.max(-maxRun, Math.min(maxRun, p.vx));
  if (windCur !== 0 && !p.grounded) p.vx += windCur * dt;   // gusts push airborne players

  // ---- wall detection ----
  p.wallDir = 0;
  if (!p.grounded) {
    if (tileAt(p.x - 1, p.y + 4) === 1 || tileAt(p.x - 1, p.y + p.h - 2) === 1) p.wallDir = -1;
    else if (tileAt(p.x + p.w + 1, p.y + 4) === 1 || tileAt(p.x + p.w + 1, p.y + p.h - 2) === 1) p.wallDir = 1;
  }

  // ---- gravity / wall slide / buoyancy ----
  if (inWater) {
    p.vy += GRAV * 0.35 * dt;
    p.vy = Math.min(p.vy, 70);                             // slow sink
    if (p.springT <= 0 && p.vy < -170) p.vy = -170;        // drag on ascent
  } else {
    p.vy += GRAV * dt;
    const sliding = p.wallDir !== 0 && p.vy > 0 &&
      ((p.wallDir === -1 && Input.left()) || (p.wallDir === 1 && Input.right()));
    p.vy = Math.min(p.vy, sliding ? WALL_SLIDE : MAX_FALL);
    if (sliding && Math.random() < 0.3) puff(p.x + (p.wallDir === 1 ? p.w : 0), p.y + 4, '#cbb7e8');
  }

  // ---- jump: swim stroke / buffer + coyote + double + wall ----
  p.coyote -= dt; p.jumpBuffer -= dt;
  if (Input.jumpPressed()) p.jumpBuffer = 0.12;
  if (p.jumpBuffer > 0) {
    if (inWater) {                                        // swim stroke (repeatable)
      const nearSurface = p.y + p.h / 2 < waterY + 14;
      p.vy = nearSurface ? -260 : -150;                   // strong leap at the surface
      p.jumpBuffer = 0;
      p.springT = nearSurface ? 0.3 : 0.15;
      Audio2.tone(350, 180, 0.1, 'sine', 0.06);
      for (let i = 0; i < 3; i++) puff(p.x + 2 + i * 3, p.y + p.h, 'rgba(220,240,255,0.7)');
    } else if (p.coyote > 0) {                            // ground jump
      p.vy = JUMP_V; p.coyote = 0; p.jumpBuffer = 0;
      p.squash = 1; Audio2.jump();
      puff(p.x + 5, p.y + p.h, '#d8d0c0'); puff(p.x, p.y + p.h, '#d8d0c0');
    } else if (p.wallDir !== 0) {                         // wall jump
      p.vy = WALL_JUMP_VY; p.vx = -p.wallDir * WALL_JUMP_VX;
      p.facing = -p.wallDir;
      p.jumpBuffer = 0; p.airJumps = 1; p.squash = 1;
      Audio2.jump();
      puff(p.x + (p.wallDir === 1 ? p.w : 0), p.y + 8, '#cbb7e8');
    } else if (p.airJumps > 0) {                          // double jump
      p.airJumps--; p.vy = JUMP_V * 0.92; p.jumpBuffer = 0;
      Audio2.djump();
      for (let i = 0; i < 4; i++) puff(p.x + i * 3, p.y + p.h, '#a8e0ff');
    }
  }
  // variable jump height (spring launches are exempt)
  if (p.springT > 0) p.springT -= dt;
  else if (!Input.jumpHeld() && p.vy < -80) p.vy = -80;

  // ---- move & collide ----
  const wasGrounded = p.grounded;
  const preVy = p.vy;                 // fall speed before collision zeroes it
  collideX(p);
  const yHit = collideY(p, true);
  p.grounded = yHit === 'floor';

  // ride moving platforms
  for (const pl of platforms) {
    if (p.vy >= 0 &&
        p.x + p.w > pl.x && p.x < pl.x + pl.w &&
        p.y + p.h >= pl.y - 1 && p.y + p.h <= pl.y + 8) {
      p.y = pl.y - p.h - 0.01;
      p.vy = 0;
      p.grounded = true;
      p.x += pl.x - pl.px;          // carry
      p.y += pl.y - pl.py;
      if (p.y + p.h > pl.y) p.y = pl.y - p.h - 0.01;
    }
  }

  // stand on crumbling platforms (starts their collapse timer)
  for (const cr of crumbles) {
    if (cr.state === 'falling' || cr.state === 'gone') continue;
    if (p.vy >= 0 &&
        p.x + p.w > cr.x && p.x < cr.x + cr.w &&
        p.y + p.h >= cr.y - 1 && p.y + p.h <= cr.y + 8) {
      p.y = cr.y - p.h - 0.01;
      p.vy = 0;
      p.grounded = true;
      if (cr.state === 'idle') { cr.state = 'shaking'; cr.t = 0; Audio2.crumble(); }
    }
  }

  // mushroom caps: landing always bounces; hold jump for extra height
  for (const c of caps) {
    if (preVy > 0 &&
        p.x + p.w > c.x + 3 && p.x < c.x + 29 &&
        p.y + p.h >= c.y + 4 && p.y + p.h <= c.y + 14) {
      p.y = c.y + 4 - p.h;
      p.vy = Input.jumpHeld() ? -430 : -340;
      p.springT = 0.55;
      p.airJumps = 1; p.canDash = true;
      p.squash = 1;
      c.anim = 0.3;
      Audio2.boing();
      for (let i = 0; i < 5; i++) puff(c.x + 4 + i * 5, c.y + 4, '#e88fc0');
      break;
    }
  }

  // springs
  for (const s of springs) {
    if (preVy > 0 &&
        p.x + p.w > s.x + 2 && p.x < s.x + s.w - 2 &&
        p.y + p.h >= s.y && p.y + p.h <= s.y + 10) {
      p.y = s.y - p.h - 0.01;
      p.vy = -430;
      p.springT = 0.55;
      p.airJumps = 1; p.canDash = true;
      p.squash = 1;
      s.anim = 0.3;
      Audio2.spring();
      for (let i = 0; i < 6; i++) puff(s.x + 2 + i * 2, s.y, '#ffd24a');
    }
  }

  // conveyor belts drag grounded players along
  if (p.grounded) {
    for (const b of belts) {
      if (p.x + p.w > b.x && p.x < b.x + 16 && Math.abs((p.y + p.h) - (b.y + 16)) < 3) {
        p.x += b.dir * 45 * dt;
        break;
      }
    }
  }

  if (p.grounded) {
    p.coyote = 0.1; p.airJumps = 1; p.canDash = true;
    if (!wasGrounded) {
      p.squash = 1;
      puff(p.x + 2, p.y + p.h, '#d8d0c0'); puff(p.x + 8, p.y + p.h, '#d8d0c0');
    }
  }
  if (p.wallDir !== 0 && !p.grounded) p.canDash = true;

  postMove();
}

function postMove() {
  const p = player;

  // footstep dust while sprinting
  if (p.grounded && Math.abs(p.vx) > 70) {
    runDustT -= dt;
    if (runDustT <= 0) {
      runDustT = 0.13;
      puff(p.x + (p.facing === 1 ? 0 : p.w), p.y + p.h - 2, 'rgba(232,224,208,0.55)');
    }
  }

  // spikes
  const corners = [[p.x + 2, p.y + 2], [p.x + p.w - 2, p.y + 2], [p.x + 2, p.y + p.h - 1], [p.x + p.w - 2, p.y + p.h - 1]];
  for (const [cx, cy] of corners)
    if (tileAt(cx, cy) === 3) { hurtPlayer(cx); break; }

  // lava (Molten Core)
  if (CUR_THEME.lava && p.y + p.h > lavaY + 2) {
    burst(p.x + 5, lavaY, '#ff9a3a', 16);
    Audio2.hurt();
    killPlayer();
    return;
  }

  // fell out of world
  if (p.y > LVL_H * TILE + 40) { Audio2.hurt(); killPlayer(); }

  // coins
  for (const c of coins) {
    if (!c.got && aabb(p, c)) {
      c.got = true; score++;
      coinPopT = 0.3;
      Audio2.coin(coinStreak);
      coinStreak++; coinStreakT = 1.2;
      burst(c.x + 4, c.y + 4, '#ffd24a', 6);
      if (coinStreak >= 8 && coinStreak % 8 === 0) {       // streak milestone: golden flourish
        burst(p.x + 5, p.y + 7, '#ffd24a', 18);
        floaters.push({ x: p.x + 5, y: p.y - 6, text: `STREAK x${coinStreak}!`, t: 1.1, col: '#ffd24a' });
        Audio2.tone(1200, 1800, 0.15, 'square', 0.09);
        Audio2.tone(1600, 2400, 0.2, 'square', 0.07, 0.08);
      }
    }
  }

  // checkpoints
  for (const cp of checkpoints) {
    if (!cp.active && aabb(p, cp)) {
      cp.active = true;
      spawnPoint = { x: cp.x + 3, y: cp.y + 14 };
      Audio2.check();
      burst(cp.x + 8, cp.y + 8, '#6fbf45', 12);
      floaters.push({ x: cp.x + 8, y: cp.y - 2, text: 'CHECKPOINT!', t: 1, col: '#a8e06a' });
    }
  }

  // enemies
  for (const e of enemies) {
    if (e.dead) continue;
    if (aabb(p, e)) {
      const stomping = p.vy > 40 && p.y + p.h < e.y + e.h * 0.6;
      if (stomping && (e.type === 'walker' || e.type === 'bat')) {
        e.dead = true;
        p.vy = -170;
        p.airJumps = 1;
        shake = 3;
        hitstop = 0.05;
        Audio2.stomp();
        burst(e.x + 7, e.y + 5, '#7bc850', 12);
      } else {
        hurtPlayer(e.x + e.w / 2);
      }
    }
  }

  // flag
  if (flag && state === 'play' && aabb(p, flag)) {
    state = levelIndex === CAMPAIGN_N - 1 ? 'win' : 'clear';   // bonus levels use 'clear' too
    clearT = 0;
    anyKey = false;                    // keydowns from gameplay must not skip the clear screen
    if (speedrun) splits.push(elapsed);
    // per-level coin haul (deaths keep collected coins; R-restart resets them)
    lastCoins = coins.filter(c2 => c2.got).length;
    lastCoinTotal = coins.length;
    newCoinBest = coinBest[levelIndex] === null || lastCoins > coinBest[levelIndex];
    if (newCoinBest) {
      coinBest[levelIndex] = lastCoins;
      try { localStorage.setItem('pixelDash.coins', JSON.stringify(coinBest)); } catch (e) {}
    }
    saveUnlock(Math.min(levelIndex + 1, LEVELS.length - 1));
    lastLevelTime = elapsed - levelSnapshot.elapsed;
    const firstClear = bestTimes[levelIndex] === null;
    newRecord = firstClear || lastLevelTime < bestTimes[levelIndex];
    if (newRecord) {
      bestTimes[levelIndex] = lastLevelTime;
      try { localStorage.setItem('pixelDash.best', JSON.stringify(bestTimes)); } catch (e) {}
    }
    if (newRecord) floaters.push({ x: flag.x + 8, y: flag.y - 6, text: '* NEW RECORD *', t: 1.4, col: '#ffd24a' });
    lastDeathless = deaths === levelSnapshot.deaths;
    if (lastDeathless && !stars[levelIndex]) {
      stars[levelIndex] = true;
      try { localStorage.setItem('pixelDash.stars', JSON.stringify(stars)); } catch (e) {}
    }
    // first-time completion of every level in this world?
    const w0 = Math.floor(levelIndex / WORLD_SIZE) * WORLD_SIZE;
    const w1 = Math.min(w0 + WORLD_SIZE, LEVELS.length);
    let worldDone = true;
    for (let k = w0; k < w1; k++) if (bestTimes[k] === null) worldDone = false;
    lastWorldComplete = firstClear && worldDone && levelIndex < CAMPAIGN_N;
    if (state === 'win' && speedrun) {
      srNewRecord = srBest === null || elapsed < srBest;
      if (srNewRecord) { srBest = elapsed; srBestSplits = splits.slice(); saveSpeedrun(); }
    }
    if (state === 'win') Music.victoryJingle();
    else if (lastWorldComplete) Music.worldJingle();
    else Music.winJingle();
    for (let i = 0; i < 30; i++)
      burst(flag.x + 8, flag.y + 10, ['#ffd24a', '#3ec6d8', '#e23b46'][i % 3], 1);
  }
}

// ============================================================
// ENEMY / PLATFORM / PARTICLE UPDATES
// ============================================================
let sawWhirT = 0;
function updateEnemies() {
  // nearest live saw emits a periodic whir
  sawWhirT -= dt;
  if (sawWhirT <= 0) {
    sawWhirT = 0.22;
    let best = null, bestDx = 300;
    for (const e of enemies) {
      if (e.dead || e.type !== 'saw') continue;
      const dx = Math.abs(e.x + 6 - (player.x + 5));
      if (dx < bestDx) { bestDx = dx; best = e; }
    }
    if (best) {
      const v = proxVol(best.x + 6, 0.07, 300);
      if (v > 0.005) Audio2.whir(v);
    }
  }
  for (const e of enemies) {
    if (e.dead) continue;
    e.animT += dt;
    if (CUR_THEME.lava && e.y + e.h > lavaY + 2) {   // swallowed by rising lava
      e.dead = true;
      burst(e.x + e.w / 2, lavaY, '#ff9a3a', 8);
      continue;
    }
    if (e.type === 'ghost') {               // phases through walls, shy when watched
      e.t += dt;
      const gx = e.x + 6, gy = e.y + 7;
      const dx = (player.x + 5) - gx, dy = (player.y + 7) - gy;
      const dist = Math.hypot(dx, dy) || 1;
      const ghostRight = gx > player.x + 5;
      const watched = (ghostRight && player.facing === 1) || (!ghostRight && player.facing === -1);
      e.frozen = watched && dist < 400;
      const hunting = !e.frozen && dist < 260;
      if (hunting && !e.wasHunting) {                                  // spotted you
        const v = proxVol(e.x + 6, 0.12);
        if (v > 0.005) {
          Audio2.giggle(v);
          floaters.push({ x: e.x + 6, y: e.y - 4, text: 'hehehe...', t: 1.1, col: '#cbb7e8' });
        }
      }
      e.wasHunting = hunting;
      let tx = 0, ty = 0;
      if (hunting) { tx = dx; ty = dy; }                               // hunt
      else if (!e.frozen) {
        tx = e.baseX - e.x; ty = e.baseY - e.y;                        // drift home
        if (Math.hypot(tx, ty) < 4) { tx = 0; ty = 0; }
      }
      const m = Math.hypot(tx, ty) || 1;
      e.x += (tx / m) * e.speed * dt;
      e.y += (ty / m) * e.speed * dt + Math.sin(e.t * 2.2) * 0.25;
      e.dir = player.x + 5 > gx ? 1 : -1;
      continue;
    }
    if (e.type === 'bat') {                 // sine-wave flier, ignores tiles
      e.t += dt;
      const nx = e.baseX + Math.sin(e.t * 0.9) * 56;
      e.dir = nx > e.x ? 1 : -1;
      e.x = nx;
      // steam columns buoy bats upward
      let lift = 0;
      for (const v of vents) {
        if (v.on && e.x + e.w > v.x + 2 && e.x < v.x + 14 &&
            e.y + e.h > v.topY && e.y < v.mouth) { lift = 22; break; }
      }
      e.steamOff = (e.steamOff || 0) + (lift - (e.steamOff || 0)) * Math.min(1, 5 * dt);
      e.y = e.baseY + Math.sin(e.t * 2.6) * 12 - e.steamOff;
      continue;
    }
    e.vx = e.dir * e.speed;
    e.vy = (e.vy || 0) + GRAV * dt;
    e.vy = Math.min(e.vy, MAX_FALL);
    // turn at walls
    const aheadX = e.dir > 0 ? e.x + e.w + 1 : e.x - 1;
    if (tileAt(aheadX, e.y + e.h - 2) === 1) e.dir *= -1;
    // turn at ledges
    const footX = e.dir > 0 ? e.x + e.w + 2 : e.x - 2;
    if (tileAt(footX, e.y + e.h + 2) === 0 && tileAt(e.x + e.w / 2, e.y + e.h + 2) !== 0) e.dir *= -1;
    e.x += e.dir * e.speed * dt;
    collideY(e, true);                  // enemies respect one-way platforms too
  }
}
function updatePlatforms() {
  for (const pl of platforms) {
    pl.px = pl.x; pl.py = pl.y;
    pl.t += dt;
    pl.x = pl.baseX + Math.sin(pl.t * 1.4) * pl.ampX;
    pl.y = pl.baseY + Math.sin(pl.t * 1.6) * pl.ampY;
  }
  for (const cr of crumbles) {
    if (cr.state === 'shaking') {
      cr.t += dt;
      if (cr.t > 0.6) { cr.state = 'falling'; cr.vy = 0; }
    } else if (cr.state === 'falling') {
      cr.vy += GRAV * dt;
      cr.y += cr.vy * dt;
      if (cr.y > LVL_H * TILE + 40) { cr.state = 'gone'; cr.t = 0; }
    } else if (cr.state === 'gone') {
      cr.t += dt;
      if (cr.t > 3) { cr.state = 'idle'; cr.y = cr.baseY; cr.vy = 0; }
    }
  }
  for (const s of springs) if (s.anim > 0) s.anim -= dt;
  for (const c of caps) if (c.anim > 0) c.anim -= dt;
  updateIcicles();
  updatePistons();
  updateVents();
  updateZappers();
  updateBolts();
}
// lightning cycle: 2.5s calm → 0.9s warning shimmer → 0.3s strike
const BOLT_PERIOD = 3.7;
let melodyDuck = false;              // storm sting: melody drops out while a nearby bolt charges
function updateBolts() {
  melodyDuck = false;
  for (const b of bolts) {
    if (b.phase === 1 && Math.abs(b.x + 8 - (player.x + 5)) < 350) melodyDuck = true;
  }
  for (const b of bolts) {
    b.t += dt;
    const c = b.t % BOLT_PERIOD;
    b.phase = c < 2.5 ? 0 : c < 3.4 ? 1 : 2;
    if (b.phase !== 2) b.boomed = false;
    else {
      if (!b.boomed) {
        b.boomed = true;
        b.strikeT = 0;
        const v = proxVol(b.x + 8, 0.22, 500);
        if (v > 0.005) Audio2.thunder(v);
        if (Math.abs(b.x + 8 - (player.x + 5)) < 250) shake = Math.max(shake, 3);
      }
      b.strikeT += dt;
      if (player.x + player.w > b.x + 3 && player.x < b.x + 13 &&
          player.y + player.h > b.topY && player.y < b.botY) {
        hurtPlayer(b.x + 8);
      }
    }
  }
}
// barrier cycle: 1.2s off (flickers in the last 0.25s) → 1.2s on
const ZAP_PERIOD = 2.4;
function updateZappers() {
  for (const z of zappers) {
    z.t += dt;
    const c = z.t % ZAP_PERIOD;
    z.on = c >= 1.2;
    z.flicker = !z.on && c >= 0.95;
    if (!z.on) z.zapped = false;
    else if (!z.zapped) {
      z.zapped = true;
      const v = proxVol(z.x + 8, 0.14);
      if (v > 0.005) Audio2.zap(v);
    }
    if (z.on &&
        player.x + player.w > z.x + 4 && player.x < z.x + 12 &&
        player.y + player.h > z.topY && player.y < z.botY) {
      hurtPlayer(z.x + 8);
    }
  }
}
// vent cycle: 0.9s off → 1.5s blasting
const VENT_PERIOD = 2.4;
function updateVents() {
  for (const v of vents) {
    v.t += dt;
    const c = v.t % VENT_PERIOD;
    v.on = c >= 0.9;
    if (!v.on) v.hissed = false;
    else if (!v.hissed) {
      v.hissed = true;
      const vol = proxVol(v.x + 8, 0.2);
      if (vol > 0.005) Audio2.hiss(vol);
    }
    if (v.on) {
      // steam particles
      if (Math.random() < dt * 30) particles.push({
        x: v.x + 3 + Math.random() * 10, y: v.mouth - 4,
        vx: (Math.random() - 0.5) * 14, vy: -70 - Math.random() * 50,
        life: 0.5 + Math.random() * 0.5,
        col: 'rgba(235,240,245,0.55)', size: Math.random() < 0.4 ? 2 : 1, g: 0,
      });
      // lift anything of the player inside the column
      if (player.x + player.w > v.x + 2 && player.x < v.x + 14 &&
          player.y + player.h > v.topY && player.y + player.h <= v.mouth + 4) {
        if (player.vy > -250) player.vy -= 1100 * dt;
      }
    }
  }
}
// cycle: wait 1.1s → slam 0.15s → hold 0.45s → retract 0.7s
const PISTON_PERIOD = 2.4;
function updatePistons() {
  for (const pi of pistons) {
    pi.t += dt;
    const c = pi.t % PISTON_PERIOD;
    if (c < 1.1) { pi.len = 0; pi.slammed = false; }
    else if (c < 1.25) pi.len = pi.maxLen * (c - 1.1) / 0.15;
    else if (c < 1.7) {
      pi.len = pi.maxLen;
      if (!pi.slammed) {                     // impact: clank scaled by distance
        pi.slammed = true;
        const v = proxVol(pi.x + 8, 0.16);
        if (v > 0.005) Audio2.clank(v);
        if (Math.abs(pi.x + 8 - (player.x + 5)) < 200) shake = Math.max(shake, 2);
      }
    }
    else pi.len = pi.maxLen * Math.max(0, 1 - (c - 1.7) / 0.7);
    if (pi.len > 6 &&
        player.x + player.w > pi.x + 1 && player.x < pi.x + 15 &&
        player.y < pi.topY + pi.len + 6 && player.y + player.h > pi.topY) {
      hurtPlayer(pi.x + 8);
    }
  }
}
// distance-attenuated SFX volume (silent beyond range)
function proxVol(x, base, range = 400) {
  const dx = Math.abs(x - (player.x + 5));
  return dx >= range ? 0 : base * (1 - dx / range);
}
function shatterIcicle(ic) {
  ic.state = 'gone'; ic.t = 0;
  burst(ic.x + 4, ic.y + 8, '#bfe8f8', 8);
  const v = proxVol(ic.x + 4, 0.14);
  if (v > 0.005) Audio2.crumble(v);
}
function updateIcicles() {
  for (const ic of icicles) {
    if (ic.state === 'gone') {
      ic.t += dt;
      if (ic.t > 4) { ic.state = 'idle'; ic.y = ic.baseY; ic.vy = 0; }
    } else if (ic.state === 'idle') {
      if (player.x + player.w > ic.x - 6 && player.x < ic.x + 14 && player.y > ic.y)
        { ic.state = 'shaking'; ic.t = 0; }
    } else if (ic.state === 'shaking') {
      ic.t += dt;
      if (ic.t > 0.35) { ic.state = 'falling'; ic.vy = 40; }
    } else if (ic.state === 'falling') {
      ic.vy += GRAV * 1.1 * dt;
      ic.y += ic.vy * dt;
      if (player.x + player.w > ic.x + 1 && player.x < ic.x + 7 &&
          player.y + player.h > ic.y && player.y < ic.y + 12) {
        hurtPlayer(ic.x + 4);
        shatterIcicle(ic);
      } else if (tileAt(ic.x + 4, ic.y + 12) === 1 || ic.y > LVL_H * TILE + 20) {
        shatterIcicle(ic);
      }
    }
  }
}
function puff(x, y, col) {
  particles.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: -Math.random() * 30, life: 0.35, col, size: 2 });
}
function burst(x, y, col, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 80;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 0.5 + Math.random() * 0.3, col, size: 1 + (Math.random() < 0.5 ? 1 : 0) });
  }
}
function updateParticles() {
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.t -= dt; f.y -= 14 * dt;
    if (f.t <= 0) floaters.splice(i, 1);
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.life -= dt;
    if (pt.life <= 0) { particles.splice(i, 1); continue; }
    pt.vy += 300 * (pt.g === undefined ? 1 : pt.g) * dt;
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
  }
}
function spawnRain() {
  if (!CUR_THEME.rain || Math.random() > dt * 40) return;
  particles.push({
    x: camX + Math.random() * (VIEW_W + 60) - 30, y: camY - 4,
    vx: -25 + (windCur || 0) * 0.6, vy: 240 + Math.random() * 60,
    life: 1.4, col: 'rgba(170,190,220,0.5)', size: 1, g: 0,
  });
}
function spawnBubbles() {
  if (CUR_THEME.water === undefined) return;
  if (player.y + player.h / 2 <= CUR_THEME.water || Math.random() > dt * 4) return;
  particles.push({
    x: player.x + 2 + Math.random() * 6, y: player.y + 2,
    vx: (Math.random() - 0.5) * 6, vy: -22 - Math.random() * 14,
    life: 0.8 + Math.random() * 0.8,
    col: 'rgba(220,240,255,0.7)', size: 1, g: 0,
  });
}
function spawnSpores() {
  if (!CUR_THEME.spores || Math.random() > dt * 7) return;
  particles.push({
    x: camX + Math.random() * VIEW_W, y: camY + Math.random() * VIEW_H,
    vx: (Math.random() - 0.5) * 12, vy: -6 - Math.random() * 10,
    life: 2.5 + Math.random() * 2.5,
    col: ['#4ac8a8', '#8ff0d8', '#b08fd8'][Math.floor(Math.random() * 3)],
    size: 1, g: 0,
  });
}
function spawnSnow() {
  if (!CUR_THEME.snow || Math.random() > dt * 18) return;
  particles.push({
    x: camX + Math.random() * (VIEW_W + 60) - 30, y: camY - 6,
    vx: (Math.random() - 0.5) * 22 + (windCur || 0) * 0.5, vy: 22 + Math.random() * 26,
    life: 4 + Math.random() * 3,
    col: 'rgba(255,255,255,0.8)', size: Math.random() < 0.3 ? 2 : 1, g: 0,
  });
}
function spawnWindStreaks() {
  if (!CUR_THEME.wind && !ngWindActive()) return;
  const w = Math.abs(windCur);
  if (w < 15 || Math.random() > dt * (w / 5)) return;
  particles.push({
    x: camX + Math.random() * VIEW_W, y: camY + Math.random() * VIEW_H,
    vx: windCur * 5, vy: (Math.random() - 0.5) * 8,
    life: 0.4 + Math.random() * 0.4,
    col: 'rgba(255,255,255,0.5)', size: Math.random() < 0.4 ? 2 : 1, g: 0,
  });
}
function spawnEmbers() {
  if (!CUR_THEME.lava || Math.random() > dt * 8) return;
  const x = camX + Math.random() * VIEW_W;
  if (tileAt(x, lavaY - 8) !== 0) return;    // only rise where lava is exposed
  particles.push({
    x, y: lavaY - 6 - Math.random() * 6,
    vx: (Math.random() - 0.5) * 14, vy: -25 - Math.random() * 40,
    life: 1 + Math.random() * 1.2,
    col: ['#ff9a3a', '#ffd24a', '#e8623a'][Math.floor(Math.random() * 3)],
    size: Math.random() < 0.3 ? 2 : 1, g: 0,
  });
}

// ============================================================
// BACKGROUND (parallax, pre-rendered)
// ============================================================
function makeHills(color, amp, seed) {
  const c = document.createElement('canvas');
  c.width = 480; c.height = 140;
  const g = c.getContext('2d');
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, 140);
  for (let x = 0; x <= 480; x += 4) {
    const y = 70 + Math.sin((x + seed) * 0.013) * amp + Math.sin((x + seed * 3) * 0.031) * amp * 0.4;
    g.lineTo(x, y);
  }
  g.lineTo(480, 140);
  g.fill();
  return c;
}
let HILLS_FAR, HILLS_NEAR;
const CLOUDS = (() => {
  const c = document.createElement('canvas');
  c.width = 480; c.height = 100;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.6)';
  const blobs = [[40, 30, 34, 8], [90, 22, 22, 6], [220, 50, 40, 9], [300, 18, 26, 7], [400, 40, 34, 8], [150, 70, 28, 6]];
  for (const [x, y, w, h] of blobs) {
    g.fillRect(x, y, w, h);
    g.fillRect(x + 6, y - 4, w - 14, 4);
    g.fillRect(x + 4, y + h, w - 8, 3);
  }
  return c;
})();

function drawBackground() {
  const T = CUR_THEME;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, T.skyTop);
  sky.addColorStop(0.6, T.skyMid);
  sky.addColorStop(1, T.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // sun / moon
  ctx.fillStyle = T.sun;
  ctx.fillRect(360, 40, 28, 28);
  ctx.fillStyle = T.sunCore;
  ctx.fillRect(364, 44, 20, 20);
  // clouds
  const cx1 = -((camX * 0.1 + (elapsed + titleT) * 4) % 480);
  ctx.drawImage(CLOUDS, cx1, 16); ctx.drawImage(CLOUDS, cx1 + 480, 16);
  // hills
  const fx = -((camX * 0.2) % 480);
  ctx.drawImage(HILLS_FAR, fx, 92); ctx.drawImage(HILLS_FAR, fx + 480, 92);
  const nx = -((camX * 0.4) % 480);
  ctx.drawImage(HILLS_NEAR, nx, 128); ctx.drawImage(HILLS_NEAR, nx + 480, 128);
}

// ============================================================
// RENDER
// ============================================================
function drawDarkness() {
  if (!CUR_THEME.dark) return;
  const px = player.x + 5 - camX, py = player.y + 7 - camY;
  const g = ctx.createRadialGradient(px, py, 42, px, py, 155);
  g.addColorStop(0, 'rgba(4,3,8,0)');
  g.addColorStop(0.55, 'rgba(4,3,8,0.28)');
  g.addColorStop(1, 'rgba(4,3,8,0.84)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawWaterOverlay() {
  if (CUR_THEME.water === undefined) return;
  const t = elapsed + titleT;
  const wy = CUR_THEME.water - camY;
  if (wy > VIEW_H) return;
  ctx.fillStyle = 'rgba(50,110,190,0.30)';
  ctx.fillRect(0, Math.max(0, wy), VIEW_W, VIEW_H - Math.max(0, wy));
  if (wy >= 0) {
    ctx.fillStyle = 'rgba(180,220,255,0.55)';
    for (let x = 0; x < VIEW_W; x += 4) {
      const wob = Math.sin((x + camX) * 0.06 + t * 1.8) * 1.5;
      ctx.fillRect(x, wy + wob, 4, 2);
    }
  }
}

function drawLava() {
  if (!CUR_THEME.lava) return;
  const t = elapsed + titleT;
  const base = lavaY - camY;
  if (base > VIEW_H) return;
  for (let x = 0; x < VIEW_W; x += 4) {
    const wob = Math.sin((x + camX) * 0.07 + t * 2.5) * 2.5
              + Math.sin((x + camX) * 0.023 - t * 1.7) * 1.5;
    const y = base + wob;
    ctx.fillStyle = '#c33d1a';
    ctx.fillRect(x, y + 2, 4, Math.max(0, VIEW_H - y));
    ctx.fillStyle = '#ff8a3a';
    ctx.fillRect(x, y, 4, 3);
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(x, y, 4, 1);
  }
}

function drawTiles() {
  const c0 = Math.max(0, Math.floor(camX / TILE)), c1 = Math.min(LVL_W - 1, Math.ceil((camX + VIEW_W) / TILE));
  for (let r = 0; r < LVL_H; r++)
    for (let c = c0; c <= c1; c++) {
      const t = solids[r][c];
      if (t === 0) continue;
      const x = c * TILE - camX, y = r * TILE - camY;
      if (t === 1) {
        const above = r > 0 ? solids[r - 1][c] : 0;
        ctx.drawImage(above === 1 ? TILE_DIRT : TILE_GRASS, x, y);
      } else if (t === 2) ctx.drawImage(TILE_PLAT, x, y);
      else if (t === 3) ctx.drawImage(TILE_SPIKE, x, y);
    }
}

function drawPlayer() {
  const p = player;
  if (p.invuln > 0 && Math.floor(p.invuln * 12) % 2 === 0) return;  // flicker
  let frame;
  if (p.dashTime > 0) frame = 'dash';
  else if (!p.grounded) frame = 'jump';
  else if (Math.abs(p.vx) > 10) frame = Math.floor(p.animT * 10) % 2 ? 'run1' : 'run2';
  else frame = 'idle';
  const spr = (p.facing === 1 ? PLAYER_FRAMES : PLAYER_FRAMES_L)[frame];
  const sq = Math.max(0, p.squash);
  let sw = 12 + sq * 3, sh = 16 - sq * 3;
  if (!p.grounded && sq <= 0 && p.dashTime <= 0) {   // airborne stretch, scaled by speed
    const st = Math.min(2.5, Math.abs(p.vy) / 160);
    sw -= st; sh += st;
  }
  ctx.drawImage(spr, Math.round(p.x - 1 - camX - (sw - 12) / 2), Math.round(p.y - 2 - camY + (16 - sh)), sw, sh);
}

function drawHUD() {
  // hearts
  const maxHp = ngOneHeartActive() ? 1 : 3;
  for (let i = 0; i < maxHp; i++) {
    ctx.fillStyle = i < player.hp ? '#e23b46' : 'rgba(0,0,0,0.35)';
    const x = 8 + i * 14;
    ctx.fillRect(x, 8, 4, 4); ctx.fillRect(x + 6, 8, 4, 4);
    ctx.fillRect(x, 10, 10, 4); ctx.fillRect(x + 2, 14, 6, 2); ctx.fillRect(x + 4, 16, 2, 2);
  }
  // coin count (pops gold for a beat on pickup)
  ctx.drawImage(COIN_FRAMES[0], 8, 24);
  ctx.fillStyle = coinPopT > 0 ? '#ffd24a' : '#fff';
  ctx.font = coinPopT > 0.15 ? 'bold 9px monospace' : '8px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${score}/${totalCoins}`, 20, 31);
  ctx.font = '8px monospace';
  // level + timer (speedrun: the global clock, gold, with tenths)
  ctx.textAlign = 'right';
  if (speedrun) {
    ctx.fillStyle = '#ffd24a';
    ctx.fillText(`SPEEDRUN ${fmtTime(elapsed)}`, VIEW_W - 8, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText(`${levelIndex + 1}/${CAMPAIGN_N} ${LEVELS[levelIndex].name}`, VIEW_W - 8, 26);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    const m = Math.floor(elapsed / 60), s = Math.floor(elapsed % 60);
    ctx.fillText(`${m}:${s.toString().padStart(2, '0')}`, VIEW_W - 8, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText(`${levelLabel(levelIndex)} ${LEVELS[levelIndex].name}`, VIEW_W - 8, 26);
  }
  ctx.textAlign = 'left';

  // level intro banner: name card fades in, holds, fades out.
  // World-opening levels get a taller card announcing the world name.
  if (introT > 0 && state === 'play' && !paused) {
    const a = Math.max(0, Math.min(1, Math.min((2.4 - introT) / 0.35, introT / 0.5)));
    const nm = `${levelLabel(levelIndex)}  ${LEVELS[levelIndex].name}`;
    const wf = levelIndex < CAMPAIGN_N && levelIndex % WORLD_SIZE === 0;
    const wl = wf ? `WORLD ${Math.floor(levelIndex / WORLD_SIZE) + 1} · ${WORLD_NAMES[Math.floor(levelIndex / WORLD_SIZE)]}` : '';
    const chars = Math.max(nm.length, wl.length);
    const bx = VIEW_W / 2 - chars * 3 - 12, bw = chars * 6 + 24, bh = wf ? 32 : 20;
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(20,10,40,0.65)';
    ctx.fillRect(bx, 42, bw, bh);
    ctx.fillStyle = '#ffd24a';
    ctx.fillRect(bx, 42, bw, 1);
    ctx.fillRect(bx, 42 + bh - 1, bw, 1);
    ctx.textAlign = 'center';
    if (wf) {
      ctx.font = '8px monospace';
      ctx.fillStyle = '#8fd8e8';
      ctx.fillText(wl, VIEW_W / 2, 54);
      ctx.font = '10px monospace';
      ctx.fillStyle = '#ffd24a';
      ctx.fillText(nm, VIEW_W / 2, 68);
    } else {
      ctx.font = '10px monospace';
      ctx.fillStyle = '#ffd24a';
      ctx.fillText(nm, VIEW_W / 2, 56);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    ctx.font = '8px monospace';
  }
}

function drawOverlay() {
  if (settingsOpen) { drawSettingsPanel(); return; }
  if (wardrobeOpen) { drawWardrobePanel(); return; }
  if (state === 'title') {
    ctx.fillStyle = 'rgba(20,10,40,0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    // logo with drop shadow, breathing gently
    const logoY = 95 + Math.sin(titleT * 1.7) * 3;
    ctx.font = 'bold 40px monospace';
    ctx.fillStyle = '#2c2438';
    ctx.fillText('PIXEL DASH', VIEW_W / 2 + 3, logoY + 3);
    ctx.fillStyle = '#ffd24a';
    ctx.fillText('PIXEL DASH', VIEW_W / 2, logoY);
    ctx.font = '10px monospace';
    // 100% summit badge beside the logo
    if (campaignDone()) {
      const perfect = stars.slice(0, CAMPAIGN_N).every(s2 => s2);
      const bx = 428, byTop = 56;
      for (let i = 0; i < 7; i++) {                      // tiny pixel mountain, snow-capped
        ctx.fillStyle = i < 2 ? '#ffffff' : '#8a7a9a';
        ctx.fillRect(bx - (i + 1), byTop + i * 2, (i + 1) * 2, 2);
      }
      ctx.fillStyle = '#e23b46'; ctx.fillRect(bx, byTop - 5, 4, 3);   // summit flag
      ctx.fillStyle = '#fff'; ctx.fillRect(bx - 1, byTop - 5, 1, 7);
      ctx.fillStyle = '#ffd24a';
      ctx.fillText(perfect ? '♛ PERFECT' : '★ 100% ★', bx, byTop + 26);
    }
    // level select — scrolling window with world headers, then bonus/speedrun/settings
    const rows = [];
    for (let i = 0; i < LEVELS.length; i++) {
      if (i >= CAMPAIGN_N) {                             // bonus rows only exist post-game
        if (!campaignDone()) break;
        if (i === CAMPAIGN_N) rows.push({ h: true, bonus: true });
        rows.push({ idx: i });
        continue;
      }
      if (i % WORLD_SIZE === 0) {
        const wEnd = Math.min(i + WORLD_SIZE, CAMPAIGN_N);
        let cleared = 0, crowned = true;
        for (let k = i; k < wEnd; k++) {
          if (bestTimes[k] !== null) cleared++;
          if (!stars[k]) crowned = false;
        }
        rows.push({ h: true, w: Math.floor(i / WORLD_SIZE), cleared, count: wEnd - i, crowned });
      }
      rows.push({ idx: i });
    }
    if (campaignDone()) rows.push({ sr: true });
    rows.push({ wardrobe: true });
    rows.push({ settings: true });
    let dispSel = rows.findIndex(r2 =>
      r2.settings ? titleSel === MENU_SETTINGS :
      r2.wardrobe ? titleSel === MENU_WARDROBE :
      r2.sr ? titleSel === MENU_SPEEDRUN :
      r2.idx === titleSel);
    if (dispSel < 0) dispSel = 0;
    const win = Math.min(6, rows.length);
    const start = Math.max(0, Math.min(dispSel - 2, rows.length - win));
    for (let r = 0; r < win; r++) {
      const row = rows[start + r];
      const y = 118 + r * 12;
      if (row.h) {
        if (row.bonus) {
          ctx.fillStyle = 'rgba(255,210,74,0.75)';
          ctx.fillText('— B O N U S —', VIEW_W / 2, y);
        } else {
          ctx.fillStyle = row.crowned ? '#ffd24a' : 'rgba(143,216,232,0.75)';
          ctx.fillText(`— WORLD ${row.w + 1} · ${WORLD_NAMES[row.w]} · ${row.cleared}/${row.count}${row.crowned ? ' ♛' : ''} —`, VIEW_W / 2, y);
        }
      } else if (row.sr) {
        const lbl = `SPEEDRUN  ALL ${CAMPAIGN_N}${srBest !== null ? `  ${fmtTime(srBest)}` : ''}`;
        if (titleSel === MENU_SPEEDRUN) {
          ctx.fillStyle = '#ffd24a';
          ctx.fillText(`> ${lbl} <`, VIEW_W / 2, y);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.7)';
          ctx.fillText(lbl, VIEW_W / 2, y);
        }
      } else if (row.wardrobe) {
        if (titleSel === MENU_WARDROBE) {
          ctx.fillStyle = '#ffd24a';
          ctx.fillText('> WARDROBE <', VIEW_W / 2, y);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.7)';
          ctx.fillText('WARDROBE', VIEW_W / 2, y);
        }
      } else if (row.settings) {
        if (titleSel === MENU_SETTINGS) {
          ctx.fillStyle = '#ffd24a';
          ctx.fillText('> SETTINGS <', VIEW_W / 2, y);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.7)';
          ctx.fillText('SETTINGS', VIEW_W / 2, y);
        }
      } else {
        const idx = row.idx;
        const locked = idx > unlocked;
        const allCoins = coinBest[idx] !== null && coinBest[idx] >= COIN_TOTALS[idx];
        const best = (bestTimes[idx] !== null ? `  ${fmtTime(bestTimes[idx])}` : '')
          + (stars[idx] ? ' ★' : '')
          + (coinBest[idx] !== null ? `  ${coinBest[idx]}/${COIN_TOTALS[idx]}${allCoins ? '●' : ''}` : '');
        if (idx === titleSel) {
          ctx.fillStyle = '#ffd24a';
          ctx.fillText(`> ${levelLabel(idx)}  ${LEVELS[idx].name}${best} <`, VIEW_W / 2, y);
        } else {
          ctx.fillStyle = locked ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.7)';
          ctx.fillText(locked ? `${levelLabel(idx)}  ? ? ? ? ?` : `${levelLabel(idx)}  ${LEVELS[idx].name}${best}`, VIEW_W / 2, y);
        }
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    if (start > 0) ctx.fillText('· · ·', VIEW_W / 2, 109);
    if (start + win < rows.length) ctx.fillText('· · ·', VIEW_W / 2, 118 + win * 12);
    if (campaignDone()) {
      const cGot = coinBest.slice(0, CAMPAIGN_N).reduce((a, b) => a + (b || 0), 0);
      const cAll = COIN_TOTALS.slice(0, CAMPAIGN_N).reduce((a, b) => a + b, 0);
      ctx.fillStyle = '#ffd24a';
      ctx.fillText(`SUM OF BESTS  ${fmtTime(bestTimes.slice(0, CAMPAIGN_N).reduce((a, b) => a + b, 0))}  ·  COINS ${cGot}/${cAll}${cGot >= cAll ? ' ●' : ''}`, VIEW_W / 2, 200);
    }
    ctx.fillStyle = '#8fd8e8';
    if (Math.floor(titleT * 2) % 2 === 0) ctx.fillText('ARROWS SELECT · SPACE TO START', VIEW_W / 2, 210);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillText('ARROWS/WASD MOVE · SPACE JUMP · SHIFT DASH', VIEW_W / 2, 216);
    ctx.fillText('STOMP GREEN · AVOID PURPLE · REACH THE FLAG', VIEW_W / 2, 228);
    if (pad.connected) {
      ctx.fillStyle = '#6fbf45';
      ctx.fillText('GAMEPAD CONNECTED', VIEW_W / 2, 238);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillText('CLICK FOR MUSIC', VIEW_W / 2, 248);
    ctx.textAlign = 'left';
  } else if (state === 'win' && speedrun) {
    // ---- speedrun results ----
    ctx.fillStyle = 'rgba(14,8,24,0.68)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px monospace';
    ctx.fillStyle = '#2c2438';
    ctx.fillText('SPEEDRUN COMPLETE!', VIEW_W / 2 + 2, 74 + 2);
    ctx.fillStyle = '#ffd24a';
    ctx.fillText('SPEEDRUN COMPLETE!', VIEW_W / 2, 74);
    ctx.font = '10px monospace';
    ctx.fillStyle = '#8fd8e8';
    ctx.fillText(`ALL ${CAMPAIGN_N} LEVELS · ONE CLOCK`, VIEW_W / 2, 94);
    ctx.font = '16px monospace';
    ctx.fillStyle = srNewRecord ? '#ffd24a' : '#fff';
    ctx.fillText(`FULL RUN  ${fmtTime(elapsed)}${srNewRecord ? '  * NEW RECORD *' : ''}`, VIEW_W / 2, 124);
    ctx.font = '10px monospace';
    if (!srNewRecord && srBest !== null) {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillText(`BEST  ${fmtTime(srBest)}`, VIEW_W / 2, 142);
    }
    ctx.fillStyle = '#fff';
    ctx.fillText(`DEATHS  ${deaths}      COINS  ${score} / ${totalCoins}`, VIEW_W / 2, 160);
    if (deaths === 0) {
      ctx.fillStyle = '#ffd24a';
      ctx.fillText('★ DEATHLESS RUN ★', VIEW_W / 2, 176);
    }
    ctx.fillStyle = '#8fd8e8';
    ctx.fillText('PRESS R FOR TITLE', VIEW_W / 2, 216);
    ctx.textAlign = 'left';
  } else if (state === 'win') {
    // ---- the victory screen: Pixel Peak conquered ----
    ctx.fillStyle = 'rgba(14,8,24,0.68)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px monospace';
    ctx.fillStyle = '#2c2438';
    ctx.fillText('PIXEL PEAK CONQUERED!', VIEW_W / 2 + 2, 66 + 2);
    ctx.fillStyle = '#ffd24a';
    ctx.fillText('PIXEL PEAK CONQUERED!', VIEW_W / 2, 66);
    ctx.font = '10px monospace';
    ctx.fillStyle = '#8fd8e8';
    ctx.fillText('THE 20-LEVEL JOURNEY IS COMPLETE', VIEW_W / 2, 86);
    ctx.fillStyle = '#fff';
    const m = Math.floor(elapsed / 60), s = Math.floor(elapsed % 60);
    ctx.fillText(`COINS  ${score} / ${totalCoins}      RUN  ${m}:${s.toString().padStart(2, '0')}      DEATHS  ${deaths}`, VIEW_W / 2, 110);
    ctx.fillStyle = newRecord ? '#ffd24a' : '#fff';
    ctx.fillText(`LEVEL  ${fmtTime(lastLevelTime)}${newRecord ? '  * NEW RECORD *' : ''}`, VIEW_W / 2, 124);
    if (lastDeathless) {
      ctx.fillStyle = '#ffd24a';
      ctx.fillText('★ DEATHLESS ASCENT ★', VIEW_W / 2, 137);
    }
    if (campaignDone()) {
      ctx.fillStyle = '#ffd24a';
      ctx.fillText(`ALL 20 CLEARED · SUM OF BESTS ${fmtTime(bestTimes.slice(0, CAMPAIGN_N).reduce((a, b) => a + b, 0))}`, VIEW_W / 2, 152);
      if (stars.slice(0, CAMPAIGN_N).every(st => st)) ctx.fillText('♛ EVERY LEVEL DEATHLESS · PERFECT GAME ♛', VIEW_W / 2, 164);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('— P I X E L   D A S H —', VIEW_W / 2, 186);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillText('FOUR WORLDS · TWENTY LEVELS · ONE RUNNER', VIEW_W / 2, 200);
    ctx.fillText('DESIGN & CODE · CONNOR + CLAUDE', VIEW_W / 2, 212);
    ctx.fillText('CHIPTUNES · THE WEBAUDIO SEQUENCER', VIEW_W / 2, 224);
    ctx.fillStyle = '#8fd8e8';
    ctx.fillText('THANKS FOR PLAYING · PRESS R FOR TITLE', VIEW_W / 2, 246);
    ctx.textAlign = 'left';
  } else if (state === 'clear') {
    ctx.fillStyle = 'rgba(20,10,40,0.75)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffd24a';
    ctx.font = '24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(levelIndex >= CAMPAIGN_N ? 'WORKSHOP CLEARED!' : `LEVEL ${levelLabel(levelIndex)} CLEAR!`, VIEW_W / 2, 100);
    ctx.font = '10px monospace';
    if (lastWorldComplete) {
      ctx.fillStyle = '#ffd24a';
      ctx.fillText(`★ WORLD ${Math.floor(levelIndex / WORLD_SIZE) + 1} COMPLETE! ★`, VIEW_W / 2, 114);
    }
    ctx.fillStyle = '#fff';
    const m = Math.floor(elapsed / 60), s = Math.floor(elapsed % 60);
    ctx.fillStyle = lastCoins >= lastCoinTotal ? '#ffd24a' : '#fff';
    ctx.fillText(`COINS  ${lastCoins} / ${lastCoinTotal}${lastCoins >= lastCoinTotal ? ' ●' : newCoinBest ? '  * BEST *' : ''}`, VIEW_W / 2, 128);
    ctx.fillStyle = '#fff';
    ctx.fillText(`RUN    ${m}:${s.toString().padStart(2, '0')}`, VIEW_W / 2, 142);
    ctx.fillText(`DEATHS ${deaths}`, VIEW_W / 2, 156);
    ctx.fillStyle = newRecord ? '#ffd24a' : '#fff';
    ctx.fillText(`LEVEL  ${fmtTime(lastLevelTime)}${newRecord ? '  * NEW RECORD *' : ''}`, VIEW_W / 2, 172);
    if (lastDeathless) {
      ctx.fillStyle = '#ffd24a';
      ctx.fillText('★ DEATHLESS CLEAR ★', VIEW_W / 2, 185);
    }
    if (speedrun) {
      // cumulative split, with a delta vs the best run's split at this level
      let d = `SPLIT  ${fmtTime(elapsed)}`;
      ctx.fillStyle = '#ffd24a';
      if (srBestSplits && typeof srBestSplits[levelIndex] === 'number') {
        const diff = elapsed - srBestSplits[levelIndex];
        ctx.fillStyle = diff <= 0 ? '#6ae86a' : '#ff8a6a';
        d += `  ${diff <= 0 ? '-' : '+'}${fmtTime(Math.abs(diff))}`;
      }
      ctx.fillText(d, VIEW_W / 2, 208);
    }
    ctx.fillStyle = '#8fd8e8';
    ctx.fillText(levelIndex >= CAMPAIGN_N ? 'PRESS ANY KEY FOR TITLE'
      : `PRESS ANY KEY FOR ${LEVELS[levelIndex + 1].name}`, VIEW_W / 2, 196);
    ctx.textAlign = 'left';
  } else if (paused) {
    ctx.fillStyle = 'rgba(20,10,40,0.7)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd24a';
    ctx.font = '24px monospace';
    ctx.fillText('PAUSED', VIEW_W / 2, 100);
    ctx.font = '10px monospace';
    const opts = ['RESUME', 'RESTART LEVEL', 'SETTINGS', 'QUIT TO TITLE'];
    for (let i = 0; i < opts.length; i++) {
      const y = 132 + i * 16;
      if (i === pauseSel) {
        ctx.fillStyle = '#ffd24a';
        ctx.fillText(`> ${opts[i]} <`, VIEW_W / 2, y);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillText(opts[i], VIEW_W / 2, y);
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText('ARROWS SELECT · SPACE CONFIRM · P RESUME', VIEW_W / 2, 205);
    ctx.textAlign = 'left';
  }
}

// subtle corner vignette, pre-rendered once (skipped on dark levels — they have the spotlight)
const VIGNETTE = (() => {
  const c = document.createElement('canvas');
  c.width = VIEW_W; c.height = VIEW_H;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 150, VIEW_W / 2, VIEW_H / 2, 300);
  grad.addColorStop(0, 'rgba(10,6,20,0)');
  grad.addColorStop(1, 'rgba(10,6,20,0.28)');
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  return c;
})();

function render() {
  drawBackground();

  // camera shake (can be disabled in settings)
  let sx = 0, sy = 0;
  if (shake > 0 && optShake) {
    sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake;
  }
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));

  drawLava();
  drawTiles();

  // wind socks (gust direction & strength at a glance)
  for (const s of socks) {
    const x = Math.round(s.x - camX), y = Math.round(s.y - camY);
    ctx.fillStyle = '#8a7a6a';
    ctx.fillRect(x + 7, y - 4, 2, 20);                    // pole
    const dir = windCur > 5 ? 1 : windCur < -5 ? -1 : 0;
    const str = Math.min(1, Math.abs(windCur) / 55);
    if (dir === 0) {                                      // calm: sock hangs limp
      ctx.fillStyle = '#ff9a3a';
      ctx.fillRect(x + 8, y - 2, 2, 5);
    } else {
      const segW = 2 + Math.round(str * 2);               // longer segments in strong wind
      const droop = Math.round((1 - str) * 3);            // sags when weak
      let sx2 = x + 8 + (dir > 0 ? 1 : -1 - segW);
      const cols2 = ['#ff9a3a', '#ffffff', '#ff9a3a'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = cols2[i];
        ctx.fillRect(sx2, y - 3 + Math.round(droop * (i / 3)) + i, segW, 5 - i);
        sx2 += dir * segW;
      }
    }
  }

  // checkpoints
  for (const cp of checkpoints) {
    const x = cp.x - camX, y = cp.y - camY;
    ctx.fillStyle = '#8a7a6a';
    ctx.fillRect(x + 7, y + 4, 2, 28);
    ctx.fillStyle = cp.active ? '#6fbf45' : '#5a5a6a';
    ctx.fillRect(x + 9, y + 4, 7, 5);
    if (cp.active) { ctx.fillStyle = '#a8e06a'; ctx.fillRect(x + 9, y + 4, 7, 2); }
  }

  // flag
  if (flag) {
    flag.animT += dt;
    const x = flag.x - camX, y = flag.y - camY;
    ctx.fillStyle = '#d8d0c0';
    ctx.fillRect(x + 7, y, 2, 32);
    ctx.fillStyle = '#ffd24a'; ctx.fillRect(x + 5, y - 2, 6, 3);
    const wob = Math.sin(flag.animT * 5) * 2;
    ctx.fillStyle = '#e23b46';
    ctx.fillRect(x + 9, y + 2, 10 + wob, 3);
    ctx.fillRect(x + 9, y + 5, 8 + wob, 3);
    ctx.fillRect(x + 9, y + 8, 5 + wob, 2);
  }

  // coins
  for (const c of coins) {
    if (c.got) continue;
    c.animT += dt;
    const f = COIN_FRAMES[Math.floor(c.animT * 8) % 4];
    const bob = Math.sin(c.animT * 4) * 1.5;
    ctx.drawImage(f, Math.round(c.x - camX), Math.round(c.y - camY + bob));
  }

  // moving platforms
  for (const pl of platforms) {
    const x = Math.round(pl.x - camX), y = Math.round(pl.y - camY);
    ctx.fillStyle = '#8a5a9a';
    ctx.fillRect(x, y, pl.w, pl.h);
    ctx.fillStyle = '#b57ec8';
    ctx.fillRect(x, y, pl.w, 3);
    ctx.fillStyle = '#5c3a6a';
    ctx.fillRect(x + 4, y + 4, 3, 3); ctx.fillRect(x + pl.w - 7, y + 4, 3, 3);
  }

  // springs
  for (const s of springs) {
    const x = Math.round(s.x - camX), y = Math.round(s.y - camY);
    const squish = s.anim > 0 ? 3 : 0;
    ctx.fillStyle = '#5a5a6a';
    ctx.fillRect(x + 1, y + 6, 14, 2);                    // base plate
    ctx.fillStyle = '#e23b46';
    ctx.fillRect(x + 3, y + 2 + squish, 10, 2);           // coil
    ctx.fillRect(x + 4, y + 4 + Math.ceil(squish / 2), 8, 2);
    ctx.fillStyle = '#ffd24a';
    ctx.fillRect(x + 2, y + squish, 12, 2);               // pad
  }

  // crumbling platforms
  for (const cr of crumbles) {
    if (cr.state === 'gone') continue;
    const jitter = cr.state === 'shaking' ? Math.round((Math.random() - 0.5) * 2) : 0;
    const x = Math.round(cr.x - camX) + jitter, y = Math.round(cr.y - camY);
    ctx.fillStyle = '#7a6a5a';
    ctx.fillRect(x, y, cr.w, 6);
    ctx.fillStyle = '#9a8a76';
    ctx.fillRect(x, y, cr.w, 2);
    ctx.fillStyle = '#5a4c40';                            // cracks
    ctx.fillRect(x + 4, y + 2, 1, 4); ctx.fillRect(x + 10, y + 1, 1, 4);
  }

  // mushroom caps
  for (const c of caps) {
    const x = Math.round(c.x - camX), y = Math.round(c.y - camY);
    const sq = c.anim > 0 ? 3 : 0;
    ctx.fillStyle = '#d8cfa8';
    ctx.fillRect(x + 13, y + 8, 6, 8);                    // stalk
    ctx.fillStyle = '#c85a9a';
    ctx.fillRect(x + 2, y + 4 + sq, 28, 6 - sq);          // dome
    ctx.fillRect(x + 6, y + 2 + sq, 20, 2);
    ctx.fillStyle = '#e88fc0';
    ctx.fillRect(x + 6, y + 2 + sq, 20, 1);               // sheen
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 8, y + 4 + sq, 3, 2); ctx.fillRect(x + 20, y + 5 + sq, 3, 2);
    ctx.fillStyle = '#8ff0d8';
    ctx.fillRect(x + 4, y + 9, 24, 1);                    // glowing underside
  }

  // conveyor belts (animated chevrons show direction)
  for (const b of belts) {
    const x = Math.round(b.x - camX), y = Math.round(b.y - camY);
    ctx.fillStyle = '#2c2438';
    ctx.fillRect(x, y + 10, 16, 6);
    ctx.fillStyle = '#4a4058';
    ctx.fillRect(x, y + 10, 16, 1);
    const off = Math.floor((elapsed + titleT) * 24 * b.dir) % 8;
    ctx.fillStyle = '#8a7aa8';
    for (let cx2 = ((off % 8) + 8) % 8 - 8; cx2 < 16; cx2 += 8) {
      const ax = x + cx2;
      if (ax >= x && ax + 2 <= x + 16) ctx.fillRect(ax, y + 12, 2, 2);
    }
    ctx.fillStyle = '#6a5a88';
    ctx.fillRect(x + 1, y + 11, 2, 4); ctx.fillRect(x + 13, y + 11, 2, 4);
  }

  // steam vents
  for (const v of vents) {
    const x = Math.round(v.x - camX), my = Math.round(v.mouth - camY);
    if (v.on) {                                           // rising steam column
      const topY = Math.round(v.topY - camY);
      const t = elapsed + titleT;
      ctx.fillStyle = 'rgba(235,240,245,0.16)';
      ctx.fillRect(x + 2, topY, 12, my - topY);
      ctx.fillStyle = 'rgba(235,240,245,0.22)';
      for (let yy = topY; yy < my; yy += 8) {
        const wob = Math.sin(yy * 0.2 + t * 9) * 2;
        ctx.fillRect(x + 5 + wob, yy, 6, 5);
      }
    }
    ctx.fillStyle = '#3c404c';                            // grate
    ctx.fillRect(x + 1, my - 6, 14, 6);
    ctx.fillStyle = '#788090';
    ctx.fillRect(x + 3, my - 5, 2, 4); ctx.fillRect(x + 7, my - 5, 2, 4); ctx.fillRect(x + 11, my - 5, 2, 4);
  }

  // lightning strikes
  for (const b of bolts) {
    const x = Math.round(b.x - camX), ty = Math.round(b.topY - camY), by = Math.round(b.botY - camY);
    if (b.phase === 1) {                                  // warning shimmer + target
      ctx.globalAlpha = 0.10 + Math.random() * 0.12;
      ctx.fillStyle = '#ffe89a';
      ctx.fillRect(x + 7, ty, 2, by - ty);
      ctx.globalAlpha = 0.7;
      ctx.fillRect(x + 4, by - 4, 8, 2);
      ctx.fillRect(x + 6, by - 7, 4, 2);
      ctx.globalAlpha = 1;
    } else if (b.phase === 2) {                           // the strike
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = '#fff8d0';
      ctx.fillRect(x + 2, ty, 12, by - ty);               // glow
      ctx.globalAlpha = 1;
      for (let yy = ty; yy < by; yy += 6) {               // jagged core
        const jx = x + 6 + Math.round((Math.random() - 0.5) * 6);
        ctx.fillStyle = Math.random() < 0.6 ? '#ffffff' : '#ffe89a';
        ctx.fillRect(jx, yy, 3, 6);
      }
      if (b.strikeT < 0.12 && Math.abs(b.x + 8 - (player.x + 5)) < 350) {
        ctx.fillStyle = `rgba(255,255,255,${(0.12 - b.strikeT) * 1.8})`;
        ctx.fillRect(-20, -20, VIEW_W + 40, VIEW_H + 40);
      }
    }
  }

  // electric barriers
  for (const z of zappers) {
    const x = Math.round(z.x - camX), ty = Math.round(z.topY - camY), by = Math.round(z.botY - camY);
    ctx.fillStyle = '#5a68a0';                            // emitter nodes
    ctx.fillRect(x + 4, ty - 2, 8, 5);
    ctx.fillRect(x + 4, by - 3, 8, 5);
    ctx.fillStyle = '#8fd8e8';
    ctx.fillRect(x + 6, ty, 4, 2);
    ctx.fillRect(x + 6, by - 2, 4, 2);
    if (z.on || z.flicker) {
      const alpha = z.on ? 1 : 0.3;
      ctx.globalAlpha = alpha * 0.18;
      ctx.fillStyle = '#8fd8e8';
      ctx.fillRect(x + 3, ty, 10, by - ty);               // glow
      ctx.globalAlpha = alpha;
      for (let yy = ty + 2; yy < by - 2; yy += 5) {       // jittering bolt
        const jx = x + 7 + Math.round((Math.random() - 0.5) * 6);
        ctx.fillStyle = Math.random() < 0.5 ? '#e8fbff' : '#8fd8e8';
        ctx.fillRect(jx, yy, 2, 5);
      }
      ctx.globalAlpha = 1;
    }
  }

  // piston crushers
  for (const pi of pistons) {
    const x = Math.round(pi.x - camX), y = Math.round(pi.topY - camY);
    const len = Math.round(pi.len);
    ctx.fillStyle = '#3c404c';
    ctx.fillRect(x + 3, y - 3, 10, 4);                    // ceiling mount
    ctx.fillStyle = '#5a6070';
    ctx.fillRect(x + 5, y, 6, len);                       // shaft
    ctx.fillStyle = '#788090';
    ctx.fillRect(x + 5, y, 2, len);
    ctx.fillStyle = '#8a92a8';
    ctx.fillRect(x + 1, y + len, 14, 6);                  // head plate
    ctx.fillStyle = '#3c404c';
    ctx.fillRect(x + 3, y + len + 2, 2, 2); ctx.fillRect(x + 11, y + len + 2, 2, 2);
  }

  // icicles
  for (const ic of icicles) {
    if (ic.state === 'gone') continue;
    const jitter = ic.state === 'shaking' ? Math.round((Math.random() - 0.5) * 2) : 0;
    ctx.drawImage(ICICLE_SPR, Math.round(ic.x - camX) + jitter, Math.round(ic.y - camY));
  }

  // enemies
  for (const e of enemies) {
    if (e.dead) continue;
    const frames = e.type === 'walker' ? WALKER_FRAMES : e.type === 'spiky' ? SPIKY_FRAMES
                 : e.type === 'saw' ? SAW_FRAMES : e.type === 'ghost' ? GHOST_FRAMES : BAT_FRAMES;
    const rate = e.type === 'saw' ? 18 : e.type === 'bat' ? 10 : e.type === 'ghost' ? 4 : 6;
    let spr = frames[Math.floor(e.animT * rate) % 2];
    if (e.dir > 0 && e.type !== 'saw') spr = flipCache(spr);
    if (e.type === 'ghost') ctx.globalAlpha = e.frozen ? 0.35 : 0.85;
    ctx.drawImage(spr, Math.round(e.x - camX), Math.round(e.y - camY));
    if (e.type === 'ghost') ctx.globalAlpha = 1;
  }

  // particles
  for (const pt of particles) {
    ctx.globalAlpha = Math.min(1, pt.life * 3);
    ctx.fillStyle = pt.col;
    ctx.fillRect(Math.round(pt.x - camX), Math.round(pt.y - camY), pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  drawPlayer();

  // rising text popups (world space)
  if (floaters.length) {
    ctx.font = '8px monospace';
    ctx.textAlign = 'center';
    for (const f of floaters) {
      ctx.globalAlpha = Math.min(1, f.t * 2);
      ctx.fillStyle = '#1b1b2a';
      ctx.fillText(f.text, Math.round(f.x - camX) + 1, Math.round(f.y - camY) + 1);
      ctx.fillStyle = f.col;
      ctx.fillText(f.text, Math.round(f.x - camX), Math.round(f.y - camY));
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  drawWaterOverlay();
  drawDarkness();
  ctx.restore();

  if (hurtFlash > 0) {                      // brief red edge on damage
    ctx.fillStyle = `rgba(226,59,70,${(0.26 * hurtFlash / 0.25).toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (!CUR_THEME.dark) ctx.drawImage(VIGNETTE, 0, 0);

  if (state !== 'title') drawHUD();
  drawOverlay();
  drawTouchUI();
  drawWipe();
}

// on-screen controls, drawn only once a touch has happened
function drawTouchUI() {
  if (!touchUI) return;
  const tri = (cx, cy, r, dir) => {           // dir: 0 right, 1 left, 2 up, 3 down
    ctx.beginPath();
    if (dir === 0) { ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx - r, cy + r); }
    else if (dir === 1) { ctx.moveTo(cx + r, cy - r); ctx.lineTo(cx - r, cy); ctx.lineTo(cx + r, cy + r); }
    else if (dir === 2) { ctx.moveTo(cx - r, cy + r); ctx.lineTo(cx, cy - r); ctx.lineTo(cx + r, cy + r); }
    else { ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx, cy + r); ctx.lineTo(cx + r, cy - r); }
    ctx.closePath();
    ctx.fill();
  };
  for (const k in TOUCH_BTNS) {
    const b = TOUCH_BTNS[k];
    ctx.globalAlpha = touch[k] ? 0.55 : 0.28;
    ctx.fillStyle = touch[k] ? '#ffd24a' : '#ffffff';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.globalAlpha = touch[k] ? 0.9 : 0.55;
    ctx.fillStyle = '#1b1b2a';
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if (k === 'left') tri(cx, cy, 7, 1);
    else if (k === 'right') tri(cx, cy, 7, 0);
    else if (k === 'up') tri(cx, cy, 6, 2);
    else if (k === 'down') tri(cx, cy, 5, 3);
    else if (k === 'pause') { ctx.fillRect(cx - 5, cy - 5, 3, 10); ctx.fillRect(cx + 2, cy - 5, 3, 10); }
    else {
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(k === 'jump' ? 'A' : 'B', cx, cy + 4);
      ctx.textAlign = 'left';
      ctx.font = '8px monospace';
    }
  }
  ctx.globalAlpha = 1;
}

const _flipCache = new Map();
function flipCache(s) {
  if (!_flipCache.has(s)) _flipCache.set(s, flipSprite(s));
  return _flipCache.get(s);
}

// ============================================================
// SETTINGS PANEL — shared by title screen and pause menu
// ============================================================
function toggleFullscreen() {
  try {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } catch (e) {}
}

// settings rows are dynamic: NG+ modifiers appear only once the campaign is 100% cleared
function settingsKeys() {
  const k = ['music', 'sfx', 'shake', 'fullscreen'];
  if (campaignDone()) k.push('ngwind', 'ngheart');
  k.push('reset', 'back');
  return k;
}
function handleSettingsInput() {
  const rows = settingsKeys();
  if (settingsSel >= rows.length) settingsSel = 0;
  if (pressed['ArrowUp'] || pressed['KeyW'] || pad.upPressed) { settingsSel = (settingsSel + rows.length - 1) % rows.length; resetArm = false; Audio2.tick(); }
  if (pressed['ArrowDown'] || pressed['KeyS'] || pad.downPressed) { settingsSel = (settingsSel + 1) % rows.length; resetArm = false; Audio2.tick(); }
  const key = rows[settingsSel];
  const dir = (pressed['ArrowRight'] || pressed['KeyD'] || pad.rightPressed ? 1 : 0)
            - (pressed['ArrowLeft'] || pressed['KeyA'] || pad.leftPressed ? 1 : 0);
  if (dir !== 0) {
    if (key === 'music') {
      volMusic = Math.round(Math.min(1, Math.max(0, volMusic + dir * 0.1)) * 10) / 10;
      Music.setVolume();
      saveVolumes();
    } else if (key === 'sfx') {
      volSfx = Math.round(Math.min(1, Math.max(0, volSfx + dir * 0.1)) * 10) / 10;
      Audio2.sfxVol = volSfx;
      Audio2.coin();                       // preview blip at the new volume
      saveVolumes();
    } else if (key === 'shake') {
      optShake = !optShake;
      saveVolumes();
    } else if (key === 'fullscreen') {
      toggleFullscreen();
    } else if (key === 'ngwind') { ngWind = !ngWind; saveNgPlus(); }
    else if (key === 'ngheart') { ngOneHeart = !ngOneHeart; saveNgPlus(); }
  }
  if (pressed['Space'] || pressed['Enter'] || pressed['KeyZ'] || pad.jumpPressed) {
    pressed['Space'] = pressed['Enter'] = pressed['KeyZ'] = false;
    pad.jumpPressed = false;
    if (key === 'shake') { optShake = !optShake; saveVolumes(); }
    else if (key === 'fullscreen') toggleFullscreen();
    else if (key === 'ngwind') { ngWind = !ngWind; saveNgPlus(); }
    else if (key === 'ngheart') { ngOneHeart = !ngOneHeart; saveNgPlus(); }
    else if (key === 'reset') {
      if (!resetArm) resetArm = true;      // arm first, wipe on second confirm
      else { wipeSaveData(); resetArm = false; }
    }
    else if (key === 'back') { settingsOpen = false; resetArm = false; }
  }
}

function drawSettingsPanel() {
  ctx.fillStyle = 'rgba(20,10,40,0.7)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd24a';
  ctx.font = '24px monospace';
  ctx.fillText('SETTINGS', VIEW_W / 2, 96);
  ctx.font = '10px monospace';
  const bar = v => '█'.repeat(Math.round(v * 10)) + '░'.repeat(10 - Math.round(v * 10));
  const labels = {
    music: `MUSIC ${bar(volMusic)} ${String(Math.round(volMusic * 100)).padStart(3)}%`,
    sfx: `SFX   ${bar(volSfx)} ${String(Math.round(volSfx * 100)).padStart(3)}%`,
    shake: `SCREEN SHAKE  ${optShake ? 'ON ' : 'OFF'}`,
    fullscreen: `FULLSCREEN    ${document.fullscreenElement ? 'ON ' : 'OFF'}`,
    ngwind: `NG+ TEMPEST   ${ngWind ? 'ON ' : 'OFF'}`,
    ngheart: `NG+ ONE HEART ${ngOneHeart ? 'ON ' : 'OFF'}`,
    reset: resetArm ? 'RESET SAVE DATA — SURE?' : 'RESET SAVE DATA',
    back: 'BACK',
  };
  const keys2 = settingsKeys();
  const rowH = keys2.length > 6 ? 14 : 16;   // squeeze a little when NG+ rows join
  for (let i = 0; i < keys2.length; i++) {
    const y = 122 + i * rowH;
    if (i === settingsSel) {
      ctx.fillStyle = keys2[i] === 'reset' && resetArm ? '#e23b46' : '#ffd24a';
      ctx.fillText(`> ${labels[keys2[i]]} <`, VIEW_W / 2, y);
    } else {
      ctx.fillStyle = keys2[i].startsWith('ng') && (keys2[i] === 'ngwind' ? ngWind : ngOneHeart)
        ? 'rgba(255,210,74,0.8)' : 'rgba(255,255,255,0.7)';
      ctx.fillText(labels[keys2[i]], VIEW_W / 2, y);
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillText('LEFT/RIGHT ADJUST · SPACE CONFIRM · BACK TO EXIT', VIEW_W / 2, 224);
  ctx.textAlign = 'left';
}

// ============================================================
// WARDROBE PANEL — pick bandana + shirt colors, live preview
// ============================================================
function handleWardrobeInput() {
  const SLOTS = 7;                           // outfit, bandana, shirt, pants, boots, skin, back
  if (pressed['ArrowUp'] || pressed['KeyW'] || pad.upPressed) { wardrobeSel = (wardrobeSel + SLOTS - 1) % SLOTS; Audio2.tick(); }
  if (pressed['ArrowDown'] || pressed['KeyS'] || pad.downPressed) { wardrobeSel = (wardrobeSel + 1) % SLOTS; Audio2.tick(); }
  const dir = (pressed['ArrowRight'] || pressed['KeyD'] || pad.rightPressed ? 1 : 0)
            - (pressed['ArrowLeft'] || pressed['KeyA'] || pad.leftPressed ? 1 : 0);
  const cycleColor = (i, d, allowClassic) => {
    const lo = allowClassic ? -1 : 0;        // -1 = CLASSIC (original palette)
    do {
      i += d;
      if (i > STYLE_COLORS.length - 1) i = lo;
      if (i < lo) i = STYLE_COLORS.length - 1;
    } while (i >= 0 && !styleUnlocked(i));
    return i;
  };
  const cycleOutfit = (i, d) => {
    do { i = (i + d + OUTFITS.length) % OUTFITS.length; } while (!outfitUnlocked(i));
    return i;
  };
  const bump = d => {
    if (wardrobeSel === 0) styleOutfit = cycleOutfit(styleOutfit, d);
    else if (wardrobeSel === 1) styleBandana = cycleColor(styleBandana, d, false);
    else if (wardrobeSel === 2) styleShirt = cycleColor(styleShirt, d, false);
    else if (wardrobeSel === 3) stylePants = cycleColor(stylePants, d, true);
    else if (wardrobeSel === 4) styleBoots = cycleColor(styleBoots, d, true);
    else if (wardrobeSel === 5) styleSkin = (styleSkin + d + SKIN_TONES.length) % SKIN_TONES.length;
    else return false;
    return true;
  };
  let changed = false;
  if (dir !== 0) changed = bump(dir);
  if (pressed['Space'] || pressed['Enter'] || pressed['KeyZ'] || pad.jumpPressed) {
    pressed['Space'] = pressed['Enter'] = pressed['KeyZ'] = false;
    pad.jumpPressed = false;
    if (wardrobeSel === 6) wardrobeOpen = false;
    else changed = bump(1) || changed;
  }
  if (changed) { refreshPlayerStyle(); saveStyle(); Audio2.coin(); }
}

function drawWardrobePanel() {
  ctx.fillStyle = 'rgba(20,10,40,0.7)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd24a';
  ctx.font = '24px monospace';
  ctx.fillText('WARDROBE', VIEW_W / 2, 46);
  // live preview: the runner jogs in place at 4x scale
  const spr = Math.floor(titleT * 6) % 2 === 0 ? PLAYER_FRAMES.run1 : PLAYER_FRAMES.run2;
  ctx.drawImage(spr, VIEW_W / 2 - 24, 56, 48, 64);
  ctx.font = '10px monospace';
  const cName = i => i < 0 ? 'CLASSIC' : STYLE_COLORS[i].name;
  const cCol = i => i < 0 ? '#8a7a9a' : STYLE_COLORS[i].a;
  const rows = [
    ['OUTFIT', OUTFITS[styleOutfit].name, '#cbb7e8'],
    ['BANDANA', STYLE_COLORS[styleBandana].name, STYLE_COLORS[styleBandana].a],
    ['SHIRT', STYLE_COLORS[styleShirt].name, STYLE_COLORS[styleShirt].a],
    ['PANTS', cName(stylePants), cCol(stylePants)],
    ['BOOTS', cName(styleBoots), cCol(styleBoots)],
    ['SKIN', SKIN_TONES[styleSkin].name, SKIN_TONES[styleSkin].a],
    ['BACK', null, null],
  ];
  for (let i = 0; i < rows.length; i++) {
    const y = 138 + i * 13;
    const sel = i === wardrobeSel;
    if (rows[i][1]) {
      ctx.textAlign = 'right';
      ctx.fillStyle = sel ? '#ffd24a' : 'rgba(255,255,255,0.7)';
      ctx.fillText(`${sel ? '> ' : ''}${rows[i][0]}`, VIEW_W / 2 - 8, y);
      ctx.textAlign = 'left';
      ctx.fillStyle = rows[i][2];
      ctx.fillText(`< ${rows[i][1]} >${sel ? ' <' : ''}`, VIEW_W / 2 + 8, y);
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = sel ? '#ffd24a' : 'rgba(255,255,255,0.7)';
      ctx.fillText(sel ? `> ${rows[i][0]} <` : rows[i][0], VIEW_W / 2, y);
    }
  }
  ctx.textAlign = 'center';
  const outfitsLocked = OUTFITS.some((o, i) => !outfitUnlocked(i));
  if (outfitsLocked) {
    ctx.fillStyle = 'rgba(203,183,232,0.55)';
    ctx.fillText('♛ CROWN A WORLD (ALL 5 ★) FOR ITS OUTFIT', VIEW_W / 2, 234);
  }
  if (!campaignDone()) {
    ctx.fillStyle = 'rgba(255,210,74,0.55)';
    ctx.fillText('GOLD GEAR UNLOCKS AT 100%', VIEW_W / 2, 244);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillText('LEFT/RIGHT CYCLE · SPACE CONFIRM · BACK TO EXIT', VIEW_W / 2, 256);
  ctx.textAlign = 'left';
}

// ============================================================
// SCREEN WIPE — circle transition between game states
// ============================================================
const wipe = { active: false, phase: 'out', t: 0, dur: 0.45, cb: null };
function startWipe(cb) {
  if (wipe.active) return;
  wipe.active = true; wipe.phase = 'out'; wipe.t = 0; wipe.cb = cb;
}
function updateWipe() {
  if (!wipe.active) return;
  wipe.t += dt;
  if (wipe.t >= wipe.dur) {
    if (wipe.phase === 'out') {
      if (wipe.cb) wipe.cb();
      wipe.cb = null;
      wipe.phase = 'in'; wipe.t = 0;
    } else {
      wipe.active = false;
    }
  }
}
function drawWipe() {
  if (!wipe.active) return;
  const p = Math.min(1, wipe.t / wipe.dur);
  const e = p * p * (3 - 2 * p);                       // smoothstep
  const maxR = 330;
  const r = wipe.phase === 'out' ? maxR * (1 - e) : maxR * e;
  const cx = Math.max(0, Math.min(VIEW_W, player.x + 5 - camX));
  const cy = Math.max(0, Math.min(VIEW_H, player.y + 7 - camY));
  ctx.fillStyle = '#14081f';
  ctx.beginPath();
  ctx.rect(0, 0, VIEW_W, VIEW_H);
  ctx.arc(cx, cy, Math.max(0.01, r), 0, Math.PI * 2, true);   // reverse arc punches the hole
  ctx.fill();
}

// ============================================================
// MAIN LOOP
// ============================================================
let dt = 0, lastT = 0;

function frame(t) {
  dt = Math.min(0.033, (t - lastT) / 1000 || 0.016);
  lastT = t;

  pollGamepad();
  pollTouch();
  updateWipe();
  if (hurtFlash > 0) hurtFlash -= dt;
  if (coinPopT > 0) coinPopT -= dt;
  if (coinStreakT > 0) { coinStreakT -= dt; if (coinStreakT <= 0) coinStreak = 0; }
  if (Input.mutePressed()) { Audio2.muted = !Audio2.muted; Music.setMuted(Audio2.muted); }

  if (state === 'title') {
    // slow camera pan across the living level
    titleT += dt;
    const span = LVL_W * TILE - VIEW_W;
    const tt = (titleT * 35) % (span * 2);
    camX = tt < span ? tt : span * 2 - tt;
    camY = 0;
    updatePlatforms(); updatePlayer(); updateEnemies(); updateParticles();
    // distant coil crackle while Tesla Tower is highlighted
    titleBzztT -= dt;
    if (titleBzztT <= 0) {
      titleBzztT = 2.5 + Math.random() * 4;
      if (LEVELS[titleSel] && LEVELS[titleSel].song === 'tesla') Audio2.zap(0.035);
    }
    if (settingsOpen) {
      handleSettingsInput();
    } else if (wardrobeOpen) {
      handleWardrobeInput();
    } else {
      // menu items: unlocked levels (bonus gated on 100%), then SPEEDRUN, then SETTINGS
      const items = [];
      const maxSel = Math.min(unlocked, campaignDone() ? LEVELS.length - 1 : CAMPAIGN_N - 1);
      for (let i = 0; i <= maxSel; i++) items.push(i);
      if (campaignDone()) items.push(MENU_SPEEDRUN);
      items.push(MENU_WARDROBE);
      items.push(MENU_SETTINGS);
      let pos = items.indexOf(titleSel);
      if (pos < 0) pos = 0;
      const prevPos = pos;
      if (pressed['ArrowLeft'] || pressed['KeyA'] || pressed['ArrowUp'] || pressed['KeyW'] || pad.selPrev)
        pos = Math.max(0, pos - 1);
      if (pressed['ArrowRight'] || pressed['KeyD'] || pressed['ArrowDown'] || pressed['KeyS'] || pad.selNext)
        pos = Math.min(items.length - 1, pos + 1);
      if (pos !== prevPos) Audio2.tick();
      titleSel = items[pos];
      if (!wipe.active && (pressed['Space'] || pressed['Enter'] || pressed['KeyZ'] || pad.jumpPressed)) {
        if (titleSel === MENU_SETTINGS) {
          pressed['Space'] = pressed['Enter'] = pressed['KeyZ'] = false;
          pad.jumpPressed = false;
          settingsOpen = true; settingsSel = 0; resetArm = false;
        } else if (titleSel === MENU_WARDROBE) {
          pressed['Space'] = pressed['Enter'] = pressed['KeyZ'] = false;
          pad.jumpPressed = false;
          wardrobeOpen = true; wardrobeSel = 0;
        } else if (titleSel === MENU_SPEEDRUN) {
          startWipe(() => {
            speedrun = true; splits = []; srNewRecord = false;
            startRun(0); paused = false;
            Music.play(LEVELS[0].song);
          });
        } else {
          startWipe(() => {
            speedrun = false;
            startRun(titleSel); paused = false;
            Music.play(LEVELS[levelIndex].song);
          });
        }
      }
    }
    render();
    for (const k in pressed) pressed[k] = false;
    anyKey = false;
    requestAnimationFrame(frame);
    return;
  }

  if (state === 'clear') {                     // level-clear interstitial
    clearT += dt;
    // short lockout so mashing at the flag can't skip the stats; speedruns auto-advance
    const go = (clearT > 0.35 && (anyKey || pad.anyEdge)) || (speedrun && clearT > 1.6);
    if (!wipe.active && go) {
      if (levelIndex >= CAMPAIGN_N) {          // bonus level finished — back to the title
        startWipe(() => {
          startRun(); state = 'title'; titleT = 0;
          Music.play('title');
        });
      } else {
        startWipe(() => {
          levelIndex++;
          loadLevel();
          Music.play(LEVELS[levelIndex].song);
        });
      }
    }
  } else {
    if (Input.pausePressed() && state === 'play') { paused = !paused; pauseSel = 0; settingsOpen = false; }
    if (paused && state === 'play' && !wipe.active) {
      if (settingsOpen) {
        handleSettingsInput();
      } else {
        if (pressed['ArrowUp'] || pressed['KeyW'] || pad.selPrev) { pauseSel = (pauseSel + 3) % 4; Audio2.tick(); }
        if (pressed['ArrowDown'] || pressed['KeyS'] || pad.selNext) { pauseSel = (pauseSel + 1) % 4; Audio2.tick(); }
        if (pressed['Space'] || pressed['Enter'] || pressed['KeyZ'] || pad.jumpPressed) {
          // consume the confirm press so resuming doesn't also jump
          pressed['Space'] = pressed['Enter'] = pressed['KeyZ'] = false;
          pad.jumpPressed = false;
          if (pauseSel === 0) paused = false;
          else if (pauseSel === 1) startWipe(() => {
            if (speedrun) { splits = []; srNewRecord = false; startRun(0); }
            else restartLevel();
            paused = false;
            Music.play(LEVELS[levelIndex].song);
          });
          else if (pauseSel === 2) { settingsOpen = true; settingsSel = 0; resetArm = false; }
          else startWipe(() => {
            speedrun = false;
            startRun(); state = 'title'; titleT = 0; paused = false;
            Music.play('title');
          });
        }
      }
    }
    if (!wipe.active && Input.restartPressed()) {
      if (state === 'win') {                   // back to the title screen
        startWipe(() => {
          speedrun = false;
          startRun(); state = 'title'; titleT = 0;
          Music.play('title');
        });
      } else if (speedrun) {                   // no level rollbacks on the clock — R = new run
        startWipe(() => {
          splits = []; srNewRecord = false;
          startRun(0); paused = false;
          Music.play(LEVELS[0].song);
        });
      } else {
        startWipe(() => {
          restartLevel(); paused = false;
          Music.play(LEVELS[levelIndex].song);
        });
      }
    }
  }

  if (!paused && state === 'play' && hitstop > 0) {
    hitstop -= dt;                             // freeze-frame: world holds, only render runs
  } else if (!paused && state === 'play') {
    Music.setMode(player.hp <= 1 && !ngOneHeartActive() ? 'tense' : LEVELS[levelIndex].song);
    elapsed += dt;
    if (introT > 0) introT -= dt;
    if (CUR_THEME.lava) lavaY = Math.max(LAVA_CAP, lavaY - LAVA_RISE * dt);
    windCur = (CUR_THEME.wind || ngWindActive()) ? Math.sin(elapsed * 0.45) * 55 : 0;
    howlT -= dt;
    if (howlT <= 0) {
      howlT = 1.1 + Math.random() * 0.8;
      const w = Math.abs(windCur);
      if (w > 22) Audio2.howl(0.06 * (w / 55));
    }
    updatePlatforms();
    updatePlayer();
    updateEnemies();
    updateParticles();
    spawnEmbers();
    spawnWindStreaks();
    spawnSnow();
    spawnSpores();
    spawnBubbles();
    spawnRain();
    if (shake > 0) shake = Math.max(0, shake - 30 * dt);

    // camera follows player
    const targetX = player.x + player.w / 2 - VIEW_W / 2 + player.facing * 24;
    camX += (targetX - camX) * Math.min(1, 6 * dt);
    camX = Math.max(0, Math.min(LVL_W * TILE - VIEW_W, camX));
    const targetY = player.y + player.h / 2 - VIEW_H / 2 - 10;
    camY += (targetY - camY) * Math.min(1, 5 * dt);
    camY = Math.max(-24, Math.min(LVL_H * TILE - VIEW_H + 24, camY));
  } else {
    updateParticles();
    if (state === 'win') spawnFireworks();
  }

  render();

  for (const k in pressed) pressed[k] = false;
  requestAnimationFrame(frame);
}

startRun();
state = 'title';
requestAnimationFrame(frame);
