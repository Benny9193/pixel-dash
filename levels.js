// ============================================================
// PIXEL DASH — levels: char-grid builders + the LEVELS registry
// Loads after sprites.js. Globals: LEVELS, CAMPAIGN_N, levelLabel, grid.
// New levels: add a buildLevelN() and a LEVELS entry at the bottom.
// ============================================================
'use strict';

// ============================================================
// LEVEL
// ============================================================
let LVL_W = 240;
const LVL_H = 17;
let grid = [];
function set(r, c, s) { grid[r] = grid[r].slice(0, c) + s + grid[r].slice(c + s.length); }
function fillRect(r0, r1, c0, c1, ch) {
  for (let r = r0; r <= r1; r++) set(r, c0, ch.repeat(c1 - c0 + 1));
}

function buildLevel1() {
  // ---------- Section 1 (0-59): learn to run & jump ----------
  fillRect(14, 16, 0, 21, '#');
  fillRect(14, 16, 26, 59, '#');    // first pit: 4 wide, single jump
  set(12, 3, 'P');
  set(13, 8, 'ooo');
  set(12, 22, 'oooo');              // arc over first pit
  set(12, 33, '====');              // low platform, single jump
  set(11, 34, 'oo');
  set(13, 42, 'E');
  set(10, 47, '====');              // step up from the first platform
  set(9, 48, 'oo');

  // ---------- Section 2 (60-119): spikes, double-jump pit ----------
  fillRect(14, 16, 60, 79, '#');
  set(13, 66, '^^^');
  set(13, 74, 'E');
  set(11, 81, 'o'); set(10, 82, 'ooo'); set(11, 85, 'o');   // arc over big pit 80-85
  fillRect(14, 16, 86, 119, '#');
  set(13, 95, 'C');                 // checkpoint 1
  set(13, 103, 'S');
  set(11, 108, '=====');            // high platform: double jump
  set(10, 109, 'ooo');
  set(13, 114, '^^');

  // ---------- Section 3 (120-179): moving platform + wall jumps ----------
  fillRect(14, 16, 120, 139, '#');
  set(13, 128, 'E');
  set(12, 142, 'M');                // moving platform over pit 140-147
  fillRect(14, 16, 148, 179, '#');
  set(13, 152, '^^');
  fillRect(10, 13, 158, 159, '#');  // small tower: double jump over
  set(9, 158, 'oo');
  set(13, 166, 'S');
  // wall-jump chimney: doorway under the left wall, bounce up the 2-wide shaft
  fillRect(4, 11, 172, 173, '#');
  fillRect(4, 13, 176, 177, '#');
  set(9, 174, 'oo');
  set(6, 174, 'oo');
  set(3, 176, 'oo');                // reward on top of the right wall

  // ---------- Section 4 (180-239): dash gauntlet & goal ----------
  fillRect(14, 16, 180, 199, '#');
  set(13, 182, 'C');                // checkpoint 2
  set(13, 190, 'E');
  set(12, 200, 'ooooooo');          // long dash gap 200-206
  fillRect(14, 16, 207, 224, '#');
  set(13, 210, 'S');
  set(13, 216, 'E');
  set(11, 221, '===');
  set(9, 226, 'V');                 // vertical mover assists the climb
  set(7, 231, '===');
  set(10, 222, 'o'); set(8, 227, 'o'); set(6, 232, 'oo');
  fillRect(6, 16, 234, 239, '#');   // goal plateau
  set(5, 236, 'F');
}

function buildLevel2() {
  // ---------- Section A (0-49): warmup gauntlet ----------
  fillRect(14, 16, 0, 49, '#');
  set(12, 3, 'P');
  set(13, 7, 'ooo');
  set(13, 14, 'E');
  set(13, 20, '^^');
  set(11, 24, '===');
  set(10, 25, 'oo');
  set(13, 30, 'S');
  set(13, 35, '^^^');
  set(13, 42, 'E');
  set(12, 45, 'ooo');

  // ---------- Section B (50-91): floating climb over the void ----------
  set(12, 52, '====');  set(11, 53, 'oo');
  set(10, 60, '====');  set(9, 61, 'oo');
  set(9, 67, 'B');                           // bat patrols the hop path
  set(12, 68, '====');  set(11, 69, 'oo');
  set(9, 74, 'M');      set(8, 76, 'oo');    // moving platform ferry
  set(11, 82, '===');   set(10, 83, 'oo');
  set(8, 88, 'V');      set(7, 88, 'o'); set(5, 88, 'o');
  fillRect(14, 16, 92, 150, '#');
  set(13, 95, 'C');                          // checkpoint 1

  // ---------- Section C (97-150): spikes, tower, dash pit ----------
  set(13, 103, 'S');
  set(13, 108, '^^^');
  set(11, 108, '====');
  set(10, 109, 'ooo');
  set(13, 118, 'E');
  fillRect(10, 13, 124, 125, '#');           // tower: double jump over
  set(9, 124, 'oo');
  set(12, 131, 'ooooooo');                   // dash pit 131-137
  fillRect(14, 16, 138, 190, '#');
  set(13, 143, 'S');
  set(13, 148, 'E');
  set(13, 152, 'C');                         // checkpoint 2

  // ---------- Section D (158-185): low-ceiling tunnel ----------
  fillRect(8, 9, 160, 184, '#');
  set(13, 168, 'E');
  set(13, 174, 'S');
  set(13, 181, 'E');
  set(12, 163, 'ooo'); set(12, 171, 'ooo'); set(12, 179, 'ooo');
  set(7, 170, 'ooo');                        // secret roof route reward

  // ---------- Section E (191-259): ferry pit, chimney, goal ----------
  set(12, 194, 'M');                         // chained ferries over pit 191-206
  set(10, 201, 'M');
  set(11, 197, 'oo'); set(9, 203, 'oo');
  fillRect(14, 16, 207, 225, '#');
  set(13, 209, 'C');                         // checkpoint 3
  set(13, 213, 'S');
  set(11, 214, 'B');
  fillRect(4, 11, 218, 219, '#');            // wall-jump chimney, doorway below
  fillRect(4, 13, 222, 223, '#');
  set(9, 220, 'oo'); set(6, 220, 'oo'); set(3, 222, 'oo');
  fillRect(4, 16, 226, 259, '#');            // goal plateau
  set(3, 232, 'o'); set(3, 236, 'o'); set(3, 240, 'o');
  set(3, 250, 'F');
}

function buildLevel3() {
  // ---------- Section A (0-45): springs intro ----------
  fillRect(14, 16, 0, 45, '#');
  set(12, 3, 'P');
  set(13, 8, 'ooo');
  set(13, 14, 'E');
  set(13, 19, '^^');
  set(13, 24, 'J');                          // spring launch...
  set(9, 22, '====');                        // ...up to a coin ledge
  set(8, 23, 'oo');
  set(13, 32, 'S');
  set(13, 38, '^^^');
  set(12, 42, 'oo');

  // ---------- Section B (46-94): crumbling bridge over the void ----------
  set(12, 48, 'DDD'); set(11, 49, 'o');
  set(12, 54, 'DDD'); set(11, 55, 'o');
  set(9, 57, 'B');
  set(11, 60, 'DD');  set(10, 61, 'oo');
  set(10, 66, 'M');
  set(11, 74, 'DDD'); set(9, 75, 'o');
  set(8, 78, 'B');
  set(12, 81, 'DDDD'); set(11, 82, 'o');
  set(11, 88, '==='); set(10, 89, 'oo');
  fillRect(14, 16, 95, 150, '#');
  set(13, 97, 'C');                          // checkpoint 1

  // ---------- Section C (96-150): tower, spring bonus, gauntlet ----------
  set(13, 104, 'S');
  set(13, 109, '^^^^');
  fillRect(9, 13, 116, 117, '#');            // tall tower
  set(8, 116, 'oo');
  set(13, 124, 'E');
  set(13, 128, 'J');                         // spring to bonus ledge
  set(6, 126, '====');
  set(5, 127, 'oo');
  set(13, 136, 'S');
  set(13, 141, '^^');
  set(13, 146, 'E');

  // ---------- Section D (151-198): crumble + ferry mix ----------
  set(12, 152, '==='); set(11, 153, 'o');
  set(10, 158, 'M');
  set(11, 166, 'DDD'); set(10, 167, 'oo');
  set(9, 170, 'B');
  set(9, 174, 'M');
  set(12, 182, 'DD'); set(11, 182, 'oo');
  set(10, 187, '==='); set(9, 188, 'oo');
  set(12, 193, 'DDD');
  fillRect(14, 16, 198, 225, '#');
  set(13, 201, 'C');                         // checkpoint 2

  // ---------- Section E (202-240): ground gauntlet + dash pit ----------
  set(13, 206, 'S');
  set(13, 210, 'E');
  set(13, 214, '^^^');
  set(10, 218, 'B');
  set(13, 222, 'S');
  set(12, 226, 'ooooooo');                   // dash pit 226-232
  fillRect(14, 16, 233, 250, '#');
  set(13, 236, 'E');
  set(13, 240, 'C');                         // checkpoint 3

  // ---------- Section F (243-279): chimney & goal ----------
  fillRect(4, 11, 243, 244, '#');            // wall-jump chimney, doorway below
  fillRect(4, 13, 247, 248, '#');
  set(9, 245, 'oo'); set(6, 245, 'oo'); set(3, 247, 'oo');
  fillRect(4, 16, 251, 279, '#');            // goal plateau
  set(3, 255, 'o'); set(3, 259, 'o'); set(3, 263, 'o');
  set(3, 270, 'F');
}

function buildLevel4() {
  // Floating islands over a bottomless sky — wind gusts push you mid-air.
  // ---------- Section A (0-40): first islands ----------
  fillRect(12, 14, 0, 18, '#');
  set(10, 3, 'P');
  set(11, 6, 'ooo');
  set(11, 10, 'E');
  set(11, 15, 'W');
  set(10, 20, 'ooo');                        // arc over the first gap
  fillRect(12, 14, 24, 40, '#');
  set(11, 27, 'oo');
  set(11, 30, 'S');
  set(11, 35, '^^');
  set(11, 38, 'W');

  // ---------- Section B (41-90): stones, spring, ferry ----------
  fillRect(12, 14, 45, 50, '#');
  set(11, 49, 'W');
  set(11, 47, 'J');                          // spring up to the high island
  fillRect(8, 10, 52, 58, '#');
  set(7, 55, 'ooo');
  set(11, 62, 'DDD'); set(10, 62, 'ooo');
  set(9, 66, 'B');
  fillRect(12, 14, 68, 74, '#');
  set(11, 70, 'C');                          // checkpoint 1
  set(10, 78, 'M'); set(9, 78, 'oo');
  fillRect(12, 14, 84, 90, '#');
  set(11, 87, 'E');

  // ---------- Section C (91-146): chimney climb & descent ----------
  fillRect(12, 14, 95, 104, '#');
  set(11, 96, 'W');
  set(11, 97, 'oo');
  set(11, 99, 'S');
  fillRect(12, 14, 110, 124, '#');
  fillRect(4, 9, 114, 115, '#');             // chimney: doorway rows 10-11
  fillRect(4, 13, 118, 119, '#');
  set(8, 116, 'oo'); set(5, 116, 'oo'); set(3, 118, 'oo');
  fillRect(5, 7, 122, 130, '#');             // high road
  set(4, 124, 'ooo');
  set(8, 134, 'V');                          // elevator down
  fillRect(12, 14, 138, 146, '#');
  set(11, 140, 'C');                         // checkpoint 2
  set(11, 144, 'W');

  // ---------- Section D (147-200): crumble run & dash gap ----------
  set(11, 150, 'DD'); set(10, 151, 'o');
  set(8, 152, 'B');
  set(11, 156, 'DDD'); set(10, 157, 'o');
  set(10, 160, 'B');
  fillRect(12, 14, 164, 178, '#');
  set(11, 168, 'E');
  set(11, 173, 'S');
  set(11, 176, '^^');
  set(10, 179, 'ooooooo');                   // dash gap 179-185
  fillRect(12, 14, 186, 200, '#');
  set(11, 187, 'W');
  set(11, 190, 'E');
  set(6, 193, 'ooo');                        // spring bonus arc
  set(11, 195, 'J');
  set(11, 198, 'C');                         // checkpoint 3

  // ---------- Section E (201-262): ferry chain to the summit approach ----------
  set(11, 205, 'M'); set(10, 209, 'oo');
  set(9, 213, 'M'); set(8, 217, 'oo');
  set(10, 222, 'DDD'); set(9, 225, 'o');
  set(8, 227, 'B');
  set(10, 230, 'M'); set(9, 233, 'oo');
  fillRect(12, 14, 240, 252, '#');
  set(11, 241, 'W');
  set(11, 242, 'C');                         // checkpoint 4
  set(11, 245, 'S');
  set(11, 250, 'J');                         // spring toward the high road
  fillRect(8, 10, 256, 262, '#');
  set(7, 258, 'oo');

  // ---------- Section F (263-299): summit & flag ----------
  fillRect(6, 8, 268, 274, '#');
  set(5, 270, 'oo');
  fillRect(6, 16, 278, 299, '#');            // summit plateau
  set(5, 284, 'o'); set(5, 287, 'o'); set(5, 293, 'oo');
  set(5, 290, 'F');
}

function buildLevel5() {
  // Slippery ice everywhere — momentum is the enemy. Ground bands with pits.
  // ---------- Section A (0-50): learn to slide ----------
  fillRect(14, 16, 0, 45, '#');
  set(12, 3, 'P');
  set(13, 7, 'ooo');
  set(13, 12, 'E');
  set(13, 20, '^^');
  set(13, 26, 'oo');
  set(13, 30, 'S');
  set(13, 38, '^^^');
  set(12, 47, 'ooo');                        // arc over pit 46-50

  // ---------- Section B (51-100): icy platforms ----------
  fillRect(14, 16, 51, 75, '#');
  set(13, 58, 'E');
  set(13, 63, '^^^');
  set(13, 68, 'C');                          // checkpoint 1
  set(11, 78, '====');                       // hop chain over pit 76-88
  set(10, 79, 'oo');
  set(9, 84, '===');
  set(8, 85, 'oo');
  fillRect(14, 16, 89, 100, '#');
  set(13, 94, 'S');

  // ---------- Section C (101-150): crumbles, spring wall ----------
  set(12, 103, 'DDD'); set(11, 104, 'o');
  set(11, 109, 'DD'); set(10, 109, 'o');
  fillRect(14, 16, 113, 118, '#');
  set(13, 115, 'J');                         // spring over the ice wall
  fillRect(9, 13, 120, 121, '#');
  set(8, 120, 'oo');
  fillRect(14, 16, 122, 150, '#');
  set(10, 126, 'B');
  set(13, 132, 'E');
  set(13, 138, '^^');
  set(13, 143, 'C');                         // checkpoint 2

  // ---------- Section D (151-210): ferry & crumble crossing ----------
  set(12, 155, 'M'); set(11, 158, 'oo');
  set(11, 163, 'DDD'); set(10, 164, 'o');
  set(10, 170, 'M'); set(9, 173, 'oo');
  fillRect(14, 16, 179, 210, '#');
  set(13, 185, 'S');
  set(13, 192, 'E');
  set(13, 198, '^^^');
  set(13, 205, 'C');                         // checkpoint 3

  // ---------- Section E (211-255): dash pit & chimney ----------
  set(12, 211, 'ooooooo');                   // dash gap 211-217
  fillRect(14, 16, 218, 253, '#');
  set(10, 222, 'B');
  set(13, 228, 'S');
  set(13, 235, 'E');
  set(13, 241, 'C');                         // checkpoint 4
  fillRect(4, 11, 244, 245, '#');            // chimney, doorway rows 12-13
  fillRect(4, 13, 248, 249, '#');
  set(9, 246, 'oo'); set(6, 246, 'oo'); set(3, 248, 'oo');

  // ---------- Section F (254-319): summit ridge ----------
  fillRect(4, 16, 254, 319, '#');            // icy plateau
  set(3, 262, '^^');
  set(3, 258, 'C');                          // checkpoint 5, top of the climb
  set(3, 270, 'E');
  set(3, 276, 'o'); set(3, 281, 'o'); set(3, 286, 'oo');
  set(3, 292, '^^');
  set(3, 300, 'F');
}

function buildLevel6() {
  // Ice cave: slippery ground beneath a rocky roof — icicles drop when you pass under.
  fillRect(0, 1, 0, 299, '#');               // cavern roof
  // ---------- Section A (0-45): icicle lessons ----------
  fillRect(14, 16, 0, 45, '#');
  set(12, 3, 'P');
  set(13, 7, 'ooo');
  set(2, 10, 'I');
  set(13, 14, 'E');
  set(2, 16, 'I');
  set(13, 22, '^^');
  set(2, 27, 'I');
  set(13, 32, 'S');
  set(13, 38, 'oo');

  // ---------- Section B (46-95): low-ceiling gallery ----------
  fillRect(14, 16, 46, 72, '#');
  set(13, 50, 'C');                          // checkpoint 1
  fillRect(2, 4, 55, 70, '#');               // hanging slab
  set(5, 58, 'I'); set(5, 63, 'I'); set(5, 68, 'I');
  set(13, 56, 'E');
  set(13, 66, '^^');
  set(12, 74, 'ooo');                        // arc over pit 73-78
  fillRect(14, 16, 79, 95, '#');
  set(13, 84, 'S');
  set(2, 88, 'I');
  set(13, 91, 'oo');

  // ---------- Section C (96-140): stepped descent & ferry ----------
  set(11, 98, '==='); set(10, 99, 'oo');
  set(9, 104, '==='); set(8, 105, 'oo');
  set(10, 110, 'M');
  fillRect(14, 16, 115, 140, '#');
  set(13, 117, 'C');                         // checkpoint 2
  set(2, 121, 'I');
  set(13, 124, 'E');
  set(2, 127, 'I');
  set(13, 130, 'S');
  set(2, 134, 'I');
  set(13, 136, '^^');

  // ---------- Section D (141-190): the icicle corridor ----------
  fillRect(14, 16, 141, 190, '#');
  fillRect(2, 5, 145, 185, '#');             // low roof
  set(6, 148, 'I'); set(6, 154, 'I'); set(6, 160, 'I');
  set(6, 166, 'I'); set(6, 172, 'I'); set(6, 178, 'I');
  set(13, 151, 'o'); set(13, 158, 'o'); set(13, 164, 'o'); set(13, 175, 'o');
  set(13, 157, '^^');
  set(13, 163, 'E');
  set(13, 170, '^^');
  set(13, 176, 'S');
  set(13, 188, 'C');                         // checkpoint 3

  // ---------- Section E (191-250): pit crossing & dash gap ----------
  set(11, 195, 'M');
  set(10, 203, 'DDD'); set(9, 204, 'o');
  set(9, 210, 'M'); set(8, 213, 'oo');
  fillRect(14, 16, 216, 231, '#');
  set(2, 220, 'I');
  set(13, 226, 'S');
  set(12, 232, 'ooooooo');                   // dash gap 232-238
  fillRect(14, 16, 239, 250, '#');
  set(13, 242, 'C');                         // checkpoint 4
  set(13, 246, 'E');

  // ---------- Section F (251-299): spring climb to the frozen vault ----------
  fillRect(14, 16, 251, 269, '#');
  set(13, 255, 'J');                         // spring over the wall
  fillRect(9, 13, 260, 261, '#');
  set(8, 260, 'oo');
  set(13, 266, 'J');                         // spring up to the vault
  fillRect(8, 16, 270, 299, '#');            // high vault floor
  set(7, 272, 'C');                          // checkpoint 5
  set(2, 275, 'I');
  set(7, 280, 'oo'); set(7, 285, 'o'); set(7, 294, 'oo');
  set(2, 288, 'I');
  set(7, 290, 'F');
}

function buildLevel7() {
  // Old mining tunnels — conveyor belts drag you along (or against you).
  fillRect(0, 1, 0, 299, '#');               // tunnel roof
  // ---------- Section A (0-45): belt basics ----------
  fillRect(14, 16, 0, 45, '#');
  set(12, 3, 'P');
  set(13, 7, 'ooo');
  set(13, 10, '>>>>>>');                     // tailwind belt
  set(13, 20, 'E');
  set(13, 26, '<<<<<<');                     // fight the headwind belt
  set(13, 33, 'oo');
  set(13, 36, '^^');
  set(13, 41, 'oo');

  // ---------- Section B (46-95): belt-boosted leap ----------
  fillRect(14, 16, 46, 60, '#');
  set(13, 50, 'C');                          // checkpoint 1
  set(13, 54, '>>>>>>');                     // launch belt into the pit jump
  set(12, 61, 'ooo'); set(11, 63, 'oo');     // arc over pit 61-66
  fillRect(14, 16, 67, 95, '#');
  set(13, 72, 'S');
  set(10, 82, 'B');
  set(13, 86, '<<<<<<');
  set(13, 93, '^^');

  // ---------- Section C (96-140): platforms over the shaft ----------
  set(11, 98, '==='); set(10, 99, 'oo');
  set(10, 104, 'DD'); set(9, 104, 'o');
  set(9, 109, '==='); set(8, 110, 'oo');
  set(10, 115, 'M');
  fillRect(14, 16, 121, 140, '#');
  set(13, 123, 'C');                         // checkpoint 2
  set(13, 128, 'E');
  set(13, 132, '>>>>>>');
  set(13, 139, 'o');

  // ---------- Section D (141-190): the belt gauntlet ----------
  fillRect(14, 16, 141, 190, '#');
  set(13, 144, '>>>>>>');
  set(13, 150, '^');
  set(13, 152, '<<<<<<');
  set(13, 158, '^');
  set(13, 160, '>>>>>>');
  set(12, 147, 'o'); set(12, 155, 'o'); set(12, 163, 'o');
  set(13, 170, 'S');
  set(10, 175, 'B');
  set(13, 181, 'oo');
  set(13, 186, 'C');                         // checkpoint 3

  // ---------- Section E (191-250): shaft crossing & boosted dash ----------
  set(11, 195, 'M');
  set(10, 203, 'DD'); set(9, 204, 'o');
  set(9, 210, 'M'); set(8, 213, 'oo');
  fillRect(14, 16, 216, 231, '#');
  set(13, 220, 'E');
  set(13, 225, '>>>>>>>');                   // speed belt straight into the dash gap
  set(12, 232, 'ooooooo');                   // dash gap 232-238
  fillRect(14, 16, 239, 250, '#');
  set(13, 242, 'C');                         // checkpoint 4
  set(13, 246, 'S');

  // ---------- Section F (251-299): climb to the foreman's vault ----------
  fillRect(14, 16, 251, 269, '#');
  set(13, 255, 'J');                         // spring over the support wall
  fillRect(9, 13, 260, 261, '#');
  set(8, 260, 'oo');
  set(13, 266, 'J');                         // spring up to the vault
  fillRect(8, 16, 270, 299, '#');
  set(7, 272, 'C');                          // checkpoint 5
  set(7, 275, '>>>>>');                      // final belt toward the flag
  set(6, 277, 'oo');
  set(7, 284, 'S');
  set(6, 288, 'o');
  set(7, 292, 'F');
}

function buildLevel8() {
  // Glowing fungus cavern — mushroom caps bounce you across the chasms.
  fillRect(0, 1, 0, 299, '#');               // cavern roof
  // ---------- Section A (0-45): first bounce ----------
  fillRect(14, 16, 0, 30, '#');
  set(12, 3, 'P');
  set(13, 7, 'ooo');
  set(13, 12, 'E');
  set(12, 34, 'U');                          // cap over pit 31-38
  set(9, 33, 'ooo');
  fillRect(14, 16, 39, 45, '#');

  // ---------- Section B (46-95): the bounce chain ----------
  set(12, 50, 'U'); set(9, 49, 'oo');
  set(10, 57, 'U'); set(7, 56, 'oo');
  set(12, 64, 'U'); set(9, 63, 'oo');
  set(10, 71, 'U'); set(7, 70, 'oo');
  fillRect(14, 16, 78, 95, '#');
  set(13, 80, 'C');                          // checkpoint 1
  set(13, 86, 'S');
  set(13, 91, '^^');

  // ---------- Section C (96-140): bounce over the fungus wall ----------
  fillRect(14, 16, 96, 109, '#');
  set(13, 100, 'E');
  set(12, 108, 'U');                         // held bounce clears the wall
  fillRect(8, 13, 110, 111, '#');
  set(7, 110, 'oo');
  fillRect(14, 16, 112, 140, '#');
  set(13, 116, 'C');                         // checkpoint 2
  set(9, 122, 'B');
  set(13, 128, 'E');
  set(13, 134, '^^');

  // ---------- Section D (141-190): caps & crumbles ----------
  set(11, 144, 'DD'); set(10, 145, 'o');
  set(12, 150, 'U'); set(9, 149, 'oo');
  set(9, 156, 'DD'); set(8, 157, 'o');
  set(11, 162, 'U'); set(8, 161, 'oo');
  set(12, 169, 'U');
  fillRect(14, 16, 173, 190, '#');
  set(13, 178, 'S');
  set(13, 184, 'C');                         // checkpoint 3

  // ---------- Section E (191-250): the bouncy gauntlet ----------
  fillRect(14, 16, 191, 198, '#');
  set(12, 202, 'U'); set(9, 201, 'oo');
  set(9, 208, 'U'); set(6, 207, 'oo');
  set(7, 211, 'B');
  set(12, 214, 'U'); set(9, 213, 'oo');
  set(9, 220, 'U'); set(6, 219, 'oo');
  set(7, 223, 'B');
  set(12, 226, 'U'); set(9, 225, 'oo');
  fillRect(14, 16, 233, 250, '#');
  set(13, 236, 'C');                         // checkpoint 4
  set(13, 241, 'E');
  set(13, 246, '^^');

  // ---------- Section F (251-299): bounce up to the glowshelf ----------
  fillRect(14, 16, 251, 274, '#');
  set(13, 256, 'S');
  set(13, 262, 'oo');
  set(12, 273, 'U');                         // jump on, held bounce to the top
  fillRect(7, 16, 278, 299, '#');            // glowshelf
  set(6, 280, 'C');                          // checkpoint 5
  set(6, 283, 'oo');
  set(6, 287, 'o');
  set(6, 291, 'F');
}

function buildLevel9() {
  // Flooded ancient halls — swim the depths, leap out at the ruins.
  // ---------- dry starting tower ----------
  fillRect(6, 16, 0, 8, '#');
  set(4, 3, 'P');
  set(5, 6, 'oo');

  // ---------- Section A (9-45): first flooded hall ----------
  fillRect(14, 16, 9, 45, '#');
  set(12, 14, 'ooo');
  set(13, 20, 'E');
  fillRect(8, 13, 28, 29, '#');              // dry pillar perch
  set(7, 28, 'oo');
  set(13, 36, '^^');
  fillRect(8, 13, 42, 43, '#');
  set(7, 42, 'C');                           // checkpoint 1 (dry)

  // ---------- Section B (46-95): deeper waters ----------
  fillRect(14, 16, 46, 95, '#');
  set(13, 52, '^^');
  set(13, 58, 'S');
  fillRect(9, 13, 64, 65, '#');
  set(8, 64, 'oo');
  set(6, 72, 'B');                           // bat patrols above the surface
  set(13, 78, '^^^');
  fillRect(8, 13, 84, 85, '#');
  set(7, 84, 'C');                           // checkpoint 2

  // ---------- Section C (96-140): leap out to the dry ruins ----------
  fillRect(14, 16, 96, 140, '#');
  set(8, 98, '===');  set(7, 99, 'oo');      // surface-leap onto this
  set(6, 104, '==='); set(5, 105, 'oo');
  set(8, 110, '==='); set(7, 111, 'oo');
  set(6, 116, '==='); set(5, 117, 'oo');
  set(13, 122, 'E');
  fillRect(9, 13, 130, 131, '#');
  fillRect(8, 13, 136, 137, '#');
  set(7, 136, 'C');                          // checkpoint 3

  // ---------- Section D (141-190): the spike trench ----------
  fillRect(14, 16, 141, 190, '#');
  set(13, 146, '^^'); set(12, 148, 'o');
  set(13, 150, 'S');
  set(13, 154, '^^'); set(12, 156, 'o');
  set(13, 158, 'S');
  set(13, 162, '^^'); set(12, 164, 'o');
  set(6, 170, 'B');
  fillRect(8, 13, 174, 175, '#');
  set(7, 174, 'C');                          // checkpoint 4
  set(13, 182, 'E');

  // ---------- Section E (191-250): the drowned chasm ----------
  fillRect(14, 16, 191, 214, '#');
  set(13, 196, '^^');
  set(13, 202, 'S');
  set(12, 217, 'ooo');                       // swim across the bottomless gap 215-222
  set(11, 218, 'M');
  fillRect(14, 16, 223, 250, '#');
  set(13, 228, '^^');
  set(13, 234, 'S');
  fillRect(8, 13, 240, 241, '#');
  set(7, 240, 'C');                          // checkpoint 5
  set(12, 246, 'oo');

  // ---------- Section F (251-299): staircase out of the deep ----------
  fillRect(11, 16, 255, 262, '#');
  fillRect(8, 16, 263, 270, '#');
  set(7, 266, 'oo');
  fillRect(6, 16, 271, 278, '#');
  set(5, 274, 'oo');
  fillRect(4, 16, 282, 299, '#');            // temple plateau
  set(3, 285, 'C');                          // checkpoint 6
  set(3, 288, 'oo');
  set(3, 294, 'F');
}

function buildLevel10() {
  // World 2 capstone: a lightless dungeon of icicles, belts, caps and floodwater.
  fillRect(0, 1, 0, 319, '#');               // keep roof
  // ---------- Section A (0-52): icicle corridor (dry upper floor) ----------
  fillRect(10, 16, 0, 52, '#');
  set(8, 3, 'P');
  set(9, 8, 'oo');
  set(2, 12, 'I');
  set(9, 16, 'E');
  set(2, 20, 'I');
  set(8, 25, 'oo');
  set(2, 30, 'I');
  set(9, 34, 'S');
  set(2, 40, 'I');
  set(9, 45, '^^');
  set(9, 49, 'C');                           // checkpoint 1

  // ---------- Section B (53-105): the flooded crypt ----------
  fillRect(14, 16, 53, 105, '#');
  set(13, 60, '^^');
  set(13, 66, 'S');
  fillRect(9, 13, 72, 73, '#');              // dry pillar
  set(8, 72, 'C');                           // checkpoint 2
  set(2, 78, 'I');
  set(13, 84, 'E');
  set(13, 90, '^^^');
  fillRect(9, 13, 96, 97, '#');
  set(8, 96, 'oo');

  // ---------- Section C (106-155): belt gallery ----------
  fillRect(10, 16, 106, 155, '#');
  set(9, 110, '>>>>>>');
  set(9, 116, '^');
  set(9, 118, '<<<<<<');
  set(2, 120, 'I');
  set(9, 124, '^');
  set(9, 126, '>>>>>>');
  set(8, 113, 'o'); set(8, 121, 'o'); set(8, 129, 'o');
  set(9, 138, 'S');
  set(6, 144, 'B');
  set(9, 151, 'C');                          // checkpoint 3

  // ---------- Section D (156-210): cap chasm over floodwater ----------
  fillRect(14, 16, 156, 210, '#');           // flooded basement below the caps
  set(10, 162, 'U');
  set(9, 168, 'U');  set(7, 169, 'oo');
  set(10, 174, 'U');
  set(9, 180, 'U');  set(5, 181, 'B');
  set(10, 186, 'U'); set(7, 185, 'oo');
  set(9, 192, 'U');
  set(10, 198, 'U');
  fillRect(10, 16, 203, 210, '#');
  set(9, 206, 'C');                          // checkpoint 4

  // ---------- Section E (211-268): everything at once ----------
  fillRect(10, 16, 211, 227, '#');
  set(9, 214, '>>>>>>');
  set(2, 216, 'I');
  set(9, 220, '^');
  set(2, 224, 'I');
  fillRect(14, 16, 228, 233, '#');           // flooded pocket
  set(7, 230, 'U');                          // bounce it or swim it
  fillRect(10, 16, 234, 268, '#');
  set(9, 238, 'E');
  set(9, 242, '<<<<<<');
  set(9, 250, 'S');
  set(2, 254, 'I');
  set(9, 258, '^^');
  set(9, 264, 'C');                          // checkpoint 5

  // ---------- Section F (269-319): the vault ----------
  fillRect(10, 16, 269, 290, '#');
  set(9, 274, 'J');                          // spring over the wall
  fillRect(5, 9, 278, 279, '#');
  set(4, 278, 'oo');
  set(9, 288, 'J');                          // second spring flings you into the vault
  fillRect(14, 16, 291, 291, '#');           // recoverable well below the gap
  fillRect(4, 16, 292, 319, '#');
  set(3, 296, 'C');                          // checkpoint 6
  set(3, 302, 'oo');
  set(3, 308, 'S');
  set(3, 314, 'F');
}

function buildLevel11() {
  // The factory floor — ceiling pistons slam on a rhythm; learn the beat.
  fillRect(0, 1, 0, 299, '#');               // works ceiling
  // ---------- Section A (0-50): meet the crushers ----------
  fillRect(14, 16, 0, 50, '#');
  set(12, 3, 'P');
  set(13, 8, 'ooo');
  set(2, 14, 'H');
  set(13, 20, 'E');
  set(2, 28, 'H');
  set(13, 32, 'oo');
  set(13, 35, '^^');
  set(2, 42, 'H');
  set(13, 47, 'C');                          // checkpoint 1

  // ---------- Section B (51-100): the press hall ----------
  fillRect(14, 16, 51, 100, '#');
  fillRect(2, 6, 55, 90, '#');               // low machine deck
  set(7, 58, 'H');
  set(13, 62, 'S');
  set(7, 66, 'H');
  set(13, 70, 'o');
  set(7, 74, 'H');
  set(13, 78, 'E');
  set(7, 82, 'H');
  set(13, 86, 'o');
  set(13, 96, 'C');                          // checkpoint 2

  // ---------- Section C (101-150): belts feed the crushers ----------
  fillRect(14, 16, 101, 150, '#');
  set(13, 105, '>>>>>>');
  set(2, 113, 'H');
  set(13, 116, '<<<<<<');
  set(2, 124, 'H');
  set(12, 120, 'o'); set(12, 127, 'o');
  set(9, 130, 'B');
  set(13, 136, 'S');
  set(2, 140, 'H');
  set(13, 145, '^^');
  set(13, 148, 'C');                         // checkpoint 3

  // ---------- Section D (151-200): pressed platforms over the pit ----------
  set(11, 154, '==='); set(10, 155, 'oo');
  set(2, 155, 'H');                          // slams onto the platform
  set(10, 162, 'M');
  set(11, 170, '==='); set(10, 171, 'oo');
  set(2, 171, 'H');
  fillRect(14, 16, 177, 200, '#');
  set(13, 182, 'E');
  set(13, 188, 'S');
  set(13, 195, 'C');                         // checkpoint 4

  // ---------- Section E (201-250): the crusher gauntlet ----------
  fillRect(14, 16, 201, 250, '#');
  set(2, 205, 'H');
  set(13, 208, 'o');
  set(2, 211, 'H');
  set(13, 214, 'o');
  set(2, 217, 'H');
  set(13, 220, 'o');
  set(2, 223, 'H');
  set(13, 226, 'o');
  set(2, 229, 'H');
  set(13, 236, '^^');
  set(13, 242, 'E');
  set(13, 247, 'C');                         // checkpoint 5

  // ---------- Section F (251-299): dash out & climb the assembly deck ----------
  set(12, 253, 'ooooooo');                   // dash gap 253-259
  fillRect(14, 16, 260, 299, '#');
  set(2, 264, 'H');
  set(13, 270, 'S');
  set(13, 276, 'J');                         // spring over the machine wall
  fillRect(9, 13, 280, 281, '#');
  set(8, 280, 'oo');
  set(13, 285, 'J');                         // second spring up to the deck
  fillRect(8, 16, 286, 299, '#');
  set(7, 288, 'C');                          // checkpoint 6
  set(7, 291, 'oo');
  set(7, 295, 'F');
}

function buildLevel12() {
  // Copper boiler yards — pulsing steam jets lift you through the haze.
  // ---------- Section A (0-50): learn the lift ----------
  fillRect(14, 16, 0, 50, '#');
  set(12, 3, 'P');
  set(13, 7, 'oo');
  set(8, 10, '===');
  set(7, 11, 'oo');
  set(13, 12, 'T');                          // ride the steam up to the ledge
  set(13, 20, 'E');
  set(13, 26, '^^');
  set(8, 30, '===');
  set(7, 31, 'oo');
  set(13, 32, 'T');
  set(13, 40, 'S');
  set(13, 45, 'C');                          // checkpoint 1

  // ---------- Section B (51-100): vent hops over the pit ----------
  set(12, 55, '==='); set(11, 55, 'T'); set(8, 56, 'oo');
  set(12, 62, '==='); set(11, 62, 'T'); set(8, 63, 'oo');
  set(12, 69, '==='); set(11, 69, 'T'); set(8, 70, 'oo');
  set(7, 73, 'B');
  set(12, 76, '===');
  fillRect(14, 16, 80, 100, '#');
  set(13, 84, 'C');                          // checkpoint 2
  set(13, 90, 'S');
  set(13, 95, '^^');

  // ---------- Section C (101-150): double-stage lift to the high road ----------
  fillRect(14, 16, 101, 150, '#');
  set(13, 105, 'T');
  set(8, 104, '===');
  set(7, 105, 'T');                          // second stage from the ledge
  set(3, 103, '==='); set(2, 104, 'ooo');    // high road reward
  set(6, 112, '===');
  set(13, 118, 'E');
  set(13, 124, 'T');
  set(8, 123, '==='); set(7, 124, 'oo');
  set(13, 132, 'S');
  set(13, 138, '^^^');
  set(13, 146, 'C');                         // checkpoint 3

  // ---------- Section D (151-200): steam over the spike runs ----------
  fillRect(14, 16, 151, 200, '#');
  set(13, 155, 'T');
  set(13, 159, '^^'); set(10, 160, 'o');
  set(13, 163, 'T');
  set(13, 167, '^^'); set(10, 168, 'o');
  set(13, 171, 'T');
  set(13, 175, '^^'); set(10, 176, 'o');
  set(13, 179, 'T');
  set(13, 183, '^^'); set(10, 184, 'o');
  set(13, 187, 'T');
  set(13, 193, 'E');
  set(13, 197, 'C');                         // checkpoint 4

  // ---------- Section E (201-250): vents between the crushers ----------
  fillRect(0, 1, 201, 250, '#');
  fillRect(14, 16, 201, 250, '#');
  set(2, 208, 'H');
  set(13, 214, 'T'); set(12, 215, 'oo');
  set(2, 220, 'H');
  set(13, 226, 'T'); set(12, 227, 'oo');
  set(2, 232, 'H');
  set(13, 238, 'S');
  set(13, 243, '^^');
  set(13, 247, 'C');                         // checkpoint 5

  // ---------- Section F (251-299): ascent to the boiler deck ----------
  set(12, 255, '==='); set(11, 255, 'T'); set(8, 256, 'oo');
  set(12, 263, '==='); set(11, 263, 'T'); set(8, 264, 'oo');
  fillRect(7, 16, 272, 299, '#');            // boiler deck
  set(6, 276, 'C');                          // checkpoint 6
  set(6, 281, 'oo');
  set(6, 286, 'S');
  set(6, 292, 'F');
}

function buildLevel13() {
  // The assembly line — belt networks and patrolling saw blades in their pens.
  fillRect(0, 1, 0, 299, '#');               // factory ceiling
  // ---------- Section A (0-50): meet the saw ----------
  fillRect(14, 16, 0, 50, '#');
  set(12, 3, 'P');
  set(13, 10, 'oo');
  set(13, 22, '#');                          // saw pen walls
  set(13, 28, 'Z');
  set(12, 28, 'o');
  set(13, 34, '#');
  set(13, 44, 'E');
  set(13, 48, 'C');                          // checkpoint 1

  // ---------- Section B (51-105): the belt highway ----------
  fillRect(14, 16, 51, 105, '#');
  set(13, 55, '>>>>>>>>>>');
  set(12, 60, 'oo');
  set(13, 68, '#');
  set(13, 71, '<<<<<<<');                    // headwind belt inside the pen
  set(13, 74, 'Z');
  set(12, 74, 'o');
  set(13, 80, '#');
  set(13, 84, '^^');
  set(13, 88, '>>>>>>>>>');
  set(13, 100, 'E');
  set(13, 103, 'C');                         // checkpoint 2

  // ---------- Section C (106-160): the elevated line ----------
  fillRect(14, 16, 106, 160, '#');
  set(13, 112, '^^');
  set(10, 110, '=========');
  set(9, 111, '>>>>>>>');
  set(9, 114, 'Z');
  set(13, 126, '^^');
  set(10, 123, '=========');
  set(9, 124, '<<<<<<<');
  set(9, 127, 'Z');
  set(13, 139, '^^');
  set(10, 136, '=========');
  set(9, 137, '>>>>>>>');
  set(8, 140, 'oo');
  set(6, 148, 'B');
  set(13, 157, 'C');                         // checkpoint 3

  // ---------- Section D (161-210): saws over the pit ----------
  set(11, 164, '==='); set(10, 165, 'o');
  set(9, 171, '===');  set(8, 172, 'Z');
  set(11, 178, '==='); set(10, 179, 'Z');
  set(10, 185, 'M');
  fillRect(14, 16, 191, 210, '#');
  set(13, 196, 'S');
  set(13, 205, 'C');                         // checkpoint 4

  // ---------- Section E (211-260): the line gauntlet ----------
  fillRect(14, 16, 211, 260, '#');
  set(13, 214, '>>>>>>>>>>>');
  set(13, 230, '#');
  set(13, 231, '<<<<<<<<<<');
  set(13, 233, 'Z');
  set(13, 237, 'Z');
  set(12, 235, 'oo');
  set(13, 241, '#');
  set(13, 248, '^^');
  set(13, 252, 'E');
  set(13, 257, 'C');                         // checkpoint 5

  // ---------- Section F (261-299): dash out to the shipping deck ----------
  set(12, 261, 'ooooooo');                   // dash gap 261-267
  fillRect(14, 16, 268, 299, '#');
  set(13, 274, '#');
  set(13, 278, 'Z');
  set(12, 278, 'o');
  set(13, 282, '#');
  set(13, 286, 'J');                         // spring over the crate wall
  fillRect(9, 13, 289, 290, '#');
  set(8, 289, 'oo');
  fillRect(12, 16, 294, 299, '#');           // shipping deck
  set(11, 295, 'C');                         // checkpoint 6
  set(11, 298, 'F');
}

function buildLevel14() {
  // The tesla lab — electric barriers cycle on a rhythm; cross in the dark windows.
  fillRect(0, 1, 0, 299, '#');               // lab ceiling
  // ---------- Section A (0-50): meet the barriers ----------
  fillRect(14, 16, 0, 50, '#');
  set(12, 3, 'P');
  set(13, 9, 'oo');
  set(8, 16, 'X');
  set(13, 22, 'oo');
  set(8, 28, 'X');
  set(13, 36, 'E');
  set(8, 42, 'X');
  set(13, 47, 'C');                          // checkpoint 1

  // ---------- Section B (51-100): the pulse corridor ----------
  fillRect(14, 16, 51, 100, '#');
  set(8, 55, 'X');
  set(13, 59, 'o');
  set(8, 63, 'X');
  set(13, 67, 'o');
  set(8, 71, 'X');
  set(13, 75, 'o');
  set(8, 79, 'X');
  set(13, 88, 'S');
  set(13, 93, '^^');
  set(13, 97, 'C');                          // checkpoint 2

  // ---------- Section C (101-150): belts through the gates ----------
  fillRect(14, 16, 101, 150, '#');
  set(13, 105, '>>>>>>>>');
  set(8, 109, 'X');
  set(13, 118, '<<<<<<<<');
  set(8, 121, 'X');
  set(12, 114, 'oo');
  set(9, 132, 'B');
  set(13, 137, '#');
  set(13, 140, 'Z');
  set(12, 140, 'o');
  set(13, 144, '#');
  set(13, 148, 'C');                         // checkpoint 3

  // ---------- Section D (151-200): gated jumps over the pit ----------
  set(11, 154, '==='); set(10, 155, 'oo');
  set(6, 158, 'X');                          // beam walls off the jump — time it
  set(9, 161, '===');  set(8, 162, 'oo');
  set(6, 166, 'X');
  set(11, 169, '==='); set(10, 170, 'oo');
  set(10, 176, 'M');
  fillRect(14, 16, 183, 200, '#');
  set(13, 188, 'E');
  set(13, 195, 'C');                         // checkpoint 4

  // ---------- Section E (201-250): the tesla gauntlet ----------
  fillRect(14, 16, 201, 250, '#');
  set(8, 205, 'X');
  set(13, 208, 'o');
  set(8, 211, 'X');
  set(13, 214, 'o');
  set(8, 217, 'X');
  set(13, 220, 'o');
  set(8, 223, 'X');
  set(13, 226, 'o');
  set(8, 229, 'X');
  set(13, 238, 'S');
  set(13, 243, '^^');
  set(13, 247, 'C');                         // checkpoint 5

  // ---------- Section F (251-299): spring to the coil deck ----------
  fillRect(14, 16, 251, 299, '#');
  set(13, 258, 'E');
  set(13, 264, '^^');
  set(13, 270, 'J');                         // spring over the coil wall
  fillRect(9, 13, 273, 274, '#');
  set(8, 273, 'oo');
  fillRect(12, 16, 278, 299, '#');           // coil deck
  set(11, 280, 'C');                         // checkpoint 6
  set(7, 283, 'X');
  set(11, 287, 'oo');
  set(7, 290, 'X');
  set(11, 295, 'F');
}

function buildLevel15() {
  // World 3 capstone: the foundry — rising lava beneath pistons, saws and barriers.
  // ---------- Section A (0-50): the press floor ----------
  fillRect(14, 16, 0, 50, '#');
  fillRect(0, 1, 8, 46, '#');                // press-hall roof
  set(12, 3, 'P');
  set(13, 9, 'oo');
  set(2, 14, 'H');
  set(13, 20, 'E');
  set(2, 26, 'H');
  set(13, 32, 'S');
  set(2, 38, 'H');
  set(13, 43, 'oo');
  set(13, 47, 'C');                          // checkpoint 1

  // ---------- Section B (51-105): belts, a penned saw, first barrier ----------
  fillRect(14, 16, 51, 105, '#');
  set(13, 55, '>>>>>>>>');
  set(13, 66, '#');
  set(13, 67, '<<<<<<<<<');
  set(13, 70, 'Z');
  set(12, 71, 'o');
  set(13, 76, '#');
  set(13, 80, '^^');
  set(13, 84, '>>>>>>>');
  set(13, 95, 'E');
  set(8, 99, 'X');
  set(13, 102, 'C');                         // checkpoint 2

  // ---------- Section C (106-160): climb out of the melt ----------
  set(11, 110, '==='); set(10, 111, 'oo');
  set(9, 116, '===');  set(8, 117, 'oo');
  set(5, 120, 'X');                          // full beam between platforms
  set(11, 122, '==='); set(10, 123, 'oo');
  set(10, 130, 'M');
  set(11, 136, '==='); set(10, 137, 'o');
  fillRect(14, 16, 142, 160, '#');
  set(13, 145, 'C');                         // checkpoint 3
  set(13, 152, 'S');
  set(13, 157, '^^');

  // ---------- Section D (161-215): the combo hall ----------
  fillRect(14, 16, 161, 215, '#');
  fillRect(0, 1, 163, 213, '#');
  set(2, 168, 'H');
  set(13, 175, 'T');                         // steam lift between the presses
  set(2, 182, 'H');
  set(13, 188, '#');
  set(13, 192, 'Z');
  set(12, 193, 'o');
  set(13, 196, '#');
  set(2, 202, 'H');
  set(8, 208, 'X');
  set(13, 212, 'C');                         // checkpoint 4

  // ---------- Section E (216-268): the melt run ----------
  set(11, 219, '==='); set(10, 220, 'oo');
  set(10, 226, 'DD'); set(9, 227, 'o');
  set(9, 231, '===');  set(8, 232, 'oo');
  set(5, 236, 'X');                          // full beam mid-run
  set(11, 239, '==='); set(10, 240, 'oo');
  set(10, 246, 'M');
  fillRect(14, 16, 251, 268, '#');
  set(13, 254, 'C');                         // checkpoint 5
  set(13, 260, 'S');
  set(13, 265, '^^');

  // ---------- Section F (269-319): the crucible climb ----------
  fillRect(14, 16, 269, 319, '#');
  set(13, 274, 'J');                         // spring over the slag wall
  fillRect(9, 13, 277, 278, '#');
  set(8, 277, 'oo');
  fillRect(12, 16, 282, 319, '#');           // lower crucible deck
  set(11, 285, 'oo');
  fillRect(8, 16, 292, 319, '#');            // upper crucible deck
  fillRect(0, 1, 294, 317, '#');
  set(7, 294, 'C');                          // checkpoint 6
  set(2, 300, 'H');
  set(3, 296, 'X');
  set(7, 305, 'oo');
  set(2, 310, 'H');
  set(7, 314, 'F');
}

function buildLevel16() {
  // Storm islands — wind gusts and telegraphed lightning over the void.
  // ---------- Section A (0-45): the storm front ----------
  fillRect(12, 14, 0, 20, '#');
  set(10, 3, 'P');
  set(11, 8, 'W');
  set(11, 12, 'E');
  set(2, 15, 'L');
  set(11, 18, 'oo');
  set(10, 22, 'oo');                         // arc over the gap
  fillRect(12, 14, 25, 45, '#');
  set(11, 32, 'S');
  set(2, 38, 'L');
  set(11, 42, 'C');                          // checkpoint 1

  // ---------- Section B (46-95): strikes over the gaps ----------
  fillRect(12, 14, 50, 56, '#');
  set(11, 51, 'W');
  set(2, 59, 'L');                           // bolts target the jumps
  set(10, 58, 'o');
  fillRect(12, 14, 62, 68, '#');
  set(2, 71, 'L');
  set(10, 70, 'o');
  fillRect(12, 14, 74, 80, '#');
  set(8, 85, 'B');
  fillRect(12, 14, 86, 95, '#');
  set(11, 90, 'C');                          // checkpoint 2
  set(11, 93, '^^');

  // ---------- Section C (96-145): the high road ----------
  fillRect(12, 14, 96, 108, '#');
  set(11, 100, 'J');                         // spring to the high road
  fillRect(8, 10, 110, 118, '#');
  set(7, 112, 'oo');
  set(2, 114, 'L');                          // struck even up here
  set(8, 122, 'DDD'); set(7, 123, 'o');
  fillRect(12, 14, 126, 145, '#');
  set(11, 132, 'E');
  set(2, 137, 'L');
  set(11, 141, 'C');                         // checkpoint 3

  // ---------- Section D (146-195): cap bounces in the storm ----------
  set(10, 150, 'U');
  set(8, 156, 'U');  set(7, 157, 'oo');
  set(2, 160, 'L');
  set(10, 162, 'U');
  set(5, 166, 'B');
  set(8, 168, 'U');  set(7, 169, 'oo');
  set(10, 174, 'U');
  fillRect(12, 14, 176, 195, '#');
  set(11, 178, 'W');
  set(11, 184, 'S');
  set(11, 188, '^^');
  set(11, 192, 'C');                         // checkpoint 4

  // ---------- Section E (196-245): the strike gauntlet ----------
  fillRect(12, 14, 196, 245, '#');
  set(2, 200, 'L');
  set(11, 203, 'o');
  set(2, 206, 'L');
  set(11, 209, 'o');
  set(2, 212, 'L');
  set(11, 215, 'o');
  set(2, 218, 'L');
  set(11, 221, 'o');
  set(2, 224, 'L');
  set(11, 232, 'S');
  set(11, 238, 'E');
  set(11, 242, 'C');                         // checkpoint 5

  // ---------- Section F (246-299): ferry to the thunderhead summit ----------
  set(10, 250, 'M'); set(9, 252, 'oo');
  fillRect(12, 14, 259, 272, '#');
  set(11, 261, 'W');
  set(11, 265, 'J');                         // spring launch to the summit
  fillRect(8, 14, 274, 299, '#');            // summit plateau
  set(7, 276, 'C');                          // checkpoint 6
  set(2, 280, 'L');
  set(7, 284, 'oo');
  set(2, 290, 'L');
  set(7, 294, 'F');
}

function buildLevel17() {
  // The blizzard — slippery ice, howling gusts, and icicles overhead all at once.
  // ---------- Section A (0-50): into the gale ----------
  fillRect(14, 16, 0, 50, '#');
  set(12, 3, 'P');
  set(13, 7, 'W');
  set(13, 10, 'oo');
  set(13, 14, 'E');
  fillRect(2, 3, 18, 32, '#');               // overhang
  set(4, 20, 'I');
  set(4, 26, 'I');
  set(4, 30, 'I');
  set(13, 36, '^^');
  set(13, 42, 'S');
  set(13, 47, 'C');                          // checkpoint 1

  // ---------- Section B (51-100): icy pits ----------
  fillRect(14, 16, 51, 62, '#');
  set(12, 63, 'oo');                         // arc over pit 63-66
  fillRect(14, 16, 67, 78, '#');
  set(13, 68, 'W');
  fillRect(2, 3, 70, 76, '#');
  set(4, 72, 'I');
  set(12, 79, 'oo');                         // pit 79-82
  fillRect(14, 16, 83, 100, '#');
  set(13, 88, 'S');
  set(13, 93, '^^');
  set(13, 97, 'C');                          // checkpoint 2

  // ---------- Section C (101-150): platform hops in the gale ----------
  set(11, 104, '==='); set(10, 105, 'oo');
  set(9, 110, '===');  set(8, 111, 'oo');
  set(7, 113, 'B');
  set(11, 116, '==='); set(10, 117, 'oo');
  fillRect(14, 16, 122, 150, '#');
  set(13, 124, 'W');
  set(13, 130, 'E');
  fillRect(2, 3, 134, 146, '#');
  set(4, 136, 'I');
  set(4, 140, 'I');
  set(4, 144, 'I');
  set(13, 148, 'C');                         // checkpoint 3

  // ---------- Section D (151-200): the gale run ----------
  fillRect(14, 16, 151, 200, '#');
  fillRect(2, 3, 155, 195, '#');             // long cornice
  set(4, 158, 'I');
  set(13, 161, '^^');
  set(4, 164, 'I');
  set(13, 167, 'o');
  set(4, 170, 'I');
  set(13, 173, '^^');
  set(4, 176, 'I');
  set(13, 179, 'o');
  set(4, 182, 'I');
  set(13, 185, '^^');
  set(4, 188, 'I');
  set(13, 192, 'S');
  set(13, 197, 'C');                         // checkpoint 4

  // ---------- Section E (201-250): the frozen chasm ----------
  set(11, 204, 'DD'); set(10, 205, 'o');
  set(9, 209, '===');  set(8, 210, 'oo');
  set(10, 216, 'M');
  set(11, 224, 'DD'); set(10, 225, 'o');
  set(11, 229, '===');
  fillRect(14, 16, 233, 250, '#');
  set(13, 235, 'W');
  set(13, 240, 'E');
  set(13, 246, 'C');                         // checkpoint 5

  // ---------- Section F (251-299): the midnight ridge ----------
  fillRect(14, 16, 251, 267, '#');
  set(13, 256, 'oo');
  fillRect(12, 16, 268, 283, '#');           // lower ridge
  set(11, 272, 'oo');
  fillRect(8, 16, 284, 299, '#');            // upper ridge
  set(7, 285, 'C');                          // checkpoint 6
  fillRect(2, 3, 286, 297, '#');
  set(4, 288, 'I');
  set(7, 290, 'oo');
  set(4, 294, 'I');
  set(7, 296, 'F');
}

function buildLevel18() {
  // The haunted keep — ghosts hunt when your back is turned, and walls won't stop them.
  fillRect(0, 1, 0, 299, '#');               // keep ceiling
  // ---------- Section A (0-50): the entry hall ----------
  fillRect(14, 16, 0, 50, '#');
  set(12, 3, 'P');
  set(13, 9, 'oo');
  set(13, 14, 'E');
  set(10, 24, 'G');                          // first ghost — face it to freeze it
  set(13, 30, 'oo');
  set(13, 36, '^^');
  set(13, 42, 'oo');
  set(13, 47, 'C');                          // checkpoint 1

  // ---------- Section B (51-105): the watched corridor ----------
  fillRect(14, 16, 51, 105, '#');
  set(13, 60, '^^');
  fillRect(11, 13, 64, 64, '#');             // pillar: it phases, you don't
  set(9, 70, 'G');
  set(13, 78, '^^');
  fillRect(11, 13, 84, 84, '#');
  set(13, 88, 'S');
  set(12, 94, 'oo');
  set(13, 101, 'C');                         // checkpoint 2

  // ---------- Section C (106-160): the crumbling gallery ----------
  set(11, 109, 'DD'); set(10, 110, 'o');
  set(9, 114, '===');  set(8, 115, 'oo');
  set(7, 118, 'G');                          // hunts you mid-crossing
  set(11, 121, 'DD'); set(10, 122, 'o');
  set(11, 126, '===');
  fillRect(14, 16, 131, 160, '#');
  set(13, 136, 'E');
  set(13, 142, '^^');
  set(13, 148, 'C');                         // checkpoint 3
  set(13, 152, '#');
  set(13, 155, 'Z');
  set(13, 158, '#');

  // ---------- Section D (161-215): the tower & the low road ----------
  fillRect(14, 16, 161, 215, '#');
  fillRect(3, 10, 168, 169, '#');            // chimney: wall-jump to the high road
  fillRect(3, 13, 172, 173, '#');
  set(9, 170, 'oo'); set(5, 170, 'oo');
  fillRect(4, 6, 176, 196, '#');             // high road (safe but earned)
  set(3, 180, 'oo'); set(3, 188, 'oo');
  set(13, 180, '^^');                        // the low road is haunted
  set(10, 186, 'G');
  set(13, 192, '^^');
  set(13, 205, 'C');                         // checkpoint 4
  set(13, 210, 'E');

  // ---------- Section E (216-268): the haunting ----------
  fillRect(14, 16, 216, 268, '#');
  set(13, 222, '>>>>>>>');
  set(8, 230, 'G');
  set(13, 236, '<<<<<<<');
  set(10, 244, 'G');
  set(12, 240, 'oo');
  set(13, 250, '^^');
  set(13, 256, 'S');
  set(13, 262, 'C');                         // checkpoint 5

  // ---------- Section F (269-299): the throne ----------
  fillRect(14, 16, 269, 299, '#');
  set(13, 272, 'J');                         // spring over the throne wall
  fillRect(9, 13, 275, 276, '#');
  set(8, 275, 'oo');
  fillRect(12, 16, 280, 299, '#');           // throne dais
  set(11, 282, 'C');                         // checkpoint 6
  set(9, 288, 'G');                          // the last guardian
  set(11, 291, 'oo');
  set(11, 295, 'F');
}

function buildLevel19() {
  // The Gauntlet — every trial in the game, back to back, three checkpoints only.
  // ---------- Trial 1 (0-50): the plains, dense ----------
  fillRect(14, 16, 0, 50, '#');
  set(12, 3, 'P');
  set(13, 7, 'W');
  set(13, 10, 'E');
  set(13, 15, '^^');
  set(13, 20, 'S');
  set(12, 25, 'oooo');                       // arc over pit 25-28
  fillRect(14, 16, 29, 50, '#');
  set(13, 34, 'E');
  set(13, 38, '^^^');
  set(13, 44, 'S');

  // ---------- Trial 2 (51-95): the underground ----------
  fillRect(14, 16, 51, 95, '#');
  fillRect(0, 1, 53, 93, '#');
  set(2, 56, 'I');
  set(13, 60, '>>>>>>');
  set(2, 64, 'I');
  set(13, 70, '<<<<<<');
  set(13, 78, '#');
  set(13, 82, 'Z');
  set(12, 82, 'o');
  set(13, 86, '#');
  set(13, 94, 'C');                          // ★ checkpoint 1

  // ---------- Trial 3 (96-150): hollow & ruins ----------
  set(12, 99, 'U');  set(9, 100, 'oo');
  set(10, 105, 'U'); set(7, 106, 'oo');
  set(7, 110, 'B');
  set(12, 111, 'U'); set(9, 112, 'oo');
  set(10, 117, 'U');
  fillRect(14, 16, 124, 150, '#');
  set(13, 130, 'W');
  set(13, 132, 'J');                         // spring the ruin wall
  fillRect(9, 13, 135, 136, '#');
  set(8, 135, 'oo');
  set(11, 142, 'DDD');                       // crumble bridge over the spikes
  set(13, 143, '^^^');
  set(13, 148, 'o');

  // ---------- Trial 4 (151-205): the machine ----------
  fillRect(14, 16, 151, 205, '#');
  fillRect(0, 1, 153, 203, '#');
  set(2, 158, 'H');
  set(13, 164, 'T');                         // steam lift between presses
  set(2, 170, 'H');
  set(8, 176, 'X');
  set(2, 182, 'H');
  set(13, 188, '>>>>>>>');
  set(13, 196, '#');
  set(13, 198, 'Z');
  set(12, 198, 'o');
  set(13, 202, '#');
  set(13, 204, 'C');                         // ★ checkpoint 2

  // ---------- Trial 5 (206-260): storm & spirits ----------
  fillRect(14, 16, 206, 231, '#');
  set(13, 208, 'W');
  set(2, 210, 'L');
  set(2, 218, 'L');
  set(2, 226, 'L');
  set(11, 235, '==='); set(10, 236, 'oo');   // pit 232-247
  set(10, 242, 'M');
  fillRect(14, 16, 248, 260, '#');
  set(9, 252, 'G');
  set(13, 256, '^^');

  // ---------- Trial 6 (261-319): the final sprint ----------
  set(12, 261, 'ooooooo');                   // dash gap 261-267
  fillRect(14, 16, 268, 319, '#');
  set(8, 272, 'X');
  set(2, 278, 'L');
  set(9, 284, 'G');
  set(13, 288, 'C');                         // ★ checkpoint 3
  set(13, 292, 'J');                         // spring over the last wall
  fillRect(9, 13, 295, 296, '#');
  set(8, 295, 'oo');
  fillRect(12, 16, 300, 319, '#');           // champion's dais
  set(11, 302, 'W');
  set(2, 306, 'L');                          // one last bolt over the dais
  set(11, 309, 'oo');
  set(11, 314, 'F');
}

function buildLevel20() {
  // Pixel Peak — the final ascent. Four tiers, storm above, lava below.
  // ---------- Phase 1 (0-80): the approach ----------
  fillRect(14, 16, 0, 37, '#');
  set(12, 3, 'P');
  set(13, 7, 'W');
  set(13, 14, 'E');
  set(2, 20, 'L');
  set(13, 26, '^^');
  set(13, 32, 'S');
  set(12, 38, 'oooo');                       // arc over pit 38-42 (lava below)
  fillRect(14, 16, 43, 83, '#');
  set(2, 48, 'L');
  set(13, 56, 'E');
  set(13, 62, '>>>>>>>');
  set(13, 74, 'S');
  set(13, 78, 'C');                          // checkpoint 1

  // ---------- Phase 2 (84-160): the machine slope ----------
  fillRect(12, 16, 84, 160, '#');            // first tier
  fillRect(0, 1, 88, 156, '#');
  set(2, 94, 'H');
  set(11, 100, 'T');                         // steam lift between the presses
  set(2, 106, 'H');
  set(7, 112, 'X');
  set(2, 118, 'H');
  set(11, 126, '<<<<<<<<');
  set(10, 130, 'oo');
  set(11, 138, '#');
  set(11, 142, 'Z');
  set(10, 142, 'o');
  set(11, 146, '#');
  set(11, 152, 'E');
  set(11, 157, 'C');                         // checkpoint 2

  // ---------- Phase 3 (161-230): the haunted col ----------
  fillRect(10, 16, 164, 194, '#');           // second tier
  fillRect(0, 1, 168, 226, '#');
  set(2, 172, 'I');
  set(7, 180, 'G');
  set(2, 186, 'I');
  set(9, 190, 'oo');
  fillRect(13, 16, 195, 214, '#');           // chasm floor — misses drop safe (until the lava climbs)
  set(8, 197, 'U'); set(6, 198, 'oo');       // caps: the fast road across
  set(8, 203, 'U'); set(6, 204, 'oo');
  set(8, 209, 'U');
  fillRect(10, 16, 215, 230, '#');
  set(2, 200, 'I');
  set(7, 220, 'G');
  set(9, 226, 'C');                          // checkpoint 3

  // ---------- Phase 4 (231-319): the peak ----------
  fillRect(8, 16, 234, 260, '#');            // third tier
  set(2, 240, 'L');
  set(7, 246, 'S');
  set(7, 252, '^^');
  set(7, 256, 'J');                          // spring over the crag
  fillRect(4, 7, 259, 260, '#');
  set(3, 259, 'oo');
  fillRect(6, 16, 262, 290, '#');            // fourth tier
  set(2, 268, 'L');
  set(5, 274, 'E');
  set(5, 280, '^^');
  set(5, 286, 'C');                          // checkpoint 4
  fillRect(4, 16, 292, 319, '#');            // the summit
  set(2, 298, 'L');
  set(3, 302, 'oo');
  set(2, 308, 'L');
  set(3, 311, 'oo');
  set(3, 314, 'F');
}

function buildLevel21() {
  // Post-game bonus: the developer's workshop — every toy on the bench.
  fillRect(0, 1, 0, 299, '#');               // workshop ceiling
  // ---------- Section A (0-40): the toy bench ----------
  fillRect(14, 16, 0, 40, '#');
  set(12, 3, 'P');
  set(13, 7, 'oo');
  set(13, 10, 'E');
  set(13, 14, '>>>>');
  set(13, 20, 'S');
  set(12, 24, 'U');                          // one mushroom, single-jump on
  set(9, 23, 'oo');
  set(9, 28, '===');                         // one spring, one ledge
  set(8, 29, 'oo');
  set(13, 30, 'J');
  set(13, 37, 'C');                          // checkpoint 1

  // ---------- Section B (41-90): the physics lab (measured jumps) ----------
  fillRect(14, 16, 41, 90, '#');
  fillRect(12, 13, 48, 49, '#');             // exhibit 1: single-jump wall
  set(11, 48, 'oo');
  fillRect(10, 13, 56, 57, '#');             // exhibit 2: double-jump wall
  set(9, 56, 'oo');
  set(13, 63, '^^^^^^^');                    // exhibit 3: the dash bed (spikes, not void)
  set(12, 63, 'ooooooo');
  set(13, 74, 'E');
  fillRect(4, 11, 78, 79, '#');              // exhibit 4: the wall-jump chimney
  fillRect(4, 13, 82, 83, '#');
  set(9, 80, 'oo'); set(6, 80, 'oo'); set(3, 82, 'oo');
  set(13, 87, 'C');                          // checkpoint 2

  // ---------- Section C (91-140): the machine corner ----------
  fillRect(14, 16, 91, 140, '#');
  set(2, 96, 'H');
  set(13, 100, '>>>>>>');
  set(2, 106, 'H');
  set(12, 103, 'o'); set(12, 110, 'o');
  set(8, 111, '===');                        // steam lift up to a coin ledge
  set(7, 112, 'oo');
  set(13, 112, 'T');
  set(2, 118, 'X');
  set(13, 120, '#');                         // saw pen
  set(13, 124, 'Z');
  set(13, 128, '#');
  set(13, 136, 'C');                         // checkpoint 3

  // ---------- Section D (141-190): the toybox (caps over a safe floor) ----------
  fillRect(14, 16, 141, 190, '#');
  set(12, 146, 'U'); set(9, 145, 'oo');
  set(10, 153, 'U'); set(7, 152, 'oo');
  set(8, 156, 'B');
  set(12, 160, 'U'); set(9, 159, 'oo');
  set(10, 167, 'U'); set(7, 166, 'oo');
  set(6, 172, 'G');                          // the workshop's caretaker
  set(11, 176, 'DDD'); set(10, 177, 'o');
  set(13, 186, 'C');                         // checkpoint 4

  // ---------- Section E (191-240): the storm range ----------
  fillRect(14, 16, 191, 240, '#');
  set(13, 195, 'W');
  set(2, 200, 'L');
  set(13, 204, 'oo');
  set(2, 210, 'L');
  set(13, 214, 'S');
  set(2, 220, 'I');
  set(13, 224, 'E');
  set(2, 228, 'I');
  set(13, 232, '^^');
  set(13, 237, 'C');                         // checkpoint 5

  // ---------- Section F (241-299): the drafting table ----------
  fillRect(14, 16, 241, 259, '#');
  set(13, 245, 'J');                         // spring over the blueprint wall
  fillRect(9, 13, 250, 251, '#');
  set(8, 250, 'oo');
  set(13, 256, 'J');                         // second spring up to the table
  fillRect(8, 16, 260, 299, '#');            // the drafting table
  set(7, 263, 'C');                          // checkpoint 6
  set(2, 268, 'H');
  set(7, 274, '<<<<<');
  set(7, 282, 'S');
  set(2, 288, 'X');
  set(7, 293, 'oo');
  set(7, 296, 'F');
}

const WORLD_SIZE = 5;
const CAMPAIGN_N = 20;                    // levels 0-19 are the campaign; anything after is post-game bonus
function campaignDone() { return bestTimes.slice(0, CAMPAIGN_N).every(t => t !== null); }
function levelLabel(i) { return i >= CAMPAIGN_N ? '★' : `${Math.floor(i / WORLD_SIZE) + 1}-${(i % WORLD_SIZE) + 1}`; }

const LEVELS = [
  {
    name: 'GRASSY PLAINS', width: 240, build: buildLevel1, song: 'normal',
    theme: {
      dirt: '#6b4a35', dirtNoise: '#5a3c2a', grass: '#6fbf45', grassLight: '#a8e06a',
      hillFar: '#4a3a6b', hillNear: '#37295a',
      skyTop: '#2b1d4f', skyMid: '#6b4a8f', skyBot: '#c96a7a',
      sun: '#ffd9a0', sunCore: '#ffedd0',
    },
  },
  {
    name: 'CRYSTAL CAVES', width: 260, build: buildLevel2, song: 'cave',
    theme: {
      dirt: '#4a4a5e', dirtNoise: '#3a3a4c', grass: '#3ec6a0', grassLight: '#7fe8c8',
      hillFar: '#1e2a4a', hillNear: '#141c36',
      skyTop: '#0a0e24', skyMid: '#1a2450', skyBot: '#2e4a6e',
      sun: '#dfe8ff', sunCore: '#f4f8ff',
    },
  },
  {
    name: 'MOLTEN CORE', width: 280, build: buildLevel3, song: 'lava',
    theme: {
      lava: true,
      dirt: '#4a2a24', dirtNoise: '#38201c', grass: '#e8623a', grassLight: '#ffb36a',
      hillFar: '#33121a', hillNear: '#240c12',
      skyTop: '#1a0b12', skyMid: '#4a1420', skyBot: '#8a2a1a',
      sun: '#ff9a3a', sunCore: '#ffd9a0',
    },
  },
  {
    name: 'SKY FORTRESS', width: 300, build: buildLevel4, song: 'sky',
    theme: {
      wind: true,
      dirt: '#8a6a4a', dirtNoise: '#75573b', grass: '#7fd45a', grassLight: '#c8f088',
      hillFar: '#a8d8f0', hillNear: '#7fb8dc',
      skyTop: '#2a6ab0', skyMid: '#6fb0d8', skyBot: '#c8e8f8',
      sun: '#fff2c8', sunCore: '#ffffff',
    },
  },
  {
    name: 'GLACIER PEAKS', width: 320, build: buildLevel5, song: 'ice',
    theme: {
      ice: true, snow: true,
      dirt: '#9ab4d0', dirtNoise: '#86a2c2', grass: '#e8f4fc', grassLight: '#ffffff',
      hillFar: '#b8cce8', hillNear: '#98b0d8',
      skyTop: '#3a4a7a', skyMid: '#7a8ac0', skyBot: '#d8c8e8',
      sun: '#f0f4ff', sunCore: '#ffffff',
    },
  },
  {
    name: 'FROST CAVERN', width: 300, build: buildLevel6, song: 'cave',
    theme: {
      ice: true,
      dirt: '#3a5a74', dirtNoise: '#2e4a62', grass: '#9fd8e8', grassLight: '#d8f4fc',
      hillFar: '#122030', hillNear: '#0c1826',
      skyTop: '#0a1220', skyMid: '#16283e', skyBot: '#24405c',
      sun: '#8fb8d8', sunCore: '#c8e0f0',
    },
  },
  {
    name: 'ECHO MINES', width: 300, build: buildLevel7, song: 'mines',
    theme: {
      dirt: '#5a4632', dirtNoise: '#4a3826', grass: '#9a7a4a', grassLight: '#c8a060',
      hillFar: '#20180e', hillNear: '#171008',
      skyTop: '#140f0a', skyMid: '#241a10', skyBot: '#3a2c1a',
      sun: '#c8a060', sunCore: '#e8c890',
    },
  },
  {
    name: 'MUSHROOM HOLLOW', width: 300, build: buildLevel8, song: 'hollow',
    theme: {
      spores: true,
      dirt: '#2e2440', dirtNoise: '#241c34', grass: '#4ac8a8', grassLight: '#8ff0d8',
      hillFar: '#141024', hillNear: '#0e0a1c',
      skyTop: '#0c0a18', skyMid: '#181430', skyBot: '#2a2048',
      sun: '#6a8fd8', sunCore: '#9ab8f0',
    },
  },
  {
    name: 'SUNKEN RUINS', width: 300, build: buildLevel9, song: 'ice',
    theme: {
      water: 144,
      dirt: '#6a5a48', dirtNoise: '#584a3a', grass: '#7ab890', grassLight: '#a8e0b8',
      hillFar: '#24404e', hillNear: '#1a303c',
      skyTop: '#1a2a3a', skyMid: '#2e4a5a', skyBot: '#4a7a8a',
      sun: '#d8e8e0', sunCore: '#ffffff',
    },
  },
  {
    name: 'THE UNDERKEEP', width: 320, build: buildLevel10, song: 'tense',
    theme: {
      dark: true, water: 176,
      dirt: '#3a3348', dirtNoise: '#2e2839', grass: '#8a7a9a', grassLight: '#b8a8c8',
      hillFar: '#0a0812', hillNear: '#060409',
      skyTop: '#050408', skyMid: '#0c0a14', skyBot: '#16121e',
      sun: '#3a3348', sunCore: '#4a4258',
    },
  },
  {
    name: 'GEAR WORKS', width: 300, build: buildLevel11, song: 'factory',
    theme: {
      dirt: '#4a4e5c', dirtNoise: '#3c404c', grass: '#6a7284', grassLight: '#98a2b8',
      hillFar: '#22242e', hillNear: '#181a22',
      skyTop: '#1a1c22', skyMid: '#2a2d38', skyBot: '#3e4250',
      sun: '#c8b060', sunCore: '#e8d090',
    },
  },
  {
    name: 'STEAM VENTS', width: 300, build: buildLevel12, song: 'factory',
    theme: {
      dirt: '#5c4a3e', dirtNoise: '#4a3a30', grass: '#8a6a52', grassLight: '#c89a6a',
      hillFar: '#343a40', hillNear: '#272c31',
      skyTop: '#2a2e34', skyMid: '#4a5058', skyBot: '#6a7278',
      sun: '#e8e0d0', sunCore: '#ffffff',
    },
  },
  {
    name: 'ASSEMBLY LINE', width: 300, build: buildLevel13, song: 'mines',
    theme: {
      dirt: '#3e424e', dirtNoise: '#32363f', grass: '#c8a83a', grassLight: '#e8d060',
      hillFar: '#22252c', hillNear: '#181b20',
      skyTop: '#16181e', skyMid: '#24272e', skyBot: '#34383e',
      sun: '#c8b060', sunCore: '#e8d090',
    },
  },
  {
    name: 'TESLA TOWER', width: 300, build: buildLevel14, song: 'tesla',
    theme: {
      dirt: '#2e3450', dirtNoise: '#252a42', grass: '#5a68a0', grassLight: '#8fa0d8',
      hillFar: '#141830', hillNear: '#0e1224',
      skyTop: '#0c0e1a', skyMid: '#161a2e', skyBot: '#242a44',
      sun: '#8fd8e8', sunCore: '#e8fbff',
    },
  },
  {
    name: 'THE FOUNDRY', width: 320, build: buildLevel15, song: 'lava',
    theme: {
      lava: true,
      dirt: '#3a3038', dirtNoise: '#2e262c', grass: '#8a5a3a', grassLight: '#c88a50',
      hillFar: '#2a1410', hillNear: '#1c0d0a',
      skyTop: '#1a0e0c', skyMid: '#3a1a12', skyBot: '#6a2c18',
      sun: '#ff9a3a', sunCore: '#ffd9a0',
    },
  },
  {
    name: 'THUNDER HEIGHTS', width: 300, build: buildLevel16, song: 'storm',
    theme: {
      wind: true, rain: true,
      dirt: '#3a4152', dirtNoise: '#2e3442', grass: '#5a7a6a', grassLight: '#8aa896',
      hillFar: '#1e2534', hillNear: '#161c28',
      skyTop: '#141824', skyMid: '#242c3e', skyBot: '#3a4456',
      sun: '#9aa8c0', sunCore: '#c8d4e8',
    },
  },
  {
    name: 'MIDNIGHT GALE', width: 300, build: buildLevel17, song: 'storm',
    theme: {
      ice: true, wind: true, snow: true,
      dirt: '#2a3248', dirtNoise: '#222a3c', grass: '#dce8f4', grassLight: '#ffffff',
      hillFar: '#101426', hillNear: '#0a0e1c',
      skyTop: '#0a0c1a', skyMid: '#141a30', skyBot: '#222c4a',
      sun: '#e8f0ff', sunCore: '#ffffff',
    },
  },
  {
    name: 'SHADOW KEEP', width: 300, build: buildLevel18, song: 'tense',
    theme: {
      dark: true,
      dirt: '#2e2836', dirtNoise: '#242030', grass: '#5a5468', grassLight: '#847c96',
      hillFar: '#131020', hillNear: '#0c0a16',
      skyTop: '#0c0a10', skyMid: '#161320', skyBot: '#221c30',
      sun: '#4a4258', sunCore: '#5c5470',
    },
  },
  {
    name: 'THE GAUNTLET', width: 320, build: buildLevel19, song: 'tesla',
    theme: {
      wind: true,
      dirt: '#38323a', dirtNoise: '#2c272e', grass: '#b8933a', grassLight: '#e8c86a',
      hillFar: '#1e181c', hillNear: '#141014',
      skyTop: '#141014', skyMid: '#241c20', skyBot: '#38282c',
      sun: '#c8a040', sunCore: '#e8d090',
    },
  },
  {
    name: 'PIXEL PEAK', width: 320, build: buildLevel20, song: 'finale',
    theme: {
      lava: true, wind: true, rain: true,
      dirt: '#3a2a34', dirtNoise: '#2e2028', grass: '#c86a4a', grassLight: '#ffa870',
      hillFar: '#241018', hillNear: '#180a10',
      skyTop: '#160a14', skyMid: '#341624', skyBot: '#5c2430',
      sun: '#ff9a3a', sunCore: '#ffd9a0',
    },
  },
  {
    // post-game bonus level — hidden until the campaign is 100% cleared
    name: 'THE WORKSHOP', width: 300, build: buildLevel21, song: 'hollow',
    theme: {
      dirt: '#1c3050', dirtNoise: '#16283f', grass: '#7fd8f0', grassLight: '#d8f6ff',
      hillFar: '#0e1c34', hillNear: '#0a1426',
      skyTop: '#081020', skyMid: '#122442', skyBot: '#1e3a60',
      sun: '#d8f0ff', sunCore: '#ffffff',
    },
  },
];

// total coins baked into each level, computed once at load — always in sync with the builders
const COIN_TOTALS = LEVELS.map(L => {
  LVL_W = L.width;
  grid = Array.from({ length: LVL_H }, () => '.'.repeat(LVL_W));
  L.build();
  let n = 0;
  for (const row of grid) for (const ch of row) if (ch === 'o') n++;
  return n;
});

// display names for the four campaign worlds (title-screen headers)
const WORLD_NAMES = ['GREEN HORIZON', 'THE UNDERGROUND', 'THE MACHINE', 'THE STORM'];
