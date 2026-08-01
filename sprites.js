// ============================================================
// PIXEL DASH — sprites: pixel-art factory, player/enemy/tile art
// Loads after core.js (needs TILE). Globals: *_FRAMES, applyTheme, ...
// ============================================================
'use strict';

// ============================================================
// PIXEL-ART SPRITE FACTORY  (string art -> canvas)
// ============================================================
function makeSprite(rows, pal) {
  const h = rows.length, w = rows[0].length;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); }
    }
  return c;
}
function flipSprite(s) {
  const c = document.createElement('canvas');
  c.width = s.width; c.height = s.height;
  const g = c.getContext('2d');
  g.translate(s.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0);
  return c;
}

// ---- Player sprites (12 x 16) ----
const P_PAL = {
  'r': '#e23b46', 'R': '#a8232f',   // bandana
  's': '#f2c088', 'S': '#c98d5e',   // skin
  'w': '#ffffff', 'p': '#1b1b2a',   // eye
  'b': '#3ec6d8', 'B': '#2a8fa0',   // shirt
  'd': '#5a4a68',                   // pants
  'k': '#2c2438',                   // boots / outline-ish
};
const PLAYER_FRAMES = {
  idle: makeSprite([
    '...rrrrrr...',
    '..rrrrrrrr..',
    '..rrrrrrrRR.',
    '..ssssssss..',
    '..swpsswps..',
    '..ssssssss..',
    '...ssSSss...',
    '..bbbbbbbb..',
    '.bbbbbbbbbb.',
    '.bsbbbbbbsb.',
    '.bsBBBBBBsb.',
    '..dddddddd..',
    '..ddd..ddd..',
    '..kkk..kkk..',
    '..kkk..kkk..',
    '.kkkk..kkkk.',
  ], P_PAL),
  run1: makeSprite([
    '...rrrrrr...',
    '..rrrrrrrr..',
    '..rrrrrrrRR.',
    '..ssssssss..',
    '..swpsswps..',
    '..ssssssss..',
    '...ssSSss...',
    '..bbbbbbbb..',
    '.bbbbbbbbbb.',
    '.bsbbbbbbsb.',
    '.bsBBBBBBsb.',
    '..dddddddd..',
    '..ddd..ddd..',
    '.kkk....kkk.',
    'kkk......kkk',
    '............',
  ], P_PAL),
  run2: makeSprite([
    '............',
    '...rrrrrr...',
    '..rrrrrrrRR.',
    '..ssssssss..',
    '..swpsswps..',
    '..ssssssss..',
    '...ssSSss...',
    '..bbbbbbbb..',
    '.bbbbbbbbbb.',
    '.bsbbbbbbsb.',
    '.bsBBBBBBsb.',
    '..dddddddd..',
    '...dddddd...',
    '...kkkkkk...',
    '...kk.kkk...',
    '...kk.kkk...',
  ], P_PAL),
  jump: makeSprite([
    '...rrrrrr...',
    '..rrrrrrrr..',
    '..rrrrrrrRR.',
    '..ssssssss..',
    '..swpsswps..',
    '..ssssssss..',
    '...ssSSss...',
    '.sbbbbbbbbs.',
    '.sbbbbbbbbs.',
    '..bbbbbbbb..',
    '..bBBBBBBb..',
    '..dddddddd..',
    '..ddd..ddd..',
    '..kkk..kkk..',
    '.kkk....kkk.',
    '............',
  ], P_PAL),
  dash: makeSprite([
    '............',
    '..rrrrrr....',
    '.rrrrrrrRRR.',
    '.ssssssss...',
    '.swpsswps...',
    '.ssssssss...',
    '..ssSSss....',
    '.bbbbbbbbbs.',
    'bbbbbbbbbbs.',
    'bsbbbbbbbb..',
    'bsBBBBBBBb..',
    '.ddddddddd..',
    '..dddddddd..',
    '...kkkkkkkk.',
    '............',
    '............',
  ], P_PAL),
};
const PLAYER_FRAMES_L = {};
for (const k in PLAYER_FRAMES) PLAYER_FRAMES_L[k] = flipSprite(PLAYER_FRAMES[k]);

// ---- Enemy sprites ----
const E_PAL = {
  'g': '#7bc850', 'G': '#4e9636', 'd': '#35682a',
  'w': '#ffffff', 'p': '#1b1b2a',
  'm': '#b04aca', 'M': '#7c2f92', 'k': '#3a1a46',
  'x': '#cdd2e0',
};
const WALKER_FRAMES = [
  makeSprite([
    '..gggggggggg..',
    '.gggggggggggg.',
    'gggwwpggwwpggg',
    'gggwwpggwwpggg',
    'gggggggggggggg',
    'gGGGGGGGGGGGGg',
    'gGGGGGGGGGGGGg',
    '.GGGGGGGGGGGG.',
    '.dd..dddd..dd.',
    'ddd..dddd..ddd',
  ], E_PAL),
  makeSprite([
    '..gggggggggg..',
    '.gggggggggggg.',
    'gggwwpggwwpggg',
    'gggwwpggwwpggg',
    'gggggggggggggg',
    'gGGGGGGGGGGGGg',
    'gGGGGGGGGGGGGg',
    '.GGGGGGGGGGGG.',
    '..dd..dd..dd..',
    '..ddd.dd.ddd..',
  ], E_PAL),
];
const SPIKY_FRAMES = [
  makeSprite([
    '.x..x..x..x..x',
    'xxxxxxxxxxxxxx',
    '.mmmmmmmmmmmm.',
    'mmmwwpmmwwpmmm',
    'mmmwwpmmwwpmmm',
    'mmmmmmmmmmmmmm',
    'mMMMMMMMMMMMMm',
    '.MMMMMMMMMMMM.',
    '.kk..kkkk..kk.',
    'kkk..kkkk..kkk',
  ], E_PAL),
  makeSprite([
    'x..x..x..x..x.',
    'xxxxxxxxxxxxxx',
    '.mmmmmmmmmmmm.',
    'mmmwwpmmwwpmmm',
    'mmmwwpmmwwpmmm',
    'mmmmmmmmmmmmmm',
    'mMMMMMMMMMMMMm',
    '.MMMMMMMMMMMM.',
    '..kk..kk..kk..',
    '..kkk.kk.kkk..',
  ], E_PAL),
];

const BAT_FRAMES = [
  makeSprite([
    '.k........k.',
    'kkk..mm..kkk',
    'kkkkmmmmkkkk',
    '.kkmwpwpmkk.',
    '..kmmmmmmk..',
    '...k....k...',
  ], E_PAL),
  makeSprite([
    '............',
    '.....mm.....',
    'kkkkmmmmkkkk',
    'kkkmwpwpmkkk',
    '.kkmmmmmmkk.',
    '.k........k.',
  ], E_PAL),
];

const GHOST_PAL = { 'p': '#d8d4ec', 's': '#b0aacc', 'k': '#2c2438' };
const GHOST_FRAMES = [
  makeSprite([
    '..pppppppp..',
    '.pppppppppp.',
    '.ppkkppkkpp.',
    '.ppkkppkkpp.',
    '.pppppppppp.',
    '.ppppkkpppp.',
    '.pppppppppp.',
    '.spppppppps.',
    '.spppppppps.',
    '.spppppppps.',
    '.spppppppps.',
    '.spppppppps.',
    '.s.spp.ps.s.',
    '...sp..s....',
  ], GHOST_PAL),
  makeSprite([
    '..pppppppp..',
    '.pppppppppp.',
    '.ppkkppkkpp.',
    '.ppkkppkkpp.',
    '.pppppppppp.',
    '.ppppkkpppp.',
    '.pppppppppp.',
    '.spppppppps.',
    '.spppppppps.',
    '.spppppppps.',
    '.spppppppps.',
    '.spppppppps.',
    '.ss.pp.sp.s.',
    '....s..ps...',
  ], GHOST_PAL),
];

const SAW_PAL = { 's': '#9aa2b2', 'd': '#6a7280', 'k': '#2c3038' };
const SAW_FRAMES = [
  makeSprite([
    '.....kk.....',
    '..s.ssss.s..',
    '.sssssssss..',
    '.sssdddsss..',
    'kssdddddssk.',
    '.ssddkddss..',
    '.ssddkddss..',
    'kssdddddssk.',
    '.sssdddsss..',
    '.sssssssss..',
    '..s.ssss.s..',
    '.....kk.....',
  ], SAW_PAL),
  makeSprite([
    'k..........k',
    '.ss.ssss.ss.',
    '.sssssssss..',
    '.sssdddsss..',
    '.ssdddddss..',
    '.ssddkddss..',
    '.ssddkddss..',
    '.ssdddddss..',
    '.sssdddsss..',
    '.sssssssss..',
    '.ss.ssss.ss.',
    'k..........k',
  ], SAW_PAL),
];

const ICICLE_SPR = makeSprite([
  'iiiiiiii',
  'icccccci',
  '.icccci.',
  '.icccci.',
  '..icci..',
  '..icci..',
  '..icci..',
  '...ii...',
  '...ii...',
  '...ii...',
  '....i...',
  '....i...',
], { 'i': '#bfe8f8', 'c': '#8fd0ec' });

// ---- Coin sprites (8x8, spin animation) ----
const C_PAL = { 'y': '#ffd24a', 'Y': '#c8901e', 'w': '#fff2b8' };
const COIN_FRAMES = [
  makeSprite(['..yyyy..','.yyyyyy.','yywwyyyy','yywyyyyy','yyyyyyYy','yyyyyYYy','.yyyyYy.','..yyyy..'], C_PAL),
  makeSprite(['...yy...','..yyyy..','..ywyy..','..ywyy..','..yyYy..','..yyYy..','..yyyy..','...yy...'], C_PAL),
  makeSprite(['....y...','...yy...','...yy...','...yy...','...yy...','...yy...','...yy...','....y...'], C_PAL),
  makeSprite(['...yy...','..yyyy..','..yywy..','..yywy..','..yYyy..','..yYyy..','..yyyy..','...yy...'], C_PAL),
];

// ---- Tiles (16x16, generated with light noise; colors come from the level theme) ----
function makeTile(base, top, noise, topLight) {
  const c = document.createElement('canvas');
  c.width = TILE; c.height = TILE;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, TILE, TILE);
  // speckle
  for (let i = 0; i < 14; i++) {
    g.fillStyle = noise;
    g.fillRect((i * 7 + 3) % TILE, (i * 11 + 5) % TILE, 1, 1);
  }
  if (top) {
    g.fillStyle = top; g.fillRect(0, 0, TILE, 4);
    g.fillStyle = topLight; g.fillRect(0, 0, TILE, 1);
    // grass tufts
    g.fillStyle = top;
    g.fillRect(2, 4, 2, 1); g.fillRect(7, 4, 1, 2); g.fillRect(12, 4, 2, 1);
  }
  return c;
}
let TILE_GRASS, TILE_DIRT, CUR_THEME;
function applyTheme(t) {
  CUR_THEME = t;
  TILE_GRASS = makeTile(t.dirt, t.grass, t.dirtNoise, t.grassLight);
  TILE_DIRT  = makeTile(t.dirt, null, t.dirtNoise, null);
  HILLS_FAR  = makeHills(t.hillFar, 26, 40);
  HILLS_NEAR = makeHills(t.hillNear, 38, 260);
}
const TILE_PLAT = (() => {
  const c = document.createElement('canvas'); c.width = TILE; c.height = TILE;
  const g = c.getContext('2d');
  g.fillStyle = '#9a6b3f'; g.fillRect(0, 2, TILE, 6);
  g.fillStyle = '#c78d54'; g.fillRect(0, 2, TILE, 2);
  g.fillStyle = '#6e4426'; g.fillRect(0, 7, TILE, 1);
  g.fillStyle = '#6e4426'; g.fillRect(3, 4, 1, 3); g.fillRect(11, 4, 1, 3);
  return c;
})();
const TILE_SPIKE = (() => {
  const c = document.createElement('canvas'); c.width = TILE; c.height = TILE;
  const g = c.getContext('2d');
  g.fillStyle = '#b8bfd0';
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.moveTo(i * 4, 16); g.lineTo(i * 4 + 2, 6); g.lineTo(i * 4 + 4, 16);
    g.fill();
  }
  g.fillStyle = '#7d8497';
  for (let i = 0; i < 4; i++) g.fillRect(i * 4 + 2, 8, 1, 8);
  return c;
})();

// ============================================================
// WARDROBE — recolor the baked player frames (bandana + shirt)
// ============================================================
const STYLE_COLORS = [
  { name: 'RED',      a: '#e23b46', b: '#a8232f' },
  { name: 'CYAN',     a: '#3ec6d8', b: '#2a8fa0' },
  { name: 'GREEN',    a: '#6fbf45', b: '#4e8a2e' },
  { name: 'PURPLE',   a: '#b04aca', b: '#7c2f92' },
  { name: 'ORANGE',   a: '#ff9a3a', b: '#c9661e' },
  { name: 'WHITE',    a: '#e8e8f0', b: '#a0a0bc' },
  { name: 'MIDNIGHT', a: '#3c3c60', b: '#26263e' },
  { name: 'PINK',     a: '#ff8ab8', b: '#c8567e' },
  { name: 'GOLD',     a: '#ffd24a', b: '#c8901e' },   // unlocked at 100%
];
const GOLD_STYLE = 8;
const SKIN_TONES = [
  { name: 'FAIR',   a: '#f2c088', b: '#c98d5e' },
  { name: 'TAN',    a: '#dfa76a', b: '#b07a45' },
  { name: 'BRONZE', a: '#c08850', b: '#93602f' },
  { name: 'BROWN',  a: '#9a6238', b: '#6e4222' },
  { name: 'DEEP',   a: '#6e4528', b: '#4a2c18' },
];
// outfit overlays: baked 12x16 sprites composed behind/in front of the player,
// nudged per frame so they track the head (run2 dips 1px, dash leans forward)
const OUTFIT_OFFSET = { idle: [0, 0], run1: [0, 0], run2: [0, 1], jump: [0, 0], dash: [-1, 1] };
const OUTFITS = [
  { name: 'NONE' },
  {
    name: 'HERO CAPE', world: 0,
    behind: makeSprite([
      '............',
      '............',
      '............',
      '............',
      '............',
      '.cc.........',
      'ccc.........',
      'cccc........',
      'ccCc........',
      'ccCc........',
      'cCcc........',
      'cCc.........',
      'ccc.........',
      'cc..........',
      '............',
      '............',
    ], { 'c': '#c2273a', 'C': '#8a1a2a' }),
  },
  {
    name: 'MINER HELMET', world: 1,
    front: makeSprite([
      '...hhhhhh...',
      '..hhhhhhhh..',
      '..HhhhhhhLL.',
    ], { 'h': '#9aa2b2', 'H': '#6a7280', 'L': '#ffd24a' }),
  },
  {
    name: 'GEAR GOGGLES', world: 2,
    front: makeSprite([
      '............',
      '............',
      '............',
      '............',
      '.gGllGGllGg.',
    ], { 'g': '#c8901e', 'G': '#8a5f14', 'l': '#8fe8f8' }),
  },
  {
    name: 'STORM CLOAK', world: 3,
    front: makeSprite([
      '...iiiiii...',
      '..iiiiiiii..',
      '..iiiiiiiii.',
      '..ii........',
      '..i.........',
      '..i.........',
      '..ii........',
      '.iIi........',
      '.iIi........',
      '.iI.........',
      '.ii.........',
    ], { 'i': '#4a5a9a', 'I': '#2e3a6a' }),
  },
];
const _pristineFrames = {};
for (const k in PLAYER_FRAMES) _pristineFrames[k] = PLAYER_FRAMES[k];
const _hex2rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function applyPlayerStyle(bandanaIdx, shirtIdx, pantsIdx = -1, bootsIdx = -1, skinIdx = 0, outfitIdx = 0) {
  const maps = [
    [_hex2rgb('#e23b46'), _hex2rgb(STYLE_COLORS[bandanaIdx].a)],
    [_hex2rgb('#a8232f'), _hex2rgb(STYLE_COLORS[bandanaIdx].b)],
    [_hex2rgb('#3ec6d8'), _hex2rgb(STYLE_COLORS[shirtIdx].a)],
    [_hex2rgb('#2a8fa0'), _hex2rgb(STYLE_COLORS[shirtIdx].b)],
  ];
  if (pantsIdx >= 0) maps.push([_hex2rgb('#5a4a68'), _hex2rgb(STYLE_COLORS[pantsIdx].a)]);
  if (bootsIdx >= 0) maps.push([_hex2rgb('#2c2438'), _hex2rgb(STYLE_COLORS[bootsIdx].b)]);
  if (skinIdx > 0) {
    maps.push([_hex2rgb('#f2c088'), _hex2rgb(SKIN_TONES[skinIdx].a)]);
    maps.push([_hex2rgb('#c98d5e'), _hex2rgb(SKIN_TONES[skinIdx].b)]);
  }
  const outfit = OUTFITS[outfitIdx] || OUTFITS[0];
  for (const k in _pristineFrames) {
    const src = _pristineFrames[k];
    // recolor a copy of the pristine frame
    const rc = document.createElement('canvas');
    rc.width = src.width; rc.height = src.height;
    const rg = rc.getContext('2d');
    rg.drawImage(src, 0, 0);
    const img = rg.getImageData(0, 0, rc.width, rc.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      for (const [from, to] of maps) {
        if (d[i] === from[0] && d[i + 1] === from[1] && d[i + 2] === from[2]) {
          d[i] = to[0]; d[i + 1] = to[1]; d[i + 2] = to[2];
          break;
        }
      }
    }
    rg.putImageData(img, 0, 0);
    // compose outfit layers around it
    const c = document.createElement('canvas');
    c.width = src.width; c.height = src.height;
    const g = c.getContext('2d');
    const off = OUTFIT_OFFSET[k] || [0, 0];
    if (outfit.behind) g.drawImage(outfit.behind, off[0], off[1]);
    g.drawImage(rc, 0, 0);
    if (outfit.front) g.drawImage(outfit.front, off[0], off[1]);
    PLAYER_FRAMES[k] = c;
    PLAYER_FRAMES_L[k] = flipSprite(c);
  }
}
