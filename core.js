// ============================================================
// PIXEL DASH — core: canvas setup + shared constants
// Loads first. Script order: core → audio → sprites → levels → game.
// ============================================================
'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const VIEW_W = 480, VIEW_H = 270;
const TILE = 16;

// ---- scale canvas to window (integer-ish scaling) ----
function fitCanvas() {
  const s = Math.max(1, Math.floor(Math.min(window.innerWidth / VIEW_W, (window.innerHeight - 40) / VIEW_H)));
  canvas.style.width = VIEW_W * s + 'px';
  canvas.style.height = VIEW_H * s + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
