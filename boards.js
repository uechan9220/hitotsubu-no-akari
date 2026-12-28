// 謎解き。どれも acts()=触れられる場所、draw()=絵、update(dt)=動き を持つ。まちがえても何も失わない
const TINY = ['###,#.#,#.#,#.#,###', '.#.,##.,.#.,.#.,###', '###,..#,###,#..,###', '###,..#,.##,..#,###', '#.#,#.#,###,..#,..#', '###,#..,###,..#,###', '###,#..,###,#.#,###', '###,..#,..#,.#.,.#.', '###,#.#,###,#.#,###', '###,#.#,###,..#,###'].map(s => s.split(','));
const num = (n, x, y, c) => TINY[n].forEach((r, j) => [...r].forEach((q, i) => q === '#' && G.px(x + i, y + j, c)));
const WARM = [255, 214, 160], PALE = [246, 238, 226], NIGHT = [22, 32, 54];
const box = (x, y, w, h, c, a = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) G.px(x + i, y + j, c, a); };
const lineP = (x0, y0, x1, y1, f) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) f(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, i); };

// 色ごとの数字(となりあう数)
const runs = a => { const o = []; let n = 0; for (const v of [...a, 0]) if (v) n++; else if (n) { o.push(n); n = 0; } return o.length ? o : [0]; };
// 猫の道のしくみ(判定だけ。solve.js の確認でも使う)
const CATN = [ // 0 はじまり。t: 種類
  { x: 512, y: 98 }, { x: 542, y: 92 }, { x: 600, y: 86 }, { x: 663, y: 92, k: 'dog' }, { x: 712, y: 86 }, { x: 759, y: 84, k: 'g1' }, { x: 783, y: 96 }, { x: 807, y: 84, k: 'g2' }, { x: 832, y: 90 }, { x: 898, y: 96 }];
const CATE = [[0, 1], [1, 2], [2, 3], [2, 4, 3], [3, 4, 3], [4, 5], [4, 6, 5], [6, 7], [6, 8, 7], [8, 9]]; // [a, b, 必要な灯り]
const catStep = (st, i) => { // st = {lit:[古い順], at}
  let lit = [...st.lit], at = st.at;
  if (lit.includes(i)) return { lit: lit.filter(v => v !== i), at };
  lit.push(i); if (lit.length > 3) lit.shift();
  const e = CATE.find(([a, b]) => (a === at && b === i) || (b === at && a === i));
  if (e && (e[2] == null || lit.includes(e[2]))) at = i;
  return { lit, at };
};
// 灯籠の道。板 6 枚を通り、出口 0..3 のどこへ出るか。通ると板が倒れる
const flowRun = sw => { const s = [...sw], path = []; let r = 0, c = 0; for (; r < 3; r++) { const i = r * (r + 1) / 2 + c, d = s[i]; path.push([r, c, d]); s[i] ^= 1; c += d; } return { out: c, sw: s, path }; };
const FLOWS = [ // init = はじめの板の向き、want = [色, 出口]
  { init: [0, 0, 0, 0, 0, 0], want: [[0, 2]] },
  { init: [0, 0, 0, 0, 0, 0], want: [[0, 1], [1, 3]] },
  { init: [0, 1, 0, 1, 0, 0], want: [[0, 2], [1, 0], [2, 1]] },
  { init: [1, 1, 0, 0, 1, 0], want: [[2, 1], [0, 3], [1, 0], [0, 2]] }];
// 星座。n = 点、e = 線
const STARS = [
  { name: '舟', n: [[20, 52], [150, 52], [124, 76], [46, 76], [84, 52], [84, 10]], e: [[0, 4], [4, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 1]] },
  { name: '魚', n: [[24, 42], [64, 16], [112, 24], [134, 42], [112, 62], [64, 68], [168, 18], [168, 66]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [6, 7], [7, 3], [1, 5]] },
  { name: '灯籠', n: [[88, 4], [52, 22], [124, 22], [44, 64], [132, 64], [88, 78], [88, 42]], e: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 5], [4, 5], [3, 6], [6, 4], [1, 6], [6, 2]] }];

const Bd = {
  // 粒をまぜる水おけ
  mix(o) {
    let held = null, glow = 0, gc = 0;
    return { ...o, acts: () => [{ x: o.x, y: o.y, r: 13, label: held == null ? '粒を落とす' : 'もう1色 落とす', act() {
      const c = G.take(q => q < 3); if (c == null) return G.say('橙、桃、水色の粒を集めてこよう。');
      if (held == null) { held = c; G.sfx('drop', c); return; }
      if (held === c) { G.give(c, o); return G.say('同じ色では、変わらない。ちがう色を落とそう。'); }
      const m = held + c === 1 ? 5 : held + c === 2 ? 4 : 3; held = null; glow = 1; gc = m; G.give(m, o); G.sfx('mix', m); if (!F.mixed) { F.mixed = 1; G.say('粒が、' + G.HUE[m].n + '色になった。'); } } }],
      update(dt) { glow = Math.max(0, glow - dt); },
      draw() { const { D, px, t } = G, { x, y } = o; G.lm0(x, y, .55); D(x - 9, y - 5, 19, 13, 0x8a6a55); for (let i = 0; i < 4; i++) D(x - 9 + i * 5, y - 5, 1, 13, 0x5d4a40); D(x - 9, y - 2, 19, 1, 0x9aa3aa); D(x - 9, y + 5, 19, 1, 0x9aa3aa);
        const c = held != null ? G.HUE[held].c : glow > 0 ? G.HUE[gc].c : [70, 120, 160]; for (let i = -8; i < 9; i++) { px(x + i, y - 6, c, .8); px(x + i, y - 5, c, .45 + .2 * Math.sin(i + t * 2)); } } };
  },
  // 鈴のお手本を返す
  chime(o) {
    let rd = G.keep(o.id) | 0, show = -1, st = 0, pos = 0, flash = [0, 0, 0, 0, 0], heard = 0, wait = 0;
    const PI = [74, 76, 78, 81, 83], CC = [0, 1, 2, 4, 3], xs = i => o.x + i * o.gap, ys = i => o.y + [0, 7, 10, 7, 0][i];
    const ring = i => { flash[i] = 1; G.note(PI[i]); };
    const demo = () => { show = 0; st = 0; pos = 0; heard = 1; };
    return { ...o, busy: () => show >= 0,
      acts() { if (show >= 0) return []; const a = [{ x: o.src[0], y: o.src[1], r: 17, label: 'お手本を聴く', act: demo }];
        if (heard && !F[o.id]) for (let i = 0; i < 5; i++) a.push({ x: xs(i), y: ys(i) + 6, r: 11, label: '鳴らす', act() { ring(i); if (i !== o.rounds[rd][pos]) { pos = 0; wait = 1.1; G.say('すこし、ちがう。もう一度お手本から。'); return; }
          if (++pos === o.rounds[rd].length) { pos = 0; rd++; G.keep(o.id, rd); if (rd >= o.rounds.length) o.done(); else { heard = 0; wait = 1.6; G.say(rd === 1 ? 'つづきが聞こえる。' : 'もうすこしで、歌がつながる。'); } } } }); return a; },
      update(dt) { flash = flash.map(v => Math.max(0, v - dt * 2.2)); if (wait > 0 && (wait -= dt) <= 0 && !F[o.id]) demo(); if (show >= 0) { st -= dt; if (st <= 0) { const r = o.rounds[rd] || o.rounds[2]; if (show >= r.length) show = -1; else { ring(r[show]); show++; st = show === r.length ? .8 : .56; } } } },
      draw() { const { px, H, HUE } = G; lineP(o.x - 16, o.y - 9, o.x + 104, o.y - 9, (x, y) => px(x, y + Math.sin((x - o.x + 16) / 120 * 3.14) * 9, [110, 124, 140]));
        for (let i = 0; i < 5; i++) { const x = xs(i), y = ys(i), c = HUE[CC[i]].c, f = flash[i], w = 5 - (i >> 1); const k = f > 0 ? 1 : .62; box(x, y - 6, 1, 4, [110, 124, 140]); for (let j = 0; j < 9; j++) { const h = Math.min(w, 1 + (j * .7 | 0)); for (let q = -h; q <= h; q++) px(x + q, y - 2 + j, f > .4 ? [255, 250, 240] : c.map(v => v * k * (q < 0 ? 1.1 : .85))); } box(x - 1, y + 8, 3, 2, PALE); if (f > 0) H(x, y + 3, 26, CC[i], f * .9); }
        if (!F[o.id]) o.rounds.forEach((r, i) => box(o.src[0] - 5 + i * 5, o.src[1] + 21, 2, 2, i < rd ? WARM : [90, 100, 120])); } };
  },
  // 時計の針
  clock(o) {
    let mode = 0, h = 4, m = 10, ah = Math.PI * .8; const A = () => Math.atan2(G.me.x - o.x, -(G.me.y - o.y));
    return { ...o, acts() { if (F.time) return []; return [{ x: o.x, y: o.y, r: mode ? 90 : 19, big: mode, label: ['針を動かす', '短い針をとめる', '長い針をとめる'][mode], act() {
      if (!mode) { mode = 1; G.say('短い針が、ついてくる。止めたい所で決定。'); return; }
      const a = (A() + 6.2832) % 6.2832; if (mode === 1) { h = Math.floor(a / 6.2832 * 12 + .18) % 12 || 12; mode = 2; G.sfx('tick'); G.say('つぎは、長い針。'); return; }
      m = Math.round(a / 6.2832 * 60) % 60; mode = 0; G.sfx('tick'); if (h % 12 === o.h && Math.abs(m - o.m) <= 1) { m = o.m; o.done(); } else G.say(`${h}時${m}分。　針は、動きださない。`); } }]; },
      draw() { if (!CUR.spots[16].cols.length) return; const { px } = G; const mm = F.time ? o.m : mode === 2 ? (A() + 6.2832) % 6.2832 / 6.2832 * 60 : m, hh = F.time ? o.h : mode === 1 ? (A() + 6.2832) % 6.2832 / 6.2832 * 12 : h; const a = mm / 60 * 6.2832, b = F.time || mode !== 1 ? (hh + mm / 60) / 12 * 6.2832 : hh / 12 * 6.2832;
        const Lh = mode === 1 ? [220, 80, 60] : [58, 44, 50], Lm = mode === 2 ? [220, 80, 60] : [58, 44, 50];
        for (let i = 0; i < 8.6; i += .5) px(o.x + Math.sin(a) * i + .5, o.y - Math.cos(a) * i + .5, Lm); for (let i = 0; i < 5.4; i += .5) { px(o.x + Math.sin(b) * i + .5, o.y - Math.cos(b) * i + .5, Lh); px(o.x + Math.sin(b) * i + 1.5, o.y - Math.cos(b) * i + .5, Lh); } px(o.x, o.y, [180, 70, 70]);
        if (mode) { const r = 24; for (let k = 0; k < 60; k++) { const q = k / 60 * 6.2832; px(o.x + Math.sin(q) * r, o.y - Math.cos(q) * r, PALE, k % 5 ? .3 : 1); } const q = A(); for (let i = 20; i < 29; i++) px(o.x + Math.sin(q) * i, o.y - Math.cos(q) * i, WARM); } } };
  },
  // 最後の輪。粒はもうない。大きさは自分とちょうど同じ
  last(o) { let hold = 0; return { ...o, update(dt) { const d = Math.hypot(G.me.x - o.x, G.me.y - o.y); if (d < 5 && !F.end) { hold += dt; if (hold > 2.6) G.ending(); } else hold = 0; },
    acts: () => F.end ? [] : [{ x: o.x, y: o.y, r: 16, label: '……', act() { if (Math.hypot(G.me.x - o.x, G.me.y - o.y) > 5) { G.goto(o.x, o.y); return; } G.say(''); } }],
    draw() { if (F.end) return; for (let k = 0; k < 12; k++) { const q = k / 12 * 6.283 + G.t * .25; G.px(o.x + Math.cos(q) * 4.4, o.y + Math.sin(q) * 4.4, PALE, .6 + .4 * Math.sin(G.t * 2)); } if (hold > 0) G.H(o.x, o.y, 20 + hold * 16, 0, Math.min(.8, hold * .3)); } }; },
  // 猫の帰り道
  cat(o) {
    let st = { lit: [], at: 0 }, cx = 512, run = 0, done = 0, told = '';
    const g = SC.slope.ground, floor = i => CATN[i].k === 'g1' || CATN[i].k === 'g2' ? g(CATN[i].x) - 28 : i === 3 ? g(CATN[3].x) - 22 : i === 2 || i === 4 || i === 6 || i === 8 ? g(CATN[i].x) - 15 : g(CATN[i].x);
    let cy = g(512), tx = 512, ty = cy;
    return { ...o, acts: () => F.catpath || done ? [] : CATN.slice(1).map((n, k) => ({ x: n.x, y: n.y, r: 14, label: st.lit.includes(k + 1) ? '消す' : 'ともす', act() {
      const i = k + 1, was = st.at; st = catStep(st, i); G.sfx(st.lit.includes(i) ? 'lamp' : 'off', i); F.dog = st.lit.includes(3) ? 1 : 0;
      const top = at => CATN[at].k === 'g1' || CATN[at].k === 'g2'; let said = '';
      if (st.at !== was) { tx = CATN[st.at].x; ty = floor(st.at); if (st.at === 9) done = 1; else if (top(st.at)) said = 'スミは、門の上にのった。'; else if (top(was) && st.at < was) said = 'スミが、おりてきた。つぎは、門のすぐ右の灯りを、つけるか、つけなおす。'; }
      else if (st.lit.includes(i)) { const e = CATE.find(([a, b]) => (a === was && b === i) || (b === was && a === i)); said = e ? e[2] === 3 ? '犬が起きている。スミは動かない。' : '門がしまっている。スミは動かない。'
        : top(was) && i > was ? 'スミは、門の上にいる。すぐ左の灯りを、いちど消してつけなおすと、おりてくる。' : 'スミからは遠い。となりの灯りを、つけるか、つけなおす。'; }
      if (said || told) G.say(said, 6000); told = said;
      if (!F.catsaid) { F.catsaid = 1; G.say('スミは、となりでついた灯りへ歩いていく。いちどにつくのは三つまで。', 6000); } } })),
      update(dt) { const d = Math.hypot(tx - cx, ty - cy), v = 46 * dt; run = d > 1; if (d > 1) { cx += (tx - cx) / d * Math.min(d, v); cy += (ty - cy) / d * Math.min(d, v); } else if (done === 1) { done = 2; o.done(); } },
      draw() { const { D, px, H, HUE, setLm, cat, t } = G; const open1 = st.lit.includes(5) || F.catpath, open2 = st.lit.includes(7) || F.catpath, sleep = st.lit.includes(3) || F.catpath;
        setLm(.75, .75, .85); for (const [x, op] of [[754, open1], [802, open2]]) for (let i = 0; i < 4; i++) D(x + i * 4, g(x) - (op ? 26 : 22), 1, op ? 4 : 22, 0xa3a1a6);
        // 犬
        G.lm0(686, 118, .5); if (sleep) { D(676, 119, 13, 5, 0xb98a5c); D(686, 118, 6, 5, 0xc99a6c); D(674, 121, 3, 2, 0xb98a5c); if ((t % 3) < 1.6) { setLm(1, 1, 1); num(2, 694, 108 - (t % 3) * 4 | 0, PALE); } } else { D(677, 115, 10, 6, 0xb98a5c); D(677, 121, 2, 3, 0x9a6f48); D(684, 121, 2, 3, 0x9a6f48); D(674, 109, 7, 7, 0xc99a6c); D(674, 107, 2, 3, 0x7a5236); D(679, 107, 2, 3, 0x7a5236); px(675, 111, [30, 24, 30]); px(673, 113, [30, 24, 30]); D(687, 113 + (t * 4 & 1), 3, 2, 0xb98a5c); }
        CATN.forEach((n, i) => { if (!i) return; const l = st.lit.includes(i) || F.catpath, k = l && !F.catpath && st.lit.length === 3 && st.lit[0] === i && (t * 3 & 1) ? .6 : 1; const base = n.k === 'g1' || n.k === 'g2' ? g(n.x) - 27 : i === 3 ? g(n.x) - 22 : g(n.x) - (i === 9 ? 0 : 14); setLm(.8, .8, .9); if (i !== 9) D(n.x, n.y + 3, 1, Math.max(0, base - n.y - 3), 0x7a8590);
          const c = n.k ? 2 : 0; for (let y = -4; y < 5; y++) for (let x = -3; x < 4; x++) { const e = Math.abs(x) === 3 || Math.abs(y) === 4; px(n.x + x, n.y + y, e ? [80, 90, 104] : l ? HUE[c].em[4].map(v => v * k) : NIGHT); } box(n.x - 2, n.y - 6, 5, 2, [100, 112, 126]);
          if (l) H(n.x, n.y, 30, c, .75 * k); else for (let q = 0; q < 10; q += 2) px(n.x + Math.cos(q / 10 * 6.28 + t * .3) * 8, n.y + Math.sin(q / 10 * 6.28 + t * .3) * 8, PALE, .6);
          if (l && !F.catpath) { const a = st.lit.indexOf(i); for (let q = 0; q <= a; q++) px(n.x - 2 + q * 2, n.y + 7, PALE); } });
        if (!F.catpath) { G.lm0(cx, cy - 4, .55); cat(cx, cy, 0x3a3444, 1, run ? t * 9 : t, tx > cx); } } };
  },
  // 数字のとおりに窓をともす
  nono(o) {
    let rd = G.keep(o.id) | 0, hold = 0; const N = o.pics[0].length; let sol = o.pics[Math.min(rd, o.pics.length - 1)].map(r => [...r].map(c => +(c === '#'))), cur = F[o.id] ? sol.map(r => [...r]) : sol.map(r => r.map(() => 0));
    const ok = () => { for (let i = 0; i < N; i++) { if (runs(cur[i]) + '' !== runs(sol[i]) + '') return 0; if (runs(cur.map(r => r[i])) + '' !== runs(sol.map(r => r[i])) + '') return 0; } return 1; };
    const tall = Math.max(...o.pics.flatMap(p => p.map((_, i) => runs(p.map(r => +(r[i] === '#'))).length)));
    return { ...o, box: [o.x - 40, o.y - 8 - tall * 7, o.x + N * o.cs + 30, o.y + N * o.cs + 24], sol: () => sol, acts() { if (F[o.id] || hold > 0) return []; const a = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) a.push({ x: o.x + x * o.cs + o.cs / 2, y: o.y + y * o.cs + o.cs / 2, r: o.cs * .72, label: cur[y][x] ? '消す' : 'ともす', act() { cur[y][x] ^= 1; G.sfx(cur[y][x] ? 'cell' : 'off', x + y); if (ok()) { hold = 1.8; G.sfx('mix', 0); G.say(rd + 1 < o.pics.length ? '絵になった。……魚だ。' : ''); } } }); return a; },
      update(dt) { if (hold > 0 && (hold -= dt) <= 0) { rd++; G.keep(o.id, rd); if (rd >= o.pics.length) o.done(); else { sol = o.pics[rd].map(r => [...r].map(c => +(c === '#'))); cur = sol.map(r => r.map(() => 0)); } } },
      draw() { const c = o.cs, { px, H, HUE } = G; box(o.x - 2, o.y - 2, N * c + 4, N * c + 4, [62, 70, 84]);
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = cur[y][x], k = hold > 0 && v ? .8 + .2 * Math.sin(G.t * 9) : 1; for (let j = 1; j < c - 1; j++) for (let i = 1; i < c - 1; i++) px(o.x + x * c + i, o.y + y * c + j, v ? HUE[0].em[j < c * .45 ? 4 : 3].map(q => q * k) : (i + j) % 9 < 2 ? [44, 62, 92] : [28, 42, 68]); if (v) H(o.x + (x + .5) * c, o.y + (y + .5) * c, c * 1.1, 0, .22); }
        if (F[o.id]) return; for (let i = 0; i < N; i++) { const r = runs(sol[i]), q = runs(sol.map(a => a[i])), rd1 = runs(cur[i]) + '' === r + '', cd = runs(cur.map(a => a[i])) + '' === q + ''; const w = r.length * 7 - 2; box(o.x - 6 - w, o.y + i * c + (c - 9 >> 1), w + 3, 9, NIGHT, .82); r.forEach((n, k) => num(n, o.x - 4 - w + k * 7, o.y + i * c + (c - 5 >> 1), rd1 ? WARM : PALE)); const h = q.length * 7; box(o.x + i * c + (c - 5 >> 1), o.y - 4 - h, 5, h + 1, NIGHT, .82); q.forEach((n, k) => num(n, o.x + i * c + (c - 3 >> 1), o.y - 3 - h + k * 7, cd ? WARM : PALE)); } } };
  },
  // ひとつを選ぶ
  choice(o) { let miss = 0, sh = -1, st = 0; return { ...o, acts: () => F[o.id] ? [] : o.items.map((it, i) => ({ x: it.x, y: it.y, r: it.r, label: o.label, act() { if (i === o.ans) { o.done(); return; } sh = i; st = .5; G.sfx('off', 0); G.say(o.wrong[Math.min(miss++, o.wrong.length - 1)]); } })), update(dt) { st = Math.max(0, st - dt); },
    draw() { o.items.forEach((it, i) => { const a = i === sh && st > 0 ? Math.sin(st * 40) * 1.5 : 0; o.drawItem({ ...it, x: it.x + a }, i, F[o.id] ? i === o.ans : G.near && G.near.x === it.x && G.near.y === it.y); if (F[o.id] && i === o.ans) G.H(it.x, it.y, 22, 0, .5); }); } }; },
  // 灯籠の通り道
  flow(o) {
    let rd = G.keep(o.id) | 0, sw = [...FLOWS[Math.min(rd, 3)].init], live = null, got = [], wait = 0, ok = 0, save = null;
    const nx = (r, c) => o.x + (c - r / 2) * 30, ny = r => o.y + 12 + r * 28, bay = i => [o.x + (i - 1.5) * 30, o.y + 100];
    const lv = () => FLOWS[Math.min(rd, 3)];
    const launch = k => { const w = lv().want[k], r = flowRun(sw); const pts = [[o.x, o.y - 4]]; r.path.forEach(([a, c]) => pts.push([nx(a, c), ny(a)])); pts.push(bay(r.out)); live = { k, c: w[0], pts, u: 0, r, hit: r.out === w[1] }; };
    return { ...o, busy: () => !!live, acts() { if (F[o.id] || live || wait > 0) return []; const a = [{ x: o.x, y: o.y - 8, r: 13, label: '灯籠を流す', act() { save = [...sw]; got = []; ok = 1; launch(0); G.sfx('drop', 0); } }]; for (let r = 0, i = 0; r < 3; r++) for (let c = 0; c <= r; c++, i++) { const j = i; a.push({ x: nx(r, c), y: ny(r), r: 13, label: '向きを変える', act() { sw[j] ^= 1; G.sfx('tick'); } }); } return a; },
      update(dt) { if (live) { const p = live, i = Math.floor(p.u); p.u += dt * 1.25; if (Math.floor(p.u) > i && i + 1 <= 3) { const [r, c] = p.r.path[i]; sw[r * (r + 1) / 2 + c] ^= 1; G.sfx('tick'); } if (p.u >= p.pts.length - 1) { got.push([p.c, p.r.out, p.hit]); if (!p.hit) ok = 0; G.sfx(p.hit ? 'lamp' : 'off', p.c); const n = p.k + 1; live = null; if (n < lv().want.length) launch(n); else wait = 1.4; } }
        else if (wait > 0 && (wait -= dt) <= 0) { if (ok) { rd++; G.keep(o.id, rd); if (rd >= FLOWS.length) { o.done(); return; } sw = [...lv().init]; G.say(['', '灯籠が、ふたつに増えた。通った板は、反対へ倒れる。', '灯籠が、三つ。', '最後は、四つ。'][rd]); } else { sw = save; G.say('ちがう受け皿に着いた。板を、もとの向きにもどした。'); } got = []; } },
      draw() { const { px, H, HUE, t } = G, wet = [96, 160, 190], ch = (a, b, off) => lineP(a[0], a[1], b[0], b[1], (x, y, i) => { for (let q = -3; q <= 3; q++) px(x + q, y, Math.abs(q) === 3 ? [58, 66, 80] : off ? [40, 58, 82] : ((i - t * 26 | 0) % 7 + 7) % 7 < 2 ? [170, 214, 226] : wet, on('sluice') ? 1 : .4); });
        ch([o.x, o.y - 8], [nx(0, 0), ny(0)]); for (let r = 0; r < 3; r++) for (let c = 0; c <= r; c++) for (const d of [0, 1]) ch([nx(r, c), ny(r)], r < 2 ? [nx(r + 1, c + d), ny(r + 1)] : bay(c + d), sw[r * (r + 1) / 2 + c] !== d);
        for (let i = 0; i < 4; i++) { const [x, y] = bay(i), w = lv().want.filter(v => v[1] === i); box(x - 9, y - 1, 19, 9, [66, 76, 92]); box(x - 7, y, 15, 6, [40, 60, 84]); w.forEach(v => { box(x - 5, y + 9, 11, 4, HUE[v[0]].c); }); if (F[o.id] || got.some(g => g[1] === i)) { const g = got.find(q => q[1] === i) || w[0] || [0]; if (g) { box(x - 3, y - 4, 7, 8, HUE[g[0]].em[4]); H(x, y, 16, g[0], .7); } } }
        for (let r = 0, i = 0; r < 3; r++) for (let c = 0; c <= r; c++, i++) { const x = nx(r, c), y = ny(r), d = sw[i] ? 1 : -1; for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) if (Math.hypot(a, b) < 5.6) px(x + a, y + b, Math.hypot(a, b) > 4.4 ? [44, 50, 62] : [120, 92, 72]); for (let k = -3; k < 4; k++) for (let q = 0; q < 2; q++) px(x + d * k + q, y + k, PALE); for (let k = 0; k < 4; k++) { px(x + d * 3 - d * k + (d > 0 ? 1 : 0), y + 4, WARM); px(x + d * 4, y + 3 - k, WARM); } }
        if (!F[o.id]) lv().want.forEach((v, i) => { if (live && i <= live.k || wait > 0) return; const x = o.x + 24 + i * 11, y = o.y - 12; box(x - 3, y - 4, 7, 8, HUE[v[0]].em[4]); box(x - 3, y - 5, 7, 1, [74, 58, 52]); });
        if (live) { const p = live, i = Math.min(p.pts.length - 2, Math.floor(p.u)), f = p.u - i, a = p.pts[i], b = p.pts[i + 1], x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; box(x - 3, y - 5, 7, 8, HUE[p.c].em[4]); box(x - 3, y - 6, 7, 1, [74, 58, 52]); H(x, y, 20, p.c, .8); } } };
  },
  // となりも変わる電球
  bulbs(o) { let v = Array(o.n).fill(1); if (!F[o.id]) o.press.forEach(i => [i - 1, i, i + 1].forEach(k => { if (k >= 0 && k < o.n) v[k] ^= 1; }));
    return { ...o, acts: () => F[o.id] ? [] : v.map((q, i) => ({ x: o.x + i * o.gap, y: o.y, r: 13, label: '触れる', act() { [i - 1, i, i + 1].forEach(k => { if (k >= 0 && k < o.n) v[k] ^= 1; }); G.sfx('cell', i); if (v.every(q => q)) o.done(); } })), draw() { const { px, H, HUE } = G; for (let i = 0; i < o.n; i++) { const x = o.x + i * o.gap; box(x - 2, o.y - 8, 5, 3, [120, 124, 134]); for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const d = Math.hypot(a, b); if (d < 5.4) px(x + a, o.y + b, v[i] || F[o.id] ? HUE[0].em[d < 3 ? 5 : 4] : d > 4.3 ? [96, 108, 130] : [36, 44, 66]); } if (v[i] || F[o.id]) H(x, o.y, 26, 0, .6); } } }; },
  // 影絵。自分の位置で、三枚の影の位置が変わる
  shadow(o) {
    let rd = G.keep(o.id) | 0, hold = 0, cel = 0, face = 0; const P = [{ at: [40, 60], n: 0 }, { at: [116, 30], n: 1 }, { at: [76, 66], n: 2 }], K = [[-.55, -.4], [.9, -.7], [-1.35, .85]], cx = o.x + 75, cy = o.y + 40;
    const PART = [ // それぞれ3枚の板
      [(x, y) => y > 8 && y < 20 && Math.abs(x) < 36 - (y - 8) * 1.1, (x, y) => (Math.abs(x) < 1.5 && y > -30 && y < 9), (x, y) => (x > 2 && x < 26 && y > -28 && y < 4 && x < (y + 28) * .85)],
      [(x, y) => Math.abs(x + Math.sin(y * .1) * 2) < 4 + Math.max(0, y - 18) * .5 && y > -2 && y < 30, (x, y) => Math.hypot(x + 14, (y + 10) * 1.1) < 15 || Math.hypot(x + 2, (y + 20) * 1.1) < 14, (x, y) => Math.hypot(x - 15, (y + 9) * 1.1) < 15 || Math.hypot(x - 6, (y + 2) * 1.2) < 9],
      [(x, y) => (y > -4 && y < 24 && Math.abs(x + 8) < 5 + (y + 4) * .32) || (y >= 24 && y < 31 && (Math.abs(x + 12) < 2 || Math.abs(x + 4) < 2)), (x, y) => Math.hypot(x + 8, y + 13) < 9.5 || (x > -19 && x < -13 && y > -14 && y < -1), (x, y) => (y > 1 && y < 4 && x > -3 && x < 18) || (Math.abs(x - 18) < 1 && y > 1 && y < 9) || (Math.abs(x - 18) < 6 && y > 9 && y < 23 && !(Math.abs(x - 18) < 3 && y > 12 && y < 20))]];
    return { ...o, tgt: () => [o.x + P[Math.min(rd, 2)].at[0], o.y + P[Math.min(rd, 2)].at[1]], acts: () => [], update(dt) { if (F[o.id]) return; if (cel > 0) { if ((cel -= dt) <= 0) { rd++; G.keep(o.id, rd); if (rd >= 3) o.done(); else G.say(['', 'つぎの板が、おりてきた。', '最後の一枚。'][rd]); } return; } const [a, b] = this.tgt(), d = Math.hypot(G.me.x - a, G.me.y - b); face = d; if (d < 3.6) { hold += dt; if (hold > .7) { cel = 2.6; hold = 0; G.sfx('mix', 0); G.say(['舟の影。', '大きな木の影。', '……'][rd]); } } else hold = 0; },
      draw() { const { px } = G, [a, b] = this.tgt(), ins = G.me.x > o.x - 12 && G.me.x < o.x + o.w + 12, fin = F[o.id] || cel > 0; let dx = fin ? 0 : ins ? G.me.x - a : 24, dy = fin ? 0 : ins ? G.me.y - b : -16; const set = PART[Math.min(rd, 2)];
        for (let y = 0; y < o.h; y++) for (let x = 2; x < o.w - 2; x++) { let n = 0; for (let k = 0; k < 3; k++) if (set[k](x + o.x - cx - dx * K[k][0], y + o.y - cy - dy * K[k][1])) n++; if (n) px(o.x + x, o.y + y, [34, 26, 44], fin ? .9 : n > 1 ? .82 : .6); }
        if (!F[o.id] && G.near == null && ins) { const w = Math.max(0, 1 - face / 60); for (let i = 0; i < 10; i++) box(cx - 25 + i * 5, o.y + o.h + 1, 3, 2, i / 10 < w ? WARM : [110, 104, 100]); } } };
  },
  // 写真を古い順に
  photos(o) {
    // [木の高さ, 窓の灯り, 女の子] 古い順の正解は YR
    const PH = [[15, 5, 0], [6, 9, 0], [21, 0, 1], [15, 8, 0], [21, 2, 0]], YR = [1, 3, 0, 4, 2]; let pick = F[o.id] ? [...YR] : [], wait = 0; const pos = i => [o.x + i * o.gap, o.y];
    return { ...o, yr: YR, acts: () => F[o.id] || wait > 0 ? [] : PH.map((p, i) => ({ x: pos(i)[0] + 10, y: o.y + 13, r: 13, label: pick.includes(i) ? 'えらびなおす' : `${pick.length + 1}番目にする`, act() { if (pick.includes(i)) { pick = pick.filter(q => q !== i); G.sfx('off', 0); return; } pick.push(i); G.sfx('cell', pick.length); if (pick.length === 5) { if (pick + '' === YR + '') o.done(); else { wait = 1; G.say('どこかで、灯りがもどってしまった。順番がちがうみたい。'); } } } })), update(dt) { if (wait > 0 && (wait -= dt) <= 0) pick = []; },
      draw() { const { px, H } = G; PH.forEach(([th, w, girl], i) => { const [x, y] = pos(i), s = pick.indexOf(i); box(x, y, 21, 27, s >= 0 ? WARM : [226, 216, 198]); box(x + 2, y + 2, 17, 20, [74, 82, 110]); box(x + 2, y + 18, 17, 4, [52, 62, 78]);
        for (let k = 0; k < 3; k++) { const hx = x + 9 + k * 3.4 | 0; box(hx, y + 8 - k % 2 * 2, 3, 10 + k % 2 * 2, [38, 42, 60]); } for (let k = 0; k < 9; k++) if (k < w) px(x + 9 + (k % 3) * 3.4 + 1 | 0, y + 10 + (k / 3 | 0) * 3, [255, 206, 140]);
        const h = th * .7; box(x + 4, y + 18 - h * .5, 1, h * .5 | 0, [120, 96, 84]); const r = 1 + th / 7; for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) if (Math.hypot(a, b) < r && x + 4 + a >= x + 2) px(x + 4 + a, y + 17 - h * .6 + b - r * .4, [104, 150, 140]);
        if (girl) { box(x + 12, y + 16, 2, 4, [210, 200, 214], .7); px(x + 13, y + 15, [230, 220, 220], .7); box(x + 15, y + 17, 2, 2, [255, 236, 190]); H(x + 16, y + 18, 9, 0, .7); }
        if (s >= 0) num(s + 1, x + 9, y + 22, [80, 52, 40]); }); } };
  },
  // 一筆の星座
  stroke(o) {
    let rd = G.keep(o.id) | 0, used = [], at = -1, wait = 0, flash = 0; const S = () => STARS[Math.min(rd, 2)], P = i => { const p = S().n[i]; return [o.x + p[0], o.y + p[1]]; }, free = i => S().e.some((e, k) => !used.includes(k) && e.includes(i));
    return { ...o, acts: () => F[o.id] || wait > 0 ? [] : S().n.map((_, i) => ({ x: P(i)[0], y: P(i)[1], r: 13, label: at < 0 ? 'ここから始める' : 'つなぐ', act() {
      if (at < 0) { at = i; G.note(74); return; } if (i === at) return; const k = S().e.findIndex((e, q) => !used.includes(q) && e.includes(at) && e.includes(i));
      if (k < 0) { used = []; at = i; G.note(69); G.say('線をほどいて、ここから始める。'); return; } used.push(k); at = i; G.note([74, 76, 78, 81, 83, 86][used.length % 6]);
      if (used.length === S().e.length) { wait = 2.4; G.sfx('mix', 2); G.say(S().name + '座。'); } else if (!free(at)) G.say('行きどまり。別の点に触れると、始めから。'); } })),
      update(dt) { if (wait > 0 && (wait -= dt) <= 0) { rd++; G.keep(o.id, rd); used = []; at = -1; if (rd >= 3) o.done(); } },
      draw() { const { px, H, t } = G, all = wait > 0 || F[o.id]; S().e.forEach((e, k) => { const a = P(e[0]), b = P(e[1]), u = all || used.includes(k); lineP(a[0], a[1], b[0], b[1], (x, y, i) => { if (u) { px(x, y, [255, 236, 200], .95); } else if (i % 4 === 0) px(x, y, [170, 190, 230], .7); }); }); if (at >= 0 && !all) { const a = P(at); lineP(a[0], a[1], G.me.x, G.me.y, (x, y, i) => i % 3 === 0 && px(x, y, WARM, .5)); }
        S().n.forEach((_, i) => { const [x, y] = P(i), n = S().e.filter(e => e.includes(i)).length; const c = i === at ? WARM : [226, 234, 255]; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a, y + b, c); const r = 4 + Math.sin(t * 2 + i) * .6; for (let q = 0; q < 8; q++) px(x + Math.cos(q * .785 + t * .3) * r, y + Math.sin(q * .785 + t * .3) * r, c, .55); H(x, y, 14, i === at ? 0 : 2, .45); }); } };
  },
};
