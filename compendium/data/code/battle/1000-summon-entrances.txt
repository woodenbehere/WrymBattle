/* ---------- v3.38: summon entrances ---------- */
// #region each summon appears in full (about 1.5 s) the first time it is called in a…
/* each summon appears in full (about 1.5 s) the first time it is called in a battle, then as a quick flash; tap to skip */
const SUMMON_ART = {};
function sumSprite(id) {
  if (SUMMON_ART[id]) return SUMMON_ART[id];
  const cv = document.createElement('canvas');
  cv.width = 110;
  cv.height = 104;
  const g = cv.getContext('2d');
  const R = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    E = (x, y, rx, ry, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, 7);
      g.fill();
    },
    P = (pts, c) => {
      g.fillStyle = c;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
    },
    L = (x1, y1, x2, y2, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    };
  const art = {
    undine() {
      P(
        [
          [42, 20],
          [68, 18],
          [78, 44],
          [86, 74],
          [76, 102],
          [34, 102],
          [24, 74],
          [32, 44],
        ],
        '#2f6fd0'
      );
      P(
        [
          [46, 22],
          [64, 22],
          [72, 46],
          [66, 70],
          [44, 70],
          [38, 46],
        ],
        '#3f86d0'
      );
      P(
        [
          [36, 66],
          [74, 66],
          [96, 104],
          [14, 104],
        ],
        '#3f86d0'
      );
      P(
        [
          [42, 74],
          [68, 74],
          [84, 104],
          [26, 104],
        ],
        '#6fb3ff'
      );
      for (let x = 16; x < 96; x += 10) E(x, 99, 6, 3, '#cfe8ff');
      E(55, 50, 11, 16, '#8ac8f8');
      E(55, 30, 9, 10, '#cfe8ff');
      R(50, 29, 2, 2, '#1a2a6a');
      R(58, 29, 2, 2, '#1a2a6a');
      R(53, 35, 4, 1, '#6a8ad8');
      L(46, 44, 30, 60, 4, '#8ac8f8');
      L(64, 44, 80, 60, 4, '#8ac8f8');
      E(29, 61, 3, 3, '#cfe8ff');
      E(81, 61, 3, 3, '#cfe8ff');
      P(
        [
          [46, 18],
          [64, 16],
          [66, 26],
          [60, 22],
          [50, 22],
          [44, 26],
        ],
        '#1f4fb0'
      );
      E(58, 46, 3, 6, '#cfe8ff');
    },
    sylph() {
      E(36, 40, 22, 12, 'rgba(157,242,154,.75)');
      E(74, 40, 22, 12, 'rgba(157,242,154,.75)');
      E(40, 58, 16, 8, 'rgba(120,220,140,.7)');
      E(70, 58, 16, 8, 'rgba(120,220,140,.7)');
      P(
        [
          [55, 44],
          [44, 84],
          [66, 84],
        ],
        '#3a8a34'
      );
      P(
        [
          [55, 48],
          [48, 80],
          [62, 80],
        ],
        '#5ab040'
      );
      E(55, 40, 6, 7, '#9df29a');
      E(55, 28, 7, 8, '#f2d0b0');
      P(
        [
          [46, 26],
          [55, 16],
          [64, 26],
          [62, 22],
          [48, 22],
        ],
        '#3a8a34'
      );
      R(51, 27, 2, 2, '#1a3a1a');
      R(57, 27, 2, 2, '#1a3a1a');
      L(50, 44, 40, 54, 2, '#f2d0b0');
      L(60, 44, 70, 54, 2, '#f2d0b0');
      R(52, 84, 2, 8, '#f2d0b0');
      R(57, 84, 2, 8, '#f2d0b0');
      for (const [x, y] of [
        [24, 70],
        [86, 30],
        [30, 24],
        [84, 74],
        [20, 48],
      ])
        R(x, y, 2, 2, '#e8ffe0');
    },
    golem() {
      R(30, 72, 18, 30, '#6a5a4a');
      R(62, 72, 18, 30, '#6a5a4a');
      R(26, 96, 24, 8, '#5a4a3a');
      R(60, 96, 24, 8, '#5a4a3a');
      R(24, 30, 62, 46, '#8a7a6a');
      R(30, 36, 22, 14, '#9a8a7a');
      R(58, 52, 20, 16, '#7a6a5a');
      R(8, 34, 18, 44, '#7a6a5a');
      R(84, 34, 18, 44, '#7a6a5a');
      E(17, 82, 11, 9, '#8a7a6a');
      E(93, 82, 11, 9, '#8a7a6a');
      E(26, 30, 12, 6, '#4aa040');
      E(84, 30, 12, 6, '#4aa040');
      R(40, 12, 30, 22, '#8a7a6a');
      R(46, 20, 6, 4, '#ffb43a');
      R(58, 20, 6, 4, '#ffb43a');
      for (const [x, y] of [
        [38, 56],
        [50, 44],
        [66, 40],
        [44, 64],
        [70, 60],
      ])
        R(x, y, 4, 2, '#ffb43a');
      R(24, 30, 62, 2, '#5a4a3a');
    },
    glacia() {
      for (const [x, y] of [
        [16, 30],
        [92, 20],
        [24, 70],
        [90, 64],
        [10, 50],
        [98, 44],
      ]) {
        P(
          [
            [x, y - 6],
            [x + 3, y],
            [x, y + 6],
            [x - 3, y],
          ],
          '#e8f8ff'
        );
      }
      P(
        [
          [55, 40],
          [26, 104],
          [84, 104],
        ],
        '#7fc8f0'
      );
      P(
        [
          [55, 44],
          [36, 104],
          [74, 104],
        ],
        '#bfefff'
      );
      P(
        [
          [40, 22],
          [70, 22],
          [78, 80],
          [32, 80],
        ],
        '#e8f8ff'
      );
      E(55, 46, 10, 14, '#bfefff');
      E(55, 28, 9, 10, '#e8f4ff');
      R(50, 27, 2, 2, '#2a4a8a');
      R(58, 27, 2, 2, '#2a4a8a');
      R(53, 33, 4, 1, '#8ab0d8');
      for (let i = 0; i < 5; i++)
        P(
          [
            [44 + i * 5, 18],
            [46 + i * 5, 8 - (i % 2 ? 0 : 4)],
            [48 + i * 5, 18],
          ],
          '#ffffff'
        );
      R(43, 17, 24, 3, '#cfefff');
      L(46, 42, 30, 54, 3, '#bfefff');
      L(64, 42, 80, 54, 3, '#bfefff');
      P(
        [
          [78, 48],
          [86, 42],
          [84, 56],
        ],
        '#ffffff'
      );
    },
    raijin() {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283 - 1.57,
          x = 55 + Math.cos(a) * 40,
          y = 44 + Math.sin(a) * 32;
        E(x, y, 7, 7, '#8a5a20');
        E(x, y, 5, 5, '#c8a040');
        E(x, y, 2, 2, '#5a3a10');
      }
      E(30, 96, 22, 9, '#3a3a5a');
      E(55, 92, 28, 11, '#4a4a6a');
      E(82, 96, 22, 9, '#3a3a5a');
      E(55, 98, 40, 6, '#2a2a44');
      R(42, 52, 26, 34, '#6a8ad8');
      E(55, 48, 16, 12, '#7a9ae8');
      R(40, 70, 30, 12, '#a83a2a');
      E(55, 30, 10, 11, '#7a9ae8');
      P(
        [
          [42, 24],
          [34, 8],
          [48, 20],
          [55, 6],
          [62, 20],
          [76, 8],
          [68, 24],
        ],
        '#ffe14a'
      );
      P(
        [
          [46, 22],
          [42, 12],
          [50, 20],
        ],
        '#ffffff'
      );
      P(
        [
          [64, 22],
          [68, 12],
          [60, 20],
        ],
        '#ffffff'
      );
      R(49, 29, 3, 2, '#fff8c4');
      R(58, 29, 3, 2, '#fff8c4');
      R(51, 35, 8, 2, '#2a2a44');
      L(42, 50, 24, 32, 5, '#6a8ad8');
      L(68, 50, 86, 32, 5, '#6a8ad8');
      L(24, 32, 16, 20, 3, '#c8a040');
      L(86, 32, 94, 20, 3, '#c8a040');
    },
    ifrit() {
      P(
        [
          [30, 30],
          [55, 4],
          [80, 30],
          [92, 20],
          [84, 48],
          [26, 48],
          [18, 20],
        ],
        '#ff7a2a'
      );
      P(
        [
          [36, 30],
          [55, 12],
          [74, 30],
        ],
        '#ffb43a'
      );
      R(26, 48, 58, 36, '#c83a1a');
      E(55, 50, 30, 14, '#d84a2a');
      R(32, 84, 16, 20, '#a82a1a');
      R(62, 84, 16, 20, '#a82a1a');
      E(55, 34, 13, 13, '#c83a1a');
      P(
        [
          [42, 26],
          [28, 6],
          [46, 22],
        ],
        '#3a2010'
      );
      P(
        [
          [68, 26],
          [82, 6],
          [64, 22],
        ],
        '#3a2010'
      );
      R(47, 32, 5, 3, '#ffe14a');
      R(59, 32, 5, 3, '#ffe14a');
      R(49, 40, 12, 3, '#3a1008');
      R(51, 40, 2, 2, '#ffffff');
      R(57, 40, 2, 2, '#ffffff');
      R(12, 50, 16, 30, '#c83a1a');
      R(82, 50, 16, 30, '#c83a1a');
      E(20, 84, 9, 8, '#a82a1a');
      E(90, 84, 9, 8, '#a82a1a');
      for (const [x, y] of [
        [36, 56],
        [66, 60],
        [50, 70],
        [40, 76],
        [70, 74],
      ])
        R(x, y, 6, 2, '#ff9a3a');
    },
    titan() {
      R(28, 70, 20, 32, '#6a4a2a');
      R(62, 70, 20, 32, '#6a4a2a');
      R(22, 26, 66, 48, '#8a6a4a');
      E(55, 30, 34, 14, '#9a7a5a');
      E(14, 70, 14, 14, '#7a5a3a');
      E(96, 70, 14, 14, '#7a5a3a');
      R(6, 30, 16, 38, '#8a6a4a');
      R(88, 30, 16, 38, '#8a6a4a');
      R(44, 8, 22, 20, '#8a6a4a');
      R(48, 16, 5, 3, '#9df29a');
      R(57, 16, 5, 3, '#9df29a');
      L(34, 40, 46, 52, 2, '#5a3a1a');
      L(64, 34, 74, 50, 2, '#5a3a1a');
      L(52, 56, 58, 70, 2, '#5a3a1a');
      L(30, 80, 38, 92, 2, '#5a3a1a');
      E(30, 30, 6, 4, '#4aa040');
      E(78, 28, 7, 4, '#4aa040');
    },
    odin() {
      E(50, 62, 30, 14, '#2a2a3a');
      E(78, 52, 9, 8, '#2a2a3a');
      P(
        [
          [80, 46],
          [96, 40],
          [98, 50],
          [86, 56],
        ],
        '#2a2a3a'
      );
      R(94, 42, 4, 2, '#ff4a4a');
      P(
        [
          [74, 44],
          [80, 32],
          [84, 46],
        ],
        '#4a4a5a'
      );
      for (let i = 0; i < 8; i++) {
        const x = 26 + i * 7;
        R(x, 70, 3, 26 + (i % 2 ? 2 : 0), '#1a1a2a');
        R(x - 1, 96 + (i % 2 ? 2 : 0), 5, 3, '#4a4a5a');
      }
      P(
        [
          [22, 58],
          [6, 64],
          [10, 74],
          [22, 66],
        ],
        '#4a4a5a'
      );
      P(
        [
          [38, 34],
          [18, 30],
          [10, 60],
          [30, 56],
        ],
        '#a82a3a'
      );
      R(36, 28, 22, 26, '#c8c8d8');
      R(38, 30, 18, 6, '#e8e8f0');
      E(47, 22, 8, 8, '#c8c8d8');
      R(42, 21, 10, 3, '#2a2a3a');
      P(
        [
          [40, 16],
          [34, 6],
          [44, 14],
        ],
        '#e8e8f0'
      );
      P(
        [
          [54, 16],
          [60, 6],
          [50, 14],
        ],
        '#e8e8f0'
      );
      L(56, 34, 74, 14, 3, '#c8c8d8');
      L(74, 14, 90, 2, 4, '#ffffff');
      L(74, 12, 80, 6, 2, '#c8a040');
      R(38, 48, 18, 10, '#a8a8b8');
    },
    phoenix() {
      P(
        [
          [55, 46],
          [4, 10],
          [18, 30],
          [2, 34],
          [24, 48],
          [10, 56],
          [40, 58],
        ],
        '#d8283a'
      );
      P(
        [
          [55, 46],
          [106, 10],
          [92, 30],
          [108, 34],
          [86, 48],
          [100, 56],
          [70, 58],
        ],
        '#d8283a'
      );
      P(
        [
          [55, 48],
          [14, 22],
          [30, 40],
          [22, 46],
          [44, 56],
        ],
        '#ff7a2a'
      );
      P(
        [
          [55, 48],
          [96, 22],
          [80, 40],
          [88, 46],
          [66, 56],
        ],
        '#ff7a2a'
      );
      P(
        [
          [55, 50],
          [28, 34],
          [46, 54],
        ],
        '#ffb43a'
      );
      P(
        [
          [55, 50],
          [82, 34],
          [64, 54],
        ],
        '#ffb43a'
      );
      P(
        [
          [50, 64],
          [40, 104],
          [55, 92],
          [70, 104],
          [60, 64],
        ],
        '#ff7a2a'
      );
      P(
        [
          [53, 66],
          [48, 100],
          [55, 90],
          [62, 100],
          [57, 66],
        ],
        '#ffe14a'
      );
      E(55, 52, 9, 14, '#ff9a3a');
      E(55, 34, 7, 7, '#ffb43a');
      P(
        [
          [58, 32],
          [70, 36],
          [58, 38],
        ],
        '#ffe14a'
      );
      R(54, 32, 2, 2, '#3a1008');
      P(
        [
          [52, 28],
          [46, 14],
          [56, 26],
          [58, 12],
          [60, 28],
        ],
        '#ffe14a'
      );
    },
    bahamut() {
      P(
        [
          [55, 40],
          [2, 4],
          [10, 30],
          [0, 40],
          [18, 46],
          [8, 60],
          [40, 58],
        ],
        '#4a2a7a'
      );
      P(
        [
          [55, 40],
          [108, 4],
          [100, 30],
          [110, 40],
          [92, 46],
          [102, 60],
          [70, 58],
        ],
        '#4a2a7a'
      );
      P(
        [
          [55, 42],
          [12, 14],
          [26, 40],
          [44, 52],
        ],
        '#6a3aa0'
      );
      P(
        [
          [55, 42],
          [98, 14],
          [84, 40],
          [66, 52],
        ],
        '#6a3aa0'
      );
      L(55, 40, 12, 14, 2, '#2a1a4a');
      L(55, 40, 98, 14, 2, '#2a1a4a');
      R(38, 44, 34, 40, '#4a2a7a');
      E(55, 56, 12, 16, '#b48cff');
      E(55, 56, 6, 9, '#f0e0ff');
      R(34, 82, 14, 22, '#3a1a6a');
      R(62, 82, 14, 22, '#3a1a6a');
      P(
        [
          [44, 104],
          [34, 104],
          [38, 98],
        ],
        '#e8e8f0'
      );
      P(
        [
          [76, 104],
          [66, 104],
          [70, 98],
        ],
        '#e8e8f0'
      );
      P(
        [
          [44, 30],
          [66, 30],
          [70, 44],
          [40, 44],
        ],
        '#4a2a7a'
      );
      P(
        [
          [46, 32],
          [55, 14],
          [64, 32],
        ],
        '#5a3a8a'
      );
      P(
        [
          [46, 24],
          [36, 8],
          [50, 22],
        ],
        '#e8e8f0'
      );
      P(
        [
          [64, 24],
          [74, 8],
          [60, 22],
        ],
        '#e8e8f0'
      );
      R(48, 24, 4, 3, '#ffe14a');
      R(58, 24, 4, 3, '#ffe14a');
      E(55, 40, 6, 3, '#f0e0ff');
      E(55, 40, 3, 2, '#ffffff');
      P(
        [
          [38, 84],
          [20, 100],
          [30, 104],
          [44, 92],
        ],
        '#4a2a7a'
      );
    },
    alexander() {
      E(55, 52, 52, 40, 'rgba(255,243,196,.25)');
      R(14, 30, 18, 62, '#d8d8e0');
      R(78, 30, 18, 62, '#d8d8e0');
      R(30, 40, 50, 56, '#e8e8f0');
      R(42, 14, 26, 30, '#e8e8f0');
      for (const x of [14, 20, 26, 78, 84, 90]) R(x, 26, 4, 4, '#d8d8e0');
      for (const x of [42, 48, 54, 60, 66]) R(x, 10, 3, 4, '#e8e8f0');
      for (const x of [30, 38, 46, 54, 62, 70, 76]) R(x, 36, 4, 4, '#e8e8f0');
      R(46, 70, 18, 26, '#3a2a1a');
      E(55, 70, 9, 6, '#3a2a1a');
      R(54, 70, 2, 26, '#5a4a3a');
      for (const [x, y] of [
        [20, 44],
        [20, 62],
        [84, 44],
        [84, 62],
        [50, 22],
        [58, 22],
        [36, 52],
        [70, 52],
      ])
        R(x, y, 4, 6, '#ffe14a');
      R(22, 92, 20, 12, '#a8a8b8');
      R(68, 92, 20, 12, '#a8a8b8');
      R(52, 0, 6, 12, '#fff3c4');
      R(48, 4, 14, 4, '#fff3c4');
    },
    leviathan() {
      const pts = [];
      for (let t = 0; t <= 1; t += 0.04) {
        pts.push([16 + t * 60 + Math.sin(t * 9) * 10, 100 - t * 66 + Math.cos(t * 6) * 8]);
      }
      pts.forEach(([x, y], i) => {
        const r = 12 - i * 0.18;
        E(x, y, r, r, '#2a6ab0');
      });
      pts.forEach(([x, y], i) => {
        const r = 6 - i * 0.1;
        if (i % 2) E(x + 2, y + 3, r, r * 0.6, '#8ac8f8');
      });
      pts.forEach(([x, y], i) => {
        if (i % 3 === 0 && i < 22)
          P(
            [
              [x - 3, y - 10],
              [x, y - 20 + (i % 2) * 2],
              [x + 4, y - 10],
            ],
            '#3fd0c0'
          );
      });
      const [hx, hy] = pts[pts.length - 1];
      E(hx, hy, 14, 10, '#2a6ab0');
      P(
        [
          [hx - 4, hy - 8],
          [hx - 14, hy - 26],
          [hx + 2, hy - 10],
          [hx + 4, hy - 28],
          [hx + 10, hy - 8],
        ],
        '#3fd0c0'
      );
      P(
        [
          [hx + 8, hy],
          [hx + 24, hy + 2],
          [hx + 8, hy + 8],
        ],
        '#2a6ab0'
      );
      P(
        [
          [hx + 8, hy + 5],
          [hx + 22, hy + 6],
          [hx + 8, hy + 9],
        ],
        '#1a3a6a'
      );
      R(hx + 2, hy - 4, 4, 3, '#ffe14a');
      for (let x = 4; x < 100; x += 12) E(x, 101, 8, 3, '#cfe8ff');
    },
  };
  if (art[id]) art[id]();
  const im = g.getImageData(0, 0, 110, 104),
    d = im.data;
  for (let i = 3; i < d.length; i += 4)
    d[i] = d[i] < 90 ? 0 : d[i] < 200 && id !== 'sylph' && id !== 'alexander' ? 255 : d[i];
  g.putImageData(im, 0, 0);
  return (SUMMON_ART[id] = cv);
}
const SUMMON_FX = {
  undine: ['rise', '#6fb3ff', 0],
  sylph: ['flutter', '#9df29a', 1],
  golem: ['drop', '#c9a074', 1],
  glacia: ['form', '#bfefff', 0],
  raijin: ['flash', '#ffe14a', 0],
  ifrit: ['rise', '#ff7a2a', 0],
  titan: ['rise', '#c9a074', 0],
  odin: ['gallop', '#c8c8d8', 0],
  phoenix: ['swoop', '#ff7a2a', 1],
  bahamut: ['swoop', '#b48cff', 0],
  alexander: ['rise', '#fff3c4', 0],
  leviathan: ['rise', '#3f86d0', 0],
};
let sumNext = null,
  sumSkip = null;
function summonShow(id) {
  const F = SUMMON_FX[id];
  if (!F) return Promise.resolve();
  const seen = S.sumSeen || (S.sumSeen = {}),
    quick = !!seen[id];
  seen[id] = true;
  const [mode, col, party] = F,
    spr = sumSprite(id),
    dur = quick ? 450 : 1500,
    cx = party ? 184 : 84,
    base = 132;
  let done = false;
  return new Promise(res => {
    const finish = () => {
      if (done) return;
      done = true;
      sumSkip = null;
      res();
    };
    sumSkip = finish;
    addFx(dur, (c, p) => {
      if (done) return;
      const env = quick ? Math.sin(p * Math.PI) : p < 0.15 ? p / 0.15 : p > 0.85 ? (1 - p) / 0.15 : 1;
      c.save();
      c.globalAlpha = 0.5 * env;
      c.fillStyle = '#05030a';
      c.fillRect(0, 0, 256, 144);
      c.globalAlpha = 0.35 * env;
      const gr = c.createRadialGradient(cx, base - 48, 4, cx, base - 48, 80);
      gr.addColorStop(0, col);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr;
      c.fillRect(0, 0, 256, 144);
      let x = cx - 55,
        y = base - 104,
        a = env,
        clip = null;
      const e = quick ? 1 : Math.min(1, p / 0.35),
        ease = 1 - Math.pow(1 - e, 3),
        bob = Math.sin(p * 14) * 1.2;
      if (!quick) {
        if (mode === 'rise') {
          y += (1 - ease) * 104;
          clip = base;
        } else if (mode === 'drop') {
          y -= (1 - ease * ease) * 150;
          if (e >= 1 && p < 0.42) y += Math.sin((p - 0.35) * 90) * 2;
        } else if (mode === 'flutter') {
          x += (1 - ease) * 70 + Math.sin(p * 20) * 3;
          y -= (1 - ease) * 40;
        } else if (mode === 'gallop') {
          x -= (1 - ease) * 170;
          y += Math.abs(Math.sin(p * 30)) * 2 * (1 - ease);
        } else if (mode === 'swoop') {
          x += (1 - ease) * 90;
          y -= (1 - ease) * 110;
        } else if (mode === 'form') {
          a = env * ease;
        } else if (mode === 'flash' && p < 0.12) {
          c.globalAlpha = 1 - p / 0.12;
          c.fillStyle = '#ffffff';
          c.fillRect(0, 0, 256, 144);
        }
      }
      if (e >= 1) y += bob;
      c.globalAlpha = Math.max(0, Math.min(1, a)) * (id === 'undine' || id === 'sylph' ? 0.88 : 1);
      if (clip != null) {
        c.beginPath();
        c.rect(0, 0, 256, clip);
        c.clip();
      }
      c.imageSmoothingEnabled = false;
      c.drawImage(spr, Math.round(x), Math.round(y), 110, 104);
      c.restore();
      if (mode === 'form' && !quick && p < 0.5 && Math.random() < 0.6)
        part(cx + rnd(-40, 40), base - rnd(10, 90), { vy: rnd(10, 30), life: 0.5, c: '#e8f8ff', s: 1 });
      if (mode === 'rise' && !quick && p < 0.4 && Math.random() < 0.7)
        part(cx + rnd(-40, 40), base - 2, { vy: rnd(-40, -10), vx: rnd(-20, 20), life: 0.5, c: col, s: 2 });
      if (p > 0.85 && !quick && Math.random() < 0.5)
        part(cx + rnd(-30, 30), base - rnd(20, 90), { vy: rnd(-20, -5), life: 0.4, c: col, s: 1 });
    }).then(finish);
  });
}
{
  const dh2 = doHero;
  doHero = async function (h, kind, id, tg) {
    sumNext = kind === 'limit' && h.key === 'summoner' ? 'leviathan' : kind === 'skill' && SUMMON_FX[id] ? id : null;
    return dh2.apply(this, arguments);
  };
}
{
  const si = summonIntro;
  summonIntro = async function (col) {
    const id = sumNext;
    sumNext = null;
    await si(col);
    if (id && S.scene === 'battle') await summonShow(id);
  };
}
hook(
  'startBattle',
  'v3.38: each summon appears in full (about 1.5 s) the…',
  sb =>
    function (...a) {
      S.sumSeen = {};
      for (const h of S.heroes) {
        h.mx = h.my = 0;
      }
      return sb.apply(this, a);
    }
);
hook(
  'setUI',
  'v3.38: each summon appears in full (about 1.5 s) the…',
  su2 =>
    function (on) {
      if (!on && S)
        for (const h of S.heroes) {
          h.mx = h.my = 0;
        }
      return su2(on);
    }
);
addEventListener(
  'pointerdown',
  e => {
    if (sumSkip && S.scene === 'battle' && !e.target.closest('.sheet')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      sumSkip();
    }
  },
  true
);
// #endregion
