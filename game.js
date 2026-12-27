(() => {
  var __defProp = Object.defineProperty;
  var __export = (target2, all) => {
    for (var name in all)
      __defProp(target2, name, { get: all[name], enumerable: true });
  };

  // pixelfx/core/math.js
  var TAU = Math.PI * 2;
  var clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  var lerp = (a, b, t2) => a + (b - a) * t2;
  var seg = (t2, t0, t1) => clamp((t2 - t0) / (t1 - t0));
  var smooth = (e0, e1, x) => {
    const t2 = seg(x, e0, e1);
    return t2 * t2 * (3 - 2 * t2);
  };
  var ease = {
    linear: (t2) => t2,
    inQuad: (t2) => t2 * t2,
    outQuad: (t2) => 1 - (1 - t2) * (1 - t2),
    inOutQuad: (t2) => t2 < 0.5 ? 2 * t2 * t2 : 1 - Math.pow(-2 * t2 + 2, 2) / 2,
    inCubic: (t2) => t2 * t2 * t2,
    outCubic: (t2) => 1 - Math.pow(1 - t2, 3),
    inOutCubic: (t2) => t2 < 0.5 ? 4 * t2 * t2 * t2 : 1 - Math.pow(-2 * t2 + 2, 3) / 2,
    inQuart: (t2) => t2 * t2 * t2 * t2,
    outQuart: (t2) => 1 - Math.pow(1 - t2, 4),
    inExpo: (t2) => t2 <= 0 ? 0 : Math.pow(2, 10 * t2 - 10),
    outExpo: (t2) => t2 >= 1 ? 1 : 1 - Math.pow(2, -10 * t2),
    inSine: (t2) => 1 - Math.cos(t2 * Math.PI / 2),
    outSine: (t2) => Math.sin(t2 * Math.PI / 2),
    inOutSine: (t2) => -(Math.cos(Math.PI * t2) - 1) / 2,
    inBack: (t2, s = 1.70158) => t2 <= 0 ? 0 : t2 >= 1 ? 1 : (s + 1) * t2 * t2 * t2 - s * t2 * t2,
    outBack: (t2, s = 1.70158) => t2 <= 0 ? 0 : t2 >= 1 ? 1 : 1 + (s + 1) * Math.pow(t2 - 1, 3) + s * Math.pow(t2 - 1, 2),
    outElastic: (t2) => t2 <= 0 ? 0 : t2 >= 1 ? 1 : Math.pow(2, -10 * t2) * Math.sin((t2 * 10 - 0.75) * (2 * Math.PI / 3)) + 1,
    outBounce: (t2) => {
      const n = 7.5625, d = 2.75;
      if (t2 < 1 / d) return n * t2 * t2;
      if (t2 < 2 / d) return n * (t2 -= 1.5 / d) * t2 + 0.75;
      if (t2 < 2.5 / d) return n * (t2 -= 2.25 / d) * t2 + 0.9375;
      return n * (t2 -= 2.625 / d) * t2 + 0.984375;
    }
  };
  function hash(...ns) {
    let h = 2654435769;
    for (const n of ns) {
      h = Math.imul(h ^ (n | 0), 2246822507);
      h ^= h >>> 13;
      h = Math.imul(h, 3266489909);
      h ^= h >>> 16;
    }
    return h >>> 0;
  }
  var rand = (...ns) => hash(...ns) / 4294967296;
  var Rng = class {
    constructor(seed2 = 1) {
      this.s = seed2 >>> 0 || 1;
    }
    next() {
      let t2 = this.s = this.s + 1831565813 >>> 0;
      t2 = Math.imul(t2 ^ t2 >>> 15, t2 | 1);
      t2 ^= t2 + Math.imul(t2 ^ t2 >>> 7, t2 | 61);
      return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296;
    }
    range(a, b) {
      return a + (b - a) * this.next();
    }
    int(a, b) {
      return Math.floor(this.range(a, b + 1));
    }
    chance(p) {
      return this.next() < p;
    }
    sign() {
      return this.next() < 0.5 ? -1 : 1;
    }
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    }
    /** Roughly normal, mean 0, sd 1. */
    gauss() {
      return (this.next() + this.next() + this.next() + this.next() - 2) * 1.732;
    }
  };
  var rng = (...ns) => new Rng(hash(...ns));
  function noise(x, seed2 = 0) {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return lerp(rand(i, seed2), rand(i + 1, seed2), u) * 2 - 1;
  }

  // pixelfx/core/color.js
  var rgb = (r, g, b) => 255 << 24 | (b & 255) << 16 | (g & 255) << 8 | r & 255;
  var red = (c) => c & 255;
  var green = (c) => c >>> 8 & 255;
  var blue = (c) => c >>> 16 & 255;
  function hex(h) {
    if (typeof h === "number") return h;
    let s = h.replace("#", "");
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    const v = parseInt(s.slice(0, 6), 16);
    return rgb(v >> 16 & 255, v >> 8 & 255, v & 255);
  }
  var toHex = (c) => "#" + [red(c), green(c), blue(c)].map((v) => v.toString(16).padStart(2, "0")).join("");
  var scale = (c, k) => rgb(Math.min(255, red(c) * k), Math.min(255, green(c) * k), Math.min(255, blue(c) * k));
  var ramp = (list) => list.map(hex);
  function fit(r, n) {
    r = r.map(hex);
    if (r.length === n) return r;
    return Array.from({ length: n }, (_, i) => r[Math.round(i * (r.length - 1) / Math.max(1, n - 1))]);
  }
  var PAL = {
    fire: ["#1f0b10", "#4a1118", "#8c1d1c", "#cc3a1a", "#f2701f", "#ffae35", "#ffe27a", "#fff8d6"],
    ember: ["#1a0a0e", "#3d1012", "#701a14", "#a8301a", "#e0561e", "#ff8a2a", "#ffc46a"],
    lava: ["#14060a", "#380a10", "#6e1210", "#ac2410", "#e8501a", "#ff8c2a", "#ffd25a"],
    smoke: ["#0e0c12", "#1d1a22", "#2e2a35", "#433e4b", "#5c5664", "#7b7484", "#a39cab"],
    dust: ["#1c1610", "#33281c", "#4f3f2c", "#6e5a40", "#927a58", "#b89f78", "#dcc8a2"],
    ice: ["#0c1430", "#162c5c", "#1f4f94", "#2f7fcc", "#58b4ec", "#9bdcff", "#d8f4ff", "#ffffff"],
    water: ["#081830", "#0e2e5a", "#14508c", "#1c76bc", "#36a2e0", "#78ccf4", "#c4ecff", "#ffffff"],
    electric: ["#0a0f2e", "#172a78", "#2550d0", "#3f8cff", "#7cc8ff", "#c8f0ff", "#ffffff"],
    volt: ["#24160a", "#5e3a0c", "#a8680f", "#e8a218", "#ffd23c", "#fff08a", "#ffffff"],
    poison: ["#0d1a0c", "#173a14", "#265e18", "#3f8a1e", "#6cb82a", "#a8e04a", "#e0ff8a"],
    holy: ["#2a1c08", "#5a3e10", "#9a6c18", "#d8a428", "#ffd84a", "#fff09a", "#fffbe6", "#ffffff"],
    heal: ["#08201a", "#0f3f2c", "#17663e", "#24924e", "#3ec466", "#7ee88a", "#c8ffc4", "#ffffff"],
    arcane: ["#140a26", "#2b1252", "#481c88", "#6b2cc0", "#9a48ec", "#c684ff", "#ecc8ff", "#ffffff"],
    shadow: ["#050308", "#0f0a18", "#1c1230", "#2c1a4a", "#432468", "#5e3290", "#8048b8", "#a970e0"],
    blood: ["#14040a", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a"],
    earth: ["#140e0a", "#2a1e14", "#47321e", "#69492a", "#8e6638", "#b88a52", "#dcb47c"],
    stone: ["#0e0e12", "#1c1c24", "#2c2c38", "#42424f", "#5c5c6b", "#7d7d8c", "#a4a4b2", "#d0d0da"],
    gold: ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"],
    leaf: ["#0c1a0e", "#163418", "#225224", "#357530", "#4f9a3a", "#7cc048", "#b4e070", "#e4ffb0"],
    wood: ["#160c06", "#2e1a0c", "#4a2c14", "#6a421e", "#8e5c2c", "#b47c40", "#d8a464"],
    metal: ["#0c0e14", "#1c2230", "#2e3648", "#4a5468", "#6e7a90", "#9aa6ba", "#d0d8e6", "#ffffff"],
    bone: ["#1a1814", "#3a352c", "#5e5648", "#8a806c", "#b8ad96", "#e4dcc8", "#fffaf0"],
    neon: ["#1a0516", "#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"],
    cyber: ["#041418", "#08303a", "#0c5260", "#108088", "#18b4b0", "#4ce8d8", "#b4fff0", "#ffffff"],
    matrix: ["#020a04", "#05200c", "#0a3c16", "#106624", "#1a9a34", "#3cd650", "#a4ffa8", "#e8ffe8"],
    candy: ["#ff4a5a", "#ff9a2a", "#ffe03c", "#5ad84a", "#3cc8ff", "#7a6cff", "#f53cd1"],
    night: ["#07060d", "#0c0a18", "#131026", "#1b1734", "#241f44", "#2f2956"]
  };
  var RAMP = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, ramp(v)]));
  var WHITE = hex("#ffffff");
  var BLACK = hex("#000000");
  var INK = hex("#0b0a10");
  var PATCH = hex("#f53cd1");

  // pixelfx/core/particles.js
  function cycle(t2, period, count, seed2, life, fn) {
    for (let i = 0; i < count; i++) {
      const g = rng(seed2, i, 911);
      const born = g.next() * period;
      const L = typeof life === "function" ? life(g) : life;
      let age = ((t2 - born) % period + period) % period;
      for (; age < L; age += period) fn(age, L, rng(seed2, i), i);
    }
  }

  // pixelfx/core/sim.js
  var HOT = ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"].map(hex);
  var FIRE_RAMP = ["#ffffff", "#fff3a6", "#ffe26b", "#ffc23d", "#ff8a2a", "#f2561d", "#c9281f", "#8a1f17", "#4a1712"].map(hex);
  var SMOKE_RAMP = ["#7b6f72", "#5d5660", "#433d48", "#2b2630", "#1a171e"].map(hex);
  var P = { SPARK: 0, MOTE: 1, STREAK: 2, FLAKE: 3, VAPOUR: 4, DUST: 5, STAR: 6, EMBER: 7, SMOKE: 8, FIRE: 9, BRAND: 10, GRIT: 11 };
  var SOFT = /* @__PURE__ */ new Set([P.VAPOUR, P.DUST, P.SMOKE]);
  var Lights = class {
    constructor() {
      this.list = [];
    }
    add(x, y, r, color, k, life) {
      this.list.push({ x, y, r, color: hex(color), k, life, max: life });
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) if ((this.list[i].life -= dt) <= 0) this.list.splice(i, 1);
    }
    draw(p) {
      for (const l of this.list) {
        const k = l.life / l.max;
        p.glow(l.x, l.y, l.r * (0.55 + 0.45 * k), l.color, l.k * k * k);
      }
    }
  };

  // pixelfx/core/font.js
  var MINI = {
    A: ".#.|#.#|###|#.#|#.#",
    B: "##.|#.#|##.|#.#|##.",
    C: ".##|#..|#..|#..|.##",
    D: "##.|#.#|#.#|#.#|##.",
    E: "###|#..|##.|#..|###",
    F: "###|#..|##.|#..|#..",
    G: ".##|#..|#.#|#.#|.##",
    H: "#.#|#.#|###|#.#|#.#",
    I: "###|.#.|.#.|.#.|###",
    J: "..#|..#|..#|#.#|.#.",
    K: "#.#|#.#|##.|#.#|#.#",
    L: "#..|#..|#..|#..|###",
    M: "#.#|###|###|#.#|#.#",
    N: "##.|#.#|#.#|#.#|#.#",
    O: ".#.|#.#|#.#|#.#|.#.",
    P: "##.|#.#|##.|#..|#..",
    Q: ".#.|#.#|#.#|##.|.##",
    R: "##.|#.#|##.|#.#|#.#",
    S: ".##|#..|.#.|..#|##.",
    T: "###|.#.|.#.|.#.|.#.",
    U: "#.#|#.#|#.#|#.#|###",
    V: "#.#|#.#|#.#|#.#|.#.",
    W: "#.#|#.#|###|###|#.#",
    X: "#.#|#.#|.#.|#.#|#.#",
    Y: "#.#|#.#|.#.|.#.|.#.",
    Z: "###|..#|.#.|#..|###",
    0: "###|#.#|#.#|#.#|###",
    1: ".#.|##.|.#.|.#.|###",
    2: "##.|..#|.#.|#..|###",
    3: "##.|..#|.#.|..#|##.",
    4: "#.#|#.#|###|..#|..#",
    5: "###|#..|##.|..#|##.",
    6: ".##|#..|###|#.#|###",
    7: "###|..#|.#.|.#.|.#.",
    8: "###|#.#|###|#.#|###",
    9: "###|#.#|###|..#|##.",
    "+": "...|.#.|###|.#.|...",
    "-": "...|...|###|...|...",
    "!": "#|#|#|.|#",
    "?": "##.|..#|.#.|...|.#.",
    ".": ".|.|.|.|#",
    ",": "..|..|..|.#|#.",
    ":": ".|#|.|#|.",
    "/": "..#|..#|.#.|#..|#..",
    "%": "#.#|..#|.#.|#..|#.#",
    x: "...|#.#|.#.|#.#|...",
    "*": "#.#|.#.|#.#|...|...",
    "'": "#|#|.|.|.",
    "(": ".#|#.|#.|#.|.#",
    ")": "#.|.#|.#|.#|#.",
    "<": "..#|.#.|#..|.#.|..#",
    ">": "#..|.#.|..#|.#.|#..",
    "=": "...|###|...|###|...",
    _: "...|...|...|...|###",
    "#": "#.#|###|#.#|###|#.#"
  };
  var BIG = {
    A: ".###.|#...#|#...#|#####|#...#|#...#|#...#",
    B: "####.|#...#|#...#|####.|#...#|#...#|####.",
    C: ".###.|#...#|#....|#....|#....|#...#|.###.",
    D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
    E: "#####|#....|#....|####.|#....|#....|#####",
    F: "#####|#....|#....|####.|#....|#....|#....",
    G: ".###.|#...#|#....|#.###|#...#|#...#|.####",
    H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
    I: "###|.#.|.#.|.#.|.#.|.#.|###",
    J: "..###|...#.|...#.|...#.|...#.|#..#.|.##..",
    K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#",
    L: "#....|#....|#....|#....|#....|#....|#####",
    M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",
    N: "#...#|#...#|##..#|#.#.#|#..##|#...#|#...#",
    O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.",
    P: "####.|#...#|#...#|####.|#....|#....|#....",
    Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#",
    R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
    S: ".####|#....|#....|.###.|....#|....#|####.",
    T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
    U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.",
    V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
    W: "#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.",
    X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
    Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..",
    Z: "#####|....#|...#.|..#..|.#...|#....|#####",
    0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.",
    1: ".#.|##.|.#.|.#.|.#.|.#.|###",
    2: ".###.|#...#|....#|...#.|..#..|.#...|#####",
    3: "#####|...#.|..#..|...#.|....#|#...#|.###.",
    4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.",
    5: "#####|#....|####.|....#|....#|#...#|.###.",
    6: "..##.|.#...|#....|####.|#...#|#...#|.###.",
    7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
    8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.",
    9: ".###.|#...#|#...#|.####|....#|...#.|.##..",
    "!": "#|#|#|#|#|.|#",
    "?": ".###.|#...#|....#|...#.|..#..|.....|..#..",
    "+": ".....|..#..|..#..|#####|..#..|..#..|.....",
    "-": "....|....|....|####|....|....|....",
    ".": ".|.|.|.|.|.|#",
    ",": "..|..|..|..|..|.#|#.",
    ":": ".|.|#|.|.|#|.",
    "/": "....#|....#|...#.|..#..|.#...|#....|#....",
    "%": "##...|##..#|...#.|..#..|.#...|#..##|...##",
    x: ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#",
    "*": ".....|..#..|#.#.#|.###.|#.#.#|..#..|.....",
    "'": "#|#|.|.|.|.|.",
    "<": "...#|..#.|.#..|#...|.#..|..#.|...#",
    ">": "#...|.#..|..#.|...#|..#.|.#..|#...",
    "=": "....|....|####|....|####|....|....",
    "(": "..#|.#.|#..|#..|#..|.#.|..#",
    ")": "#..|.#.|..#|..#|..#|.#.|#..",
    "#": ".#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#."
  };
  function build(table, h) {
    const out = {};
    for (const [ch, src] of Object.entries(table)) {
      const rows = src.split("|");
      out[ch] = { w: rows[0].length, rows: rows.map((r) => [...r].map((c) => c === "#")) };
      if (rows.length !== h) throw new Error(`glyph ${ch} has ${rows.length} rows, expected ${h}`);
    }
    return out;
  }
  var FONTS = {
    mini: { h: 5, space: 2, gap: 1, glyphs: build(MINI, 5) },
    big: { h: 7, space: 3, gap: 1, glyphs: build(BIG, 7) }
  };
  function textWidth(str, font = "mini") {
    const F2 = FONTS[font];
    let w = 0;
    for (const ch of String(str)) {
      const g = F2.glyphs[ch] ?? F2.glyphs[ch.toUpperCase()];
      w += (g ? g.w : F2.space) + F2.gap;
    }
    return Math.max(0, w - F2.gap);
  }
  function rasterText(str, font, plot2) {
    const F2 = FONTS[font];
    let x = 0;
    for (const ch of String(str)) {
      const g = F2.glyphs[ch] ?? F2.glyphs[ch.toUpperCase()];
      if (!g) {
        x += F2.space + F2.gap;
        continue;
      }
      for (let r = 0; r < F2.h; r++) for (let c = 0; c < g.w; c++) if (g.rows[r][c]) plot2(x + c, r);
      x += g.w + F2.gap;
    }
  }

  // pixelfx/core/painter.js
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  var OUT = { c: 0, a: 1, l: 0, k: 0 };
  var sprites = /* @__PURE__ */ new WeakMap();
  var call = (v, ...args) => typeof v === "function" ? v(...args) : v;
  var Painter = class {
    constructor(frame2) {
      this.frame = frame2;
      this.reset();
    }
    /** Re-read the frame and clear placement, fade and light strength. */
    reset() {
      const f = this.frame;
      this.w = f.w;
      this.h = f.h;
      this.ox = f.ox | 0;
      this.oy = f.oy | 0;
      this.C = f.color;
      this.L = f.light;
      this.tx = 0;
      this.ty = 0;
      this.fx = 1;
      this.cs = 1;
      this.sn = 0;
      this.fade = 1;
      this.lightK = 1;
      this.layer = "front";
      return this;
    }
    /** Put the effect's origin at (x, y) in frame space, mirrored if flip, rotated by angle (radians). */
    place(x, y, flip = false, angle = 0) {
      this.tx = x;
      this.ty = y;
      this.fx = flip ? -1 : 1;
      this.cs = Math.cos(angle);
      this.sn = Math.sin(angle);
      return this;
    }
    // ---- transforms: local (effect) space <-> screen (frame) space
    toX(x, y) {
      return this.tx + x * this.fx * this.cs - y * this.sn;
    }
    toY(x, y) {
      return this.ty + x * this.fx * this.sn + y * this.cs;
    }
    fromX(sx, sy) {
      const dx = sx - this.tx, dy = sy - this.ty;
      return (dx * this.cs + dy * this.sn) * this.fx;
    }
    fromY(sx, sy) {
      const dx = sx - this.tx, dy = sy - this.ty;
      return -dx * this.sn + dy * this.cs;
    }
    // the screen pixel of the local pixel cell holding (x, y): mirrors and rotations land on whole cells
    cellX(x, y) {
      return Math.floor(this.toX(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
    }
    cellY(x, y) {
      return Math.floor(this.toY(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
    }
    // ---- raw writes, screen space, whole pixels. Color 0 means "nothing": it never erases what's there.
    put(sx, sy, c, a = 1) {
      if (!c) return;
      a *= this.fade;
      if (a < 1 && a <= BAYER[(sy & 3) << 2 | sx & 3]) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      this.C[y * this.w + x] = c;
    }
    add(sx, sy, c, k = 1) {
      k *= this.fade * this.lightK;
      if (k <= 4e-3) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = y * this.w + x, d = this.L[i];
      const r = Math.min(255, (d & 255) + (c & 255) * k) | 0;
      const g = Math.min(255, (d >>> 8 & 255) + (c >>> 8 & 255) * k) | 0;
      const b = Math.min(255, (d >>> 16 & 255) + (c >>> 16 & 255) * k) | 0;
      this.L[i] = 255 << 24 | b << 16 | g << 8 | r;
    }
    /**
     * Blend a color over what's there at alpha a (0..1), keeping the result's own alpha: soft smoke, vapour and
     * mist. Use dithered dot() for hard pixel fades and blend() for translucent volumes.
     */
    blendPx(sx, sy, c, a) {
      a *= this.fade;
      if (!c || a <= 4e-3) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = y * this.w + x, d = this.C[i], da = (d >>> 24) / 255, oa = a + da * (1 - a), k = a / oa;
      const ch = (s) => (c >>> s & 255) * k + (d >>> s & 255) * (1 - k) & 255;
      this.C[i] = (oa * 255 & 255) << 24 | ch(16) << 16 | ch(8) << 8 | ch(0);
    }
    /** Translucent pixel at a local point. */
    blend(x, y, c, a) {
      this.blendPx(this.cellX(x, y), this.cellY(x, y), c, a);
    }
    /** A translucent disc: puffs of smoke, vapour, dust. c and a may be functions of (d: 0 center..1 rim, angle). */
    disc(cx2, cy, r, c, a) {
      if (r < 0.5) return this.blend(cx2, cy, call(c, 0, 0), call(a, 0, 0));
      this.each(cx2 - r, cy - r, cx2 + r, cy + r, (x, y, sx, sy) => {
        const dx = x - cx2, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r) return;
        const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
        this.blendPx(sx, sy, call(c, d, ang), call(a, d, ang));
      });
    }
    /** Read back the color under a local point (0 if empty). */
    get(x, y) {
      const sx = this.cellX(x, y) - this.ox, sy = this.cellY(x, y) - this.oy;
      return sx < 0 || sy < 0 || sx >= this.w || sy >= this.h ? 0 : this.C[sy * this.w + sx];
    }
    // ---- pixels
    /** One opaque pixel. */
    px(x, y, c) {
      this.put(this.cellX(x, y), this.cellY(x, y), c, 1);
    }
    /** One pixel at alpha a (0..1), faded by ordered dither. */
    dot(x, y, c, a = 1) {
      if (a > 0) this.put(this.cellX(x, y), this.cellY(x, y), c, a);
    }
    /** Add light to one pixel. */
    light(x, y, c, k = 1) {
      this.add(this.cellX(x, y), this.cellY(x, y), c, k);
    }
    /**
     * Visit every screen pixel whose center falls in the local box [x0, x1] x [y0, y1], with that center in
     * local space: fn(lx, ly, sx, sy). The basis of every filled shape, so shapes mirror and rotate exactly.
     */
    each(x0, y0, x1, y1, fn) {
      let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity;
      for (let k = 0; k < 4; k++) {
        const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, sx = this.toX(x, y), sy = this.toY(x, y);
        if (sx < ax) ax = sx;
        if (sx > bx) bx = sx;
        if (sy < ay) ay = sy;
        if (sy > by) by = sy;
      }
      const sx0 = Math.max(Math.floor(ax), this.ox), sx1 = Math.min(Math.ceil(bx), this.ox + this.w - 1);
      const sy0 = Math.max(Math.floor(ay), this.oy), sy1 = Math.min(Math.ceil(by), this.oy + this.h - 1);
      for (let sy = sy0; sy <= sy1; sy++)
        for (let sx = sx0; sx <= sx1; sx++) {
          const cx2 = sx + 0.5, cy = sy + 0.5;
          fn(this.fromX(cx2, cy), this.fromY(cx2, cy), sx, sy);
        }
    }
    /**
     * A pixel shader over a local box. fn(x, y, out) returns a color, or sets out.c (color), out.a (alpha),
     * out.l (light color, defaults to out.c) and out.k (light amount). Return nothing to leave the pixel alone.
     */
    shade(x0, y0, x1, y1, fn) {
      const o = OUT;
      this.each(x0, y0, x1, y1, (lx2, ly, sx, sy) => {
        o.c = 0;
        o.a = 1;
        o.l = 0;
        o.k = 0;
        const c = fn(lx2, ly, o) || o.c;
        if (c) this.put(sx, sy, c, o.a);
        if (o.k > 0) this.add(sx, sy, o.l || c, o.k);
      });
    }
    // ---- shapes. Colors (c) and alphas (a) can be numbers or functions of the shape's own coordinates.
    /** 1 px line. c and a may be functions of u (0 at the start, 1 at the end). */
    line(x0, y0, x1, y1, c, a = 1) {
      let sx = this.cellX(x0, y0), sy = this.cellY(x0, y0);
      const ex = this.cellX(x1, y1), ey = this.cellY(x1, y1);
      const dx = Math.abs(ex - sx), dy = -Math.abs(ey - sy), stepx = sx < ex ? 1 : -1, stepy = sy < ey ? 1 : -1;
      const n = Math.max(dx, -dy) || 1, fc = typeof c === "function", fa = typeof a === "function";
      let err = dx + dy, i = 0;
      for (; ; ) {
        const u = i++ / n;
        this.put(sx, sy, fc ? c(u) : c, fa ? a(u) : a);
        if (sx === ex && sy === ey) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          sx += stepx;
        }
        if (e2 <= dx) {
          err += dx;
          sy += stepy;
        }
      }
    }
    /** Lines through a list of points [[x, y], ...]. */
    polyline(pts, c, a = 1) {
      for (let i = 1; i < pts.length; i++) this.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, a);
    }
    /** Thick segment with round ends. c and a may be functions of (u along, v across: 0 center, 1 edge). */
    beam(x0, y0, x1, y1, width, c, a = 1) {
      const r = width / 2, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-9;
      this.shade(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y, o) => {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / L2), px2 = x0 + dx * u - x, py = y0 + dy * u - y;
        const d2 = px2 * px2 + py * py;
        if (d2 > r * r) return;
        const v = Math.sqrt(d2) / r;
        o.c = call(c, u, v);
        o.a = call(a, u, v);
      });
    }
    /** Filled disc. c and a may be functions of (d: 0 center to 1 rim, angle). */
    circle(cx2, cy, r, c, a = 1) {
      if (r < 0.6) return this.dot(cx2, cy, call(c, 0, 0), call(a, 0, 0));
      this.shade(cx2 - r, cy - r, cx2 + r, cy + r, (x, y, o) => {
        const dx = x - cx2, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r) return;
        const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
        o.c = call(c, d, ang);
        o.a = call(a, d, ang);
      });
    }
    /** Ellipse. c and a may be functions of (d: 0 center to 1 rim, angle). */
    ellipse(cx2, cy, rx, ry, c, a = 1) {
      if (rx <= 0 || ry <= 0) return;
      this.shade(cx2 - rx, cy - ry, cx2 + rx, cy + ry, (x, y, o) => {
        const dx = (x - cx2) / rx, dy = (y - cy) / ry, d2 = dx * dx + dy * dy;
        if (d2 > 1) return;
        const d = Math.sqrt(d2), ang = Math.atan2(dy, dx);
        o.c = call(c, d, ang);
        o.a = call(a, d, ang);
      });
    }
    /** Ring from radius r - w to r. c and a may be functions of (v: 0 inner to 1 outer, angle). */
    ring(cx2, cy, r, w, c, a = 1) {
      const r0 = Math.max(0, r - w);
      this.shade(cx2 - r, cy - r, cx2 + r, cy + r, (x, y, o) => {
        const dx = x - cx2, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r || d2 < r0 * r0) return;
        const v = w > 0 ? (Math.sqrt(d2) - r0) / (r - r0 || 1) : 1, ang = Math.atan2(dy, dx);
        o.c = call(c, v, ang);
        o.a = call(a, v, ang);
      });
    }
    /**
     * Band of a ring from angle a0 to a1 (radians, a1 > a0), radius r - w to r: the slash and smear shape.
     * c and a may be functions of (u: 0 at a0 to 1 at a1, v: 0 inner to 1 outer). w can be a function of u
     * for a crescent that tapers at both ends.
     */
    arc(cx2, cy, r, w, a0, a1, c, a = 1) {
      const span = a1 - a0, wf = typeof w === "function";
      this.shade(cx2 - r, cy - r, cx2 + r, cy + r, (x, y, o) => {
        const dx = x - cx2, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
        if (d > r) return;
        let ang = Math.atan2(dy, dx) - a0;
        ang -= Math.floor(ang / (Math.PI * 2)) * Math.PI * 2;
        if (ang > span) return;
        const u = ang / span, ww = wf ? w(u) : w;
        if (ww <= 0 || d < r - ww) return;
        const v = (d - (r - ww)) / ww;
        o.c = call(c, u, v);
        o.a = call(a, u, v);
      });
    }
    /** Filled rectangle. */
    rect(x, y, w, h, c, a = 1) {
      if (this.sn === 0) {
        const X0 = Math.round(x), Y0 = Math.round(y), X1 = Math.round(x + w), Y1 = Math.round(y + h);
        for (let yy = Y0; yy < Y1; yy++) for (let xx = X0; xx < X1; xx++) this.put(this.cellX(xx, yy), this.cellY(xx, yy), c, a);
        return;
      }
      this.shade(x, y, x + w, y + h, (lx2, ly, o) => {
        if (lx2 < x || ly < y || lx2 >= x + w || ly >= y + h) return;
        o.c = c;
        o.a = a;
      });
    }
    /** Filled polygon from points [[x, y], ...] (even-odd rule). */
    poly(pts, c, a = 1) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of pts) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
      const n = pts.length;
      this.shade(x0, y0, x1, y1, (x, y, o) => {
        let inside = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (!inside) return;
        o.c = call(c, x, y);
        o.a = call(a, x, y);
      });
    }
    tri(x0, y0, x1, y1, x2, y2, c, a = 1) {
      this.poly([[x0, y0], [x1, y1], [x2, y2]], c, a);
    }
    // ---- light
    /** Radial glow into the light buffer: k at the center, falling to 0 at radius r. */
    glow(x, y, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const cx2 = this.toX(x, y), cy = this.toY(x, y);
      const x0 = Math.floor(cx2 - r), x1 = Math.ceil(cx2 + r), y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
      for (let sy = y0; sy <= y1; sy++) {
        const dy = (sy + 0.5 - cy) / r;
        for (let sx = x0; sx <= x1; sx++) {
          const dx = (sx + 0.5 - cx2) / r, d = dx * dx + dy * dy;
          if (d >= 1) continue;
          const f = 1 - Math.sqrt(d);
          this.add(sx, sy, c, f * f * k);
        }
      }
    }
    /** Glow around a segment (a soft beam of light). */
    glowLine(x0, y0, x1, y1, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const ax = this.toX(x0, y0), ay = this.toY(x0, y0), bx = this.toX(x1, y1), by = this.toY(x1, y1);
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
      const X0 = Math.floor(Math.min(ax, bx) - r), X1 = Math.ceil(Math.max(ax, bx) + r);
      const Y0 = Math.floor(Math.min(ay, by) - r), Y1 = Math.ceil(Math.max(ay, by) + r);
      for (let sy = Y0; sy <= Y1; sy++)
        for (let sx = X0; sx <= X1; sx++) {
          const px2 = sx + 0.5, py = sy + 0.5, u = clamp(((px2 - ax) * dx + (py - ay) * dy) / L2);
          const ex = ax + dx * u - px2, ey = ay + dy * u - py, d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d >= 1) continue;
          const f = 1 - d;
          this.add(sx, sy, c, f * f * k);
        }
    }
    /** Glow hugging a circle of radius R (a shockwave's light), falling off over width r. */
    glowRing(x, y, R2, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const cx2 = this.toX(x, y), cy = this.toY(x, y), E = R2 + r;
      for (let sy = Math.floor(cy - E); sy <= Math.ceil(cy + E); sy++)
        for (let sx = Math.floor(cx2 - E); sx <= Math.ceil(cx2 + E); sx++) {
          const d = Math.abs(Math.hypot(sx + 0.5 - cx2, sy + 0.5 - cy) - R2) / r;
          if (d >= 1) continue;
          const f = 1 - d;
          this.add(sx, sy, c, f * f * k);
        }
    }
    // ---- sprites, text, masks
    /**
     * A little sprite from strings: rows like ["..##..", ".#oo#."], pal maps characters to colors
     * ({ "#": "#222034", o: 0xff... }); "." and " " are empty. Top-left at (x, y).
     * opts: { scale, a, flip (mirror left-right), flipY (upside down), tint (draw every pixel in one color) }.
     */
    sprite(rows, pal, x, y, opts = {}) {
      let s = sprites.get(rows);
      if (!s) sprites.set(rows, s = rows.map((r) => [...r]));
      const k = opts.scale ?? 1, a = opts.a ?? 1, W2 = s[0]?.length ?? 0, cache = {};
      for (let r = 0; r < s.length; r++)
        for (let q = 0; q < s[r].length; q++) {
          const ch = s[r][q];
          if (ch === "." || ch === " ") continue;
          let c = opts.tint;
          if (c === void 0) {
            c = cache[ch];
            if (c === void 0) c = cache[ch] = pal[ch] === void 0 ? 0 : hex(pal[ch]);
          }
          if (!c) continue;
          const col = opts.flip ? W2 - 1 - q : q, row = opts.flipY ? s.length - 1 - r : r;
          if (k === 1) this.dot(x + col, y + row, c, a);
          else this.rect(x + col * k, y + row * k, k, k, c, a);
        }
    }
    /**
     * Pixel text. opts: { font: "mini" (3x5) | "big" (5x7), scale, align: "left" | "center" | "right",
     * outline: color, shadow: color, a }. (x, y) is the top of the text, at the left, center or right.
     */
    text(str, x, y, c, opts = {}) {
      const font = opts.font ?? "mini", k = opts.scale ?? 1, a = opts.a ?? 1, w = textWidth(str, font) * k;
      const left = Math.round(opts.align === "center" ? x - w / 2 : opts.align === "right" ? x - w : x), top = Math.round(y);
      const ol = opts.outline, sh = opts.shadow;
      if (ol !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k - 1, top + gy * k - 1, k + 2, k + 2, ol, a));
      if (sh !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k + 1, top + gy * k + 1, k, k, sh, a));
      rasterText(str, font, (gx, gy) => this.rect(left + gx * k, top + gy * k, k, k, call(c, gx, gy), a));
    }
    /** Size of text in pixels: [w, h]. */
    measure(str, opts = {}) {
      const k = opts.scale ?? 1;
      return [textWidth(str, opts.font ?? "mini") * k, FONTS[opts.font ?? "mini"].h * k];
    }
    /** Fill a mask ({ w, h, data }) with its top-left at (x, y). c may be a function of (mx, my). */
    mask(m, x, y, c, a = 1) {
      for (let my = 0; my < m.h; my++)
        for (let mx = 0; mx < m.w; mx++) if (m.data[my * m.w + mx]) this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
    }
    /** The 1 px outline just outside a mask. */
    outline(m, x, y, c, a = 1) {
      const at = (mx, my) => mx >= 0 && my >= 0 && mx < m.w && my < m.h && m.data[my * m.w + mx];
      for (let my = -1; my <= m.h; my++)
        for (let mx = -1; mx <= m.w; mx++)
          if (!at(mx, my) && (at(mx - 1, my) || at(mx + 1, my) || at(mx, my - 1) || at(mx, my + 1)))
            this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
    }
  };

  // pixelfx/core/actor.js
  var HERO = [
    "....kkkkk...",
    "..kkhhhhhk..",
    ".khhhhhhhhk.",
    ".khhhhhhhhhk",
    ".khhssssshhk",
    ".khsessesshk",
    ".khsessesshk",
    "..ksssssssk.",
    "...kkSSSkk..",
    "..kttttttk..",
    ".kttTttTttk.",
    ".ksttTTttsk.",
    ".kstttttttk.",
    "..kbbbbbbk..",
    "..kppkkppk..",
    "..kppk.kppk.",
    "..kppk.kppk.",
    "..koook.kook",
    "..kkkkk.kkkk"
  ];
  var HERO_PAL = {
    k: "#17121f",
    h: "#7a4128",
    s: "#f3c49d",
    S: "#c98b6c",
    e: "#17121f",
    t: "#5f6f94",
    T: "#46536f",
    b: "#8a5a32",
    p: "#38334a",
    o: "#6a4030",
    // the 2x character's extra detail
    H: "#a35d34",
    w: "#ffffff",
    m: "#a3564a",
    g: "#e8c060",
    L: "#7f90b6",
    O: "#8f5a3f",
    P: "#4b4560",
    // the scarf
    c: "#f53cd1",
    C: "#ff8fe6",
    D: "#a31f8a"
  };
  var DUMMY_PAL = {
    k: "#0e0c14",
    A: "#e4e6ec",
    B: "#b6b9c3",
    C: "#868995",
    D: "#5c5e6a",
    E: "#6e707c",
    F: "#4b4d58",
    G: "#34353f",
    J: "#2a2b33",
    m: "#f53cd1"
  };
  var HERO2 = [
    "...........kkk..........",
    "..........kAABk.........",
    ".........kAAABJk........",
    ".........kABBJJk........",
    ".........kBBBJCDk.......",
    ".........kBCJDDDk.......",
    ".........kkJJJDk........",
    ".......kkkkABBJCkk......",
    "......kAABCJBCCCkDk.....",
    "......kABBCJCCCmDkDk....",
    "......kBBCDDJCDDDkDk....",
    "......kABCDJDDDDDkk.....",
    ".....kAABDkDDDDJkk......",
    ".....kABCDkDDJJGkk......",
    ".....kABCkJJJGGGkk......",
    "....kJJCDkFFFGGGk.......",
    "....kAJJDkJJJGGGk.......",
    "....kJCJJkABBJGGk.......",
    ".....kJCCkBBCDJJJk......",
    ".....kCCCJBBCDJJDk......",
    ".....kCCCDJCCDkJDDk.....",
    "......kCDDJBCDkDDDk.....",
    ".......kDJJJCDkDDDkk....",
    ".......kJBCJCDkDDDkk....",
    ".......kBDJBCDkCDDkk....",
    "........kJJBCDkCDDk.....",
    "........kBBBCDkCCDDk....",
    "........kBBBCDkCCDDk....",
    ".........kBBCDkJDDDk....",
    "........kBJJJJkCJJJk....",
    "........kBBCCDkCCDDk....",
    "........kBBCDDkCDDk.....",
    "........kBBCDkCCDDk.....",
    "........kBCCDkCCDDk.....",
    "........kBCDDkCDDDk.....",
    ".......kJBCJkkkDJkkkk...",
    ".......kAJJAAAAkCCCCCk..",
    "........kkkkkkkkkkkkk..."
  ];
  function maskOf(rows, k = 1) {
    const h = rows.length * k, w = rows[0].length * k, data = new Uint8Array(w * h);
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch === ".") return;
      for (let j = 0; j < k * k; j++) data[(y * k + (j / k | 0)) * w + x * k + j % k] = 1;
    }));
    return { w, h, data };
  }
  var MASKS = { 1: maskOf(HERO, 1), 2: maskOf(HERO2, 1) };
  function pixelsOf(rows, pal) {
    const w = rows[0].length, data = new Uint32Array(w * rows.length);
    rows.forEach((r, y) => [...r].forEach((ch, x) => data[y * w + x] = ch === "." ? 0 : hex(pal[ch])));
    return data;
  }
  var PIXELS = { 1: pixelsOf(HERO, HERO_PAL), 2: pixelsOf(HERO2, DUMMY_PAL) };
  function stockActor(k = 1) {
    k = k === 2 ? 2 : 1;
    const m = MASKS[k], x = -Math.floor(m.w / 2), y = -m.h;
    return { mask: m, pixels: PIXELS[k], x, y, w: m.w, h: m.h, k, head: [0, y], chest: [0, k === 2 ? -26 : y + 11], ...k === 2 ? { eyes: [[13, 3], [15, 3]] } : {} };
  }

  // pixelfx/core/fx.js
  function createFrame(w, h, ox = 0, oy2 = 0) {
    return { w, h, ox, oy: oy2, color: new Uint32Array(w * h), light: new Uint32Array(w * h) };
  }
  function clearFrame(f) {
    f.color.fill(0);
    f.light.fill(0);
    return f;
  }
  var painters = /* @__PURE__ */ new WeakMap();
  function painterFor(frame2) {
    let p = painters.get(frame2);
    if (!p) painters.set(frame2, p = new Painter(frame2));
    return p.reset();
  }
  var FADE = 0.3;
  var isRamp = (v) => Array.isArray(v) && v.length > 0 && v.every((c) => typeof c === "number" || /^#[0-9a-f]{3,8}$/i.test(c));
  function resolveOptions(meta3, o = {}) {
    const opts = { ...meta3.options ?? {}, ...o };
    for (const [k, def] of Object.entries(meta3.options ?? {}))
      if (isRamp(def) && isRamp(o[k]) && o[k].length !== def.length) opts[k] = fit(o[k], def.length).map(toHex);
    if (meta3.actor && !opts.actor) opts.actor = stockActor(meta3.actor === 2 ? 2 : 1);
    return opts;
  }
  function createFx(mod, o = {}) {
    const meta3 = mod.meta ?? {};
    const opts = resolveOptions(meta3, o);
    const impl = mod.create ? mod.create(opts) : mod;
    const D3 = meta3.duration ?? 1;
    let t2 = 0, stopAt = Infinity;
    return {
      meta: meta3,
      options: opts,
      get t() {
        return t2;
      },
      update(dt) {
        t2 += dt;
        if (!impl.update) return;
        const n = Math.max(1, Math.ceil(dt * 120 - 1e-9));
        for (let i = 0; i < n; i++) impl.update(dt / n, opts);
      },
      draw(frame2, layer) {
        const p = painterFor(frame2);
        p.place(opts.x ?? 0, opts.y ?? 0, !!opts.flip, opts.angle ?? 0);
        p.fade = stopAt === Infinity ? 1 : clamp(1 - (t2 - stopAt) / FADE);
        p.lightK = opts.light ?? 1;
        const tt = meta3.loop ? t2 % D3 : Math.min(t2, D3);
        if (layer !== "front" && impl.drawBack) {
          p.layer = "back";
          impl.drawBack(p, tt, opts);
        }
        if (layer !== "back") {
          p.layer = "front";
          impl.draw(p, tt, opts);
        }
      },
      /** Let it end: loops fade out, one-shots cut short. */
      stop() {
        if (stopAt === Infinity) stopAt = t2;
      },
      done() {
        return t2 - stopAt >= FADE || !meta3.loop && t2 >= D3;
      }
    };
  }

  // pixelfx/core/scene.js
  var SKY = hex("#15131d");
  var SKY_TOP = hex("#0d0b14");
  var SKY_LOW = hex("#221d33");
  var FLOOR_EDGE = hex("#4a4263");
  var FLOOR = hex("#2b2639");
  var FLOOR_DARK = hex("#211d2d");
  var MORTAR = hex("#1a1724");

  // pixelfx/core/rig.js
  var PAL2 = Object.fromEntries(Object.entries(DUMMY_PAL).map(([k, v]) => [k, hex(v) >>> 0]));
  var INK2 = PAL2.k;
  var SEAM = PAL2.J;
  var MARK = PAL2.m;
  var SHELL = [PAL2.A, PAL2.B, PAL2.C, PAL2.D];
  var CORE = [PAL2.E, PAL2.F, PAL2.G, PAL2.G];
  var DEG = Math.PI / 180;
  var add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  var sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  var mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var len = (a) => Math.hypot(a[0], a[1], a[2]);
  var unit = (a) => mul(a, 1 / (len(a) || 1e-6));
  var rotY = (t2) => {
    const c = Math.cos(t2), s = Math.sin(t2);
    return [c, 0, s, 0, 1, 0, -s, 0, c];
  };
  var rotZ = (t2) => {
    const c = Math.cos(t2), s = Math.sin(t2);
    return [c, -s, 0, s, c, 0, 0, 0, 1];
  };
  var mm = (A2, B3) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A2[r * 3] * B3[c] + A2[r * 3 + 1] * B3[3 + c] + A2[r * 3 + 2] * B3[6 + c];
    return o;
  };
  var mv = (M2, v) => [M2[0] * v[0] + M2[1] * v[1] + M2[2] * v[2], M2[3] * v[0] + M2[4] * v[1] + M2[5] * v[2], M2[6] * v[0] + M2[7] * v[1] + M2[8] * v[2]];
  var clamp01 = (v) => Math.max(0, Math.min(1, v));
  var M = {
    pelvis: 19.7,
    spine1: 2.8,
    spine2: 4.6,
    shoulderUp: 2.5,
    shoulderOut: 5.9,
    neckUp: 4,
    headUp: 3.1,
    hipDown: 1.1,
    hipOut: 2.8,
    thigh: 8.6,
    shin: 8.3,
    upper: 7.6,
    fore: 7.4,
    turn: 36 * DEG
  };
  var STAND = { lean: 0, crouch: 0, yaw: 0, fx: -3, fy: -15, bx: 5, by: -15, ffx: -2, ffy: -4, fbx: 3, fby: -4 };
  function ik(a, target2, L1, L2, pole) {
    let to = sub(target2, a), d = len(to);
    const reach = L1 + L2 - 0.02;
    if (d > reach) {
      to = mul(to, reach / d);
      d = reach;
    }
    const u = unit(to), along = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - along * along));
    let v = sub(pole, mul(u, dot(pole, u)));
    v = len(v) < 1e-4 ? unit(cross(u, [0, 0, 1])) : unit(v);
    return { joint: add(a, add(mul(u, along), mul(v, h))), end: add(a, to), u, v };
  }
  function frame(t2, R2) {
    return { t: t2, R: R2 };
  }
  function boneFrame(a, b, pole) {
    const x = unit(sub(b, a));
    let y = sub(pole, mul(x, dot(pole, x)));
    y = len(y) < 1e-4 ? unit(cross(x, [0, 0, 1])) : unit(y);
    const z = cross(x, y);
    return frame(a, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]);
  }
  var weaponOf = (name) => WEAPONS[name];
  function solve(pose) {
    const q = { ...STAND, ...pose }, lean = q.lean, W2 = q.weapon && weaponOf(q.weapon), OW = q.offWeapon && weaponOf(q.offWeapon);
    const sa = q.sa ?? 0, wl = q.wl ?? 1, axisZ = Math.sqrt(Math.max(0, 1 - wl * wl)) * (q.wz ?? 1);
    const axis = [Math.cos(sa) * wl, -Math.sin(sa) * wl, axisZ], side = [-Math.sin(sa), -Math.cos(sa), 0];
    const two = !!(q.two && W2), nearZ = q.fz ?? (two ? 3 : 4.5);
    const fwd = (q.fx - STAND.fx) / 24, farFwd = two ? 0 : (q.bx - STAND.bx) / 22;
    let turn = M.turn + (fwd >= 0 ? -44 * DEG * Math.min(1, fwd) : 28 * DEG * Math.min(1, -fwd * 1.8));
    turn += (farFwd > 0 ? 34 * DEG * Math.min(1, farFwd) : 0) + (q.twist ?? 0) * 4 * DEG;
    if (q.turn !== void 0) turn = q.turn;
    const hipTurn = M.turn + (turn - M.turn) * 0.45, tilt = Math.atan2(lean, 13);
    const Rp = mm(rotZ(-tilt * 0.25), rotY(-hipTurn)), Rc = mm(rotZ(-tilt), rotY(-turn));
    const ankleN = [q.ffx, -q.ffy - 1.8, q.fzz ?? 2.4], ankleF = [q.fbx, -q.fby - 1.8, q.bzz ?? -2.4];
    let pelvis = [lean * 0.2, M.pelvis - q.crouch, 0];
    const hipAt = (s) => add(pelvis, mv(Rp, [0, -M.hipDown, s * M.hipOut]));
    const maxLeg = (M.thigh + M.shin) * 0.995;
    for (const [s, a] of [[1, ankleN], [-1, ankleF]]) {
      const h = hipAt(s), dx = h[0] - a[0], dz = h[2] - a[2], flat = dx * dx + dz * dz;
      if (flat < maxLeg * maxLeg) {
        const top = a[1] + Math.sqrt(maxLeg * maxLeg - flat);
        if (h[1] > top) pelvis = [pelvis[0], pelvis[1] - (h[1] - top), pelvis[2]];
      }
    }
    const waist = add(pelvis, [Math.sin(tilt * 0.45) * M.spine1, Math.cos(tilt * 0.45) * M.spine1, 0]);
    const chest = add(waist, [Math.sin(tilt) * M.spine2, Math.cos(tilt) * M.spine2, 0]);
    const neck = add(chest, mv(Rc, [0, M.neckUp, 0]));
    const headTurn = M.turn * 0.9 + (turn - M.turn) * 0.35, nod = tilt * 0.35 + (q.hy ?? 0) * 7 * DEG, roll = (q.hx ?? 0) * 7 * DEG;
    const Rh = mm(rotZ(-nod - roll), rotY(-headTurn));
    const head = add(neck, mv(Rh, [0.15, M.headUp, 0]));
    const pick2 = (s, target2) => {
      const base = add(chest, mv(Rc, [0, M.shoulderUp, s * M.shoulderOut])), to = sub(target2, base), d = len(to);
      return add(base, mul(unit(to), Math.min(1.8, Math.max(0, d - 11) * 0.35)));
    };
    const nearT = [q.fx, -q.fy, nearZ];
    const farT = two ? [q.fx + axis[0] * W2.two, -q.fy + axis[1] * W2.two, nearZ + axis[2] * W2.two] : [q.bx, -q.by, q.bz ?? (q.armsFront ? 5.5 : -4.5)];
    const sN = pick2(1, nearT), sF = pick2(-1, farT);
    const pole = (s, T2, shoulder, hold) => {
      const up = clamp01((T2[1] - shoulder[1] + 2) / 10);
      const base = [-0.55 + up * 1.1, -1 + up * 0.9, s * (0.45 + up * 0.5)];
      if (!hold) return base;
      const u = unit(sub(T2, shoulder));
      let best = base, score = Infinity;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2, x = unit(cross(u, [0.3, 1, 0.2])), y = cross(u, x), v = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
        const A2 = ik(shoulder, T2, M.upper, M.fore, v), f = unit(sub(A2.end, A2.joint));
        const cost = Math.abs(dot(f, hold)) * 0.7 + (1 - dot(unit(base), v)) * 0.55;
        if (cost < score) {
          score = cost;
          best = v;
        }
      }
      return best;
    };
    const holdN = W2 ? W2.across ? side : axis : null, holdF = two ? W2.across ? side : axis : OW ? [Math.cos(q.sb ?? Math.PI), -Math.sin(q.sb ?? Math.PI), 0] : null;
    const armN = ik(sN, nearT, M.upper, M.fore, pole(1, nearT, sN, holdN)), armF = ik(sF, farT, M.upper, M.fore, pole(-1, farT, sF, holdF));
    const kneePole = (s) => mv(Rp, [1, 0, s * 0.35]);
    const hipN = hipAt(1), hipF = hipAt(-1);
    const legN = ik(hipN, ankleN, M.thigh, M.shin, kneePole(1)), legF = ik(hipF, ankleF, M.thigh, M.shin, kneePole(-1));
    const footDir = (s) => {
      const t2 = hipTurn * 0.6 + s * 8 * DEG;
      return [Math.cos(t2), 0, Math.sin(t2)];
    };
    const B3 = {
      pelvis: frame(pelvis, Rp),
      waist: frame(waist, mm(rotZ(-tilt * 0.6), rotY(-(turn + hipTurn) / 2))),
      chest: frame(chest, Rc),
      head: frame(head, Rh),
      neck: frame(neck, Rh),
      upperN: boneFrame(sN, armN.joint, armN.v),
      foreN: boneFrame(armN.joint, armN.end, armN.v),
      upperF: boneFrame(sF, armF.joint, armF.v),
      foreF: boneFrame(armF.joint, armF.end, armF.v),
      thighN: boneFrame(hipN, legN.joint, legN.v),
      shinN: boneFrame(legN.joint, legN.end, legN.v),
      thighF: boneFrame(hipF, legF.joint, legF.v),
      shinF: boneFrame(legF.joint, legF.end, legF.v)
    };
    B3.footN = frame(legN.end, mm(rotY(-Math.atan2(footDir(1)[2], footDir(1)[0])), rotZ(q.toeF ? -55 * DEG : 0)));
    B3.footF = frame(legF.end, mm(rotY(-Math.atan2(footDir(-1)[2], footDir(-1)[0])), rotZ(q.toeB ? -55 * DEG : 0)));
    return { B: B3, W: W2, OW, q, axis, side, armN, armF, legN, legF, sN, sF, hipN, hipF, turn };
  }
  var BW = 300;
  var BH = 240;
  var OX = 150;
  var OY = 180;
  var Zb = new Float32Array(BW * BH);
  var Tone = new Float32Array(BW * BH);
  var Part = new Int8Array(BW * BH);
  var Mat = new Int8Array(BW * BH);
  var Fr = new Int8Array(BW * BH);
  var LX = new Float32Array(BW * BH);
  var LY = new Float32Array(BW * BH);
  var Col = new Uint32Array(BW * BH);
  var touched = [];
  var LIGHT = unit([-0.55, 0.72, 0.5]);
  var curFrameIndex = 0;
  var onlyPart = 0;
  function plot(i, z, tone, part, mat, wx, wy, color) {
    if (onlyPart && part !== onlyPart) return;
    if (Part[i] === 0) touched.push(i);
    else if (z <= Zb[i]) return;
    Zb[i] = z;
    Tone[i] = tone;
    Part[i] = part;
    Mat[i] = mat;
    Fr[i] = curFrameIndex;
    LX[i] = wx;
    LY[i] = wy;
    Col[i] = color;
  }
  var PART = { pelvis: 1, waist: 2, chest: 3, neck: 4, head: 5, face: 6, upperN: 7, elbowN: 8, foreN: 9, handN: 10, upperF: 11, elbowF: 12, foreF: 13, handF: 14, thighN: 15, kneeN: 16, shinN: 17, footN: 18, thighF: 19, kneeF: 20, shinF: 21, footF: 22, weapon: 23, offWeapon: 24 };
  var STEEL = Object.fromEntries(Object.entries({ hi: "#ffffff", a: "#e8edf6", b: "#a4afc6", d: "#68748f", gold: "#ffd84a", goldD: "#b8862a", grip: "#7a3a2a", gripD: "#4a2018", wood: "#8a5a32", woodD: "#5a3820", dark: "#3a3448", darkD: "#262033", olive: "#58663f", oliveA: "#7d8c58", oliveD: "#3a4529" }).map(([k, v]) => [k, hex(v) >>> 0]));
  function blade(T2, from, length, w) {
    for (let i = from; i <= from + length + 0.01; i += 0.4) {
      const r = i - from, wd = r > length - 5 ? Math.max(0, (length - r) / 5 * w) : w;
      for (let k = -wd; k <= wd + 0.01; k += 0.4) T2(i, k, k < -w * 0.4 ? STEEL.hi : k > w * 0.4 ? STEEL.d : STEEL.a);
    }
  }
  var haft = (T2, from, to, a, d, r = 0.8) => {
    for (let i = from; i <= to; i += 0.4) for (let k = -r; k <= r + 0.01; k += 0.4) T2(i, k, k > 0.1 ? d : a);
  };
  var WEAPONS = {
    // the fist is at i = 0; `two` is where the other hand goes; `across`: the handle lies across the weapon's length
    sword: { two: -4.4, draw(T2, q) {
      const end = q.two ? -6.5 : -2.6;
      haft(T2, end, 2.2, STEEL.grip, STEEL.gripD);
      for (let k = -1.4; k <= 1.4; k += 0.4) T2(end - 0.4, k, STEEL.gold);
      for (let k = -4.6; k <= 4.6; k += 0.4) T2(2.6, k, Math.abs(k) > 3.8 ? STEEL.goldD : STEEL.gold), T2(3, k, STEEL.goldD);
      blade(T2, 3.2, 25, 2.2);
    } },
    greatsword: { two: -4.8, draw(T2) {
      haft(T2, -7.2, 2.2, STEEL.grip, STEEL.gripD);
      for (let k = -1.8; k <= 1.8; k += 0.4) T2(-7.6, k, STEEL.gold);
      for (let k = -6.6; k <= 6.6; k += 0.4) T2(2.6, k, Math.abs(k) > 5.6 ? STEEL.goldD : STEEL.gold), T2(3, k, STEEL.goldD);
      blade(T2, 3.2, 31, 3);
      for (let i = 4; i <= 28; i += 0.4) T2(i, 0, STEEL.b);
    } },
    dagger: { draw(T2) {
      haft(T2, -2.4, 1.8, STEEL.grip, STEEL.gripD);
      for (let k = -2.6; k <= 2.6; k += 0.4) T2(2.2, k, STEEL.goldD);
      blade(T2, 2.6, 10, 1.3);
    } },
    spear: { two: -12, draw(T2) {
      haft(T2, -18, 36, STEEL.wood, STEEL.woodD, 0.5);
      blade(T2, 36, 11, 2);
      for (let k = -2.4; k <= 2.4; k += 0.4) T2(36, k, STEEL.goldD);
    } },
    hammer: { two: -7, draw(T2) {
      for (const lift of [-0.8, 0, 0.8]) for (let i = -10; i <= 18; i += 0.4) for (let k = -0.8; k <= 0.81; k += 0.4) T2(i, k, k > 0.1 ? STEEL.woodD : STEEL.wood, lift);
      for (let i = 18; i <= 28; i += 0.4) for (let k = -9; k <= 9; k += 0.4) {
        const face = Math.abs(k) > 7.4 ? k < 0 ? STEEL.a : STEEL.d : i < 20 ? STEEL.hi : i > 26.4 ? STEEL.d : Math.abs(k) < 2 ? STEEL.gold : STEEL.b;
        T2(i, k, face, 4.5);
        T2(i, k, face, -4.5);
        if (i < 18.4 || i > 27.6 || Math.abs(k) > 8.6) for (let l = -4; l <= 4; l += 0.4) T2(i, k, k < 0 ? STEEL.a : i > 27.6 ? STEEL.d : STEEL.b, l);
      }
    } },
    scythe: { two: -11, draw(T2) {
      haft(T2, -16, 31, STEEL.dark, STEEL.darkD, 0.5);
      for (let j = 0; j <= 28; j += 0.4) {
        const u = j / 28, w = 3.2 * (1 - u) + 0.3, b = 31.5 - u * u * 12;
        for (let k = -w; k <= w; k += 0.4) T2(b + k, j + 0.8, k > w * 0.3 ? STEEL.hi : k < -w * 0.4 ? STEEL.d : STEEL.b);
      }
    } },
    claw: { draw(T2) {
      for (const q0 of [-2.4, 0, 2.4])
        for (let i = 2; i <= 9.5; i += 0.4) {
          const u = (i - 2) / 7.5, k = q0 + u * u * 1.8;
          T2(i, k, u > 0.55 ? STEEL.hi : STEEL.a);
          if (u < 0.6) T2(i, k + 0.8, STEEL.d);
        }
    } },
    bow: { across: true, draw(T2, q, off) {
      for (let u = -1; u <= 1.001; u += 0.025) {
        const k = u * 17, i = 6 * (1 - u * u) - 1;
        T2(i, k, Math.abs(u) > 0.85 ? STEEL.goldD : STEEL.wood);
        T2(i + 0.8, k, STEEL.woodD);
      }
      const tipA = T2.at(-1, -17), tipB = T2.at(-1, 17), mid = q.pull ? off : T2.at(-1, 0);
      const line = (A2, B3, c) => {
        const n = Math.max(2, Math.ceil(len(sub(B3, A2)) / 0.4)), Z = STEEL.a;
        for (let k = 0; k <= n; k++) {
          const P2 = add(A2, mul(sub(B3, A2), k / n)), wx = Math.round(P2[0]), wy = Math.round(P2[1]), idx = (OY - wy) * BW + (OX + wx);
          curFrameIndex = -1;
          plot(idx, P2[2] + 0.05, 2, PART.weapon, 2, wx, wy, c ?? Z);
        }
      };
      line(tipA, mid);
      line(tipB, mid);
      if (q.nocked) {
        const nock = mid, tip = T2.at(13, 0);
        line(nock, tip, STEEL.wood);
        for (let i = 9; i <= 13; i += 0.4) for (let k = -(13 - i) * 0.45; k <= (13 - i) * 0.45; k += 0.4) T2(i, k, STEEL.hi);
      }
    } },
    pistol: { across: true, draw(T2) {
      for (let i = -1; i <= 9.5; i += 0.4) for (let k = -4.2; k <= -2.4; k += 0.4) T2(i, k, k < -3.6 ? STEEL.a : k > -2.9 ? STEEL.d : STEEL.b);
      for (let i = -1.2; i <= 1.2; i += 0.4) for (let k = -2.4; k <= 2.4; k += 0.4) T2(i, k, STEEL.gripD);
      T2(9, -4.6, STEEL.hi);
    } },
    launcher: { two: -9, draw(T2) {
      for (let i = -14; i <= 22; i += 0.4) for (let k = -6; k <= -1; k += 0.4) T2(i, k, k < -4.8 ? STEEL.oliveA : k > -2.2 ? STEEL.oliveD : Math.abs(i - 3) < 1.4 ? STEEL.gold : STEEL.olive);
      for (let k = -6.8; k <= -0.2; k += 0.4) T2(22.4, k, STEEL.b), T2(-14.4, k, STEEL.d);
    } },
    handle: { draw(T2) {
      haft(T2, -2.6, 6, STEEL.grip, STEEL.gripD);
      for (let k = -1.6; k <= 1.6; k += 0.4) T2(-3, k, STEEL.gold), T2(6.4, k, STEEL.gold);
    } }
  };
  var REST_FRAMES = null;
  REST_FRAMES = solve({}).B;

  // pixelfx/core/act.js
  var TW = 38;
  var TH = 52;
  var TP = Object.fromEntries(Object.entries({ ink: "#0b0a1a", wood: "#724c2e", woodL: "#a0703a", woodD: "#4e331f", straw: "#d2aa55", strawL: "#f0d98a", burlapD: "#86643a", burlap: "#b38b57", burlapL: "#c9a26c", red: "#9a2f3c", redL: "#c4434f", white: "#ffffff" }).map(([k, v]) => [k, hex(v)]));
  var DUST = ["#efe7dc", "#c9bfb8", "#8f8693", "#5a5468"].map(hex);
  var DUMMY = new Uint32Array(TW * TH);
  (function buildDummy() {
    const px2 = (x, y, c) => {
      if (x >= 0 && y >= 0 && x < TW && y < TH) DUMMY[y * TW + x] = c;
    };
    const R2 = (x, y, w, h, c) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px2(x + i, y + j, c);
    };
    R2(15, 38, 8, 14, TP.ink);
    R2(16, 34, 6, 18, TP.wood);
    R2(16, 34, 2, 18, TP.woodL);
    R2(20, 34, 2, 18, TP.woodD);
    R2(1, 18, 36, 1, TP.ink);
    R2(1, 23, 36, 1, TP.ink);
    R2(1, 19, 36, 4, TP.wood);
    R2(1, 19, 36, 1, TP.woodL);
    R2(1, 22, 36, 1, TP.woodD);
    for (const [bx, s] of [[0, -1], [33, 1]]) {
      R2(bx, 17, 5, 8, TP.straw);
      for (const [dx, dy, c] of [[2, 16, TP.straw], [3, 15, TP.strawL], [1, 17, TP.strawL], [2, 25, TP.straw], [1, 26, TP.strawL], [3, 25, TP.burlapD], [2, 19, TP.strawL], [3, 21, TP.strawL], [1, 22, TP.burlapD], [2, 23, TP.strawL]]) px2(bx + dx, dy, c);
      px2(s < 0 ? bx - 1 : bx + 5, 19, TP.straw);
      px2(s < 0 ? bx - 1 : bx + 5, 22, TP.strawL);
    }
    const sack = (x, y, w, h) => {
      R2(x + 1, y, w - 2, 1, TP.ink);
      R2(x + 1, y + h - 1, w - 2, 1, TP.ink);
      R2(x, y + 1, 1, h - 2, TP.ink);
      R2(x + w - 1, y + 1, 1, h - 2, TP.ink);
      R2(x + 1, y + 1, w - 2, h - 2, TP.burlap);
      R2(x + w - 4, y + 1, 3, h - 2, TP.burlapD);
      R2(x + 1, y + h - 3, w - 2, 2, TP.burlapD);
      R2(x + 1, y + 1, 1, h - 4, TP.burlapL);
      R2(x + 1, y + 1, w - 6, 1, TP.burlapL);
      for (let j = y + 2; j < y + h - 2; j += 3) for (let i = x + 3 + j % 2; i < x + w - 4; i += 4) px2(i, j, TP.burlapD);
    };
    sack(9, 17, 20, 24);
    for (let y = 19; y < 36; y++) for (let x = 11; x < 27; x++) {
      const d = Math.hypot(x - 18.5, y - 27);
      if (d > 4 && d < 5.4 || d < 1.9) px2(x, y, x + y < 45 ? TP.redL : TP.red);
    }
    for (let x = 10; x < 28; x++) {
      px2(x, 36, x & 1 ? TP.woodL : TP.straw);
      px2(x, 37, x & 1 ? TP.woodD : TP.wood);
    }
    for (const [x, y, c] of [[11, 41, TP.straw], [12, 42, TP.strawL], [14, 41, TP.strawL], [15, 42, TP.straw], [23, 41, TP.straw], [24, 42, TP.strawL], [26, 41, TP.straw], [13, 43, TP.straw], [25, 43, TP.straw]]) px2(x, y, c);
    sack(10, 1, 18, 16);
    for (const ex of [14, 23]) for (let d = -2; d <= 2; d++) {
      px2(ex + d, 7 + d, TP.ink);
      px2(ex - d, 7 + d, TP.ink);
    }
    for (let x = 14; x < 24; x++) px2(x, 12, x & 1 ? TP.ink : TP.burlapD);
    for (const x of [15, 18, 21]) {
      px2(x, 11, TP.ink);
      px2(x, 13, TP.ink);
    }
    for (let x = 12; x < 26; x++) {
      px2(x, 16, x & 1 ? TP.woodL : TP.straw);
      px2(x, 17, x & 1 ? TP.wood : TP.woodD);
    }
    for (const [x, y, c] of [[13, 0, TP.straw], [15, 0, TP.strawL], [18, 0, TP.straw], [21, 0, TP.strawL], [24, 0, TP.straw], [9, 4, TP.straw], [28, 6, TP.straw], [8, 7, TP.strawL], [29, 3, TP.strawL]]) px2(x, y, c);
  })();
  var SKINS = { flash: [TP.white, 1], char: [hex("#1a0c0e"), 0.72], ice: [hex("#a8e8ff"), 0.72], shadow: [hex("#3a1a70"), 0.5], holy: [hex("#fff4c0"), 0.5], red: [hex("#ff2040"), 0.45], shock: [hex("#8fd6ff"), 0.6], poison: [hex("#58c43a"), 0.5] };
  var STRAW = [TP.strawL, TP.straw, TP.straw, TP.burlapD, TP.burlapD];
  var REST_MASK = new Uint8Array(24 * 38);
  var REST_PX = new Uint32Array(24 * 38);
  HERO2.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch !== ".") {
      REST_MASK[r * 24 + c] = 1;
      REST_PX[r * 24 + c] = hex(DUMMY_PAL[ch]);
    }
  }));
  var NEAREST = new Int16Array(24 * 38).fill(-1);
  for (let r = 0; r < 38; r++)
    for (let c = 0; c < 24; c++) {
      let best = -1, bd = 1e9;
      for (let y = Math.max(0, r - 7); y < Math.min(38, r + 8); y++)
        for (let x = Math.max(0, c - 7); x < Math.min(24, c + 8); x++) {
          const d = (x - c) * (x - c) + (y - r) * (y - r);
          if (REST_MASK[y * 24 + x] && d < bd) {
            bd = d;
            best = y * 24 + x;
          }
        }
      NEAREST[r * 24 + c] = best;
    }

  // pixelfx/fx/pickups/collect-burst.js
  var collect_burst_exports = {};
  __export(collect_burst_exports, {
    create: () => create,
    meta: () => meta
  });

  // pixelfx/fx/pickups/_lib.js
  var SHADOW = hex("#100e17");
  var INK3 = hex("#0b0814");
  function glint(p, x, y, arm, c, k = 0.4, tip = scale(c, 0.8)) {
    const n = Math.round(arm), X = Math.floor(x), Y = Math.floor(y);
    if (n < 0) return;
    for (let d = 1; d <= n; d++) {
      const cc = d === n && n > 1 ? tip : c;
      p.px(X + d, Y, cc), p.px(X - d, Y, cc), p.px(X, Y + d, cc), p.px(X, Y - d, cc);
    }
    p.px(X, Y, n > 0 ? WHITE : c);
    p.glow(X + 0.5, Y + 0.5, 3 + n * 2.5, c, k);
  }

  // pixelfx/fx/pickups/collect-burst.js
  var meta = {
    name: "Collect burst",
    desc: "The moment of pickup: a white flash and a cross of light, a thin ring snapping out ahead of a softer one, twinkles thrown wide on curving paths that brake, hang and wink out.",
    tags: ["pickup", "collect", "burst", "sparkle", "reward", "one-shot"],
    size: [112, 108],
    origin: [56, 94],
    duration: 1.35,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#1a0516", "#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"], seed: 3 }
  };
  var CY = -30;
  function create(o) {
    const C = fit(o.palette, 8), R2 = new Rng(o.seed), lights = new Lights();
    lights.add(0, CY, 36, C[5], 0.85, 0.32);
    lights.add(0, CY, 14, WHITE, 0.75, 0.08);
    const stars2 = Array.from({ length: 14 }, (_, i) => {
      const a = i / 14 * TAU + R2.range(-0.2, 0.2), sp = R2.range(145, 225) * (i % 3 === 0 ? 1.12 : 0.85);
      return { x: 0, y: CY, a, sp, turn: (i % 2 ? 1 : -1) * R2.range(2.5, 5), life: R2.range(0.75, 1.15), age: 0, size: i % 3 === 0 ? 2.6 : R2.range(1.2, 2), tr: [], c: i % 4 === 0 ? WHITE : i % 2 ? C[6] : C[5], ph: R2.range(0, TAU) };
    });
    const motes = Array.from({ length: 7 }, () => ({ x: R2.range(-8, 8), y: CY + R2.range(-4, 6), vy: -R2.range(12, 30), life: R2.range(0.5, 0.9), d: R2.range(0.05, 0.25), w: R2.range(0, TAU) }));
    let t2 = 0;
    return {
      update(dt) {
        t2 += dt;
        for (const s of stars2) {
          if (s.age > s.life) continue;
          s.age += dt;
          s.tr.unshift([s.x, s.y]);
          if (s.tr.length > 4) s.tr.pop();
          s.a += s.turn * dt * Math.max(0, 1 - s.age * 1.5);
          s.sp -= s.sp * 4.3 * dt;
          s.x += Math.cos(s.a) * s.sp * dt;
          s.y += Math.sin(s.a) * s.sp * dt + 6 * s.age * dt;
          if (s.y > -2) s.y = -2, s.a = -Math.abs(s.a), s.sp *= 0.5;
        }
        lights.update(dt);
      },
      draw(p) {
        if (t2 < 0.07) p.circle(0, CY, 5.5 * (1 - t2 / 0.07) + 1, WHITE);
        if (t2 < 0.16) {
          const k = 1 - t2 / 0.16, L = 26 * ease.outCubic(Math.min(1, t2 / 0.03 + 0.4)) * k;
          for (const [dx, dy, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 0.6], [0, -1, 0.6]])
            p.line(0, CY, dx * L * l, CY + dy * L * l, (u) => u < 0.3 ? WHITE : u < 0.65 ? C[6] : C[5], (u) => (u < 0.5 ? 1 : (1 - u) * 2) * (0.5 + k));
          p.glow(0, CY, 20 * k + 4, C[5], 0.6 * k);
        }
        const u1 = t2 / 0.32;
        if (u1 < 1) {
          const r = 3 + 23 * ease.outExpo(u1);
          p.ring(0, CY, r, 1, u1 < 0.3 ? WHITE : C[6], 1.3 - u1 * 1.2);
          p.glowRing(0, CY, r, 4, C[5], 0.4 * (1 - u1));
        }
        const u2 = (t2 - 0.04) / 0.5;
        if (u2 > 0 && u2 < 1) {
          const r = 2 + 16 * ease.outCubic(u2);
          p.ring(0, CY, r, Math.max(1, 2.6 * (1 - u2)), C[5], 1 - u2);
        }
        for (const s of stars2) {
          if (s.age > s.life) continue;
          const k = 1 - s.age / s.life, tw = 0.65 + 0.35 * Math.sin(s.age * 26 + s.ph);
          s.tr.forEach(([x, y], i) => i > 0 && p.dot(x, y, i < 2 ? C[5] : C[4], (1 - i / 4) * k * 1.4));
          if (k < 0.3 && Math.sin(s.age * 40 + s.ph) < 0) continue;
          glint(p, s.x, s.y, Math.round(s.size * tw * Math.min(1, k * 2.5)), s.c, 0.45 * k);
        }
        for (const m of motes) {
          const a = t2 - m.d;
          if (a < 0 || a > m.life) continue;
          const k = 1 - a / m.life, x = m.x + Math.sin(a * 6 + m.w) * 1.5, y = m.y + m.vy * a;
          p.dot(x, y, k > 0.5 ? C[6] : C[5], k * 1.5);
          p.glow(x + 0.5, y + 0.5, 3, C[5], 0.3 * k);
        }
        lights.draw(p);
      }
    };
  }

  // pixelfx/fx/water/ripples.js
  var ripples_exports = {};
  __export(ripples_exports, {
    draw: () => draw,
    drawBack: () => drawBack,
    meta: () => meta2
  });

  // pixelfx/fx/water/_lib.js
  var WATER = ["#0a1630", "#123063", "#1b5596", "#2a7fc4", "#45a9e3", "#86d3f5", "#cdf1ff", "#ffffff"];
  function ring(p, cx2, cy, r, sy, k, C, { n = 2, gap = 3, half = 0, hot: hot2 = false, glint: glint2 = 0, seed: seed2 = 0, wob = 0 } = {}) {
    if (k <= 0.02 || r < 0.5) return;
    for (let j = 0; j < n; j++) {
      const rr = r - j * gap;
      if (rr < 0.6) break;
      const kj = k * (1 - j * 0.42), m = Math.max(6, Math.ceil(rr * TAU * 1.3)), need = 1.15 - 2.3 * Math.min(1, kj * 1.25);
      for (let i = 0; i < m; i++) {
        const a = i / m * TAU, s = Math.sin(a), near2 = s > 0;
        if (half > 0 && !near2 || half < 0 && near2) continue;
        if (noise(a * 4.7 + seed2 * 13.1 + j * 5.3, seed2) * 0.65 + noise(a * 11.3 + seed2 * 7.7, seed2 + 3) * 0.35 < need) continue;
        const lit = kj * (near2 ? 1 : 0.7) * (0.88 - 0.12 * Math.cos(a));
        const c = hot2 && near2 && j === 0 ? WHITE : C[lit > 0.7 ? 6 : lit > 0.38 ? 5 : 4], ra = wob ? rr + wob * noise(a * 2.6 + seed2 * 1.9 + j, seed2 + 11) : rr;
        const x = cx2 + Math.cos(a) * ra, y = cy + s * ra * sy;
        p.dot(x, y, c);
        if (j === 0) p.light(x, y, C[4], 0.3 * lit);
      }
    }
    if (glint2 > 0 && half >= 0) {
      const x = cx2 + Math.cos(2.05) * r, y = cy + Math.sin(2.05) * r * sy;
      p.px(x, y, WHITE);
      p.glow(x, y, 3 + glint2 * 2, C[5], 0.35 * glint2);
    }
  }

  // pixelfx/fx/water/ripples.js
  var meta2 = {
    name: "Ripples",
    desc: "A drop plinks on still dark water and rings spread out across it at a low angle: the swell of each ring catches the light, crests glint, and they fade into the calm.",
    tags: ["water", "ripples", "rings", "surface", "pond", "ambient", "loop"],
    size: [136, 52],
    origin: [68, 30],
    duration: 2,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: WATER, seed: 2 }
  };
  var D = meta2.duration;
  var SY = 0.26;
  var EVERY = 0.5;
  var LIFE = 2;
  var RMAX = 60;
  var PATCH2 = 64;
  var radius = (a) => 2 + (RMAX - 2) * ease.outCubic(a / LIFE);
  var power = (a) => Math.pow(1 - a / LIFE, 1.5) * Math.min(1, a / 0.08);
  function alive(t2) {
    const out = [];
    for (let k = 0; k * EVERY < LIFE; k++) {
      const a = ((t2 - k * EVERY) % D + D) % D;
      if (a < LIFE) out.push([a, Math.round(((t2 - a) % D + D) % D / EVERY)]);
    }
    return out;
  }
  function surface(p, C, t2) {
    const rs = alive(t2).map(([a]) => [radius(a), power(a), 3 + a * 2.2]);
    for (let Y = Math.floor(-PATCH2 * SY); Y < PATCH2 * SY; Y++)
      for (let X = -PATCH2; X < PATCH2; X++) {
        const x = X + 0.5, y = Y + 0.5, z = y / SY, r = Math.hypot(x, z), e = r / PATCH2;
        if (e > 1) continue;
        const edge2 = 1 - smooth(0.6, 1, e);
        p.blend(x, y, C[1], 0.55 * edge2);
        let slope = 0;
        for (const [R2, k, w] of rs) {
          const d = r - R2;
          if (d > 2.2 * w || d < -2.2 * w) continue;
          slope += k * Math.exp(-((d / w) ** 2)) * -Math.sin(d * 1.15) * 1.15;
        }
        if (slope === 0) continue;
        const face = slope * (-(x * -0.55 + z * -0.84) / Math.max(1, r));
        if (face > 0.18) p.blend(x, y, face > 0.6 ? C[5] : C[4], Math.min(0.9, (face - 0.18) * 2.2) * edge2);
        else if (face < -0.25) p.blend(x, y, C[0], Math.min(0.8, (-face - 0.25) * 2) * edge2);
      }
  }
  function rings(p, C, t2, half) {
    for (const [a, i] of alive(t2)) {
      const R2 = radius(a), k = power(a);
      ring(p, 0, 0, R2, SY, 0.85 * k, C, { n: 2, gap: 3 + a * 1.4, half, hot: a < 0.14, glint: half > 0 && a > 0.1 ? k : 0, seed: i + 1, wob: 0.4 + a * 1.1 });
    }
  }
  function drawBack(p, t2, o) {
    const C = fit(o.palette, 8);
    surface(p, C, t2);
    rings(p, C, t2, -1);
  }
  function draw(p, t2, o) {
    const C = fit(o.palette, 8), S2 = o.seed;
    rings(p, C, t2, 1);
    for (const [a] of alive(t2)) {
      if (a < 0.08) {
        p.px(0, 0, WHITE);
        p.px(-1, 0, C[6]);
        p.px(1, 0, C[6]);
        p.glow(0, 0, 8, C[5], 0.5 * (1 - a / 0.08));
      }
      const b = a - 0.04, h = 90 * b - 0.5 * 700 * b * b;
      if (b > 0 && h > 0) {
        p.px(0, -h, WHITE);
        p.px(0, -h + 1, C[5]);
      }
    }
    cycle(t2, D, 10, S2 + 5, (g) => g.range(0.25, 0.45), (age, life, r) => {
      const all = alive(t2), [a] = all[Math.floor(r.next() * all.length)] ?? [0];
      const ang = r.range(0.3, Math.PI - 0.3), R2 = radius(a), k = Math.sin(Math.PI * age / life) * power(a);
      if (k < 0.15 || R2 < 6) return;
      const x = Math.cos(ang) * R2, y = Math.sin(ang) * R2 * SY;
      p.px(x, y, WHITE);
      if (k > 0.5) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + dx, y + dy, C[6]);
      p.glow(x, y, 5, C[5], 0.4 * k);
    });
    p.glow(0, 0, 40, C[4], 0.14);
    p.glow(0, 0, 14, C[5], 0.12);
  }

  // game.js
  var $ = (i) => document.getElementById(i);
  var TOUCH = matchMedia("(pointer:coarse)").matches;
  var RM = !!Setting.d.calm;
  var clamp2 = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  var lerp2 = (a, b, k) => a + (b - a) * k;
  var ease2 = (k) => k * k * (3 - 2 * k);
  var rgb2 = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255];
  var pack = (r, g, b) => (255 << 24 | (b > 255 ? 255 : b < 0 ? 0 : b) << 16 | (g > 255 ? 255 : g < 0 ? 0 : g) << 8 | (r > 255 ? 255 : r < 0 ? 0 : r)) >>> 0;
  var mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  var px = (h) => pack(...rgb2(h));
  var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
  var sd = 7;
  var R = () => {
    sd = Math.imul(sd ^ sd >>> 15, 2246822519) + 2654435769 | 0;
    return ((sd ^ sd >>> 13) >>> 0) / 4294967296;
  };
  var HUE = [{ n: "橙", c: [255, 172, 112] }, { n: "桃", c: [255, 134, 172] }, { n: "水", c: [126, 226, 226] }, { n: "藤", c: [184, 156, 255] }, { n: "若葉", c: [176, 228, 130] }, { n: "朱", c: [246, 104, 88] }];
  var WH = [255, 250, 240];
  for (const h of HUE) {
    h.em = [0, mixc([40, 26, 46], h.c, 0.42), mixc([40, 26, 46], h.c, 0.76), h.c, mixc(h.c, WH, 0.5), mixc(h.c, WH, 0.86), mixc([28, 34, 66], h.c, 0.36), mixc([44, 40, 72], h.c, 0.62), mixc(h.c, WH, 0.04), mixc(h.c, WH, 0.52)];
    h.css = `rgb(${h.c})`;
    const m = (k) => mixc([18, 12, 34], h.c, k).map(Math.round);
    h.pal = [m(0.1), m(0.25), m(0.45), m(0.7), h.c, mixc(h.c, WH, 0.35), mixc(h.c, WH, 0.7), WH].map((c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join(""));
  }
  var A;
  var W = 720;
  var LR;
  var LG;
  var LB;
  var comp;
  var LIT;
  var CR;
  var CG;
  var CB;
  var HSH;
  var OWN;
  var EM;
  var THR;
  var EDGE;
  var SPOTS = [];
  var boards = [];
  var refl = [];
  var dirty = true;
  var glow = 0;
  function build2(id) {
    CUR = SC[id];
    A = buildScene(id);
    W = A.W;
    ({ OWN, EM, THR, EDGE } = A);
    SPOTS = CUR.spots;
    const n = W * WL;
    [LR, LG, LB, HSH] = [0, 0, 0, 0].map(() => new Float32Array(n));
    [LIT, CR, CG, CB] = [0, 0, 0, 0].map(() => new Uint8Array(n));
    comp = new Uint32Array(n);
    sd = 7;
    for (let i = 0; i < n; i++) {
      const c = A.COL[i];
      CR[i] = c >> 16;
      CG[i] = c >> 8;
      CB[i] = c;
      HSH[i] = R();
    }
    refl = SPOTS.map((s, k) => {
      const a = [];
      if (s.refl) {
        for (let i = 0; i < n; i++) if (OWN[i] === k + 1 && EM[i]) a.push(i);
      }
      return a;
    });
    SPOTS.forEach((s) => {
      s.prog = s.to = s.cols.length ? s.cols.length / s.n + (s.cols.length >= s.n ? 0.06 : 0) : 0;
    });
    boards = CUR.boards();
    dirty = true;
    glow = 0;
  }
  var avg = (s) => {
    const a = [0, 0, 0];
    s.cols.forEach((c) => HUE[c].c.forEach((v, i) => a[i] += v / s.cols.length));
    return a;
  };
  function relight() {
    LR.fill(0);
    LG.fill(0);
    LB.fill(0);
    for (const s of SPOTS) {
      if (s.prog <= 0 || !s.cols.length) continue;
      const c = avg(s), p = Math.min(1, s.prog * 1.4);
      for (const l of s.L) {
        const r = l.r * (0.6 + 0.4 * p), k = l.k * p * (0.45 + 0.55 * s.cols.length / s.n), x0 = Math.max(0, l.x - r | 0), x1 = Math.min(W - 1, l.x + r | 0), y0 = Math.max(0, l.y - r | 0), y1 = Math.min(WL - 1, l.y + r * 1.25 | 0), gr = CUR.ground ? CUR.ground(l.x) : B;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const dx = x - l.x, dy = (y - l.y) * (y > l.y ? 0.8 : 1.1), d = Math.sqrt(dx * dx + dy * dy) / r;
          if (d >= 1) continue;
          let f = (1 - d) * (1 - d) * k * 1.5;
          if (l.cone) {
            const a = Math.abs(dx) / (Math.max(3, y - l.y) + 9);
            f = y < l.y - 10 ? f * 0.35 : f * (a < 0.75 ? 1.25 : a < 1 ? 1 : 0.6);
            if (y >= gr - 1) {
              const e = dx / 42, g = (y - gr - 15) / 15, q = 1 - e * e - g * g;
              if (q > 0) f += q * 0.5 * k;
            }
          }
          const i = y * W + x;
          LR[i] += f * c[0] / 255;
          LG[i] += f * c[1] / 255;
          LB[i] += f * c[2] / 255;
        }
      }
    }
  }
  var INK4 = px(527644);
  var DOT2 = px(4612239);
  var DOT1 = px(2768744);
  var DOT0 = px(1318714);
  function compose() {
    for (let y = 0, i = 0; y < WL; y++) for (let x = 0; x < W; x++, i++) {
      const o = OWN[i];
      if (!o) continue;
      const s = SPOTS[o - 1], e = EM[i], th = THR[i];
      if (s.prog <= th) {
        LIT[i] = 0;
        const g = EDGE[i];
        comp[i] = g === 2 ? x + y & 1 ? DOT2 : INK4 : g === 1 ? x + y & 1 ? DOT1 : INK4 : (x & 3) === 0 && (y & 3) === (x & 4) >> 1 ? DOT0 : INK4;
        continue;
      }
      LIT[i] = 1;
      const f = s.prog - th;
      if (f < 0.045 && s.prog < 1.04) {
        const h = HUE[s.cols[s.cols.length - 1]].em[f < 0.02 ? 5 : 4];
        comp[i] = pack(h[0], h[1], h[2]);
        continue;
      }
      if (e) {
        const m2 = s.cols.length, k = e > 5 ? HSH[i] * m2 | 0 : Math.min(m2 - 1, th * s.n | 0), c = HUE[s.cols[k]].em[e];
        if (e > 5) {
          const q2 = 0.76 + Math.min(0.4, LG[i] * 0.4);
          comp[i] = pack(c[0] * q2, c[1] * q2, c[2] * q2);
        } else comp[i] = pack(c[0], c[1], c[2]);
        continue;
      }
      const b = BAY[(y & 3) * 4 + (x & 3)] * 0.55, m = Math.max(LR[i], LG[i], LB[i]), q = m > 1e-3 ? Math.max(0, Math.round(m * 7 + b)) / 7 / m : 0;
      comp[i] = pack(CR[i] * (0.37 + LR[i] * q * 0.88), CG[i] * (0.41 + LG[i] * q * 0.84), CB[i] * (0.6 + LB[i] * q * 0.76));
    }
  }
  var FW = 760;
  var far = new Uint8Array(FW * WL);
  var FT = new Float32Array(FW * WL);
  {
    const F2 = (x, y, v, t2 = 0) => {
      x |= 0;
      y |= 0;
      if (x >= 0 && x < FW && y >= 0 && y < WL) {
        far[y * FW + x] = v;
        FT[y * FW + x] = t2;
      }
    }, FR = (x, y, w, h, v, t2) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) F2(x + i, y + j, v, t2);
    };
    for (let x = 0; x < FW; x++) {
      const a = 96 + Math.sin(x * 0.011 + 1) * 17 + Math.sin(x * 0.031) * 6 + Math.sin(x * 0.083 + 2) * 2, b = 122 + Math.sin(x * 0.017 + 4) * 11 + Math.sin(x * 0.05 + 1) * 4;
      for (let y = a | 0; y < WL; y++) F2(x, y, 1);
      for (let y = b | 0; y < WL; y++) F2(x, y, 2);
      if (R() < 0.35) {
        const h = 3 + R() * 5 | 0;
        for (let j = 0; j < h; j++) FR(x - (j >> 1), b - h + j + 1, j | 1, 1, 2);
      }
    }
    for (let x = -4; x < FW; ) {
      const w = 15 + R() * 20 | 0, h = 20 + R() * 26 | 0, y = WL - 36 - h, fl = R() < 0.4;
      FR(x, y, w, WL - y, 3);
      FR(x + w - 3, y, 3, WL - y, 4);
      if (fl) {
        FR(x - 1, y - 2, w + 2, 2, 4);
        if (R() < 0.5) FR(x + 4, y - 6, 5, 4, 4);
      } else for (let j = 0; j < 6; j++) FR(x - 1 + j, y - j, w + 2 - j * 2, 1, 4);
      for (let wy = y + 5; wy < WL - 38; wy += 8) for (let wx = x + 4; wx < x + w - 6; wx += 7) if (R() < 0.62) FR(wx, wy, 3, 4, 7, 0.12 + R() * 0.88);
      x += w + (R() < 0.25 ? 5 + R() * 9 | 0 : 1);
    }
    FR(0, 122, FW, 2, 5);
    FR(0, 124, FW, 5, 6);
    FR(0, 129, FW, 1, 5);
    for (let x = 10; x < FW; x += 46) {
      FR(x, 129, 6, WL - 129, 6);
      FR(x, 129, 2, WL - 129, 5);
      for (let k = 0; k < 20; k++) {
        const q = Math.round(8 - Math.sqrt(400 - (k - 20) ** 2) * 0.4 + 0);
        FR(x + 6 + k, 130, 1, Math.max(0, 8 + q), 6);
        FR(x + 45 - k, 130, 1, Math.max(0, 8 + q), 6);
      }
    }
    for (let x = 33; x < FW; x += 92) {
      FR(x, 108, 1, 14, 5);
      FR(x - 4, 109, 9, 1, 5);
    }
  }
  var stars = Array.from({ length: 190 }, () => ({ x: R() * 620, y: R(), t: R() < 0.14 ? 0 : R(), p: R() * 7, b: R() < 0.13 }));
  var clouds = Array.from({ length: 6 }, (_, n) => {
    const w = 54 + R() * 62 | 0, h = 20, m = new Uint8Array(w * h), k = 4 + w / 16 | 0;
    for (let i = 0; i < k; i++) {
      const u = (i + 0.5) / k, r = 3.5 + Math.sin(u * Math.PI) * 7 + R() * 2, cx2 = 6 + u * (w - 12), cy = h - 3 - r * 0.55 - R() * 2;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.hypot(x - cx2, y - cy) < r && y < h - 3 + (i & 1)) m[y * w + x] = 2;
    }
    for (let x = 0; x < w; x++) {
      let d = 0;
      for (let y = 0; y < h; y++) if (m[y * w + x]) {
        m[y * w + x] = d < 1 ? 4 : d < 4 ? 3 : 2;
        d++;
      } else d = 0;
      let e = 0;
      for (let y = h - 1; y >= 0; y--) if (m[y * w + x]) {
        if (e < 3 && m[y * w + x] === 2) m[y * w + x] = 1;
        e++;
      }
    }
    return { w, h, m, x: R() * 700, y: 0.1 + n * 0.075, v: 1.1 + R() * 1.4 };
  });
  var cv = $("c");
  var cx = cv.getContext("2d");
  var low = document.createElement("canvas");
  var lx = low.getContext("2d");
  var vw = 0;
  var vh = 0;
  var S = 4;
  var dpr = 1;
  var wr = 0;
  var oy = 0;
  var oy0 = 0;
  var wr0 = 0;
  var pan = 0;
  var cam = 0;
  var img;
  var buf;
  var fr;
  function size() {
    dpr = Math.min(3, devicePixelRatio || 1);
    const w = innerWidth * dpr, h = innerHeight * dpr;
    S = Math.max(1, Math.round(Math.min(h / 208, w / (w < h * 0.75 ? 186 : 230))));
    vw = Math.min(700, Math.ceil(w / S));
    vh = Math.ceil(h / S);
    if (vw * S < w) {
      S = Math.ceil(w / 700);
      vw = Math.ceil(w / S);
      vh = Math.ceil(h / S);
    }
    wr0 = wr = Math.round(vh * (vh > vw * 1.2 ? 0.79 : 0.84));
    oy0 = oy = WL - wr;
    low.width = vw;
    low.height = vh;
    img = lx.createImageData(vw, vh);
    buf = new Uint32Array(img.data.buffer);
    fr = createFrame(vw, vh);
    cv.width = vw * S;
    cv.height = vh * S;
    cv.style.width = vw * S / dpr + "px";
    cv.style.height = vh * S / dpr + "px";
  }
  addEventListener("resize", size);
  size();
  var halo = HUE.map((h) => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d"), q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 8; i++) {
      const k = i / 8;
      q.addColorStop(k, `rgba(${h.c},${(1 - k) ** 2.4})`);
    }
    g.fillStyle = q;
    g.fillRect(0, 0, 128, 128);
    return c;
  });
  var me = { x: 64, y: 128, vx: 0, vy: 0, c: 0 };
  var grains = [];
  var trail = [];
  var parts = [];
  var fx = [];
  var target = null;
  var held = null;
  var keys = {};
  var sel = 0;
  var dwell = 0;
  var t = 0;
  var mode = "title";
  var lastLit = 0;
  var wipe = 0;
  var wipeDir = 0;
  var wipeMid = null;
  var trainX = -999;
  var trainAt = 60;
  var visits = 0;
  var rip = 0;
  var near = null;
  var pend = null;
  var play = 0;
  var fish = null;
  var fishAt = 24;
  var te = 0;
  var HQ = [];
  var kept = {};
  var papers = [];
  var talkN = {};
  var hintN = {};
  var tk = null;
  var used = {};
  var carriedL = () => grains.filter((g) => g.st === 1);
  var vis = (s) => !s.when || s.when();
  var full = (s) => s.cols.length >= s.n;
  var spawn = (x, y, c) => grains.push({ x, y, hx: x, hy: y, c, p: R() * 7, st: 0, vx: 0, vy: 0, a: 0 });
  var airY = (x) => {
    const g = CUR.ground ? CUR.ground(x) : B;
    return Math.max(oy0 + 20, g - 128) + R() * Math.max(20, g - Math.max(oy0 + 20, g - 128) - 22);
  };
  var rare = () => {
    const n = [0, 0, 0];
    grains.forEach((g) => g.st < 2 && g.c < 3 && n[g.c]++);
    return n.indexOf(Math.min(...n));
  };
  function seed(carry = []) {
    grains = [];
    if (!spent()) for (let i = 0; i < W / 42; i++) {
      const x = (i + 0.2 + R() * 0.6) * 42;
      spawn(x, airY(x), i % 3);
    }
    carry.forEach((c) => {
      spawn(me.x, me.y, c);
      grains[grains.length - 1].st = 1;
    });
  }
  var msgTimer;
  var say = (m, ms = 0) => {
    const e = $("msg");
    clearTimeout(msgTimer);
    if (!m) {
      e.classList.remove("on");
      return;
    }
    e.textContent = m;
    e.classList.add("on");
    msgTimer = setTimeout(() => e.classList.remove("on"), ms || 2600 + m.length * 110);
  };
  function hud() {
    const n = [0, 0, 0, 0, 0, 0];
    carriedL().forEach((g) => n[g.c]++);
    if (!n[sel]) {
      const o = n.findIndex((v) => v);
      if (o >= 0) sel = o;
    }
    me.c = n[sel] ? sel : me.c;
    document.querySelectorAll("#bag button").forEach((b, i) => {
      b.setAttribute("aria-pressed", i === sel && n[i] > 0);
      b.disabled = !n[i];
      b.hidden = i > 2 && !n[i];
      b.querySelector("b").textContent = n[i];
      b.setAttribute("aria-label", HUE[i].n + "の粒 " + n[i] + "個");
    });
    $("prog").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<i class="${i < F.ch ? "d" : i === F.ch ? "n" : ""}"></i>`).join("");
    $("prog").setAttribute("aria-label", `${F.ch || 1}章 / 8章`);
  }
  var KEY1 = "hitotsubu.v2";
  var snap = () => ({ v: 2, album: Album.d, F, kept, papers, talkN, hintN, scene: CUR.id, x: me.x, y: me.y, play, carry: carriedL().map((g) => g.c), L: Object.fromEntries(Object.values(SC).map((s) => [s.id, Object.fromEntries(s.spots.filter((q) => q.cols.length).map((q) => [q.id, q.cols]))])) });
  var save = () => {
    if (mode !== "play") return;
    try {
      Store.setItem(KEY1, JSON.stringify(snap()));
    } catch {
    }
  };
  var read = () => {
    try {
      const d = JSON.parse(Store.getItem(KEY1));
      return d && d.v === 2 ? d : null;
    } catch {
      return null;
    }
  };
  function restore(d) {
    Album.merge(d.album);
    seeOld(d);
    F = d.F || {};
    kept = d.kept || {};
    papers = d.papers || [];
    talkN = d.talkN || {};
    hintN = d.hintN || {};
    play = d.play || 0;
    for (const k in SC) SC[k].spots.forEach((s) => {
      const c = d.L?.[k]?.[s.id];
      s.cols = Array.isArray(c) ? c.filter((q) => q >= 0 && q < 6).slice(0, s.n) : [];
    });
    for (const k in SC) {
      const G2 = {};
      SC[k].spots.forEach((q) => q.grp && (G2[q.grp] = G2[q.grp] || []).push(q));
      for (const g of Object.values(G2)) if (wrong(g)) g.forEach((q) => q.cols = []);
    }
    const id = SC[d.scene] ? d.scene : "street";
    build2(id);
    me.x = clamp2(d.x || 64, 8, W - 8);
    me.y = d.y || 128;
    cam = clamp2(me.x - vw / 2, 0, Math.max(0, W - vw));
    seed((d.carry || []).filter((c) => c >= 0 && c < 6));
  }
  function seeOld(d) {
    const c = d.F?.ch | 0;
    (d.papers || []).forEach((n) => Album.add("papers", n));
    Object.keys(d.talkN || {}).forEach((k) => PEOPLE.some((p) => p[0] === k) && Album.add("people", k));
    if (c > 3) Album.add("people", "sumi");
    [["street", 1], ["slope", 2], ["school", 3], ["canal", 5], ["alley", 6], ["hill", 7]].forEach(([k, n]) => c >= n && Album.add("tunes", k));
  }
  function fresh(loop2 = 0) {
    F = loop2 ? { loop: loop2 } : {};
    kept = {};
    papers = [];
    talkN = {};
    hintN = {};
    play = 0;
    for (const k in SC) SC[k].spots.forEach((s) => s.cols = []);
    if (loop2) {
      SC.street.spots.find((s) => s.id === "clock").cols = [0, 0, 0];
    }
    build2("street");
    me.x = 64;
    me.y = 128;
    cam = 0;
    trail = [];
    parts = [];
    seed();
  }
  function lightSpot(s, c, quiet) {
    const was = full(s);
    if (was) {
      s.cols.push(c);
      s.cols.shift();
    } else s.cols.push(c);
    s.to = s.cols.length / s.n + (full(s) ? 0.06 : 0);
    dirty = true;
    const f = full(s);
    if (f && s.part) Au.add(s.part, s.cols[0]);
    if (quiet) return;
    Au.place(c, f);
    lastLit = t;
    fx.push(createFx(collect_burst_exports, { x: s.x, y: s.y + 30, palette: HUE[c].pal, seed: 1 + (t * 10 | 0), light: 0.75 }));
    puff(s.x, s.y, c, 26);
    if (f && !was) {
      if (s.grp) {
        const g = SPOTS.filter((q) => q.grp === s.grp);
        if (g.every(full)) {
          if (g.every((q) => q.cols[0] === q.want)) CUR.onGroup(s.grp);
          else setTimeout(() => {
            if (!wrong(g)) return;
            g.forEach((q) => {
              q.cols.forEach((v) => giveBack(v, q));
              q.cols = [];
              q.prog = q.to = 0;
            });
            dirty = true;
            Au.sfx("off");
            say("どれかが、ちがうみたい。粒は、もどってきた。");
            hud();
          }, 1300);
        }
      } else CUR.onLit(s.id);
    }
    hud();
    save();
  }
  var spent = () => F.time && !F.done;
  var wrong = (g) => g.every(full) && !g.every((q) => q.cols[0] === q.want);
  var puff = (x, y, c, n) => {
    for (let k = 0; k < (RM ? 6 : n); k++) {
      const a = R() * 6.28, v = 10 + R() * 46;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 12, l: 0.8 + R() * 1.4, a: 0, c, g: -6 });
    }
  };
  var giveBack = (c, o) => {
    spawn(o.x, o.y, c);
    grains[grains.length - 1].st = 1;
  };
  var pending = (s) => grains.filter((g) => g.st === 2 && g.to === s).length;
  function place(s) {
    const cs = carriedL();
    if (!cs.length) {
      say("粒が足りない。漂っている粒を集めてこよう。");
      return;
    }
    const g = cs.find((q) => q.c === sel) || cs[0];
    if (s.want != null && !s.grp && g.c !== s.want) {
      say(s.refl ? "色がちがうみたい。水の中の窓と、くらべてみよう。" : "この色ではないみたい。");
      Au.sfx("off");
      return;
    }
    g.st = 2;
    g.a = 0;
    g.x0 = g.x;
    g.y0 = g.y;
    g.to = s;
    hud();
  }
  function acts() {
    if (mode !== "play" || tk || wipeDir) return [];
    const a = [];
    for (const b of boards) if (!b.when || b.when()) for (const q of b.acts()) {
      q.brd = b.id || "";
      a.push(q);
    }
    for (const n of CUR.npcs) if (n.when()) a.push({ x: n.x, y: n.y - (n.id === "gon" ? 6 : 12), r: 15, label: "話す", npc: n, act() {
      talk(n);
    } });
    for (const s of SPOTS) if (vis(s) && !full(s) && !(spent() && s.id !== "clock")) {
      if (s.cols.length + pending(s) < s.n) a.push({ x: s.x, y: s.y, r: 15, label: "ともす", spot: s, act() {
        place(s);
      } });
    }
    for (const l of CUR.looks) if (!l.when || l.when()) a.push({ x: l.x, y: l.y, r: 10, label: "調べる", act() {
      scene(l.text.map((v) => ["*", v]));
    } });
    for (const e of CUR.exits) {
      const op = !e.when || e.when();
      if (op || e.shut?.()) a.push({ x: e.x, y: e.y, r: 16, label: op ? e.label : "調べる", exit: op && e, act() {
        if (op) {
          e.go?.();
          go(e.to, e.tx, e.ty);
        } else say(e.shut());
      } });
    }
    CUR.papers.forEach((p) => {
      if (!papers.includes(p.n) && (!p.when || p.when())) a.push({ x: p.x, y: p.y, r: 12, label: "拾う", paper: p, act() {
        papers.push(p.n);
        Album.add("papers", p.n);
        Au.solve();
        puff(p.x, p.y, 2, 18);
        scene([["*", "紙片を見つけた。子どもの字で、こう書いてある。"], ["paper", PAPERS[p.n]]]);
        save();
      } });
    });
    for (const it of Album.items()) if (it.sc === CUR.id && !Album.has("items", it.id)) a.push({ x: it.x, y: it.y, r: 12, label: "拾う", item: it, act() {
      Album.add("items", it.id);
      Au.solve();
      puff(it.x, it.y, 0, 18);
      const l = [...it.again && ITEMS.filter((i) => i.again && Album.has("items", i.id)).length === 1 ? [["*", "前の夜には、なかったもの。"]] : [], ["item", `「${it.name}」を見つけた。
${it.text}`, it.art]];
      if (Album.d.items.length === 1) l.push(["*", "だれかの、わすれもの。見つけたものは、メニューの「コレクション」にならびます。"]);
      if (Album.all()) l.push(["*", "わすれものは、これでぜんぶ。いちばん下に、紙が一枚のこっていた。"], ["item", LAST_ITEM.text, LAST_ITEM.art]);
      scene(l);
    } });
    if (!a.some((q) => Math.hypot(q.x - me.x, q.y - me.y) < q.r + 3) && carriedL().length) {
      for (const s of SPOTS) if (full(s) && s.want == null && !spent() && Math.hypot(s.x - me.x, s.y - me.y) < 9) a.push({ x: s.x, y: s.y, r: 9, label: "色を変える", act() {
        place(s);
      } });
    }
    return a;
  }
  var pickNear = (list, x, y, pad = 0) => {
    let b = null, bd = 1e9;
    for (const a of list) {
      const d = Math.hypot(a.x - x, a.y - y);
      if (d < a.r + pad && d < bd) {
        bd = d;
        b = a;
      }
    }
    return b;
  };
  var doAct = () => {
    if (near && !tk) {
      if (near.brd) used[near.brd] = (used[near.brd] | 0) + 1;
      near.act();
      if (!near?.spot) co.acted = 1;
      near = null;
      hud();
      save();
    }
  };
  function scene(lines, cb) {
    if (!lines.length) return cb?.();
    tk = { lines, i: 0, n: 0, cb };
    target = held = pend = null;
    keys = {};
    showLine();
  }
  var find = (id) => CUR.npcs.find((n) => n.id === id);
  function talk(n) {
    if (PEOPLE.some((p) => p[0] === n.id)) Album.add("people", n.id);
    const c = talkN[n.id] | 0, ls = n.talk(c).map((v) => v[0] === "*" ? ["*", v.slice(1)] : [n.id, v]);
    talkN[n.id] = c + 1;
    scene(ls, () => {
      n.end?.();
      hud();
      save();
    });
  }
  function showLine() {
    const [w, s, art] = tk.lines[tk.i];
    tk.n = 0;
    tk.s = s;
    const e = $("talk"), n = w === "*" || w === "paper" || w === "item" ? null : find(w);
    tk.npc = n;
    e.className = w === "paper" ? "paper" : n ? "" : w === "item" ? "nar item" : "nar";
    if (art) drawIcon($("pic"), art);
    $("who").textContent = n ? n.name : "";
    $("who").hidden = !n;
    $("txt").textContent = "";
    $("ghost").textContent = s;
    e.hidden = false;
    say("");
    tk.pos = "";
  }
  function nextLine() {
    if (!tk) return;
    if (tk.n < tk.s.length) {
      tk.n = tk.s.length;
      $("txt").textContent = tk.s;
      return;
    }
    if (++tk.i < tk.lines.length) {
      showLine();
      return;
    }
    const cb = tk.cb;
    tk = null;
    $("talk").hidden = true;
    cb?.();
  }
  function stepTalk(dt) {
    const a = Math.floor(tk.n);
    tk.n = Math.min(tk.s.length, tk.n + dt * [15, 26, 52, 9999][Setting.d.speed]);
    const b = Math.floor(tk.n);
    if (b !== a) {
      $("txt").textContent = tk.s.slice(0, b);
      if (tk.npc && b % 3 === 0) Au.sfx("talk", b);
    }
    $("talk").classList.toggle("more", tk.n >= tk.s.length);
    const n = tk.npc;
    if (n) {
      const e = $("talk"), k = S / dpr, x = (n.x - cam) * k, h = n.hidden ? n.id === "gon" ? 16 : 20 : n.look?.kid ? 24 : 29, y = (n.y - oy - h) * k, w = e.offsetWidth, l = clamp2(x - w / 2, 10, innerWidth - w - 10);
      const p = `${l | 0},${y | 0}`;
      if (p !== tk.pos) {
        tk.pos = p;
        e.style.left = l + "px";
        e.style.top = Math.max(8, y - e.offsetHeight - 8) + "px";
        e.style.setProperty("--tail", clamp2(x - l, 18, w - 18) + "px");
      }
    } else {
      const e = $("talk");
      e.style.left = e.style.top = "";
    }
  }
  var resumeSong = () => {
    if (mode === "title") {
      titleSong();
      return;
    }
    Au.scene(CUR.song);
    SPOTS.forEach((s) => full(s) && s.part && Au.add(s.part, s.cols[0]));
  };
  var titleSong = () => {
    Au.scene("title");
    Au.add("lantern", 0);
    Au.add("clock", 1);
    Au.add("tree", 0);
  };
  function go(id, x, y) {
    if (wipeDir) return;
    const f = () => {
      const carry = carriedL().map((g) => g.c);
      build2(id);
      me.x = x;
      me.y = y;
      me.vx = me.vy = 0;
      trail = [];
      parts = [];
      fx = [];
      target = held = pend = null;
      seed(carry);
      cam = clamp2(me.x - vw / 2, 0, Math.max(0, W - vw));
      viewY(1);
      trainX = -999;
      fish = null;
      glow = litK();
      resumeSong();
      Album.add("tunes", CUR.id);
      CUR.enter?.();
      lastLit = t;
      hud();
      save();
      if (!titleOn) say(CUR.name);
    };
    say("");
    wipeMid = f;
    wipeDir = 1;
    if (RM) wipe = 1.2;
  }
  var titleOn = 0;
  var litK = () => {
    const v = SPOTS.filter(full).length / SPOTS.length;
    return v;
  };
  function chapter(n) {
    F.ch = n;
    if (n === 3) F.seen_school = 1;
    const e = $("chap");
    e.textContent = CHAPTER[n];
    if (n > 3) Album.add("people", "sumi");
    e.classList.add("on");
    titleOn = 1;
    Album.add("tunes", CUR.id);
    setTimeout(() => {
      e.classList.remove("on");
      titleOn = 0;
      const g = goal();
      if (g && mode === "play") say(g[1] + "。", 5200);
    }, n === 1 ? 3600 : 4200);
    hud();
    save();
  }
  Object.assign(G, {
    HUE,
    say,
    chapter,
    scene,
    get t() {
      return t;
    },
    get me() {
      return me;
    },
    get near() {
      return near;
    },
    solve(m, quiet) {
      Au.solve();
      puff(me.x, me.y, me.c, 30);
      lastLit = t;
      if (m) say(m, 5200);
      hud();
      setTimeout(save, 50);
    },
    sfx: (k, c) => Au.sfx(k, c),
    note: (m) => Au.note(m),
    carried: () => carriedL().length,
    take(ok) {
      const cs = carriedL().filter((g2) => ok(g2.c)), g = cs.find((q) => q.c === sel) || cs[0];
      if (!g) return null;
      grains.splice(grains.indexOf(g), 1);
      hud();
      return g.c;
    },
    give(c, o) {
      giveBack(c, o);
      sel = c;
      hud();
    },
    keep(id, v) {
      if (v !== void 0) {
        kept[id] = v;
        save();
      }
      return kept[id];
    },
    goto(x, y) {
      target = { x, y };
    },
    leaf(x, y, c, fl) {
      parts.push({ x, y, vx: -3 - R() * 5, vy: 7 + R() * 5, l: 9, a: 0, c, g: 0, w: 1 + R() * 6, up: 1, leaf: 1, fl });
    },
    H(x, y, r, c, a) {
      HQ.push([x, y, r, c, a]);
    },
    ending
  });
  function update(dt) {
    t += dt;
    if (mode === "play") {
      play += dt;
    }
    if (mode === "end") {
      updateEnd(dt);
      return;
    }
    let ax = 0, ay = 0;
    if (!tk) {
      if (keys.a) ax--;
      if (keys.d) ax++;
      if (keys.w) ay--;
      if (keys.s) ay++;
    }
    if (ax || ay) {
      target = null;
      pend = null;
    }
    if (held && !tk && performance.now() - held.t > 140) target = { x: held.x * dpr / S + cam, y: held.y * dpr / S + oy };
    if (target && mode === "play" && !(ax || ay)) {
      const dx = target.x - me.x, dy = target.y - me.y, d = Math.hypot(dx, dy), v = Math.min(1, d / (pend ? 14 : 24));
      ax = dx / (d || 1) * v;
      ay = dy / (d || 1) * v;
      if (d < 1.2 && !held) target = null;
    } else if (ax && ay) {
      ax *= 0.707;
      ay *= 0.707;
    }
    if (mode === "title") {
      const q = t * (RM ? 0.012 : 0.03);
      target = { x: W / 2 - Math.cos(q) * (W / 2 - 70), y: Math.min(126, CUR.ground ? CUR.ground(me.x) - 44 : 126) + Math.sin(t * 0.23) * 22 };
      const dx = target.x - me.x, dy = target.y - me.y, d = Math.hypot(dx, dy) || 1, v = Math.min(0.35, d / 60);
      ax = dx / d * v;
      ay = dy / d * v;
    }
    const sp = 108, k = 1 - Math.exp(-dt * 5.4);
    me.vx += (ax * sp - me.vx) * k;
    me.vy += (ay * sp - me.vy) * k;
    const fl = WL + 14;
    me.x = clamp2(me.x + me.vx * dt, 6, W - 6);
    me.y = clamp2(me.y + me.vy * dt, Math.max(Math.min(oy0, -6) + 8, -90), Math.min(fl, oy0 + vh - 24));
    if (R() < 0.35 * Math.hypot(me.vx, me.vy) / 60) parts.push({ x: me.x, y: me.y, vx: -me.vx * 0.1, vy: -me.vy * 0.1 + 4, l: 0.7, a: 0, c: me.c, g: 3 });
    trail.unshift({ x: me.x, y: me.y });
    if (trail.length > 200) trail.pop();
    let n = 0;
    const landed = [];
    for (const g of grains) {
      g.a += dt;
      if (g.st === 0) {
        if (spent()) {
          g.vy -= 30 * dt;
          g.y += g.vy * dt;
          continue;
        }
        const d = Math.hypot(g.x - me.x, g.y - me.y);
        if (mode === "play" && d < 24 && carriedL().length < 9) {
          const f = (1 - d / 24) * 260;
          g.vx += (me.x - g.x) / (d || 1) * f * dt;
          g.vy += (me.y - g.y) / (d || 1) * f * dt;
          if (d < 6) {
            g.st = 1;
            Au.pick(g.c, visits++);
            for (let q = 0; q < 5; q++) parts.push({ x: g.x, y: g.y, vx: (R() - 0.5) * 40, vy: (R() - 0.5) * 40, l: 0.5, a: 0, c: g.c, g: 0 });
            if (carriedL().length === 1) sel = g.c;
            hud();
          }
        } else {
          const wx = g.hx + Math.sin(t * 0.5 + g.p) * 7 + Math.sin(t * 1.13 + g.p * 2) * 2, wy = g.hy + Math.sin(t * 0.7 + g.p * 3) * 4;
          g.vx += ((wx - g.x) * 2 - g.vx * 2) * dt;
          g.vy += ((wy - g.y) * 2 - g.vy * 2) * dt;
        }
        g.x += g.vx * dt;
        g.y += g.vy * dt;
      } else if (g.st === 1) {
        if (spent()) {
          g.st = 0;
          g.vy = -6;
          continue;
        }
        n++;
        const q = trail[Math.min(trail.length - 1, n * 7 + 3)] || me, wx = q.x + Math.sin(t * 2 + g.p) * 2, wy = q.y + Math.cos(t * 2.3 + g.p) * 2, f = 1 - Math.exp(-dt * 9);
        g.x = lerp2(g.x, wx, f);
        g.y = lerp2(g.y, wy, f);
      } else if (g.st === 2) {
        const s = g.to, u = clamp2(g.a / 0.42), e = u * u;
        g.x = lerp2(g.x0, s.x, e);
        g.y = lerp2(g.y0, s.y, e) - Math.sin(u * 3.14) * 16;
        if (u >= 1) {
          g.st = 9;
          landed.push(g);
        }
      }
    }
    if (landed.length) {
      grains = grains.filter((g) => g.st !== 9);
      landed.forEach((g) => lightSpot(g.to, g.c));
    }
    if (spent()) grains = grains.filter((g) => g.y > -140);
    else if (mode === "play" && grains.filter((g) => g.st === 0).length < W / 46 && R() < dt * 0.9) {
      const x = 20 + R() * (W - 40);
      spawn(x, airY(x), rare());
    }
    const list = acts();
    near = tk ? null : pickNear(list, me.x, me.y);
    if (pend) {
      const a = pickNear(list, pend.x, pend.y, 1);
      if (!a) pend = null;
      else if (Math.hypot(me.x - (pend.big ? target?.x ?? me.x : a.x), me.y - (pend.big ? target?.y ?? me.y : a.y)) < (pend.big ? 3 : Math.min(a.r * 0.75, 9))) {
        near = a;
        pend = null;
        doAct();
      }
    }
    if (near?.spot && near.spot.want == null && carriedL().length && !pend) {
      dwell += dt;
      if (dwell > 0.42) {
        place(near.spot);
        dwell = 0.12;
      }
    } else dwell = 0;
    for (const b of boards) if (!b.when || b.when()) b.update?.(dt);
    {
      const e = $("act"), show = near && !tk && !(near.brd && used[near.brd] > 1) && !(near.spot && near.spot.want == null && carriedL().length);
      e.hidden = !show;
      if (show) {
        const k2 = S / dpr, l = (TOUCH ? "" : "Space　") + near.label;
        if (e.textContent !== l) e.textContent = l;
        e.style.left = clamp2((me.x - cam) * k2, 60, innerWidth - 60) + "px";
        e.style.top = clamp2((me.y - oy + 13) * k2, 40, innerHeight - 120) + "px";
      }
    }
    if (tk) stepTalk(dt);
    rip -= dt;
    if (me.y > WL - 6 && Math.hypot(me.vx, me.vy) > 14 && rip < 0) {
      rip = 0.9;
      fx.push(createFx(ripples_exports, { x: me.x | 0, y: Math.max(WL + 6, me.y | 0), light: 0.25, palette: ["#0a1428", "#16294a", "#2a4a74", "#5b88a8", "#a8d4dc", "#ffffff"] }));
      if (Au.ctx) Au.pick(2, visits % 4);
    }
    coach(dt);
    common(dt);
    const cw = Math.max(0, W - vw), look = clamp2(me.x + me.vx * 0.35 - vw / 2, 0, cw);
    cam += (look - cam) * (1 - Math.exp(-dt * 2.8));
    cam = W < vw ? (W - vw) / 2 : clamp2(cam, 0, cw);
    viewY(1 - Math.exp(-dt * 3));
    if (wipeDir) {
      wipe += wipeDir * dt * 1.5;
      if (wipe > 1.25 && wipeDir > 0) {
        wipe = 1.25;
        wipeDir = -1;
        const f = wipeMid;
        wipeMid = null;
        f?.();
      }
      if (wipe <= 0) {
        wipe = 0;
        wipeDir = 0;
      }
    }
  }
  var viewY = (k) => {
    const m = Math.max(0, oy0 + 6), b = boards.find((b2) => b2.box && !F[b2.id] && (!b2.when || b2.when()) && me.x > b2.box[0] && me.x < b2.box[2] && me.y > b2.box[1] && me.y < b2.box[3]), w = Math.max(clamp2(oy0 + vh * 0.34 - me.y, 0, m), b ? clamp2(oy0 - b.box[1], 0, m) : 0);
    pan += (w - pan) * k;
    oy = oy0 - Math.round(pan);
    wr = Math.min(vh, WL - oy);
  };
  function common(dt) {
    for (const s of SPOTS) if (s.prog < s.to) {
      s.prog = Math.min(s.to, s.prog + dt * (RM ? 4 : 0.62));
      dirty = true;
    }
    glow += ((mode === "end" ? 1 : litK() * 0.8) - glow) * (1 - Math.exp(-dt * 0.8));
    parts = parts.filter((p) => {
      p.a += dt;
      p.vy += p.g * dt;
      p.vx *= 1 - dt * 1.6;
      p.vy *= p.up ? 1 : 1 - dt * 1.6;
      p.x += p.vx * dt + (p.w ? Math.sin(t * 1.5 + p.w) * dt * 7 : 0);
      p.y += p.vy * dt;
      return p.a < p.l && p.y < WL + 30;
    });
    if (mode !== "end") {
      if (trainAt < t && F.ch < 8) {
        trainX = -190;
        trainAt = t + 70;
      }
      if (trainX > -300 && trainX < 900) trainX += dt * 62;
    }
    if (!fish && t > fishAt) fish = { u: 0, y: 0.2 + R() * 0.4, d: R() < 0.5 ? 1 : -1, s: CUR.fish ? 2 : 1 };
    if (fish) {
      fish.u += dt * (CUR.fish ? 0.045 : 0.07);
      if (fish.u > 1.25) {
        fish = null;
        fishAt = t + 34 + R() * 26;
      }
    }
    fx.forEach((f) => f.update(dt));
    fx = fx.filter((f) => !(f.meta.id === "water/ripples" || f.meta.loop ? f.t > 1.7 : f.done()));
    clouds.forEach((c) => c.x = (c.x + c.v * dt) % 820);
  }
  var KB = (k) => `<span class="k">${k.split(" ").map((v) => `<kbd>${v}</kbd>`).join("")}</span>`;
  var COACH = [
    // [文, できたか]
    [TOUCH ? "画面を指でなぞると、そちらへ動きます" : KB("W A S D") + "<span>で動く。マウスの長押しでも動けます</span>", () => co.move > 70],
    ["ただよう光の粒に近づくと、ついてきます", () => carriedL().length > 0 || SPOTS.some((s) => s.cols.length)],
    ["点線の輪に重なると、灯りがともります", () => SPOTS.some((s) => s.cols.length)],
    [TOUCH ? "人や物にふれると、話す、調べる、拾う" : KB("Space") + "<span>人や物のそばで、話す、調べる、拾う</span>", () => co.acted],
    [TOUCH ? "こまったら、右上の「手帳」へ。ヒントもあります" : KB("N") + "<span>こまったら「手帳」へ。ヒントもあります</span>", () => co.note || co.t > 9],
    [TOUCH ? "下の粒にふれると、置く色を選べます" : KB("Q E") + "<span>で、置く色を選ぶ。下の粒のクリックでも</span>", () => co.pick || co.t > 12]
  ];
  var co = { move: 0, acted: 0, note: 0, pick: 0, t: 0, ok: 0, at: -1 };
  function coach(dt) {
    const e = $("coach"), i = F.coach;
    if (i == null || i >= COACH.length) {
      if (co.at !== -1) {
        co.at = -1;
        e.classList.remove("on");
        $("book").classList.remove("hint");
      }
      return;
    }
    co.move += Math.hypot(me.vx, me.vy) * dt;
    const wait = titleOn || tk || wipeDir || i === 5 && (!F.gen || new Set(carriedL().map((g) => g.c)).size < 2);
    if (co.ok > 0) {
      co.ok -= dt;
      if (co.ok <= 0) {
        F.coach = i + 1;
        co.t = 0;
        co.pick = 0;
        e.classList.remove("on", "ok");
        co.at = -2;
        co.gap = 0.5;
      }
      return;
    }
    if (co.gap > 0) {
      co.gap -= dt;
      return;
    }
    if (wait && !COACH[i][1]()) {
      e.classList.remove("on");
      $("book").classList.remove("hint");
      return;
    }
    if (!wait) {
      if (co.at !== i) {
        co.at = i;
        e.innerHTML = COACH[i][0];
        co.t = 0;
      }
      e.classList.add("on");
      $("book").classList.toggle("hint", i === 4);
      co.t += dt;
    }
    if (COACH[i][1]() && (co.t > 1.4 || wait)) {
      $("book").classList.remove("hint");
      if (co.at === i && !wait) {
        e.classList.add("ok");
        co.ok = 0.9;
      } else {
        F.coach = i + 1;
        co.t = 0;
        co.pick = 0;
      }
    }
  }
  var coachReset = () => {
    Object.assign(co, { move: 0, acted: 0, note: 0, pick: 0, t: 0, ok: 0, gap: 0, at: -2 });
    $("coach").className = "";
    $("book").classList.remove("hint");
  };
  var mix2 = (a, b, k) => mixc(rgb2(a), rgb2(b), k);
  var C0 = 0;
  var V = (x, y, r, g, b) => {
    x = Math.floor(x) - C0;
    y = Math.floor(y) - oy;
    if (x < 0 || x >= vw || y < 0 || y >= wr) return;
    buf[y * vw + x] = pack(r, g, b);
  };
  var pxl = (x, y, c, a = 1) => {
    x = Math.floor(x) - C0;
    y = Math.floor(y) - oy;
    if (x < 0 || x >= vw || y < 0 || y >= wr) return;
    const p = y * vw + x;
    if (a >= 1) {
      buf[p] = pack(c[0], c[1], c[2]);
      return;
    }
    const q = buf[p];
    buf[p] = pack(lerp2(q & 255, c[0], a), lerp2(q >> 8 & 255, c[1], a), lerp2(q >> 16 & 255, c[2], a));
  };
  var lm = [1, 1, 1];
  var mask = 0;
  var lm0 = (x, y, mn = 0.3) => {
    const i = clamp2(y | 0, 0, WL - 1) * W + clamp2(x | 0, 0, W - 1);
    lm = [clamp2(mn + LR[i] * 0.95, 0, 1.15), clamp2(mn + 0.04 + LG[i] * 0.92, 0, 1.15), clamp2(mn + 0.16 + LB[i] * 0.85, 0, 1.15)];
  };
  var D2 = (x, y, w, h, c) => {
    const r = (c >> 16) * lm[0], g = (c >> 8 & 255) * lm[1], b = (c & 255) * lm[2];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (mask) {
        const p = (Math.floor(y) + j) * W + Math.floor(x) + i;
        if (!EM[p] || !LIT[p]) continue;
      }
      V(x + i, y + j, r, g, b);
    }
  };
  function person(x, y, o) {
    x = Math.round(x);
    y = Math.round(y);
    const d = o.dir || 1, w = o.walk, bob = w != null ? Math.floor(w * 2) & 1 : 0, by = y - bob + (o.sit ? 3 : o.kid ? 3 : 0);
    const hr = o.hair, lg = o.kid ? 3 : 6, sk = o.skin || 15778980, ct = o.coat, dk = mixc(rgb2(ct), [20, 20, 50], 0.35).reduce((a, v) => a << 8 | v, 0);
    if (o.sit) {
      D2(x - 2 + (d > 0 ? 0 : -3), by - 6, 7, 3, o.pants);
      D2(x + (d > 0 ? 3 : -3), by - 4, 2, 5, o.pants);
      D2(x + (d > 0 ? 3 : -4), by + 1, 3, 1, 2761776);
    } else if (w != null) {
      const q = Math.floor(w * 4) & 3, a = [2, 0, -2, 0][q];
      D2(x - 1 + a, y - lg, 2, lg - (q === 3 ? 1 : 0), o.pants);
      D2(x - 1 - a, y - lg, 2, lg - (q === 1 ? 1 : 0), mixc(rgb2(o.pants), [10, 10, 30], 0.3).reduce((s, v) => s << 8 | v, 0));
      D2(x - 1 + a + (d > 0 ? 0 : -1), y - 1, 3, 1, 2761776);
      D2(x - 1 - a + (d > 0 ? 0 : -1), y - 1, 3, 1, 2761776);
    } else {
      D2(x - 2, y - lg, 2, lg, o.pants);
      D2(x + 1, y - lg, 2, lg, o.pants);
      D2(x - 3, y - 1, 3, 1, 2761776);
      D2(x + 1, y - 1, 3, 1, 2761776);
    }
    D2(x - 3, by - 13, 7, 8, ct);
    D2(x - 3, by - 13, 2, 8, d > 0 ? dk : ct);
    D2(x + 2, by - 13, 2, 8, d > 0 ? ct : dk);
    if (o.scarf) {
      D2(x - 3, by - 14, 7, 2, o.scarf);
      D2(x - 3 * d, by - 13, 2, 5, o.scarf);
    }
    const nx = x + (o.nod || 0) * d, hy = by - 20 + (o.nod || 0);
    D2(nx - 3, hy, 7, 6, o.back ? hr : sk);
    D2(nx - 3, hy - 1, 7, 3, hr);
    D2(nx - 2, hy - 2, 5, 1, hr);
    if (!o.back) {
      D2(d > 0 ? nx - 3 : nx + 2, hy, 2, o.long ? 9 : 4, hr);
      D2(d > 0 ? nx - 1 : nx + 1, hy + 2, 1, 2, hr);
      V(nx + d, hy + 3, 50, 34, 44);
      V(nx + 3 * d, hy + 3, 50, 34, 44);
    } else if (o.long) D2(nx - 3, hy + 4, 7, 5, hr);
    if (o.phones) {
      D2(nx - 2, hy - 3, 5, 1, 13198426);
      D2(nx - (d > 0 ? 3 : -3), hy - 2, 1, 2, 13198426);
      D2(nx - (d > 0 ? 2 : -1), hy + 1, 2, 3, 13198426);
    }
    if (o.cap) {
      const c = o.cap === 1 ? o.coat : o.cap;
      D2(nx - 4, hy - 2, 8, 2, c);
      D2(d > 0 ? nx - 3 : nx - 4, hy, 8, 1, mixc(rgb2(c), [20, 20, 50], 0.4).reduce((s, v) => s << 8 | v, 0));
    }
    if (o.umb) {
      D2(x + 4 * d, by - 24, 1, 13, 9081760);
      for (let j = 0; j < 5; j++) D2(x + 4 * d - (3 + j * 2), by - 28 + j, 7 + j * 4, 1, j > 3 ? mixc(rgb2(o.umb), [20, 20, 50], 0.3).reduce((s, v) => s << 8 | v, 0) : o.umb);
    }
    if (o.arm) D2(x + 2 * d, by - 11, 4 * d > 0 ? 4 : 4, 2, o.coat);
  }
  function cat(x, y, c, sit, tl, flip) {
    const M2 = (a, b, w, h, q) => D2(flip ? x - (a - x) - w + 1 : a, b, w, h, q);
    M2(x - 3, y - 5, 6, 5, c);
    M2(x - 2, y - 6, 4, 1, c);
    M2(x - 5, y - 9, 6, 5, c);
    M2(x - 5, y - 11, 1, 2, c);
    M2(x, y - 11, 1, 2, c);
    const g = lm;
    lm = [1, 1, 1];
    const bl = Math.sin(t * 0.9) > 0.96, e = bl ? 2636860 : 16770710;
    M2(x - 4, y - 7, 1, 1, e);
    M2(x - 1, y - 7, 1, 1, e);
    lm = g;
    for (let i = 0; i < 8; i++) M2(x + 3 + Math.floor(i * 0.6), y - 1 - Math.sin(i * 0.35 + Math.sin(tl) * 0.9) * i * 0.8, 1, 1, c);
  }
  var steam = (x, y, n, h) => {
    for (let i = 0; i < n; i++) {
      const u = (t * 0.22 + i / n) % 1, sx = x + Math.sin(t * 0.9 + i * 2 + u * 5) * (1 + u * 4), sy = y - u * h, s = u < 0.3 ? 2 : u < 0.75 ? 3 : 2;
      if (BAY[i * 5 + (t * 3 | 0) & 15] < 0.5 - u * 0.75) for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) pxl(sx + k, sy + j, [230, 225, 235], 0.34 * (1 - u));
    }
  };
  var bubbles = (x, y, h) => {
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.13 + i * 0.2 + x * 0.013) % 1, r = 1 + (i * 7 + (x | 0)) % 3 * 0.7 + u, sx = x + Math.sin(t * 1.1 + i * 2.1) * (1 + u * 5), sy = y - u * h;
      for (let q = 0; q < 12; q++) pxl(sx + Math.cos(q * 0.5236) * r + 0.5, sy + Math.sin(q * 0.5236) * r + 0.5, [214, 228, 240], 0.5 * (1 - u));
      pxl(sx - r * 0.4, sy - r * 0.4, [255, 255, 255], 0.7 * (1 - u));
    }
  };
  Object.assign(G, { V, px: pxl, D: D2, person, cat, steam, bubbles, lm0, setLm(a, b, c) {
    lm = [a, b, c];
  }, setMask(v) {
    mask = v;
  } });
  var WALK = [{ x: 120, v: 9, o: { hair: 2827315, coat: 14197326, pants: 3820134, scarf: 13198426, long: 1 } }, { x: 480, v: -11, o: { hair: 6964790, coat: 5210006, pants: 3355199 } }, { x: 300, v: 7, o: { hair: 13616312, coat: 8022682, pants: 4867152, scarf: 15261900 } }];
  function lost() {
    for (const it of Album.items()) {
      if (it.sc !== CUR.id || Album.has("items", it.id)) continue;
      const a = clamp2((50 - Math.hypot(it.x - me.x, it.y - me.y)) / 26), X = it.x - 6, Y = it.y - 6;
      if (a > 0 && mode === "play") it.art.forEach((r, j) => {
        for (let i = 0; i < 12; i++) if (r[i] !== ".") pxl(X + i, Y + j, rgb2(DOTC[r[i]]), a);
      });
      const q = (t + it.id * 1.7) % 5.2;
      if (q < 0.7) {
        const b = Math.sin(q / 0.7 * Math.PI);
        pxl(it.x + 3, it.y - 4, WH, b);
        if (b > 0.5) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pxl(it.x + 3 + u, it.y - 4 + v, WH, (b - 0.5) * 1.3);
      }
    }
  }
  function portrait(cv2, id, dim) {
    const w = 20, h = 24, o = [buf, vw, wr, C0, oy, lm, mask];
    cv2.width = w;
    cv2.height = h;
    const x = cv2.getContext("2d"), im = x.createImageData(w, h);
    buf = new Uint32Array(im.data.buffer);
    vw = w;
    wr = h;
    C0 = 0;
    oy = 0;
    lm = [1, 1, 1];
    mask = 0;
    if (id === "sumi") cat(9, 20, 5919344, 1, 0);
    else person(9, 24, { ...LOOK[id], dir: 1, sit: 0, phones: id === "riku", cap: id === "eki" ? 1 : id === "soku" ? 15257712 : 0, kid: id === "sora" || id === "nagi" });
    if (dim) {
      for (let i = 0; i < buf.length; i++) if (buf[i]) buf[i] = px(2898526);
    }
    [buf, vw, wr, C0, oy, lm, mask] = o;
    x.putImageData(im, 0, 0);
  }
  function people() {
    CUR.draw();
    lost();
    for (const b of boards) if (!b.when || b.when()) b.draw?.();
    for (const n of CUR.npcs) if (!n.hidden && n.when()) {
      lm0(n.x, n.y - 6, 0.44);
      const d = tk?.npc === n ? Math.sign(me.x - n.x) || n.look.dir : n.look.dir;
      person(n.x, n.y, { ...n.look, dir: d, nod: n.look.phones && Math.sin(Au.beat() * Math.PI) ** 2 > 0.6 ? 1 : 0 });
    }
    if (CUR.id === "street" && !F.gather) WALK.forEach((w, i) => {
      if ((F.ch | 0) < [3, 5, 7][i]) return;
      w.x += w.v * Math.min(0.1, t - (w.t0 ?? t));
      w.t0 = t;
      if (w.x > 620 || w.x < 78) w.v *= -1;
      w.x = clamp2(w.x, 78, 620);
      const y = B + 15 + i * 2;
      lm0(w.x, y - 8, 0.44);
      person(w.x, y, { ...w.o, dir: Math.sign(w.v), walk: t * 1.15 + i * 3 });
    });
  }
  var dawnT = false;
  var dawn = () => dawnT && mode === "title";
  function skyPal() {
    const g = ease2(glow);
    if (dawn()) return [4876956, 9084096, 15251620, 16769716].map(rgb2);
    return [mix2(461594, 1318218, g), mix2(791600, 3359100, g), mix2(1450303, 9138588, g), mix2(1845834, 13998747, g * g)];
  }
  function drawTown() {
    if (dirty) {
      relight();
      compose();
      dirty = false;
    }
    HQ = [];
    const g = ease2(glow), P2 = skyPal(), c0 = C0 = Math.round(cam), f1 = Math.max(0, Math.round(c0 * 0.42) + 8), f2 = Math.round(c0 * 0.12), fy = [0, 0, 14, 46][CUR.far];
    const hz = 130 - oy, ST = 22, sk = [];
    for (let i = 0; i <= ST; i++) {
      const u = i / ST;
      const c = u < 0.5 ? mixc(P2[0], P2[1], u * 2) : u < 0.82 ? mixc(P2[1], P2[2], (u - 0.5) / 0.32) : mixc(P2[2], P2[3], (u - 0.82) / 0.18);
      sk.push(pack(...c));
    }
    for (let y = 0; y < wr; y++) {
      const u = clamp2(y / hz) * ST, ro = y * vw;
      for (let x = 0; x < vw; x++) {
        buf[ro + x] = sk[clamp2(Math.floor(u + BAY[(y & 3) * 4 + (x & 3)] * 0.42 + 0.5), 0, ST)];
      }
    }
    for (const s of stars) {
      if (s.t > 0.12 + g * 1.1) continue;
      const x = ((s.x + t * 0.35 - f2) % 620 + 620) % 620, y = s.y * hz * 0.86 | 0;
      if (x >= vw || y < 1 || y >= wr) continue;
      const a = (0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + s.p) * Math.sin(t * 0.31 + s.p * 2))) * (0.5 + 0.5 * g), p = y * vw + (x | 0), k = (q, m) => {
        const c = buf[q];
        buf[q] = pack(lerp2(c & 255, 248, a * m), lerp2(c >> 8 & 255, 228, a * m), lerp2(c >> 16 & 255, 214, a * m));
      };
      k(p, 1);
      if (s.b && x > 1 && x < vw - 1) {
        k(p - 1, 0.45);
        k(p + 1, 0.45);
        k(p - vw, 0.45);
        k(p + vw, 0.45);
      }
    }
    const mr = vh > vw * 1.2 ? 17 : 13, mx = Math.round(vw * 0.76 - f2 * 0.5), my = Math.round(hz * 0.3);
    for (let y = -mr; y <= mr; y++) {
      const wob = Math.round(Math.sin(t * 1.1 + y * 0.55) * 1.1);
      for (let x = -mr; x <= mr; x++) {
        const d = x * x + y * y;
        if (d > mr * mr + 4) continue;
        const X = mx + x + wob, Y = my + y;
        if (X < 0 || X >= vw || Y < 0 || Y >= wr) continue;
        const cr = Math.hypot(x + mr * 0.3, y - mr * 0.2) < mr * 0.24 || Math.hypot(x - mr * 0.35, y + mr * 0.35) < mr * 0.17 || Math.hypot(x - mr * 0.2, y - mr * 0.5) < mr * 0.13, sh = Math.hypot(x + mr * 0.42, y + mr * 0.2) > mr * 1.08;
        const v = sh ? 0.6 : cr ? 0.82 : 1, m = 0.42 + 0.58 * g;
        buf[Y * vw + X] = pack(250 * v * m, 238 * v * m, (214 + 30 * (1 - v)) * v * m + 18 * (1 - m));
      }
    }
    if (fish) {
      const L = 26 * fish.s, x0 = fish.d > 0 ? -L + fish.u * (vw + L * 2) : vw + L - fish.u * (vw + L * 2), y0 = fish.y * hz + Math.sin(t * 0.5) * 3;
      for (let i = 0; i < L; i++) {
        const k = i / L, h = k < 0.75 ? Math.sin(k / 0.75 * Math.PI) ** 0.7 * L * 0.13 : (k - 0.75) * L * 0.5, yy = y0 + Math.sin(t * 2.2 - k * 4) * k * 2.4 * fish.s;
        for (let j = -h | 0; j <= h; j++) {
          const X = x0 - i * fish.d | 0, Y = yy + j | 0;
          if (X < 0 || X >= vw || Y < 0 || Y >= wr) continue;
          const p = Y * vw + X, q = buf[p];
          buf[p] = pack((q & 255) * 0.72, (q >> 8 & 255) * 0.74, (q >> 16 & 255) * 0.8);
        }
      }
    }
    for (const c of clouds) {
      const X0 = Math.round(c.x - 90 - f2), Y0 = Math.round(c.y * hz + hz * 0.1);
      for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
        const v = c.m[y * c.w + x];
        if (!v) continue;
        const X = X0 + x, Y = Y0 + y;
        if (X < 0 || X >= vw || Y < 0 || Y >= wr) continue;
        const q = buf[Y * vw + X], a = [0, 0.1, 0.17, 0.3, 0.5][v] * (0.35 + 0.65 * g);
        buf[Y * vw + X] = pack(lerp2(q & 255, 226, a), lerp2(q >> 8 & 255, 196, a), lerp2(q >> 16 & 255, 226, a));
      }
    }
    const FC = [0, mix2(1055285, 5067911, g), mix2(923440, 3884666, g), mix2(791595, 2897767, g), mix2(659749, 2239317, g), mix2(1384509, 5923732, g), mix2(725800, 2765922, g)].map((c) => c && pack(...c)), WN = pack(255, 206, 150), WD = FC[4];
    for (let y = Math.max(0, 60 - oy); y < wr; y++) {
      const wy = y + oy - fy;
      if (wy < 0) continue;
      for (let x = 0; x < vw; x++) {
        const i = wy * FW + (x + f1) % FW, v = far[i];
        if (!v) continue;
        buf[y * vw + x] = v === 7 ? FT[i] < glow * 1.02 ? WN : WD : FC[v];
      }
    }
    if (trainX > -300 && trainX < 1100) for (let k = 0; k < 4; k++) {
      const x0 = Math.round(trainX - k * 47) - f1;
      for (let y = 0; y < 14; y++) for (let x = 0; x < 45; x++) {
        const X = x0 + x, Y = 108 + y - oy + fy;
        if (X < 0 || X >= vw || Y < 0 || Y >= wr) continue;
        const w = y > 3 && y < 9 && x > 2 && x < 42 && x % 8 > 1;
        buf[Y * vw + X] = w ? pack(255, 232, 184) : y === 0 || y === 13 ? pack(70, 76, 110) : y === 10 ? pack(214, 120, 104) : pack(206, 200, 196);
      }
    }
    for (let y = Math.max(0, -oy); y < wr; y++) {
      const wy = y + oy;
      if (wy >= WL) break;
      for (let x = Math.max(0, -c0); x < vw && x + c0 < W; x++) {
        const i = wy * W + c0 + x;
        if (OWN[i]) buf[y * vw + x] = comp[i];
      }
    }
    people();
    if (mode === "end") drawGather();
    if (!(mode === "end" && te > 1.4)) {
      const mc = HUE[me.c].c, rr = 38 + Math.sin(t * 2.1) * 1.5;
      for (let y = Math.max(oy, 0, me.y - rr | 0); y < Math.min(WL, me.y + rr, oy + wr); y++) for (let x = Math.max(c0, 0, me.x - rr | 0); x < Math.min(c0 + vw, W, me.x + rr); x++) {
        const i = y * W + x;
        if (!OWN[i]) continue;
        const d = Math.hypot(x - me.x, y - me.y) / rr;
        if (d >= 1) continue;
        const k = Math.floor((1 - d) * (1 - d) * 7 + BAY[(y & 3) * 4 + (x & 3)] * 0.6 + 0.5) / 7;
        if (k <= 0) continue;
        const p = (y - oy) * vw + x - c0, q = buf[p];
        if (!LIT[i]) buf[p] = pack((q & 255) + CR[i] * k * mc[0] / 300, (q >> 8 & 255) + CG[i] * k * mc[1] / 300, (q >> 16 & 255) + CB[i] * k * mc[2] / 300);
        else buf[p] = pack((q & 255) * (1 + k * 0.22 * mc[0] / 255), (q >> 8 & 255) * (1 + k * 0.22 * mc[1] / 255), (q >> 16 & 255) * (1 + k * 0.22 * mc[2] / 255));
      }
    }
    const swap = [];
    SPOTS.forEach((s, k) => {
      if (!s.refl || full(s) || !vis(s)) return;
      const h = HUE[s.want].em;
      for (const i of refl[k]) {
        const x = i % W - c0, y = (i / W | 0) - oy;
        if (x < 0 || x >= vw || y < 0 || y >= wr) continue;
        const p = y * vw + x;
        swap.push(p, buf[p]);
        const c = h[Math.max(3, EM[i])];
        buf[p] = pack(c[0] * 1.25, c[1] * 1.25, c[2] * 1.25);
      }
    });
    const wc = dawn() ? rgb2(4877456) : mix2(461852, 1583194, g);
    for (let y = wr; y < vh; y++) {
      const d = y - wr, sy = clamp2(d < 3 ? wr - 1 - d : Math.round(B - oy - (d - 3) * (vh > vw * 1.2 ? 1.75 : 2.5)), 0, wr - 1), am = (0.6 + d * 0.075) * (swap.length ? 0.55 : 1), of = Math.sin(t * 1.25 + d * 0.62) * am + Math.sin(t * 0.71 + d * 0.23 + 1) * am * 0.7, a = clamp2(0.62 - d * 6e-3, 0.28, 0.62), ro = y * vw, so = sy * vw, gl = Math.sin(d * 1.7 + t * 0.9) + Math.sin(d * 0.61 - t * 0.6);
      for (let x = 0; x < vw; x++) {
        const X = clamp2(x + Math.round(of + Math.sin((x + c0) * 0.11 + d * 0.4 + t) * 0.7), 0, vw - 1), q = buf[so + X];
        let r = (q & 255) * a + wc[0] * (1 - a), G2 = (q >> 8 & 255) * a + wc[1] * (1 - a), b = (q >> 16 & 255) * a + wc[2] * (1 - a);
        if (gl > 1.45 && (x + c0 + d * 37 + (t * 4 | 0)) % 53 < 13) {
          r += 16 + 20 * g;
          G2 += 20 + 20 * g;
          b += 30 + 22 * g;
        }
        buf[ro + x] = pack(r, G2, b);
      }
    }
    for (let i = swap.length - 2; i >= 0; i -= 2) buf[swap[i]] = swap[i + 1];
    for (let y = wr + 4; y < vh; y += 2) {
      const d = y - wr, w = 2 + d * 0.16 + Math.sin(t * 1.7 + d) * 2.2, x0 = mx + Math.sin(t + d * 0.7) * 2;
      for (let x = x0 - w | 0; x < x0 + w; x++) if (x >= 0 && x < vw) {
        const q = buf[y * vw + x], a = 0.2 + 0.2 * g;
        buf[y * vw + x] = pack(lerp2(q & 255, 250, a), lerp2(q >> 8 & 255, 236, a), lerp2(q >> 16 & 255, 220, a));
      }
    }
    const dot2 = (x, y, c, a = 1) => {
      x = Math.floor(x) - c0;
      y = Math.floor(y) - oy;
      if (x < 0 || x >= vw || y < 0 || y >= vh) return;
      const p = y * vw + x, q = buf[p];
      buf[p] = pack(lerp2(q & 255, c[0], a), lerp2(q >> 8 & 255, c[1], a), lerp2(q >> 16 & 255, c[2], a));
    };
    if (mode === "play") {
      SPOTS.forEach((s, i) => {
        const need = s.n - s.cols.length;
        if (need <= 0 || !vis(s) || spent() && s.id !== "clock") return;
        const nr = near?.spot === s, d = Math.hypot(s.x - me.x, s.y - me.y), a = clamp2(1.25 - d / 150, 0.34, 0.95), rad = (nr ? 8 : 9.5) + Math.sin(t * 2.4 + i) * 0.9, m = 20;
        if (s.want != null) for (let k = 0; k < 24; k += 2) {
          const q = (k + t * 1.5) % 24, e = q % 6 / 6, z = [[0, -1], [1, 0], [0, 1], [-1, 0], [0, -1]], u = z[q / 6 | 0], v = z[(q / 6 | 0) + 1];
          dot2(s.x + lerp2(u[0], v[0], e) * (rad + 1.5) + 0.5, s.y + lerp2(u[1], v[1], e) * (rad + 1.5) + 0.5, WH, a);
        }
        else for (let k = 0; k < m; k += 2) {
          const q = k / m * 6.283 + t * 0.35;
          dot2(s.x + Math.cos(q) * rad + 0.5, s.y + Math.sin(q) * rad + 0.5, WH, a);
        }
        if (nr && dwell > 0) {
          const c = HUE[sel].c;
          for (let k = 0; k < 30 * clamp2(dwell / 0.42); k++) {
            const q = k / 30 * 6.283 - 1.57;
            dot2(s.x + Math.cos(q) * (rad + 2) + 0.5, s.y + Math.sin(q) * (rad + 2) + 0.5, c);
          }
        }
        for (let k = 0; k < s.n; k++) {
          const x = s.x - (s.n - 1) * 2 + k * 4, f = k < s.cols.length;
          dot2(x, s.y, f ? HUE[s.cols[k]].c : WH, f ? 1 : a);
          if (!f) {
            dot2(x - 1, s.y, [0, 0, 0], 0.5);
            dot2(x + 1, s.y, [0, 0, 0], 0.5);
          }
        }
      });
      if (!tk) {
        for (const n of CUR.npcs) if (n.when() && n.id !== "sumi") {
          const c = talkN[n.id] | 0, a = c ? 0.45 : 1, y = n.y - (n.id === "gon" ? 20 : n.hidden ? 26 : n.look?.kid ? 28 : 30) + Math.sin(t * 2.6) * 1.2;
          for (let k = -1; k < 2; k++) {
            dot2(n.x + k * 3, y, WH, a);
            if (!c) dot2(n.x + k * 3, y + 1, WH, 0.6);
          }
        }
      }
      for (const e of CUR.exits) if (!e.when || e.when()) {
        const dr = e.x < 30 ? -1 : e.x > W - 30 ? 1 : 0, q = Math.sin(t * 2.4) * 1.5;
        for (let k = 0; k < 4; k++) for (let j = -k; j <= k; j++) if (dr) dot2(e.x + dr * (3 - k + q), e.y + j, k === 3 || Math.abs(j) === k ? WH : HUE[0].c, 0.9);
        else dot2(e.x + j, e.y - 6 + k + q, WH, 0.9);
      }
      for (const p of CUR.papers) if (!papers.includes(p.n) && (!p.when || p.when())) {
        const y = p.y + Math.sin(t * 1.3) * 2, s = Math.sin(t * 0.8);
        for (let j = -3; j < 4; j++) for (let i = -3; i < 3; i++) if (Math.abs(i) <= Math.abs(s) * 3 + 1) dot2(p.x + i, y + j, j === -1 && i > -2 && i < 2 || j === 1 && i > -2 ? [150, 150, 170] : [246, 240, 226], 0.95);
        HQ.push([p.x, y, 15, 2, 0.35 + 0.15 * Math.sin(t * 2)]);
      }
      for (const l of CUR.looks) if (!l.when || l.when()) {
        const q = (t * 0.6 + l.x * 0.07) % 1, a = q < 0.5 ? Math.sin(q * 6.283) : 0;
        if (a > 0) {
          dot2(l.x, l.y, WH, a);
          for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot2(l.x + u, l.y + v, WH, a * 0.45);
        }
      }
    }
    for (const p of parts) {
      if (p.leaf && p.y > p.fl) {
        p.vy = 0;
        p.vx = 0;
        p.w = 0;
      }
      const a = clamp2((p.l - p.a) / (p.l * 0.4)), c = p.leaf ? HUE[p.c].em[8] : HUE[p.c].em[p.a < 0.15 ? 5 : 4];
      dot2(p.x, p.y, c, a);
      if (p.leaf && Math.sin(t * 3 + p.l + p.x * 0.2) > 0) dot2(p.x + 1, p.y, HUE[p.c].em[9], a);
      if (p.rise) dot2(p.x, p.y + 1, HUE[p.c].c, a * 0.5);
    }
    for (const q of grains) {
      const c = HUE[q.c], s = q.st === 0 && Math.sin(t * 1.7 + q.p) > 0.55;
      dot2(q.x, q.y, WH);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot2(q.x + a, q.y + b, c.c, 0.95);
      if (s) for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) dot2(q.x + a, q.y + b, c.c, 0.4);
    }
    const mk = mode === "end" ? clamp2(1 - te / 1.4) : 1;
    if (mk > 0) {
      const c = HUE[me.c];
      for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
        const d = Math.hypot(x, y);
        if (d < 3.3) dot2(me.x + x, me.y + y, d < 1.6 ? WH : c.em[4], (d < 2.3 ? 1 : 0.55) * mk);
      }
      const l = 4 + Math.round(1 + Math.sin(t * 2.6));
      for (let k = 3; k < l + 1; k++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot2(me.x + a * k, me.y + b * k, WH, 0.5 * mk);
    }
    if (fx.length) {
      clearFrame(fr);
      fr.ox = c0;
      fr.oy = oy;
      fx.forEach((f) => f.draw(fr));
      for (let i = 0; i < buf.length; i++) {
        const c = fr.color[i], l = fr.light[i] & 16777215;
        if (!c && !l) continue;
        const q = buf[i], a = (c >>> 24) / 255;
        buf[i] = pack(lerp2(q & 255, c & 255, a) + (l & 255), lerp2(q >> 8 & 255, c >> 8 & 255, a) + (l >> 8 & 255), lerp2(q >> 16 & 255, c >> 16 & 255, a) + (l >> 16 & 255));
      }
    }
    if (wipe > 0) {
      const cs = 10, ink = px(461592);
      for (let y = 0; y < vh; y++) for (let x = 0; x < vw; x++) {
        const X = (Math.floor(x / cs) + 0.5) * cs, Y = (Math.floor(y / cs) + 0.5) * cs, far2 = Math.hypot(X - (me.x - c0), Y - (me.y - oy)) / Math.hypot(vw, vh), r = (wipe * 1.9 - (1 - far2) * 0.9) * cs * 0.75;
        if (Math.hypot(x + 0.5 - X, y + 0.5 - Y) < r) buf[y * vw + x] = ink;
      }
    }
  }
  function blit() {
    lx.putImageData(img, 0, 0);
    cx.globalCompositeOperation = "source-over";
    cx.globalAlpha = 1;
    cx.imageSmoothingEnabled = false;
    cx.drawImage(low, 0, 0, vw * S, vh * S);
  }
  function halos(k) {
    cx.globalCompositeOperation = "lighter";
    cx.imageSmoothingEnabled = true;
    const c0 = C0, bt = Math.sin(Au.beat() * Math.PI * 2) * 0.5 + 0.5, H = (x, y, r, c, a) => {
      const X = (x - c0 + 0.5) * S, Y = (y - oy + 0.5) * S, q = r * S;
      if (X < -q || X > cv.width + q || a <= 0) return;
      cx.globalAlpha = Math.min(1, a);
      cx.drawImage(halo[c], X - q, Y - q, q * 2, q * 2);
    };
    if (k > 0) {
      SPOTS.forEach((s) => {
        if (s.prog > 0 && s.cols.length) s.L.forEach((l, i) => {
          const c = s.cols[i % s.cols.length];
          H(l.x, l.y, l.r * (l.cone ? 0.42 : 0.5), c, (l.cone ? 0.42 : 0.2) * l.k * Math.min(1, s.prog) * (0.9 + 0.1 * bt) * k);
          if (l.cone) H(l.x, l.y, l.r * 0.95, c, 0.13 * k);
        });
      });
      HQ.forEach((q) => H(q[0], q[1], q[2], q[3], q[4] * k));
      for (const q of grains) H(q.x, q.y, 10, q.c, (0.42 + 0.14 * Math.sin(t * 2 + q.p)) * k);
      const m = mode === "end" ? clamp2(1 - te / 2) : 1;
      const nb = near?.brd ? 0.35 : 1;
      H(me.x, me.y, 40 * (nb < 1 ? 0.6 : 1), me.c, 0.34 * k * m * nb);
      H(me.x, me.y, 13, me.c, 0.6 * k * m * nb);
      if (mode === "end") H(me.x, me.y, 60 + te * 10, me.c, 0.5 * k * clamp2(1 - Math.abs(te - 1.6) / 1.6));
    }
    cx.globalAlpha = 1;
    cx.globalCompositeOperation = "source-over";
  }
  function draw2() {
    if (mode === "end") {
      drawEnd();
      return;
    }
    drawTown();
    blit();
    halos(1 - clamp2(wipe * 1.2));
  }
  var RW = 120;
  var RH = 80;
  var STEP = 7;
  var TRAVEL = 18;
  var LEAD = 2;
  var CRED = 8;
  var OUT2 = CRED + 13;
  var MEMS = [
    ["street", 664, 147, [["改札", "駅員さん"], ["おでん", "ヨネさん"]], [628, 178]],
    ["hill", 612, 0, [["目じるし", "測量の人"], ["星を見る人", "ホシノさん"]], [574, 0]],
    ["alley", 486, 147, [["映写", "クロさん"], ["番台", "タネさん"], ["写真", "ミドリさん"]], [524, 178]],
    ["canal", 236, 147, [["灯籠", "トキさん"], ["水車", "ミナト"]], [204, 178]],
    ["street", 378, 147, [["ギター", "ハル"], ["聴く人", "リク"], ["レコード", "アオイ"]], [354, 178]],
    ["school", 268, 147, [["先生", "サワ先生"], ["生徒", "ソラ　ナギ"], ["窓側の席", "", "はい"]], [232, 178]],
    ["slope", 330, 0, [["配達", "ヤスさん"], ["荷づくり", "ミヨさん"], ["猫", "スミ"]], [362, 0]],
    ["street", 176, 147, [["珈琲", "マスター"], ["新聞", "カイ"]], [214, 178]],
    ["street", 52, 147, [["桟橋", "源さん"]], null, [70, 178]]
  ];
  var ROLL = LEAD + STEP * (MEMS.length - 1) + TRAVEL + OUT2;
  var rollCv = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  var end2 = false;
  var pics = [];
  var rollFast = 0;
  var rollCut = 0;
  function shoot(m) {
    const [id, x, y0, , kid, kid2] = m, one = kid || kid2, K = [mode, F, me.x, me.y, cam, oy, wr, glow, trainX, fish, near];
    mode = "shot";
    F = { ...F, gather: 0, end: 1 };
    build2(id);
    const gy = (q) => CUR.ground ? CUR.ground(q) : B, y = y0 || gy(x) - 29, cols = SPOTS.map((s) => [...s.cols]);
    me.x = me.y = -999;
    near = null;
    trainX = -999;
    fish = null;
    cam = clamp2(x - vw / 2, 0, Math.max(0, W - vw));
    oy = Math.min(oy0, Math.round(y - RH / 2) - 4);
    wr = Math.min(vh, WL - oy);
    const snapTo = (dark2) => {
      SPOTS.forEach((s, i) => {
        s.cols = dark2 && !(!kid && s.id === "lantern") ? [] : cols[i].length ? cols[i] : Array.from({ length: s.n }, () => s.want ?? 0);
        s.prog = s.to = s.cols.length ? 1.06 : 0;
      });
      dirty = true;
      glow = dark2 ? 0.12 : 1;
      if (dark2) F = { ch: 9, gather: 1, end: 1 };
      drawTown();
      if (dark2 && kid) {
        lm = [0.95, 1.05, 1.25];
        person(kid[0], kid[1] || gy(kid[0]), { hair: 4867176, coat: 15261900, scarf: 15261900, pants: 4867176, kid: 1, back: 1 });
      }
      if (!dark2 && end2) {
        lm0(one[0], (one[1] || gy(one[0])) - 8, 0.5);
        person(one[0], one[1] || gy(one[0]), { hair: 2827315, coat: 15261900, pants: 4867176, long: 1, kid: 1, dir: 1 });
      }
      blit();
      halos(1);
      const c = rollCv(RW * S, RH * S), g = c.getContext("2d");
      g.drawImage(cv, Math.round((x - RW / 2 - C0) * S), Math.round((y - RH / 2 - oy) * S), RW * S, RH * S, 0, 0, RW * S, RH * S);
      if (dark2) {
        g.fillStyle = "rgba(24,70,100,.3)";
        g.fillRect(0, 0, RW * S, RH * S);
      }
      return c;
    };
    const lit = snapTo(0), dark = snapTo(1);
    SPOTS.forEach((s, i) => {
      s.cols = cols[i];
    });
    [mode, F, me.x, me.y, cam, oy, wr, glow, trainX, fish, near] = K;
    return { lit, dark, out: rollCv(RW * S, RH * S), k: -1, w: RW * S, h: RH * S };
  }
  var holes = rollCv(RW, RH);
  var hx = holes.getContext("2d");
  function sieve(f) {
    const d = hx.createImageData(RW, RH);
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) if (f(x, y) > BAY[(y & 3) * 4 + (x & 3)] + 0.5) d.data[(y * RW + x) * 4 + 3] = 255;
    hx.putImageData(d, 0, 0);
  }
  var edge = (x, y) => clamp2(Math.min(x + 1, RW - x, y + 1, RH - y) / 11) * 1.1;
  function develop(p, k) {
    if (p.k === k) return;
    p.k = k;
    const g = p.out.getContext("2d"), u = k / 20;
    g.imageSmoothingEnabled = false;
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, p.w, p.h);
    sieve((x, y) => 1.7 * (1 - u) - 0.7 * Math.hypot((x - RW / 2) / RW * 1.6, (y - RH * 0.62) / RH * 1.5));
    if (!k) sieve(() => 9);
    g.drawImage(holes, 0, 0, p.w, p.h);
    g.globalCompositeOperation = "source-in";
    g.drawImage(p.lit, 0, 0);
    g.globalCompositeOperation = "destination-over";
    g.drawImage(p.dark, 0, 0);
    sieve(edge);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(holes, 0, 0, p.w, p.h);
  }
  var rollStart = () => {
    pics = [];
    rollCut = 0;
  };
  function rollSound(q) {
    if (end2) {
      if (!rollCut && q > 0.4) {
        rollCut = 1;
        Au.scene("title");
        Au.add("lantern", 0);
      }
      [["tree", 1], ["yatai", 2], ["clock", 3], ["guitar", 5]].forEach(([k, i], n) => {
        if (rollCut === n + 1 && q > LEAD + STEP * i + TRAVEL * 0.3) {
          rollCut++;
          Au.add(k, k === "clock" ? me.c : 1);
        }
      });
      if (rollCut === 5 && q > ROLL - 7) {
        rollCut++;
        Au.hush();
      }
      return;
    }
    if (!rollCut && q > 0.4) {
      rollCut = 1;
      Au.scene("title");
      Au.add("lantern", 0);
      Au.add("tree", 0);
      Au.add("yatai", 0);
      Au.add("clock", me.c);
    }
    [["yatai", 3], ["tree", 5], ["clock", 7]].forEach(([k, i], n) => {
      if (rollCut === n + 1 && q > LEAD + STEP * i + TRAVEL * 0.55) {
        rollCut++;
        Au.drop(k);
      }
    });
    if (rollCut === 4 && q > ROLL - OUT2 + 1) {
      rollCut++;
      Au.hush();
    }
  }
  var spark = (x, y, a, r = 16) => {
    const q = r * S;
    cx.globalCompositeOperation = "lighter";
    cx.globalAlpha = a * 0.8;
    cx.drawImage(halo[me.c], x - q, y - q, q * 2, q * 2);
    cx.globalCompositeOperation = "source-over";
    cx.globalAlpha = a;
    cx.fillStyle = "#fffaf0";
    cx.fillRect(x - S, y - S, 2 * S, 2 * S);
    cx.fillRect(x - S / 2, y - 2 * S, S, 4 * S);
    cx.fillRect(x - 2 * S, y - S / 2, 4 * S, S);
    cx.globalAlpha = 1;
  };
  function drawRoll(q) {
    if (pics.length < MEMS.length) pics.push(shoot(MEMS[pics.length]));
    const w = vw * S, h = vh * S, tall = vw < 260, up = ease2(clamp2((q - ROLL + 5) / 5)), mix3 = (a2, b) => `rgb(${mix2(a2, b, up).map(Math.round)})`;
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.globalCompositeOperation = "source-over";
    cx.globalAlpha = 1;
    const bg = cx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, mix3(1915998, 12571344));
    bg.addColorStop(1, mix3(660520, 6265510));
    cx.fillStyle = bg;
    cx.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) {
      const z = 1 + i % 3, u = (q * 0.028 * z + i * 0.137) % 1;
      cx.fillStyle = `rgba(214,232,240,${0.1 + 0.09 * z})`;
      cx.fillRect(Math.round(i * 97.3 % 100 / 100 * vw + Math.sin(q * 0.7 + i) * 5) * S, Math.round(vh * (1.05 - u * 1.12)) * S, z > 2 ? 2 * S : S, z > 2 ? 2 * S : S);
    }
    const big = Setting.d.big ? 1.18 : 1, F1 = Math.round(14 * dpr * big), F2 = Math.round((tall ? 17 : 19) * dpr * big), fam = getComputedStyle(document.body).fontFamily;
    cx.textBaseline = "top";
    const zz = tall ? S : S + Math.round(S / 3), mid = tall ? 0 : clamp2(1 - Math.abs(q - (ROLL - OUT2) / 2) / ((ROLL - OUT2) / 2)) * 3;
    MEMS.forEach((m, i) => {
      const p = pics[i], v = (q - LEAD - i * STEP) / TRAVEL;
      if (!p || v < 0 || v > 1) return;
      const left = i % 2 === 0, u = end2 ? 1 - clamp2((v - 0.2) / 0.22) : clamp2((v - 0.4) / 0.22), z = zz, y = Math.round(-RH * z / S + v * (vh + RH * z / S)) * S, pw = Math.round(RW * z), ph = Math.round(RH * z), gap = tall ? Math.round(vw * 0.03) * S : Math.round(vw * 0.05) * S, cxl = tall ? left ? pw + gap : w - pw - gap : w / 2;
      develop(p, Math.round(u * 20));
      const sway = Math.round(Math.sin(q * 0.5 + i * 1.9) * 2) * S, x = tall ? left ? 0 : w - pw : left ? cxl - gap - pw : cxl + gap;
      cx.imageSmoothingEnabled = false;
      cx.globalAlpha = 1;
      cx.drawImage(p.out, x + (tall ? 0 : sway), y, pw, ph);
      const rows = m[3], lh = F1 * 1.5 + F2 * 1.75, tx = left ? cxl + (tall ? 0 : gap) : cxl - (tall ? 0 : gap);
      let ty = y + ph / 2 - (rows.length * lh - F2 * 0.5) / 2;
      cx.textAlign = left ? "left" : "right";
      for (const [role, n1, n2] of rows) {
        const name = end2 && n2 || n1;
        cx.font = `${F1}px ${fam}`;
        cx.fillStyle = "#b3c4da";
        cx.globalAlpha = 0.95;
        cx.fillText(role, tx, ty);
        cx.font = `${F2}px ${fam}`;
        cx.fillStyle = "#f6eee2";
        cx.globalAlpha = end2 ? clamp2((v - 0.24) / 0.16) : 1 - clamp2((v - 0.46) / 0.16);
        cx.fillText(name, tx, ty + F1 * 1.5);
        ty += lh;
      }
      cx.globalAlpha = 1;
    });
    const e0 = q - (ROLL - OUT2), ca = Math.min(clamp2((e0 - 0.2) / 1.2), clamp2((CRED - 0.6 - e0) / 1.2));
    if (ca > 0) {
      cx.globalAlpha = ca;
      cx.textAlign = "center";
      [["つくった人", "ぽんぽんぺいん"], ["楽器の音", "Versilian Studios"]].forEach(([r, n], i) => {
        const y = vh * 0.5 * S + (i ? F2 * 0.9 : -F2 * 3.6);
        cx.font = `${F1}px ${fam}`;
        cx.fillStyle = "#b3c4da";
        cx.fillText(r, w / 2, y);
        cx.font = `${F2 * (i ? 1 : 1.15)}px ${fam}`;
        cx.fillStyle = "#f6eee2";
        cx.fillText(n, w / 2, y + F1 * 1.5);
      });
      cx.globalAlpha = 1;
    }
    const e = e0 - CRED, a = clamp2((e - 0.5) / 2), o = 1 - clamp2((e - 7) / 1.6), X = Math.round(vw / 2) * S, lift = ease2(clamp2((e - 8.4) / 4.2)), Y = (vh * 0.5 + Math.sin(q * 1.3) * 1.5 - lift * vh * 0.62) * S;
    if (e > 0.5 && o > 0) {
      cx.font = `${F1 * 1.15}px ${fam}`;
      cx.textAlign = "center";
      cx.fillStyle = "#cbd8e8";
      cx.globalAlpha = a * o;
      cx.fillText("灯り", X, vh * 0.5 * S - F1 * 3.6);
      if (end2) {
        cx.font = `${F2}px ${fam}`;
        cx.fillStyle = "#f6eee2";
        cx.globalAlpha = clamp2((e - 2.4) / 1.6) * o;
        cx.fillText("あなた", X, vh * 0.5 * S + F1 * 2.2);
      }
      cx.globalAlpha = 1;
    }
    const s = Math.max(a, Math.min(1, mid));
    if (s > 0) spark(X, Y, s, 16 + lift * 20);
    if (rollFast || Album.d.ends && q > 1 && q < 7) {
      cx.font = `${F1}px ${fam}`;
      cx.textAlign = "right";
      cx.fillStyle = "#b3c4da";
      cx.fillText(rollFast ? "早送り" : "押しているあいだ、早送り", w - 16 * dpr, h - F1 - 16 * dpr);
    }
    cx.textAlign = "start";
    cx.textBaseline = "alphabetic";
    const f = ease2(clamp2((q - ROLL + 1.8) / 1.8));
    if (f > 0) {
      cx.fillStyle = `rgba(214,226,222,${f})`;
      cx.fillRect(0, 0, w, h);
    }
  }
  var T = { walk: 3, train: 6, song: 12, quiet: 23, flip: 26, dive: 35, roll: 41.5 };
  T.lake = T.roll + ROLL;
  T.sigh = T.lake + 20;
  T.dark = T.lake + 25;
  T.dot = T.lake + 30;
  var crowd = [];
  var songN = 0;
  var sighed = 0;
  var dotT = 0;
  var dotN = 0;
  var dotAt = 0;
  var far1 = 0;
  var thx = 0;
  var lakeS = 0;
  var ended = 0;
  var THX = ["Thank you for playing.", "このゲームをプレイしてくれて、\nありがとう。"];
  var LAST = "あなたの灯りも、ここから見えています。";
  var LAST2 = "いつか思い出になる、\n今いる時間を、大切に。";
  function ending(force) {
    if (mode === "end") return;
    end2 = force ? force === 2 : Album.complete();
    {
      const x = me.x, y = me.y;
      me.x = 600;
      me.y = 140;
      F.done = 1;
      save();
      me.x = x;
      me.y = y;
    }
    F.end = 1;
    mode = "end";
    te = 0;
    songN = 0;
    sighed = 0;
    dotN = dotT = dotAt = far1 = thx = lakeS = ended = 0;
    rollFast = 0;
    rollStart();
    grains = [];
    target = held = pend = null;
    document.body.classList.add("end");
    $("act").hidden = true;
    say("");
    SPOTS.forEach((s, i) => {
      if (!full(s)) {
        s.cols = Array.from({ length: s.n }, () => s.want ?? 0);
        s.to = 1.06;
      }
    });
    dirty = true;
    fx.push(createFx(collect_burst_exports, { x: me.x, y: me.y + 30, palette: HUE[me.c].pal, seed: 3, light: 0.9 }));
    puff(me.x, me.y, me.c, 40);
    Au.solve();
    const ls = ["gen", "master", "kai", "haru", "riku", "aoi", "miyo", "yasu", "sawa", "sora", "nagi", "minato", "toki", "kuro", "midori", "tane", "yone"];
    crowd = ls.map((k, i) => ({ o: LOOK[k], x: 665 + (i % 3 === 2 ? 1 : -1) * (i % 3 === 2 ? 20 + i * 3.2 : 26 + i * 13), y: B + 4 + i % 4 * 2.6, v: 14 + i % 4 * 1.6 }));
  }
  function updateEnd(dt) {
    if (te > T.roll && te < T.lake - 6) {
      if (rollFast) dt *= 6;
    }
    te += dt;
    if (te > T.roll && te < T.lake) rollSound(te - T.roll);
    common(dt);
    pan *= 1 - dt;
    oy = oy0 - Math.round(pan);
    wr = Math.min(vh, WL - oy);
    if (te > 0.5) F.gather = 1;
    if (te > T.walk) {
      for (const c of crowd) if (!c.in) {
        const d = 665 - c.x;
        if (Math.abs(d) < 1.5) c.in = 1;
        else c.x += Math.sign(d) * Math.min(Math.abs(d), c.v * dt * 1.5);
      }
    }
    const c1 = Math.max(0, W - vw), tx = clamp2(665 - vw / 2 - 16, 0, c1);
    cam += (tx - cam) * (1 - Math.exp(-dt * 1.2));
    const f1 = Math.round(cam * 0.42) + 8, stop = f1 + vw * 0.62;
    if (te > T.train && te < T.quiet + 4) {
      if (te < T.train + dt * 1.5) trainX = f1 - 60;
      const a = T.train, b = T.train + 7, c = T.train + 12;
      if (te < b) trainX = lerp2(f1 - 60, stop, 1 - (1 - (te - a) / 7) ** 2);
      else if (te > c) trainX = stop + (te - c) ** 2 * 7;
    }
    if (te > T.song - 2 && te < T.flip) Au.hush();
    const N = [74, 76, 78, 81, 78, 76, 83, 81];
    if (songN < N.length && te > T.song + songN * 1.05 + (songN > 3 ? 0.6 : 0)) {
      Au.note(N[songN], 0.6);
      songN++;
    }
    if (te > T.sigh && !sighed) {
      sighed = 1;
      Au.sigh();
    }
    if (dotT > 0) dotT -= dt;
    if (!end2 && dotN === 1 && te > dotAt + 3.4 && !far1) {
      far1 = 1;
      Au.note(86, 0.16);
    }
    if (!dotN && te > T.dot + (end2 ? -2 : 14)) {
      if (end2) {
        dotN = 1;
        dotAt = te - 6.9;
        Au.note(74, 0.5);
      } else touchDot();
    }
    if (dotN === 2 && thx > 0 && te > thx + 14 && !ended) {
      ended = 1;
      Album.ended(end2 ? 2 : 1);
    }
    if (dotN === 1 && te > dotAt + 7) {
      dotN = 2;
      thx = te;
      Au.scene("title");
      Au.add("lantern", 0);
      Au.add("tree", 0);
      Au.add("clock", me.c);
    }
    if (lakeS === 0 && te > T.lake + 1) {
      lakeS = 1;
      Au.scene("hill");
      Au.add("lantern", 0);
    }
    if (lakeS === 1 && te > T.sigh - 2.5) {
      lakeS = 2;
      Au.hush();
    }
  }
  function drawGather() {
    if (te > 0.5) {
      for (const c of crowd) if (!c.in) {
        lm0(c.x, c.y - 8, 0.5);
        person(c.x, c.y, { ...c.o, sit: 0, phones: 0, dir: Math.sign(665 - c.x) || 1, walk: te > T.walk ? t * 1.3 + c.x * 0.1 : null });
      }
    }
  }
  function drawEnd() {
    const w = vw * S, h = vh * S;
    cx.setTransform(1, 0, 0, 1, 0, 0);
    if (te >= T.roll && te < T.lake) {
      drawRoll(te - T.roll);
      return;
    }
    if (te < T.roll) {
      drawTown();
      cx.fillStyle = "#070b18";
      cx.fillRect(0, 0, w, h);
      const u = ease2(clamp2((te - T.flip) / 8)), a = u * Math.PI, s = Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)) * Math.max(w / h, h / w), dv = ease2(clamp2((te - T.dive) / 6));
      cx.translate(w / 2, h / 2);
      cx.rotate(RM ? u > 0.5 ? Math.PI : 0 : a);
      cx.scale(s, s);
      cx.translate(-w / 2, -h / 2);
      cx.translate(0, -dv * h * 0.86);
      blit();
      if (dv > 0) {
        const c = mix2(1583194, 990520, dv);
        cx.fillStyle = `rgb(${c.map(Math.round)})`;
        cx.fillRect(0, h - 1, w, h);
        const g = cx.createLinearGradient(0, h * 0.8, 0, h);
        g.addColorStop(0, `rgba(${c.map(Math.round)},0)`);
        g.addColorStop(1, `rgb(${c.map(Math.round)})`);
        cx.fillStyle = g;
        cx.fillRect(0, h * 0.8, w, h * 0.2 + 1);
      }
      halos(1);
      cx.setTransform(1, 0, 0, 1, 0, 0);
      if (dv > 0) {
        cx.fillStyle = "rgba(225,240,245,.55)";
        for (let i = 0; i < 46; i++) {
          const q = (te * 0.28 + i * 0.137) % 1, r = (1 + i % 3) * S, x = i * 97.3 % 100 / 100 * w + Math.sin(te * 2 + i) * 8 * S, y = h * (1.1 - q * 1.25);
          if (i / 46 < dv) {
            cx.fillRect(Math.round(x / S) * S, Math.round(y / S) * S, r, r);
          }
        }
        const f = ease2(clamp2((te - T.roll + 1.6) / 1.6));
        if (f > 0) {
          const g = cx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, "#1d3c5e");
          g.addColorStop(1, "#0a1428");
          cx.globalAlpha = f;
          cx.fillStyle = g;
          cx.fillRect(0, 0, w, h);
          cx.globalAlpha = 1;
        }
      }
      return;
    }
    if (te < T.dot - 1 || end2) {
      lake(te - T.lake);
      blit();
      const f = ease2(clamp2(1 - (te - T.lake) / 2.4)), b = ease2(clamp2((te - T.dark) / 4));
      if (f > 0) {
        cx.fillStyle = `rgba(214,226,222,${f})`;
        cx.fillRect(0, 0, w, h);
      }
      if (b > 0) {
        cx.fillStyle = end2 ? `rgba(18,22,48,${b * 0.66})` : `rgba(5,7,14,${b})`;
        cx.fillRect(0, 0, w, h);
      }
      if (end2) {
        const x = Math.round(vw * 0.36 + Math.min(te - T.lake, 34) * 0.9) * S, y = Math.round(vh * 0.44 + vh * 0.56 * 0.4 + 4) * S, q = (vh > 240 ? 46 : 30) * S;
        cx.globalCompositeOperation = "lighter";
        cx.globalAlpha = (1 - f) * 0.75 + 0.08 * Math.sin(te * 2.3);
        cx.drawImage(halo[0], x - q, y - q, q * 2, q * 2);
        cx.globalAlpha = 1;
        cx.globalCompositeOperation = "source-over";
      }
    } else {
      cx.fillStyle = "#05070e";
      cx.fillRect(0, 0, w, h);
    }
    if (end2) {
      if (dotN > 1) drawThx(te - thx);
      return;
    }
    if (te > T.dark + 2) {
      const a = clamp2((te - T.dark - 2) / 3), b = dotT > 0 ? Math.abs(Math.cos((1.2 - dotT) / 1.2 * Math.PI)) : 1, x = Math.round(vw / 2) * S, y = Math.round(vh / 2) * S;
      spark(x, y, a * b);
      const n = dotN ? dotN === 2 ? clamp2((te - thx - 20) / 4) * (0.45 + 0.2 * Math.sin(te * 1.4)) : 0 : clamp2((te - T.dot - 5) / 4) * (0.45 + 0.2 * Math.sin(te * 1.4));
      if (n > 0) {
        cx.fillStyle = `rgba(246,238,226,${n})`;
        for (let k = 0; k < 12; k++) {
          const q = k / 12 * 6.283 + te * 0.25;
          cx.fillRect(Math.round(x / S + Math.cos(q) * 9) * S, Math.round(y / S + Math.sin(q) * 9) * S, S, S);
        }
      }
      if (dotN === 1) {
        const v = clamp2(1 - Math.abs(te - dotAt - 4.2) / 1);
        if (v > 0) {
          const X = Math.round(vw * 0.79) * S, Y = Math.round(vh * 0.27) * S, q = 7 * S;
          cx.globalCompositeOperation = "lighter";
          cx.globalAlpha = v * 0.6;
          cx.drawImage(halo[2], X - q, Y - q, q * 2, q * 2);
          cx.globalCompositeOperation = "source-over";
          cx.globalAlpha = v * 0.9;
          cx.fillStyle = "#eef6ff";
          cx.fillRect(X - S / 2, Y - S / 2, S, S);
          cx.globalAlpha = 1;
        }
      }
      if (dotN > 1) drawThx(te - thx);
    }
  }
  function drawThx(q) {
    const w = vw * S, h = vh * S, big = Setting.d.big ? 1.18 : 1, fam = getComputedStyle(document.body).fontFamily, F2 = Math.round(clamp2(w / dpr / 24, 17, 24) * dpr * big), tl = (s, y2, f, a, c) => {
      if (a <= 0) return;
      cx.globalAlpha = a;
      cx.fillStyle = c;
      cx.font = `${f}px ${fam}`;
      s.split("\n").forEach((l, i) => cx.fillText(l, w / 2, y2 + i * f * 1.8));
    }, o = 1 - clamp2((q - 9) / 2);
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.globalCompositeOperation = "source-over";
    cx.textAlign = "center";
    cx.textBaseline = "top";
    const y = h * 0.5 + F2 * (end2 ? -1.6 : 2.6), one = w / dpr > 560;
    tl(THX[0], h * 0.5 - F2 * 4.6, Math.round(F2 * 1.25), clamp2((q - 0.8) / 2) * o, "#f6eee2");
    tl(one ? THX[1].replace("\n", "") : THX[1], y, F2, clamp2((q - 3.2) / 2) * o, "#cbd8e8");
    tl(end2 ? LAST2 : LAST, end2 ? h * 0.5 - F2 * 1.8 : y, F2, clamp2((q - 13.5) / 2.6), "#f6eee2");
    const F3 = Math.round(14 * dpr * big), n = end2 ? 2 : 1;
    tl(`エンド ${n} / ${ENDS.length}　${ENDS[n - 1][0]}`, h - F3 * 3.4, F3, clamp2((q - 18) / 2), "#cbd8e8");
    cx.globalAlpha = 1;
    cx.textAlign = "start";
    cx.textBaseline = "alphabetic";
  }
  function touchDot() {
    if (te < T.dot) return;
    if (dotN === 2 && te < thx + 18) return;
    if (!dotN) {
      dotN = 1;
      dotT = 1.2;
      dotAt = te;
      Au.note(74, 0.5);
    } else if (dotN === 2) {
      dotN = 3;
      const l = (F.loop | 0) + 1;
      try {
        Store.setItem(KEY1 + ".loop", l);
      } catch {
      }
      mode = "title";
      fresh(l);
      trainX = -999;
      title();
    }
  }
  function lake(q) {
    const hz = Math.round(vh * 0.44), P2 = (end2 ? [4876956, 9084096, 15251620, 16769716] : [1713989, 3491178, 8093592, 13215644]).map(rgb2), put = (x, y, c, a = 1) => {
      x |= 0;
      y |= 0;
      if (x < 0 || x >= vw || y < 0 || y >= vh) return;
      const p = y * vw + x, o = buf[p];
      buf[p] = pack(lerp2(o & 255, c[0], a), lerp2(o >> 8 & 255, c[1], a), lerp2(o >> 16 & 255, c[2], a));
    };
    const hill = (x) => hz - 7 - Math.sin(x * 0.021 + 1) * 6 - Math.sin(x * 0.053) * 3 - Math.max(0, Math.sin(x * 9e-3 + 2)) * 12, col = (x, y) => {
      if (y >= hill(x)) return y > hill(x) + 7 + Math.sin(x * 0.07) * 2 ? end2 ? [70, 84, 112] : [34, 46, 70] : end2 ? [98, 108, 140] : [52, 64, 92];
      const u = clamp2(y / hz) * 20 + BAY[(y & 3) * 4 + (x & 3)] * 0.8, k = clamp2(Math.round(u) / 20);
      return k < 0.5 ? mixc(P2[0], P2[1], k * 2) : k < 0.8 ? mixc(P2[1], P2[2], (k - 0.5) / 0.3) : mixc(P2[2], P2[3], (k - 0.8) / 0.2);
    };
    for (let y = 0; y < hz; y++) for (let x = 0; x < vw; x++) {
      const c = col(x, y);
      buf[y * vw + x] = pack(...c);
    }
    for (const s of stars) if (s.t < 0.25) {
      const x = s.x % vw, y = s.y * hz * 0.5;
      put(x, y, [236, 232, 240], 0.35 + 0.3 * Math.sin(q + s.p));
    }
    for (let y = hz; y < vh; y++) {
      const d = y - hz, o = Math.sin(d * 0.8 + q * 1.1) * (0.4 + d * 0.05) + Math.sin(d * 0.31 - q * 0.7) * (0.3 + d * 0.03), a = clamp2(0.74 - d * 4e-3, 0.4, 0.74), gl = Math.sin(d * 1.9 + q * 0.8) + Math.sin(d * 0.7 - q * 0.5);
      for (let x = 0; x < vw; x++) {
        const c = col(clamp2(x + Math.round(o), 0, vw - 1), Math.max(0, hz - 1 - Math.round(d * 0.8))), w = end2 ? [70, 104, 136] : [24, 40, 64];
        let r = lerp2(w[0], c[0], a), g = lerp2(w[1], c[1], a), b = lerp2(w[2], c[2], a);
        if (gl > 1.55 && (x + d * 37) % 61 < 11) {
          r += 18;
          g += 20;
          b += 22;
        }
        buf[y * vw + x] = pack(r, g, b);
      }
    }
    for (let i = 0; i < 46; i++) {
      const x = vw * 0.12 + i * 37.7 % 100 / 100 * vw * 0.62, y = hz + (vh - hz) * (0.36 + i * 61.3 % 100 / 100 * 0.42), a = clamp2(1.15 - q / 22 - i % 9 * 0.05) * 0.5 * (0.6 + 0.4 * Math.sin(q * 1.3 + i));
      put(x + Math.sin(q + i) * 0.8, y, HUE[i % 3].c, a);
      put(x + Math.sin(q + i) * 0.8, y + 1, HUE[i % 3].c, a * 0.4);
    }
    {
      const x = Math.round(vw * 0.2), y = hz + Math.round((vh - hz) * 0.13);
      for (let j = -11; j < 0; j++) for (let i = 0; i < 2; i++) put(x + i, y + j, j % 6 < -3 ? [176, 84, 78] : [206, 200, 190]);
      for (let i = -4; i < 6; i++) put(x + i, y - 9, [176, 84, 78]);
      for (let j = 0; j < 8; j++) put(x + Math.round(Math.sin(j + q)), y + j, [170, 150, 150], 0.4 - j * 0.04);
    }
    {
      const x = Math.round(vw * 0.36 + Math.min(q, 34) * 0.9), y = Math.round(hz + (vh - hz) * 0.4 + Math.sin(q * 0.9) * 1), z = vh > 240 ? 2 : 1;
      const bx = (X, Y, w, h, c, a) => {
        for (let j = 0; j < h * z; j++) for (let i = 0; i < w * z; i++) put(x + X * z + i, y + Y * z + j, c, a);
      };
      bx(-7, 8, 15, 2, [74, 60, 56]);
      bx(-5, -6, 11, 14, [156, 146, 140]);
      bx(-5, -6, 1, 14, [96, 82, 78]);
      bx(5, -6, 1, 14, [96, 82, 78]);
      bx(-5, 0, 11, 2, [134, 82, 84]);
      bx(-5, -7, 11, 1, [74, 60, 56]);
      if (end2) {
        bx(-4, -5, 9, 5, [255, 226, 178]);
        bx(-4, 2, 9, 5, [255, 206, 148]);
        bx(-1, 2, 2, 4, [255, 250, 236]);
      } else bx(-1, 3, 2, 3, [70, 64, 72]);
      for (let j = 0; j < 12 * z; j++) for (let i = -5 * z; i <= 5 * z; i++) if ((j + i & 3) < 3) put(x + i + Math.sin(j * 0.7 + q * 1.3) * 1.4, y + 10 * z + j, [128, 120, 122], 0.34 * (1 - j / 12 / z));
      for (let k = 0; k < 2; k++) {
        const r = 9 * z + (q * 3 + k * 9) % 18;
        for (let i = 0; i < 40; i++) {
          const e = i / 40 * 6.283;
          put(x + Math.cos(e) * r, y + 9 * z + Math.sin(e) * r * 0.25, [220, 226, 230], 0.22 * (1 - (q * 3 + k * 9) % 18 / 18));
        }
      }
    }
    {
      const z = vh > 240 ? 2 : 1, y0 = Math.round(vh * 0.86), x0 = Math.round(vw - 46 * z);
      for (let x = Math.max(0, x0 - 26 * z); x < vw; x++) {
        const e = y0 + 8 * z - Math.round(Math.min(10 * z, (x - x0 + 26 * z) * 0.24) + Math.sin(x * 0.3) * 1);
        for (let y = e; y < vh; y++) put(x, y, mixc([44, 56, 62], [26, 34, 48], clamp2((y - e) / (16 * z))));
        if (x % 3) for (let j = 0; j < 2 + x * 7 % 4; j++) put(x, e - j, [62, 82, 78]);
      }
      const bx = (X, Y, w, h, c) => {
        for (let j = 0; j < h * z; j++) for (let i = 0; i < w * z; i++) put(x0 + X * z + i, y0 + Y * z + j, c);
      };
      bx(0, -12, 30, 2, [112, 86, 76]);
      bx(0, -8, 30, 2, [96, 72, 66]);
      bx(-1, -2, 32, 2, [128, 98, 86]);
      bx(3, -12, 2, 18, [52, 58, 70]);
      bx(25, -12, 2, 18, [52, 58, 70]);
      for (const X of [7, 18]) {
        bx(X, -6, 5, 4, [238, 226, 208]);
        bx(X + 5, -5, 1, 2, [238, 226, 208]);
        bx(X - 1, -2, 7, 1, [206, 192, 176]);
      }
      for (const cu of end2 ? [9, 20] : [9]) for (let i = 0; i < 9; i++) {
        const u = (q * 0.16 + i / 9 + cu * 0.03) % 1, sx = x0 + cu * z + Math.sin(q * 0.8 + i * 1.7 + u * 5) * (1 + u * 4) * z, sy = y0 - 7 * z - u * 20 * z;
        for (let j = 0; j < 2 * z; j++) for (let k = 0; k < 2 * z; k++) put(sx + k, sy + j, [240, 238, 238], 0.34 * (1 - u));
      }
    }
  }
  var KEY = { KeyW: "w", ArrowUp: "w", KeyS: "s", ArrowDown: "s", KeyA: "a", ArrowLeft: "a", KeyD: "d", ArrowRight: "d" };
  var pick = (c) => {
    if (carriedL().some((g) => g.c === c)) {
      sel = c;
      co.pick = 1;
      Au.tick();
      hud();
    }
  };
  var noteOpen = () => !$("note").hidden;
  addEventListener("keydown", (e) => {
    const btn = document.activeElement?.tagName === "BUTTON";
    if (noteOpen()) {
      if (e.code === "Escape" || e.code === "KeyN") {
        e.preventDefault();
        closeNote();
      }
      return;
    }
    if (mode === "title" || mode === "intro") return;
    if (mode === "end") {
      if (e.code === "Space" || e.code === "Enter") {
        rollFast = 1;
        if (!e.repeat) touchDot();
      }
      return;
    }
    if (tk) {
      if (["Space", "Enter", "KeyE"].includes(e.code)) {
        e.preventDefault();
        if (!e.repeat) nextLine();
      }
      return;
    }
    const k = KEY[e.code];
    if (k) {
      keys[k] = 1;
      e.preventDefault();
    }
    if ((e.code === "Space" || e.code === "Enter") && !(btn && document.activeElement.id !== "act")) {
      e.preventDefault();
      if (!e.repeat) doAct();
    }
    if (e.code === "KeyN" || e.code === "Tab" && !btn) {
      e.preventDefault();
      openNote();
    }
    if (e.code === "KeyQ" || e.code === "KeyE") {
      for (let i = 1; i < 6; i++) {
        const c = (sel + (e.code === "KeyE" ? i : 6 - i)) % 6;
        if (carriedL().some((g) => g.c === c)) {
          pick(c);
          break;
        }
      }
    }
  });
  addEventListener("keyup", (e) => {
    rollFast = 0;
    const k = KEY[e.code];
    if (k) keys[k] = 0;
  });
  addEventListener("blur", () => {
    rollFast = 0;
    keys = {};
    held = null;
  });
  var dn = null;
  cv.addEventListener("pointerdown", (e) => {
    if (mode === "end") {
      rollFast = 1;
      touchDot();
      return;
    }
    if (mode !== "play") return;
    if (tk) {
      nextLine();
      return;
    }
    cv.setPointerCapture(e.pointerId);
    held = { x: e.clientX, y: e.clientY, t: performance.now() };
    dn = { x: e.clientX, y: e.clientY, t: performance.now() };
    document.activeElement?.blur?.();
  });
  cv.addEventListener("pointermove", (e) => {
    if (held) {
      held.x = e.clientX;
      held.y = e.clientY;
      if (dn && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) > 10) held.t = 0;
    }
  });
  addEventListener("pointerup", () => rollFast = 0);
  addEventListener("pointercancel", () => rollFast = 0);
  cv.addEventListener("pointerup", (e) => {
    if (!held) return;
    const tap = dn && performance.now() - dn.t < 320 && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) < 12;
    held = null;
    if (!tap) {
      target = null;
      return;
    }
    tapAt(e.clientX, e.clientY);
  });
  function tapAt(X, Y) {
    const wx = X * dpr / S + cam, wy = Y * dpr / S + oy;
    target = { x: wx, y: wy };
    pend = null;
    const a = pickNear(acts(), wx, wy, 5);
    if (!a) return;
    if (a.big) {
      pend = { x: wx, y: wy, big: 1 };
      return;
    }
    target = { x: a.x, y: a.y };
    if (a.label !== "話す" && !a.exit && Math.hypot(a.x - me.x, a.y - me.y) < a.r + 10 && !(a.spot && a.spot.want == null)) {
      near = a;
      doAct();
    } else if (!(a.spot && a.spot.want == null && carriedL().length)) pend = { x: a.x, y: a.y };
  }
  cv.addEventListener("pointercancel", () => {
    held = null;
    target = null;
  });
  $("talk").addEventListener("click", nextLine);
  $("act").addEventListener("click", (e) => {
    const o = e.detail && pickNear(acts().filter((a) => !near || a.x !== near.x || a.y !== near.y), e.clientX * dpr / S + cam, e.clientY * dpr / S + oy);
    if (o) tapAt(e.clientX, e.clientY);
    else doAct();
    $("act").blur();
  });
  $("bag").innerHTML = HUE.map((h, i) => `<button id="g${i}" style="--c:${h.css}"><i></i><b>0</b></button>`).join("");
  HUE.forEach((h, i) => $("g" + i).addEventListener("click", (e) => {
    pick(i);
    if (e.detail) e.currentTarget.blur();
  }));
  function openNote() {
    if (tk || mode !== "play") return;
    co.note = 1;
    const g = goal();
    keys = {};
    $("ntitle").textContent = CHAPTER[F.ch || 1];
    $("ngoal").textContent = g ? g[1] + "。" : "";
    drawHint();
    $("nplay").textContent = `遊んだ時間 ${Math.floor(play / 60)}分`;
    $("npapers").replaceChildren(...PAPERS.map((p, i) => {
      const d = document.createElement("p");
      const h = papers.includes(i);
      d.className = h ? "" : "no";
      d.textContent = h ? p : "まだ見つけていない紙片";
      return d;
    }));
    $("ncount").textContent = `ユイの紙片　${papers.length} / 8`;
    $("nlost").textContent = `${CUR.name}のわすれもの ${Album.here(CUR.id).join(" / ")}`;
    $("note").hidden = false;
    $("nclose").focus();
  }
  function drawHint() {
    const g = goal(), i = GOALS.indexOf(g), n = hintN[i] | 0, H = $("nhints");
    H.replaceChildren(...(g ? g[2].slice(0, n) : []).map((s) => {
      const li = document.createElement("li");
      li.textContent = s;
      return li;
    }));
    const b = $("nhint");
    b.hidden = !g || n >= g[2].length;
    b.textContent = n ? "もうすこし詳しく" : "ヒントを見る";
  }
  var closeNote = () => {
    $("note").hidden = true;
    $("book").blur();
  };
  $("book").addEventListener("click", () => noteOpen() ? closeNote() : openNote());
  $("nclose").addEventListener("click", closeNote);
  $("note").addEventListener("click", (e) => {
    if (e.target === $("note")) closeNote();
  });
  $("nhint").addEventListener("click", () => {
    const i = GOALS.indexOf(goal());
    hintN[i] = (hintN[i] | 0) + 1;
    drawHint();
    save();
  });
  var loopN = () => {
    try {
      return +Store.getItem(KEY1 + ".loop") || 0;
    } catch {
      return 0;
    }
  };
  var saved = null;
  function title(d, view) {
    saved = view ? d : d || read();
    if (saved?.F?.end) saved = null;
    dawnT = false;
    if (saved?.F?.done) {
      Album.merge(saved.album);
      if (Album.d.ed.includes(2)) {
        dawnT = true;
        restore({ ...structuredClone(saved), scene: "street", carry: [], x: 120, y: 126 });
      } else fresh(view ? 1 : loopN());
    } else if (saved) restore({ ...structuredClone(saved), carry: [] });
    else if (view) fresh(0);
    glow = litK() * 0.8;
    viewY(1);
    document.body.classList.toggle("dawn", dawnT);
    tk = null;
    $("talk").hidden = true;
    say("");
    menu.title(saved);
    hud();
  }
  function start(cont) {
    if (mode === "play" || mode === "end") return;
    document.activeElement?.blur?.();
    Au.init();
    if (cont && saved) restore(structuredClone(saved));
    else if (mode !== "intro") fresh(loopN());
    target = null;
    coachReset();
    document.body.classList.add("play");
    mode = "play";
    lastLit = t;
    me.vx = me.vy = 0;
    resumeSong();
    Album.add("tunes", CUR.id);
    hud();
    if (!F.ch) {
      if (!Album.d.ends) F.coach = 0;
      chapter(1);
    } else {
      const g = goal();
      if (F.done) say(Album.complete() ? "わすれものは、ぜんぶそろった。さいごの駅へ。" : "二どめの夜。前の夜にはなかったものが、町に落ちている。", 6e3);
      else if (g) say(g[1] + "。", 5e3);
    }
    save();
  }
  var menu = Menu({
    TOUCH,
    mode: () => mode,
    play: () => play,
    save,
    start,
    titleSong,
    resumeSong,
    portrait,
    wake() {
      Au.init();
      titleSong();
    },
    sleep: (v) => Au.sleep(v),
    chime(i) {
      Au.note([62, 69, 66, 64, 74, 71, 69][i % 7], 0.4);
    },
    blip() {
      Au.sfx("cell", 1);
    },
    volume(a, b, c) {
      Au.volume(a, b, c);
      RM = !!Setting.d.calm;
    },
    prepare() {
      Au.init();
      Au.scene("street");
      Au.hush();
      fresh(loopN());
      me.vx = me.vy = 0;
      target = null;
      mode = "intro";
    },
    where: () => [(me.x - cam) * S / dpr, (me.y - oy) * S / dpr],
    toTitle() {
      save();
      const d = structuredClone(snap());
      mode = "title";
      wipe = wipeDir = 0;
      wipeMid = null;
      trail = [];
      parts = [];
      fx = [];
      $("chap").classList.remove("on");
      titleOn = 0;
      keys = {};
      held = pend = near = null;
      $("act").hidden = true;
      title(d);
    },
    wipe() {
      Album.clear();
      try {
        Store.removeItem(KEY1);
        Store.removeItem(KEY1 + ".loop");
      } catch {
      }
      fresh(0);
      title();
    },
    listen(k) {
      Au.scene(k);
      SC[k].spots.forEach((s, i) => s.part && Au.add(s.part, i % 3));
    }
  });
  fresh(loopN());
  title();
  var hot = window.claude?.hot;
  hot?.snapshot?.(() => mode === "play" ? snap() : null);
  var boot = (d) => {
    if (d && d.v === 2 && mode === "title") title(d);
  };
  if (hot?.ready) hot.ready(boot);
  else boot(hot?.data);
  setInterval(save, 15e3);
  addEventListener("pagehide", save);
  var last = 0;
  var man = false;
  var loop = (n) => {
    if (!man) {
      const dt = Math.min(0.05, (n - last) / 1e3 || 0);
      last = n;
      if (!noteOpen() && !(menu.open && mode !== "title")) update(dt);
      draw2();
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
