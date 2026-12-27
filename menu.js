// タイトル、冒頭の言葉、一時停止、設定、コレクション、おわる画面。Menu(api) を game.js が呼ぶ
const Setting = (() => {
  const KEY = 'hitotsubu.set', d = { music: 8, sfx: 8, amb: 8, speed: 1, big: 0, calm: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 0 };
  try { const s = JSON.parse(Store.getItem(KEY)) || {}; for (const k in d) if (Number.isFinite(s[k])) d[k] = s[k]; } catch {}
  return { d, save() { try { Store.setItem(KEY, JSON.stringify(d)); } catch {} } };
})();
// 冒頭。答えは言わない
const PROLOGUE = [
  'むかし、町には\nたくさんの灯りがあった。',
  '窓に灯りがともると、\nだれかが帰ってきたのだと、わかった。',
  'その灯りが、ひとつ、またひとつと消えて、',
  '今夜、町は まっくらだ。',
  '水のそばに、ひとつぶの光がある。',
  'どこから来たのかは、思い出せない。',
  'ただ、灯りのともしかただけは、\nおぼえている。',
];
const PROLOGUE2 = [...PROLOGUE.slice(0, 5), 'まえにも、\nこんな夜があった気がする。', PROLOGUE[6]];


function Menu(api) {
  const $ = i => document.getElementById(i), body = document.body, el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; };
  const stack = []; let from = [], playing = null, colTab = 'items', intro = null, woke = false;
  const top = () => stack[stack.length - 1];
  const focusables = r => [...r.querySelectorAll('button,input')].filter(e => !e.disabled && e.offsetParent);
  function open(id) { from.push(document.activeElement); stack.push(id); $(id).hidden = false; body.classList.add('over'); const f = $(id).querySelector('[data-first]') || focusables($(id))[0]; f?.focus({ preventScroll: true }); }
  function back() { const id = stack.pop(); if (!id) return; if (id === 'col') stopTune(); if (id === 'ask') askNo = null; $(id).hidden = true; if (!stack.length) body.classList.remove('over'); const f = from.pop(); if (api.mode() !== 'play' || stack.length) f?.focus?.({ preventScroll: true }); else document.activeElement?.blur?.(); }
  const closeAll = () => { while (stack.length) back(); };
  if (!Store.ok) { $('by').textContent = 'この画面では、記録が残りません'; $('bye').querySelector('small').textContent = 'この画面では、記録が残りません。'; }
  for (const b of document.querySelectorAll('[data-back]')) b.addEventListener('click', back);
  for (const id of ['pause', 'cfg', 'how', 'col', 'ask']) $(id).addEventListener('click', e => { if (e.target === $(id)) back(); });

  // ── たずねる ──
  let askNo = null, askOk = null;
  function ask(text, yes, ok) { $('asktext').textContent = text; $('askyes').textContent = yes; askOk = ok; open('ask'); }
  $('askyes').addEventListener('click', () => { const f = askOk; back(); f?.(); });

  // ── タイトル ──
  // 出てきた直後の連打で、うっかり選ばないように
  const settle = () => { const l = $('list'); l.style.pointerEvents = 'none'; setTimeout(() => l.style.pointerEvents = '', 700); };
  function title(saved) {
    closeAll(); body.classList.remove('play', 'end', 'intro', 'bye'); body.classList.toggle('woke', woke);
    $('cont').hidden = !saved; $('cont').firstChild.firstChild.data = saved?.F?.done ? '二どめの夜へ' : 'つづきから';
    $('contsub').textContent = saved?.F?.done ? `灯りはそのまま　エンド ${Album.d.ed.length} / ${ENDS.length}` : saved ? `${CHAPTER[saved.F?.ch || 1]}　${Math.floor((saved.play || 0) / 60)}分` : '';
    $('go').textContent = saved ? 'はじめから' : 'はじめる';
    if (woke) { settle(); api.titleSong(); (saved ? $('cont') : $('go')).focus({ preventScroll: true }); }
  }
  function wake() { if (woke || api.mode() !== 'title') return; woke = true; settle(); api.wake(); body.classList.add('woke'); setTimeout(() => ($('cont').hidden ? $('go') : $('cont')).focus({ preventScroll: true }), 60); }
  $('ttl').addEventListener('click', () => wake());
  $('press').textContent = api.TOUCH ? '画面にふれてください' : 'クリックか、キーを押してください';
  $('cont').addEventListener('click', () => { if (api.mode() === 'title') api.start(true); });
  $('go').addEventListener('click', () => { if (api.mode() !== 'title') return; if ($('cont').hidden) startIntro(); else ask('いまの続きは消えて、\n最初の夜からはじまります。\nコレクションは、そのまま残ります。', 'はじめから', startIntro); });
  $('mcol').addEventListener('click', () => openCol()); $('mcfg').addEventListener('click', openCfg); $('mbye').addEventListener('click', bye); $('mhow').addEventListener('click', () => open('how'));

  for (const b of document.querySelectorAll('.li')) b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') b.focus({ preventScroll: true }); });

  // ── おわる ──
  function bye() { closeAll(); body.classList.add('bye'); api.sleep(true); setTimeout(() => $('byeback').focus({ preventScroll: true }), 900); }
  $('byeback').addEventListener('click', () => { api.sleep(false); body.classList.remove('bye'); $('mbye').focus({ preventScroll: true }); });

  // ── 冒頭の言葉 ──
  function startIntro() {
    api.prepare(); body.classList.add('intro'); const d = $('dot'); d.className = ''; d.style.transition = 'none'; d.style.left = '50%'; d.style.top = '62%'; void d.offsetWidth; d.style.transition = '';
    $('intro').classList.remove('out'); $('skip').hidden = false; $('line').className = ''; $('line').textContent = '';
    intro = { l: Album.d.ends ? PROLOGUE2 : PROLOGUE, i: -1, st: 0, tm: 0 }; intro.tm = setTimeout(nextLine, 1300);
  }
  function nextLine() {
    if (!intro) return; clearTimeout(intro.tm); const e = $('line');
    if (intro.st === 1) { intro.st = 0; e.className = ''; intro.tm = setTimeout(nextLine, 1150); return; }
    if (++intro.i >= intro.l.length) { reveal(); return; }
    const s = intro.l[intro.i]; e.textContent = s; void e.offsetWidth; e.className = 'on'; intro.st = 1; api.chime(intro.i);
    if (intro.i === 4) $('dot').className = 'on';
    intro.tm = setTimeout(nextLine, 2500 + s.length * 95);
  }
  // 点が、町の中の自分の場所へ動いていって、町が見えてくる
  function reveal() {
    clearTimeout(intro.tm); intro = null; $('line').className = ''; $('skip').hidden = true; const d = $('dot'), [x, y] = api.where(); d.className = 'on go'; d.style.left = x + 'px'; d.style.top = y + 'px';
    setTimeout(() => { api.start(false); $('intro').classList.add('out'); setTimeout(() => { body.classList.remove('intro'); d.className = ''; }, 1900); }, 1500);
  }
  $('intro').addEventListener('click', e => { if (intro && e.target !== $('skip')) { if (intro.i < 0) return; nextLine(); } });
  $('skip').addEventListener('click', () => intro && reveal());

  // ── 一時停止 ──
  function pause() { if (api.mode() !== 'play' || stack.length) return; api.save(); $('pchap').textContent = CHAPTER[F.ch || 1]; $('pplay').textContent = `遊んだ時間 ${Math.floor(api.play() / 60)}分。ここまでは、記録してあります。`; open('pause'); }
  $('menu').addEventListener('click', pause); $('pcol').addEventListener('click', () => openCol()); $('pcfg').addEventListener('click', openCfg); $('phow').addEventListener('click', () => open('how'));
  $('ptitle').addEventListener('click', () => { closeAll(); api.toTitle(); });

  // ── あそびかた ──
  const K = s => s.split(' ').map(k => `<kbd>${k}</kbd>`).join('');
  $('howl').innerHTML = (api.TOUCH ? [['指でなぞる', '動く'], ['光の粒に近づく', '粒が、ついてくる'], ['点線の輪に重なる', '持っている粒で、灯りをともす'], ['人や物にふれる', '話す、調べる、拾う'], ['下の色の粒', '置く色を選ぶ'], ['右上の「手帳」', 'つぎにすることと、ヒントを見る'], ['右上の「メニュー」', '設定、コレクション、タイトル']]
    : [[K('W A S D'), '動く(矢印キーや、マウスの長押しでも)'], ['光の粒に近づく', '粒が、ついてくる'], ['点線の輪に重なる', '持っている粒で、灯りをともす'], [K('Space'), '話す、調べる、拾う(クリックでも)'], [K('Q E'), '置く色を選ぶ(下の粒のクリックでも)'], [K('N'), '手帳。つぎにすることと、ヒントを見る'], [K('Esc'), 'メニュー。設定、コレクション、タイトル']]).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');

  // ── 設定 ──
  const S = Setting.d;
  function apply() { api.volume(S.music, S.sfx, S.amb); body.classList.toggle('big', !!S.big); body.classList.toggle('calm', !!S.calm); Setting.save(); }
  for (const k of ['music', 'sfx', 'amb']) { const r = $('v' + k), o = $('o' + k), show = () => { r.value = S[k]; o.textContent = S[k] ? S[k] : '消音'; }; show(); r.addEventListener('input', () => { S[k] = +r.value; show(); apply(); if (k === 'sfx') api.blip(); }); }
  function choice(id, k, names) { const g = $(id); names.forEach((n, i) => { const b = el('button', 'opt', n); b.setAttribute('aria-pressed', S[k] === i); b.addEventListener('click', () => { S[k] = i; [...g.children].forEach((c, j) => c.setAttribute('aria-pressed', j === i)); apply(); }); g.append(b); }); }
  choice('cspeed', 'speed', ['ゆっくり', 'ふつう', 'はやい', 'すぐ']); choice('cbig', 'big', ['ふつう', '大きい']); choice('ccalm', 'calm', ['ふつう', 'ひかえめ']);
  const fsOK = document.fullscreenEnabled; $('fsrow').hidden = !fsOK;
  if (fsOK) { const b = $('fs'), show = () => b.textContent = document.fullscreenElement ? 'もとにもどす' : '全画面にする'; show(); document.addEventListener('fullscreenchange', show); b.addEventListener('click', () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); }); }
  $('wipe').addEventListener('click', () => ask('続きの記録と、コレクションが、すべて消えます。\nもとにはもどせません。', 'すべて消す', () => { api.wipe(); closeAll(); }));
  function openCfg() { $('wiperow').hidden = api.mode() !== 'title'; open('cfg'); }

  // ── コレクション ──
  const TABS = [['items', 'わすれもの', () => Album.items().length], ['papers', '紙片', () => PAPERS.length], ['people', '町の人', () => PEOPLE.length], ['tunes', '曲', () => TUNES.length], ['ed', 'エンド', () => ENDS.length]];
  const tabs = $('tabs'); TABS.forEach(([k, n]) => { const b = el('button', 'tab'); b.dataset.k = k; b.setAttribute('role', 'tab'); b.append(el('span', '', n), el('small')); b.addEventListener('click', () => { colTab = k; drawCol(); }); tabs.append(b); });
  function openCol() { drawCol(); open('col'); }
  const detail = (it, on) => { const D = $('detail'); D.replaceChildren(); if (!it) { D.append(el('p', 'dim', on)); return; } const c = el('canvas'); drawIcon(c, it.art); const w = el('div'); w.append(el('h3', '', it.name), el('p', '', it.text)); D.append(c, w); };
  function drawCol() {
    stopTune(); const B = $('colbody'), A = Album.d; B.replaceChildren(); B.scrollTop = 0; $('detail').hidden = colTab !== 'items';
    [...tabs.children].forEach((b, i) => { const [k, , n] = TABS[i]; b.setAttribute('aria-selected', k === colTab); b.toggleAttribute('data-first', k === colTab); b.lastChild.textContent = `${A[k].length}/${n()}`; });
    if (colTab === 'items') {
      const grid = el('div', 'places');
      for (const id in SC) { const g = el('section'), l = el('div', 'cells'), seen = A.tunes.includes(id); g.append(el('h3', '', seen ? SC[id].name : '？？？'), l);
        Album.items().filter(i => i.sc === id).forEach(it => { const has = A.items.includes(it.id), b = el('button', 'cell'), c = el('canvas'); drawIcon(c, it.art, !has); b.append(c); b.setAttribute('aria-label', has ? it.name : 'まだ見つけていない'); b.addEventListener('click', () => { [...B.querySelectorAll('.cell')].forEach(q => q.classList.toggle('sel', q === b)); has ? detail(it) : detail(null, seen ? `${SC[id].name}の、どこかにある。暗がりで、ときどき小さく光る。` : 'まだ行っていない場所にある。'); }); l.append(b); }); grid.append(g); }
      B.append(grid);
      if (Album.all()) { const b = el('button', 'cell last'), c = el('canvas'); drawIcon(c, LAST_ITEM.art); b.append(c, el('span', '', LAST_ITEM.name)); b.addEventListener('click', () => { [...B.querySelectorAll('.cell')].forEach(q => q.classList.toggle('sel', q === b)); detail(LAST_ITEM); }); B.append(b); }
      detail(null, A.items.length ? 'わすれものにふれると、くわしく見られます。' : '町のあちこちに、わすれものがある。暗がりで、ときどき小さく光る。');
    } else if (colTab === 'papers') PAPERS.forEach((p, i) => B.append(A.papers.includes(i) ? el('p', 'paper', p) : el('p', 'none', 'まだ見つけていない紙片')));
    else if (colTab === 'people') { const g = el('div', 'folk'); PEOPLE.forEach(([id, n, t]) => { const has = A.people.includes(id), d = el('div', 'who'), c = el('canvas'); api.portrait(c, id, !has); const w = el('div'); w.append(el('h3', '', has ? n : '？'), el('p', '', has ? t : 'まだ会っていない。')); d.append(c, w); g.append(d); }); B.append(g); }
    else if (colTab === 'ed') { ENDS.forEach(([n, t], i) => { const has = A.ed.includes(i + 1), d = el('div', 'edn' + (has ? '' : ' no')); d.append(el('small', '', `エンド ${i + 1} / ${ENDS.length}`), el('h3', '', has ? n : '？？？'), el('p', '', has ? t : i ? A.ed.includes(1) ? '二どめの夜にだけ、落ちているものがある。\nコレクションを、ぜんぶ集めてから、さいごの駅へ。' : 'まず、ひとつめの夜を、さいごまで。' : 'さいごの駅の、灯りの輪へ。')); B.append(d); }); }
    else TUNES.forEach(([id, n]) => { const has = A.tunes.includes(id), b = el('button', 'tune'); b.disabled = !has; b.dataset.id = id; b.append(el('span', '', has ? n : 'まだ聞いていない曲'), el('small', '', has ? SC[id].name : ''), el('b', '', has ? 'きく' : '')); b.addEventListener('click', () => { const on = playing !== id; stopTune(); if (on) { playing = id; api.listen(id); b.classList.add('on'); b.lastChild.textContent = 'とめる'; } }); B.append(b); });
  }
  function stopTune() { if (!playing) return; playing = null; api.resumeSong(); document.querySelectorAll('.tune.on').forEach(b => { b.classList.remove('on'); b.lastChild.textContent = 'きく'; }); }

  // ── キー。上下で選び、Enter か Space で決め、Esc でもどる ──
  const DIR = { ArrowUp: -1, KeyW: -1, ArrowLeft: -1, KeyA: -1, ArrowDown: 1, KeyS: 1, ArrowRight: 1, KeyD: 1 };
  addEventListener('keydown', e => {
    const m = api.mode(), stop = () => e.stopImmediatePropagation(); if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (body.classList.contains('bye')) { stop(); return; }
    if (body.classList.contains('intro')) { stop(); if (e.repeat || !intro) return; if (e.code === 'Escape') { e.preventDefault(); reveal(); } else if (['Space', 'Enter'].includes(e.code) && document.activeElement !== $('skip')) { e.preventDefault(); if (intro.i >= 0) nextLine(); } return; }
    if (m === 'title' && !woke) { stop(); if (e.key !== 'Tab') e.preventDefault(); wake(); return; }
    if (!stack.length && m !== 'title') { if (e.code === 'Escape' && m === 'play' && $('note').hidden) { e.preventDefault(); stop(); pause(); } return; }
    stop(); if (e.code === 'Escape') { e.preventDefault(); back(); return; }
    const d = DIR[e.code]; if (!d) return; const a = document.activeElement, side = /Left|Right|KeyA|KeyD/.test(e.code);
    if (a?.tagName === 'TEXTAREA') return;
    if (a?.type === 'range' && side) { if (e.code.startsWith('Key')) { a.value = +a.value + d; a.dispatchEvent(new Event('input')); e.preventDefault(); } return; }
    e.preventDefault(); const l = focusables(stack.length ? $(top()) : $('list')); if (!l.length) return; const i = l.indexOf(a);
    if (i < 0) { l[0].focus(); return; }
    if (side || !stack.length) { l[(i + d + l.length) % l.length].focus(); return; }
    // 上下は、画面の上での位置で選ぶ
    const r = a.getBoundingClientRect(), X = r.left + r.width / 2; let b = null, bs = 1e9; for (const q of l) { const o = q.getBoundingClientRect(), dy = d * (o.top + o.height / 2 - r.top - r.height / 2); if (dy < 8) continue; const s = dy * 3 + Math.abs(o.left + o.width / 2 - X); if (s < bs) { bs = s; b = q; } } (b || a).focus();
  }, true);
  apply();
  return { title, show: open, closeAll, wokeUp() { woke = true; }, get open() { return stack.length > 0; }, get woke() { return woke; }, startIntro, reveal, pause };
}
