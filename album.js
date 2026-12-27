// コレクション。わすれもの(はじめの夜の24点と、エンド1のあとの6点)と、ユイの紙片、町の人、曲。遊びなおしても残る(進み具合とは別に保存する)
const DOTC = { k: 0x2a2433, w: 0xf2ead8, g: 0x9aa4b4, d: 0x55607a, r: 0xc9645a, R: 0x8a3f42, o: 0xffac70, y: 0xe8c65a, b: 0x5f8fc0, B: 0x3a5f86, c: 0x9fe0e0, n: 0xa9795a, m: 0x6a4e44, e: 0x6aa878, p: 0xe88aa8, v: 0x9a88c8 };
// [場所, x, y, 名前, 文, 絵]。並びとidは変えない(記録がidを使う)
const ITEMS = [
  ['street', 66, 154, '片方だけの手ぶくろ', 'もう片方は、持ち主がはめている。たぶん、いまも。', '....rrrr..../...rrrrrr.../...rrrrrr.../...rrrrrr.../.r.rrrrrr.../rrrrrrrrr.../rrrrrrrrr.../.rrrrrrrr.../..rrrrrrr.../...wwwwww.../...RRRRRR.../...wwwwww...'],
  ['street', 208, 182, 'ラムネの瓶', 'ふると、からん、と鳴る。中の玉は、いつも上のほうに浮いている。', '....cccc..../....c..c..../....cBBc..../....cBBc..../.....cc...../....c..c..../...cw..c..../...cw...c.../...cw...c.../...cc...c.../...ccbbcc.../....cccc....'],
  ['street', 299, 38, 'ギターのピック', '先がまるくすり減っている。裏に『おわりの音』とだけ書いてある。', '............/..nnnnnnnn../.noooooooon./.noowwooonn./.nooooooonn./..nooooonn../..nooooonn../...nooonn.../...nooonn.../....nonn..../.....nn...../............'],
  ['street', 510, 90, '喫茶店の伝票', 'こーひー、ひとつ。さとう、ふたつ。\nおだいの欄に『いつか』。', '..wwwwwwww../..wRRRRRRw../..wwwwwwww../..wggggwgw../..wwwwwwww../..wgggwwgw../..wwwwwwww../..wwwwwwww../..wdddwrrw../..wwwwwrrw../..wwwwwwww../..w.ww.w.w..'],
  ['slope', 254, 168, '裏返しの表札', '何も書いていないほうが、表になっている。\n名前のほうは、見ないでおいた。', '............/.nnnnnnnnnn./nnwwwwwwwwnn/nw........wn/nwnnnnnnnnwn/nwnnmnnnnnwn/nwnnnnnnmnwn/nwnnnnnnnnwn/nw........wn/nnwwwwwwwwnn/.nnnnnnnnnn./............'],
  ['slope', 823, 168, '鈴のついた首輪', '鳴らすと、すこし遅れて音がする。', '...rrrrrr.../..r......r../.r........r./.r........r./.r........r./.r........r./..r......r../...rryyrr.../....yyyy..../....yyky..../....ykky..../.....yy.....'],
  ['slope', 431, 44, '切手だけの封筒', '手紙は入っていない。新しい切手が一枚。\n『へんじ用』と書いてある。', '............/............/wwwwwwwwwwww/wgwwwwwwwrrw/wwgwwwwwwrrw/wwwgwwwwgwww/wwwwgwwgwwww/wwwwwggwwwww/wwwwwwwwwwww/wwwwwwwwwwww/gggggggggggg/............'],
  ['slope', 401, 74, '洗濯ばさみ', 'まだ、何かをはさんでいる形をしている。', '...nn..nn.../...nn..nn.../...nn..nn.../...nnmmnn.../...ngggnn.../...ngggnn.../...nnmmnn.../...nn..nn.../...nn..nn.../...nnnnnn.../....n..n..../....n..n....'],
  ['school', 16, 86, '青いクレヨン', '箱の中で、これだけがこんなに短い。', '............/.........b../........bbb./.......bbbB./......wbbB../.....wwwB.../....bbwB..../...bbbB...../...bbB....../....B......./............/............'],
  ['school', 372, 180, '給食のスプーン', '柄に、名前が三つ。ふたつは線で消してある。', '........ggg./.......gwwgg/.......gwggg/.......ggggg/.......gggg./......ggd.../.....ggd..../....ggd...../...ggd....../..ggd......./.ggd......../.gd.........'],
  ['school', 276, 20, '半分の消しゴム', '『かしたほう』と書いてある。\nかりたほうは、だれが持っているのだろう。', '............/............/....wwwwwww./...wwwwwwwg./..bbbbwwwgg./..bwwbwwwgg./..bbbbwwwg../..bbbbwwg.../..bbbbgg..../............/............/............'],
  ['school', 772, 178, '飼育日記', '『きょうも、うさぎは げんきでした』\nおなじ一行が、さいごのページまでつづいている。', '.eeeeeeeee../.eeeeeeeeew./.ewwwwwweew./.ewggggweew./.ewwwwwweew./.eeeeeeeeew./.eeewewewew./.eeewewewew./.eeewwwwwew./.eeewkwkwew./.eeewwwwwew./..wwwwwwwww.'],
  ['canal', 90, 62, '竹とんぼ', '飛ばすと、ゆっくり、ゆっくり落ちてくる。', '............/............/eee......eee/eeeeennneeee/...eennneee./.....nn...../.....nn...../.....nn...../.....nn...../.....nn...../.....nn...../.....n......'],
  ['canal', 514, 170, '渡し舟の切符', '往復ぶん。\n「かえり」のほうだけ、はさみが入っていない。', '............/............/yyyyy.yyyyyy/ywwwy.ywwwwy/ywrwy.ywBBwy/ywwwyyywwwwy/ywgw..ywggwy/ywww..ywwwwy/yywwyyywwwwy/yyyyy.yyyyyy/............/............'],
  ['canal', 606, 194, '貝のボタン', '服からとれたもの。糸が、まだついている。\n糸は、上へのびている。', '......w...../......w...../.....w....../...ccwccc.../..cwwwwwpc../.cwwkwwkwpc./.cwwwwwwwpc./.cwwkwwkwvc./.cpwwwwwvvc./..cppppvvc../...cccccc.../............'],
  ['canal', 340, 36, '灯籠の骨', '紙を張るまえの灯籠。むこうが、よく見える。', '..mmmmmmmm../..n.n..n.n../..n.n..n.n../..n.n..n.n../..nnnnnnnn../..n.n..n.n../..n.n..n.n../..n.n..n.n../..nnnnnnnn../..n.n..n.n../..mmmmmmmm../............'],
  ['alley', 618, 42, '映画の半券', '8時の回。となりどうしの席が、二枚。', '............/..vvvvvvvv../..vwwwwwwv../..vwvvwwwvvv/..vwwwwwwvwv/..vvvvvvvvwv/....vwvvwwwv/....vwwwwwwv/....vvvvvvvv/............/............/............'],
  ['alley', 714, 10, '湯屋の木札', '下足箱の鍵。『ね』の十二番。\n箱には、くつが入ったままかもしれない。', '...nnnnnn.../..nnnkknnn../..nnnkknnn../..nnnnnnnn../..nkkkkkkn../..nnnknnnn../..nnkkkknn../..nknknnkn../..nnknnkkn../..nnnnnnnn../..nnn..nnn../..nnn..nnn..'],
  ['alley', 424, 60, 'フィルムの切れはし', '手をふる人の、ふりはじめだけが写っている。\nあいさつか、さよならかは、わからない。', '..kkkkkkkk../..wkkkkkkw../..kcccccck../..wccwcccw../..kcwwwwck../..wccwcccw../..kkkkkkkk../..wkkkkkkw../..kcccccck../..wcwwwccw../..kccwccck../..wkkkkkkw..'],
  ['alley', 60, 186, 'マッチ箱', '一本だけ残っている。\nしめっていて、つかない。', '.........r../........rr../........n.../.......n..../..kkkknkkk../..koooooook./..korrroook./..korrroook./..koooooook./..kkkkkkkkk./...mmmmmmmm./............'],
  ['hill', 28, 106, '小さな赤い旗', '測量の旗。風のない日にも、すこしなびく。', '..m........./..mrrr....../..mrrrrrr.../..mrrrrrrrr./..mrrrrrrR../..mrrrrR..../..mrrR....../..m........./..m........./..m........./..m........./..m.........'],
  ['hill', 544, 112, '望遠鏡のふた', 'はめたままのぞくと、いちばん遠くまで見えた気がした。', '...dddddd.../..dggggggd../.dgkkkkkkgd./dgkkkkkkkkgd/dgkkgkkkkkgd/dgkgkkkkkkgd/dgkkkkkkkkgd/dgkkkkkkkkgd/.dgkkkkkkgd./..dggggggd../...dddddd.../............'],
  ['hill', 206, 128, '押し花のしおり', '『あげる』と書いて、消して、また書いてある。', '..wwwwwwww../..wwppwwww../..wppyppww../..wwppppww../..wwweppww../..wweewwww../..wwwewwww../..wwweewww../..wwwewwww../..wwwwwwww../....rr....../....r.r.....'],
  ['hill', 404, 194, '新聞紙の舟', '見出しは『ありがとう』まで読める。\nそのつづきは、折り目の内がわ。', '............/.....ww...../....wwwg..../...wwwwgg.../...wgwgwg.../ww.wwwwgg.ww/wwwwwwwwwwwg/.wgkkgwggwg./.wwwwwwwwgg./..wwggwggg../...wwwwgg.../............'],
  // 二どめの夜(エンド1を見たあと)にだけ落ちている6点。エンド2の条件に入る
  ['street', 204, 100, 'まだ温かいカップ', 'マスターは、今夜はまだ、だれにも出していないと言う。', '....w..w..../...w..w...../....w..w..../............/.wwwwwwww.../.wnnnnnnwww./.wwwwwwwww.w/.wwwwwwwww.w/.wwwwwwwwww./..wwwwwww.../...ggggg..../.gggggggggg.', 1],
  ['slope', 880, 118, 'ユイあての手紙', '差出人も、ユイ。\nあけると、白い紙が一枚。', '............/............/wwwwwwwwwwww/wgwwwwwwwwgw/wwgwwwwwwgww/wwwgwwwwgwww/wwwwgrrgwwww/wwwgwrrwgwww/wwgwwwwwwgww/wgwwwwwwwwgw/wwwwwwwwwwww/............', 1],
  ['school', 402, 122, '出席簿', 'いちばん下に、名前のない欄がひとつ、ふえている。\n今夜のところに、まるがついている。', '..BBBBBBBB../.BbbbbbbbbB./.BbwwwwwwbB./.BbwggggwbB./.BbwwwwwwbB./.BbwggggwbB./.BbwwwwwwbB./.BbwrrwwwbB./.BbwwwwwwbB./.BbbbbbbbbB./.BBBBBBBBBB./..wwwwwwww..', 1],
  ['canal', 308, 166, '灯籠の芯', 'とうに燃えつきているのに、\n近づくと、すこし明るくなる。', '............/.....y....../....yoy...../....yoy...../.....k....../.....k....../....ggg...../...wwwww..../...wwwww..../...wgwww..../..mmmmmmm.../..mmmmmmm...', 1],
  ['alley', 146, 86, 'もう一枚の写真', '前の夜の写真。\nまんなかに、光の粒がひとつ、写っている。', 'wwwwwwwwwwww/wBBBBBBBBBBw/wBBkkBBBBBBw/wBkkkkBBBkkw/wBknkkByBknw/wBkkkkyoyBkw/wBknkkByBknw/wBkkkkBBBkkw/wkkkkkkkkkkw/wwwwwwwwwwww/wwwwwwwwwwww/............', 1],
  ['hill', 692, 92, '裏返しの星図', '裏に、子どもの字。『ここから みえた』\nしるしは、駅のところについている。', '............/wwwwwwwwwwww/wBBBBBBBBBBw/wBBBBBBBBcBw/wBcBBBBBBBBw/wBBBBcBBBBBw/wBBBBBBBBBBw/wBBcBBBBcBBw/wBBBBBBBBBBw/wBBBBBrBBBBw/wwwwwwwwwwww/............', 1]
].map(([sc, x, y, name, text, art, again], id) => ({ id, sc, x, y, name, text, art: art.split('/'), again }));
const LAST_ITEM = { name: 'あずかり証', text: 'おあずかり　二十四点。\nとりにいらっしゃるまで、いつまででも。\n\nおなまえの欄は、あいている。', art: '.wwwwwwwwww./.wggggggggw./.wwwwwwwwww./.wggggwwggw./.wwwwwwwwww./.wggggwwggw./.wwwwwwwwww./.w.......rw./.w......rrr./.w.......rw./.wwwwwwwwww./............'.split('/') };
const PEOPLE = [
  ['gen', '源さん', '四十年、渡し舟をこいだ。'], ['master', 'マスター', '喫茶店の人。カップをひとつ、残している。'], ['kai', 'カイ', '町の新聞を配っている。'], ['haru', 'ハル', '二階の窓で、いつもおなじ曲を弾く。'],
  ['yasu', '配達のヤスさん', '家のことを、門の灯りの色で覚えている。'], ['miyo', 'ミヨさん', '五十年ぶんの箱を、かかえている。'], ['sumi', 'スミ', '黒い猫。灯りのあるところしか歩かない。'], ['sawa', 'サワ先生', '分校の先生。宿題は、もう出せない。'],
  ['sora', 'ソラ', '花の色を、ちゃんと覚えている。'], ['nagi', 'ナギ', '図書室では、いつも小さな声。'], ['riku', 'リク', '大きな木の下で、テープを聴いている。'], ['aoi', 'アオイ', 'レコードを、ぜんぶ鳴らしてしまいたい。'],
  ['minato', 'ミナト', '灯籠の通り道を、知っている。'], ['toki', 'トキさん', '灯籠を作る人。待つのは、なれている。'], ['tane', 'タネさん', '湯屋の番台。ねこは、無料。'], ['kuro', 'クロさん', '映画館の人。結末は、だれも知らない。'],
  ['midori', 'ミドリさん', '毎年おなじ場所から、町を撮った。'], ['soku', '測量の人', '高さを測っている。深さは、測れない。'], ['hoshi', 'ホシノさん', '毎晩、星を見ている。'], ['yone', 'ヨネさん', 'たまごを、ひとつとってある。'], ['eki', '駅員さん', '時刻を、忘れてしまった。'],
];
const TUNES = [['street', '町の歌'], ['slope', '三つまでの灯り'], ['school', '宿題のない日'], ['canal', '灯籠の通り道'], ['alley', 'つづく'], ['hill', '測れないもの']];
const ENDS = [['ひとつぶ', 'だれも、答えなかった。'], ['夜あけ', 'わすれものは、ぜんぶ、とりにきた。']];
const Album = (() => {
  const KEY = 'hitotsubu.album.v1', blank = () => ({ v: 1, items: [], papers: [], people: [], tunes: [], ed: [], ends: 0 });
  let d = blank();
  const merge = o => { if (!o || typeof o !== 'object') return; for (const k of ['items', 'papers', 'people', 'tunes', 'ed']) if (Array.isArray(o[k])) d[k] = [...new Set([...d[k], ...o[k]])]; d.ends = Math.max(d.ends, o.ends | 0); if (d.ends && !d.ed.length) d.ed = [1]; };
  try { merge(JSON.parse(Store.getItem(KEY))); } catch {}
  const save = () => { try { Store.setItem(KEY, JSON.stringify(d)); } catch {} };
  return {
    get d() { return d; }, has: (k, v) => d[k].includes(v), merge(o) { merge(o); save(); },
    add(k, v) { if (d[k].includes(v)) return false; d[k].push(v); save(); return true; }, ended(n) { d.ends++; if (!d.ed.includes(n)) d.ed.push(n); save(); },
    clear() { d = blank(); try { Store.removeItem(KEY); } catch {} },
    // もうひとつの結末の条件。わすれもの(二どめの夜の6点も)、紙片、町の人、曲をぜんぶ。だから、はじめての結末はかならずエンド1
    complete: () => d.items.length >= ITEMS.length && d.papers.length >= PAPERS.length && d.people.length >= PEOPLE.length && d.tunes.length >= TUNES.length,
    // いま見つけられる品。はじめの夜は24点、エンド1のあとは30点
    items: () => ITEMS.filter(i => !i.again || d.ed.includes(1)),
    all: () => ITEMS.every(i => i.again || d.items.includes(i.id)),
    here: sc => { const l = Album.items().filter(i => i.sc === sc); return [l.filter(i => d.items.includes(i.id)).length, l.length]; },
  };
})();
// ドット絵を小さな canvas に描く。まだ見つけていないものは影だけ
function drawIcon(cv, art, dim) {
  cv.width = cv.height = 12; const x = cv.getContext('2d');
  art.forEach((r, j) => [...r].forEach((q, i) => { if (q === '.') return; x.fillStyle = dim ? '#2c3a5e' : '#' + DOTC[q].toString(16).padStart(6, '0'); x.fillRect(i, j, 1, 1); }));
}
