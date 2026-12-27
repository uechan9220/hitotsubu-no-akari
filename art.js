// 町の絵。1ドットずつ「色 COL」「持ち主の灯り OWN」「光る強さ EM」「ともる順番 THR」「暗い時の輪郭 EDGE」を持つ。
// buildScene(id) が scenes.js の設定から1場面ぶんを描く
const WL=208, B=172;               // 絵の高さ、道の高さ(ここより下は岸と水)
const GLASS=0x1a2942;
function buildScene(id){
const S=SC[id], W=S.W, SPOTS=S.spots;
const COL=new Uint32Array(W*WL), OWN=new Uint8Array(W*WL), EM=new Uint8Array(W*WL), THR=new Float32Array(W*WL), EDGE=new Uint8Array(W*WL);
let o=1; const NEAR=255;
const P=(x,y,c,e=0)=>{x|=0;y|=0;if(x<0||y<0||x>=W||y>=WL)return;const i=y*W+x;COL[i]=c;EM[i]=e;OWN[i]=o};
const R=(x,y,w,h,c,e=0)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)P(x+i,y+j,c,e)};
const mul=(c,k)=>{const f=s=>Math.min(255,((c>>s)&255)*k)|0;return f(16)<<16|f(8)<<8|f(0)};
const shade=(x,y,w,h,k)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=(y+j)*W+x+i;if(OWN[p])COL[p]=mul(COL[p],k)}};
const h2=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);n=Math.imul(n^n>>>15,1911520717);return((n^n>>>16)>>>0)/4294967296};
const spot=id=>SPOTS.findIndex(s=>s.id===id)+1;
const glyph=(ch,x,y,c,e=0)=>GLYPH[ch].forEach((r,j)=>[...r].forEach((q,i)=>q==='#'&&P(x+i,y+j,c,e)));
const F3={R:'6565',E:'7467',C:'7447'};
const tiny={A:['###','#.#','###','#.#'],C:['###','#..','#..','###'],D:['##.','#.#','#.#','##.'],E:['###','##.','#..','###'],F:['###','#..','##.','#..'],O:['###','#.#','#.#','###'],R:['###','#.#','##.','#.#'],S:['.##','#..','.##','##.'],B:['##.','###','#.#','###']};
const word=(s,x,y,c,e=0)=>[...s].forEach((q,k)=>tiny[q]&&tiny[q].forEach((r,j)=>[...r].forEach((b,i)=>b==='#'&&P(x+k*4+i,y+j,c,e))));
const siding=(x,y,w,h,c,st=4)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const m=j%st;let k=m===st-1?.76:m===0?1.09:1;const s=(j/st)|0;if((i+s*13)%31===0&&m!==st-1)k*=.84;if(h2(x+i>>2,y+j)<.05)k*=.93;P(x+i,y+j,mul(c,k))}};
const brick=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const r=(j/4)|0,q=((i+(r&1)*4)/8)|0,mo=j%4===3||(i+(r&1)*4)%8===7;P(x+i,y+j,mo?mul(c,.7):mul(c,(j%4===0?1.1:1)*(.88+h2(q+x,r+y)*.24)))}};
const plaster=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=h2((x+i)>>1,(y+j)>>1);P(x+i,y+j,mul(c,(n<.05?.93:n>.96?1.05:1)*(1.04-.12*j/h)))}};
// 瓦屋根。sk=奥へのすぼまり
const roof=(x,y,w,h,c,sk=6)=>{for(let j=0;j<h;j++){const a=Math.round(sk*(1-j/h));for(let i=a;i<w-a;i++){const r=(j/3)|0,m=(i+(r&1)*2)%5;P(x+i,y+j,mul(c,(j%3===2?.68:1)*(m===0?.76:m===1?1.2:1)*(.86+.24*j/h)))}}R(x+sk,y-1,w-sk*2,1,mul(c,1.45));R(x-1,y+h,w+2,2,mul(c,.55));};
// 窓。中は灯りの色で光る
const win=(x,y,w,h,fr=0x59483f,o2={})=>{R(x-1,y-1,w+2,h+2,fr);R(x-2,y+h+1,w+4,2,mul(fr,1.5));R(x-2,y+h+3,w+4,1,mul(fr,.6));
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){let e=j<h*.35?4:j<h*.7?3:2;if((i<2||i>w-3)&&o2.cur)e=1+(j%3===0);if(((i+j)%2)&&j===((h*.35)|0))e=3;P(x+i,y+j,((i+j*.8|0)%11<2)?0x2b4058:GLASS,e)}
 for(const m of o2.v||[])R(x+m,y,1,h,fr);for(const m of o2.h||[])R(x,y+m,w,1,fr);};
const bush=(cx,cy,r,ram,e=0)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j*1.15)+h2(cx+i,cy+j)*2.2;if(d>r)continue;const l=(-i*.5-j)/r+(h2((cx+i)>>1,(cy+j)>>1)-.5)*.75+(h2(cx+i,cy+j)-.5)*.2+.3;const k=l>1.02?3:l>.4?2:l>-.3?1:0;P(cx+i,cy+j,ram[k],e?e+k:0)}};
const GR=[0x1d3a3c,0x2c5a4c,0x46805a,0x7fae6b];
// 街灯。g = 足元の高さ
const lamp=(x,id,g=B)=>{o=spot(id);const m=0x46525f,d=g-B;R(x-4,g+18-(d?16:0),9,3,mul(m,.7));R(x-3,g+14-(d?16:0),7,4,m);R(x-1,118+d,3,B-104-(d?14:0),m);R(x-1,118+d,1,B-104-(d?14:0),mul(m,1.5));R(x-2,g-6,5,2,mul(m,1.3));R(x-3,122+d,7,1,mul(m,1.3));R(x-5,119+d,11,1,m);
 R(x-4,107+d,9,11,m);for(let j=0;j<9;j++)R(x-3+(j>6),108+d+j,7-2*(j>6),1,GLASS,j<2||j>6?3:5);R(x,107+d,1,10,mul(m,.8));R(x-5,105+d,11,2,mul(m,1.2));R(x-3,103+d,7,2,m);R(x-1,101+d,3,2,mul(m,1.3));};
const wire=(a,b,y1,y2,s)=>{for(let x=a;x<=b;x++){const k=(x-a)/(b-a),y=Math.round(y1+(y2-y1)*k+s*4*k*(1-k));if(x>=0&&x<W&&!OWN[y*W+x])P(x,y,0x4a5564)}};
// ── 道と岸(どの場面も同じ) ──
o=NEAR;
for(let y=B-2;y<WL;y++)for(let x=0;x<W;x++){let c;if(y<198){const d=y-B,rows=[-2,2,7,13,20,26];let r=0;while(r<5&&d>=rows[r+1])r++;const wd=12+r*3,off=((x-360)*(1-r*.02)+r*17+4000)|0;const q=(off/wd)|0;c=mul(0x76808f,.86+h2(q,r)*.2+d*.006);if(d===rows[r]||off%wd===0)c=mul(c,.72);else if(off%wd===1)c=mul(c,1.1);}
 else if(y<201)c=mul(0x9aa0a6,(x%28===0?.7:1)*(y===198?1.15:.92));else{const r=((y-201)/4)|0;c=mul(0x5b6673,((y-201)%4===3||(x+r*9)%19===0?.68:1)*(.85+h2(((x+r*9)/19)|0,r+50)*.25));}
 P(x,y,c)}

const paint={
// ── 水辺通り ──
street(){
// ── 1 桟橋 ──
o=spot('lantern');R(0,B-2,72,3,0x8b95a0);
for(let x=4;x<72;x+=11){R(x,B-15,2,14,0x6f5a4c);R(x,B-15,1,14,0x9a7f68)}R(2,B-14,70,2,0x8c715d);R(2,B-8,70,1,0x6f5a4c);
R(49,134,3,B-116,0x5d4a40);R(49,134,1,B-116,0x8c715d);R(43,134,13,2,0x7b6251);R(46,136,9,2,0x3d3431);
for(let j=0;j<13;j++){const w=j<2||j>10?5:j<4||j>8?7:9;R(50-(w>>1),139+j,w,1,GLASS,j%3===2?2:j>3&&j<10?5:3)}R(48,138,5,1,0x3d3431);R(48,152,5,1,0x3d3431);
R(20,B+9,14,10,0x7f6350);R(20,B+9,14,1,0xb08e70);R(20,B+14,14,1,0x5a4538);R(22,B+3,11,6,0x8b5f56);R(22,B+3,11,1,0xb27f70); // 木箱
// 舟
for(let j=0;j<8;j++)R(6+j,199+j,48-j*2,1,j===0?0xc9a27c:j<3?0x9a6b52:0x6e4a3f);R(14,196,2,4,0x6e4a3f);R(34,196,12,3,0x4f6a7a);
// ── 2 喫茶店 ──
o=spot('cafe');{const x=104,w=96,t=88;siding(x,t+12,w,B-t-12,0xb98f74);siding(x+w,t+14,7,B-t-14,0x7d5f55);roof(x-4,t-4,w+14,14,0x4b6a80,7);shade(x,t+12,w+7,4,.6);
 R(x,B-40,w,2,0x6b4a3f);
 o=spot('cafeA');win(x+9,t+20,15,17,0x6b4a3f,{v:[7],h:[6],cur:1});o=spot('cafeB');win(x+39,t+20,15,17,0x6b4a3f,{v:[7],h:[6],cur:1});o=spot('cafe');
 for(const q of[x+7,x+37]){R(q,B-45,19,3,0x6b4a3f);for(let i=0;i<19;i++)if(h2(q+i,3)<.8){R(q+i,B-47-(h2(i,q)*2|0),1,3,GR[1+(h2(i,9)*3|0)]);if(h2(i,q+5)<.3)P(q+i,B-49,0xf0a6a0)}}
 R(x+4,B-29,55,29,0x5a3d35);win(x+7,B-27,49,20,0x5a3d35,{v:[16,33]});R(x+4,B-4,55,4,0x7a564a);
 R(x+64,B-31,20,31,0x5a3d35);R(x+66,B-29,16,29,0x3f6b66);R(x+66,B-29,16,1,0x6fa399);R(x+68,B-26,12,14,GLASS,4);R(x+73,B-26,1,14,0x3f6b66);R(x+79,B-11,2,2,0xe4c48a);R(x+62,B-1,24,2,0x9b8a7d);
 // 日よけ
 for(let j=0;j<11;j++)for(let i=-2-(j>>2);i<60+(j>>2);i++)P(x+2+i,B-41+j,mul((((i+60)/6)|0)%2?0xf2e3cc:0xc9645a,1.08-j*.03));for(let i=-4;i<62;i++){const s=(((i+60)/6)|0)%2,m=(i+60)%6;if(m>0&&m<5)P(x+2+i,B-30,s?0xd6c5ad:0xa04e49)}shade(x+4,B-29,58,3,.62);
 // 縦の看板
 R(x+w-10,B-78,3,2,0x3a3f48);R(x+w-15,t+14,20,42,0x3b4452);R(x+w-14,t+15,18,40,GLASS,2);glyph('喫',x+w-13,t+18,0xe8e0cc,5);glyph('茶',x+w-13,t+37,0xe8e0cc,5);
 // 植木とメニュー板
 R(x+88,B-7,9,8,0xb0705c);R(x+88,B-7,9,1,0xd99a80);bush(x+92,B-13,7,GR);R(x+58,B-12,8,13,0x6b4a3f);R(x+59,B-11,6,9,0x2f4a45);R(x+60,B-9,4,1,0xe8e0cc);R(x+60,B-6,3,1,0xe8e0cc);
 R(x+76,t-13,8,13,0x8a6a5c);R(x+75,t-14,10,2,0xa98877);}
// ── 3 自動販売機 ──
o=spot('vend');{const x=212,y=B-31;R(x,y,18,32,0xd9e2e4);R(x+16,y,2,32,0x9aa9b0);R(x,y,18,1,0xffffff);R(x+2,y+3,13,15,GLASS,4);for(let r=0;r<2;r++)for(let i=0;i<4;i++){R(x+3+i*3,y+5+r*6,2,4,[0xc9645a,0x3f7f9a,0xe0b35c,0x4f8a62][(i+r)%4]);P(x+3+i*3,y+10+r*6,0,5)}R(x+2,y+20,13,3,0x5a6b78);R(x+11,y+20,2,2,0,5);R(x+3,y+26,10,4,0x2c3742);R(x+1,y+31,17,1,0x46525f);R(x+20,B-9,7,10,0x4f7f96);R(x+20,B-9,7,2,0x7fb0c2);R(x+22,B-6,3,3,0x22303c);}
// ── 4 アパート ──
{const x=240,w=78,t=58;const c=0x8fa3a6;const own=(yy,xx)=>(yy<106&&xx<x+44)||xx<x+36?spot('guitar'):spot('cat');
 o=spot('guitar');plaster(x,t+6,w,B-t-6,c);plaster(x+w,t+9,7,B-t-9,mul(c,.62));R(x-3,t,w+13,5,0xb9c6c4);R(x-3,t+5,w+13,2,0x55666c);shade(x,t+7,w+7,3,.7);
 for(const f of[t+38,t+72]){R(x,f,w,2,0xb3c2c0);R(x,f+2,w,1,0x5f7276)}
 // 屋上: 貯水槽とアンテナ
 R(x+50,t-15,17,11,0x7f8f98);R(x+50,t-15,17,2,0xaebbc0);R(x+52,t-4,2,4,0x55666c);R(x+63,t-4,2,4,0x55666c);R(x+12,t-20,1,20,0x68788a);R(x+7,t-18,11,1,0x68788a);R(x+9,t-14,7,1,0x68788a);
 win(x+11,t+16,20,18,0x4d5a63,{v:[10],cur:1});win(x+48,t+16,18,16,0x4d5a63,{v:[9],cur:1});win(x+11,t+50,16,15,0x4d5a63,{v:[8],cur:1});win(x+48,t+50,18,18,0x4d5a63,{v:[],h:[]});
 // ベランダと洗濯物
 for(const [bx,by,bw] of[[x+6,t+31,30],[x+43,t+65,28]]){R(bx,by+8,bw,2,0xb3c2c0);R(bx,by,bw,1,0x6b7c84);for(let i=0;i<=bw;i+=3)R(bx+i,by,1,8,0x6b7c84)}
 R(x+42,t+46,30,1,0xd8d8d0);[[44,0xe8e0cc,5,8],[50,0xc9645a,5,7],[66,0x5f93a8,5,9]].forEach(([i,q,a,b])=>{R(x+i,t+47,a,b,q);R(x+i,t+47,1,b,mul(q,1.2))});
 // 1階: 入口、郵便受け、室外機、自転車
 R(x+28,B-30,22,30,0x5a6b72);R(x+30,B-28,18,28,GLASS,3);R(x+38,B-28,2,28,0x5a6b72);R(x+30,B-15,18,1,0x5a6b72);R(x+25,B-33,28,3,0xb9c6c4);R(x+25,B-30,28,1,0x55666c);R(x+8,B-24,14,10,0x68788a);for(let i=0;i<3;i++)R(x+9,B-23+i*3,12,2,0xc05f56);R(x+56,B-14,16,13,0xc4cfcf);R(x+58,B-12,9,9,0x68788a);for(let i=0;i<4;i++)R(x+58,B-11+i*2,9,1,0x9fb0b4);R(x+56,B-1,16,1,0x55666c);
 for(let i=0;i<34;i++){const yy=B-1-i*1.6;bush(x+1+h2(i,2)*5*(1-i/34),yy,2+(i<14),GR)}
 for(let j=t-22;j<B;j++)for(let i=x-4;i<x+w+12;i++){const p=j*W+i;if(OWN[p]===spot('guitar')||OWN[p]===spot('cat'))OWN[p]=own(j,i)}}
// ── 5 木とベンチ ──
o=spot('treeA');{for(let y=112;y<B+8;y++){const k=(y-112)/68,w=4+k*k*8,s=365+Math.sin(y*.05)*3;for(let i=-w;i<w;i++)P(s+i,y,mul(0x6d5249,(i<-w*.3?1.3:i>w*.4?.65:1)*(h2(s+i|0,y>>2)<.2?.82:1)))}
 for(let k=0;k<20;k++){R(365-k,128-k,3,3,0x6d5249);R(366+k,126-k*.9,3,3,0x574039)}
 const f=[0x24404a,0x33565c,0x4a7478,0x7da3a0];
 [[338,112,15],[392,110,15],[350,124,12],[381,122,13],[346,94,18],[384,92,18],[365,106,19],[356,78,17],[375,77,15],[365,66,12]].forEach(q=>bush(...q,f,6));
 R(346,B+6,40,4,0x8d959b);R(345,B+5,42,1,0xb5bcc0);for(let i=0;i<36;i++)if(h2(i,77)<.75)P(348+i,B+4-(h2(i,7)*2|0),GR[1+(h2(i,8)*3|0)]);
 for(let i=0;i<30;i++)P(330+h2(i,41)*76,B+9+h2(i,42)*16,f[2],8);}
for(let y=30;y<B-2;y++)for(let x=318;x<412;x++){const p=y*W+x;if(OWN[p]===spot('treeA')&&EM[p]>5)OWN[p]=spot(y<92?'treeB':x<366?'treeA':'treeC')}
o=spot('bench');{const x=379,y=B+2;R(x,y-6,26,2,0xb98362);R(x,y-3,26,2,0x9a6b52);R(x-1,y+3,28,2,0xc89470);R(x-1,y+5,28,1,0x6e4a3f);for(const q of[x+2,x+22]){R(q,y-6,2,15,0x46525f)}R(x,y+13,26,1,0x4b5360)}
// ── 6 レコード屋 ──
o=spot('record');{const x=428,w=94,t=104;brick(x,t,w,B-t,0x8a5560);brick(x+w,t+3,7,B-t-3,0x553845);R(x-3,t-4,w+13,4,0xcab9a8);R(x-3,t,w+13,2,0x5b4a4e);shade(x,t+2,w,3,.65);
 // 屋上の大きなレコード看板
 R(x+30,t-12,2,8,0x46525f);R(x+60,t-12,2,8,0x46525f);for(let j=-17;j<=17;j++)for(let i=-17;i<=17;i++){const d=Math.hypot(i,j);if(d<17.3)P(x+46+i,t-24+j,d<1.6?0x10151f:d<6?0xe8d6c0:(d|0)%3===0?0x3d4258:0x262a3c,d<1.6?0:d<6?4:d>16?3:0)}
 R(x+6,t+7,w-12,11,0x2c3044);R(x+6,t+7,w-12,1,0x596080);word('RECORDS',x+34,t+10,0xf2e3cc,5);
 R(x+5,B-46,58,40,0x4a3a44);win(x+8,B-43,52,32,0x4a3a44,{v:[26]});R(x+5,B-7,58,7,0x6b5560);R(x+5,B-7,58,1,0x9a7f88);
 // 棚のジャケット
 for(let i=0;i<6;i++){R(x+10+i*8+(i>2),B-17,7,7,[0xc9645a,0x4f8a92,0xe0b35c,0x7a6a9a,0xe8e0cc,0x5f93a8][i]);R(x+12+i*8+(i>2),B-15,3,3,[0xf2e3cc,0x223044,0xc9645a,0xf0a6a0,0x46525f,0xe0b35c][i])}
 R(x+68,B-39,21,39,0x4a3a44);R(x+70,B-37,17,37,0x33485e);R(x+72,B-34,13,20,GLASS,4);R(x+84,B-13,2,3,0xe4c48a);R(x+66,B-1,25,2,0x9b8a7d);
 R(x-1,B-9,12,3,0xa9835f);R(x,B-6,10,7,0x7a5a45);for(let i=0;i<5;i++)R(x+1+i*2,B-14,1,6,[0xc9645a,0xe8e0cc,0x4f8a92,0xe0b35c,0x7a6a9a][i]);
 R(x+76,t-10,9,7,0x9fb0b4);R(x+77,t-9,5,5,0x46525f);}
// ── 7 屋台 ──
o=spot('yatai');{const x=556,w=60;R(x+3,B-28,3,36,0x7b5a48);R(x+w-6,B-28,3,36,0x5d4438);R(x+6,B-25,w-12,18,GLASS,3);R(x+6,B-12,w-12,1,0x7b5a48);for(let i=0;i<4;i++){R(x+10+i*4,B-19,2,6,[0x4f7f62,0x8b5f56,0x3f6b86,0xe8e0cc][i]);}R(x+42,B-17,8,5,0x8f9aa2);R(x+42,B-18,8,1,0xc4cfcf);
 R(x+1,B-7,w-2,3,0xc89470);R(x+1,B-7,w-2,1,0xe8b88e);R(x+2,B-4,w-4,11,0x8a5c48);for(let i=0;i<w-4;i+=7)R(x+2+i,B-4,1,11,0x6a4538);
 roof(x-5,B-48,w+10,11,0xa8564e,5);
 for(let i=0;i<54;i++)for(let j=0;j<18;j++)if(!((i%18===17)&&j>3))P(x+3+i,B-35+j,mul(0x3a5f86,j===0?1.3:j>15?.8:1));[...'おでん'].forEach((c,i)=>glyph(c,x+4+i*18,B-33,0xf2e3cc,5));
 for(const q of[x-1,x+w-5]){R(q+3,B-38,1,3,0x3a3030);for(let j=0;j<12;j++){const v=j<1||j>10?4:j<3||j>8?6:8;R(q+3-(v>>1),B-35+j,v,1,GLASS,j%3===2?2:4)}}
 for(let r=5;r>0;r--)for(const q of[x+13,x+48])for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const d=Math.hypot(i,j);if(d<=r&&d>r-1)P(q+i,B+11+j,r===5?0x3a3030:r%2?0x7b5a48:0x5d4438)}
 for(const q of[x+25,x+37]){R(q-3,B+7,8,2,0xc9645a);R(q-2,B+9,1,8,0x5a6b72);R(q+3,B+9,1,8,0x5a6b72)}}
// ── 8 駅と時計 ──
o=spot('clock');{const x=648,t=56;plaster(x,t+4,34,B-t-4,0xcdbfa8);plaster(x+34,t+6,6,B-t-6,0x7f7670);roof(x-3,t-12,46,15,0x3f6b66,14);R(x+16,t-21,1,9,0xe0c48a);R(x+9,t-19,14,1,0xe0c48a);R(x+21,t-21,1,5,0xe0c48a);R(x+22,t-20,1,3,0xe0c48a);P(x+23,t-19,0xe0c48a);R(x+9,t-21,3,2,0xe0c48a);R(x+9,t-18,3,2,0xe0c48a);shade(x,t+5,34,4,.66);
 for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){const d=Math.hypot(i,j);if(d<12.4)P(x+17+i,t+18+j,d>10.6?0x5d4a40:GLASS,d>10.6?0:d>8.5?3:4)}for(let k=0;k<12;k++)P(x+17+Math.round(Math.sin(k*Math.PI/6)*8.6),t+18+Math.round(Math.cos(k*Math.PI/6)*8.6),0x3a3030);
 R(x,t+36,34,2,0xe6dcc6);R(x,t+38,34,1,0x8d8273);win(x+7,t+46,7,14,0x5d4a40,{h:[6]});win(x+20,t+46,7,14,0x5d4a40,{h:[6]});
 R(626,B-34,92,3,0xb5a48c);roof(622,B-46,100,11,0x3f6b66,6);siding(630,B-31,86,31,0xa99a84);R(630,B-31,86,3,0x5f5648);
 R(653,B-29,24,29,0x5d4a40);R(655,B-27,20,27,GLASS,4);R(664,B-27,2,27,0x5d4a40);win(634,B-25,13,14,0x5d4a40,{v:[6]});win(684,B-25,26,14,0x5d4a40,{v:[8,17]});
 R(655,B-45,20,18,0x2f4a55);R(655,B-45,20,1,0x6fa399);glyph('駅',657,B-43,0xf2e3cc,5);
 R(686,B-6,26,3,0xb98362);R(688,B-3,2,5,0x46525f);R(708,B-3,2,5,0x46525f);bush(637,B-4,6,GR);bush(645,B-3,4,GR);}
lamp(89,'lampA');lamp(416,'lampB');lamp(541,'lampC');
// ── 電柱と電線 ──
o=NEAR;for(const x of[233,533]){R(x,74,3,B-70,0x6d747c);R(x,74,1,B-70,0x99a1a8);R(x-7,80,17,2,0x5a626b);R(x-5,88,13,1,0x5a626b);R(x+3,92,5,9,0x7f8a94)}
for(const d of[0,6]){wire(0,227+d*2,74+d,80,10);wire(227+d*2,527+d*2,80,80,16+d*.6);wire(527+d*2,719,80,76+d,9)}
},
// ── 坂道 ──
slope(){
 const G=S.ground;
 // 石垣と石段
 o=NEAR;
 for(let x=0;x<W;x++){const g=G(x);for(let y=g;y<B-2;y++){const r=((y-60)/6)|0,q=((x+(r%2)*7+r*3)/13)|0,ed=(y-60)%6===5||(x+(r%2)*7+r*3)%13===12;let c=mul(0x77808c,(.72+h2(q,r+9)*.3)*(ed?.7:1));if(h2(q,r+77)<.16&&!ed)c=mul(0x5f7a66,.8+h2(x,y)*.3);P(x,y,c)}
  R(x,g,1,2,0xa4adb3);P(x,g+2,0x59626e)}
 for(let x=1;x<W;x++)if(G(x)<G(x-1)){R(x,G(x),1,G(x-1)-G(x)+1,0x59626e);R(x,G(x),2,1,0xc2c9cc)}
 for(const x of[196,330,396,560,700,900]){const g=G(x);for(let k=0;k<22;k++){const bx=x+h2(k,x)*26-13;bush(bx,g+3+h2(x,k)*(B-g)*.55,2+(h2(k,k+x)*2|0),GR)}}
 for(const x of[250,450,640,820]){R(x,B-14,7,7,0x39424e);R(x,B-14,7,1,0x9aa3aa);R(x+2,B-7,3,6,0x506676)}
 // 下の掲示板と郵便ポスト
 o=spot('lamp1');R(18,B-30,3,30,0x5d4a40);R(52,B-30,3,30,0x5d4a40);R(14,B-32,45,20,0x7b5a48);R(16,B-30,41,16,0x3c4d49);R(19,B-27,10,9,0xe8e0cc);R(32,B-28,8,11,0xd6d2c8);R(43,B-26,11,7,0xe8d6c0);for(let i=0;i<3;i++)R(20,B-25+i*2,7,1,0x7a8088);
 R(112,G(112)-18,11,18,0xb9564e);R(111,G(112)-20,13,3,0xd6796a);R(114,G(112)-14,7,2,0x2c2430);R(114,G(112)-9,7,4,0xf2e3cc);
 // 三軒の家
 const small=(id,x,w,wall,rf,k)=>{o=spot(id);const g=G(x+5),t=g-58;(k===1?siding:plaster)(x,t+12,w,46,wall);R(x+w,t+14,5,44,mul(wall,.6));roof(x-5,t,w+14,13,rf,8);shade(x,t+13,w,4,.62);
  win(x+7,g-34,15,14,0x5d4a40,{v:[7],h:[6],cur:1});R(x+w-24,g-31,17,31,0x4a3a38);R(x+w-22,g-29,13,29,mul(rf,.85));R(x+w-20,g-26,9,9,GLASS,4);R(x+w-12,g-13,2,2,0xe4c48a);R(x+w-27,g-1,23,2,0x9aa0a6);
  R(x+w-32,g-29,2,3,0x46525f);R(x+w-35,g-27,7,9,0x3d3431);R(x+w-34,g-26,5,7,GLASS,5); // 門灯
  R(x+5,g-7,18,7,0x8a5c48);R(x+5,g-7,18,1,0xb98362);for(let i=0;i<18;i++)if(h2(i,x)<.8)P(x+5+i,g-8-(h2(i,x+3)*2|0),GR[1+(h2(i,x+8)*3|0)]);
  R(x+w-14,t-8,7,9,0x8a6a5c);R(x+w-15,t-9,9,2,0xa98877)};
 small('hA',184,66,0xc7b299,0x5a6f86,0);small('hB',264,68,0xa9877a,0x4b7a70,1);small('hC',346,66,0xb6bcc0,0x8a5560,0);
 // 荷造りの箱
 for(const [x,y,a,b] of[[252,B-34,11,9],[254,B-41,8,7],[334,B-33,10,8]]){R(x,y,a,b,0xb08a63);R(x,y,a,1,0xd9b48a);R(x+(a>>1)-1,y,2,b,0xd6c5a4)}
 // 電柱
 for(const x of[168,430,632,890]){o=NEAR;const g=G(x);R(x,48,3,g-46,0x6d747c);R(x,48,1,g-46,0x99a1a8);R(x-7,54,17,2,0x5a626b);R(x-5,61,13,1,0x5a626b)}
 for(const d of[0,6]){wire(0,168,40+d,54+d,10);wire(168,430,54+d,54+d,16);wire(430,632,54+d,54+d,13);wire(632,890,54+d,54+d,16);wire(890,W-1,54+d,50+d,5)}
 // 塀と、ふたつの門
 o=NEAR;for(let x=520;x<830;x++){if(x>752&&x<768||x>800&&x<816)continue;const h=16;for(let y=0;y<h;y++){const yy=G(x)-h+y;P(x,yy,mul(0x8d8376,(y<3?1.25:y===3?.6:(y%5===3||(x+((y/5)|0)*5)%11===0)?.76:1)*(.92+h2(x>>1,yy>>1)*.14)))}}
 for(const x of[750,767,798,815]){R(x,G(x)-26,4,26,0x6c6a72);R(x-1,G(x)-28,6,3,0xa3a1a6)}
 for(const [x,h] of[[546,22],[604,16],[694,20],[846,14]])for(let k=0;k<4;k++)bush(x+k*7-10,G(x)-18-h2(k,x)*6,6,GR);
 // 犬小屋
 {const x=650,g=G(650);R(x,g-15,24,15,0x9a6b52);for(let i=0;i<4;i++)R(x,g-13+i*4,24,1,0x75503f);roof(x-3,g-23,30,8,0xa8564e,7);for(let j=-6;j<=0;j++)for(let i=-5;i<=5;i++)if(i*i+j*j<36)P(x+10+i,g-3+j,0x1a1c28);R(x+4,g-3,13,3,0x1a1c28);R(x+27,g-3,8,3,0x7fb0c2)}
 // ユイの家
 o=spot('yui');{const x=846,w=92,g=G(850),t=g-66;siding(x,t+12,w,54,0x9fa9a6);R(x+w,t+14,6,52,0x5f6a6c);roof(x-6,t-3,w+18,15,0x4a5672,9);shade(x,t+13,w,5,.62);
  R(x+30,t-16,30,14,0x9fa9a6);roof(x+26,t-24,38,9,0x4a5672,9);win(x+38,t-13,13,9,0x5d4a40,{v:[6]});
  win(x+8,t+23,22,16,0x5d4a40,{v:[7,14],h:[7]});win(x+66,t+23,16,16,0x5d4a40,{v:[8],h:[7]});R(x+39,g-33,20,33,0x4a3a38);R(x+41,g-31,16,31,0x55708a);R(x+43,g-28,12,10,GLASS,3);R(x+53,g-14,2,3,0xe4c48a);R(x+37,g-1,24,2,0xa3a1a6);
  R(x+6,g-3,26,3,0x7a5a45);R(x+8,g-9,5,6,0xb0705c);R(x+17,g-8,5,5,0x7a8f98);for(let k=0;k<6;k++)P(x+9+k%4,g-11-(k>>1),GR[2]);R(x+66,g-5,5,3,0xc9645a);R(x+72,g-5,5,3,0xc9645a)}
 lamp(74,'lamp1');lamp(452,'lamp2',G(452));lamp(948,'lamp3',G(948));
},
// ── 分校 ──
school(){
 const sch=(x,y,w,h,c)=>siding(x,y,w,h,c,5);
 // 門
 o=spot('gate');for(const x of[42,112]){brick(x,B-30,13,30,0x8a6a62);R(x-2,B-33,17,4,0xb9b0a6);R(x+4,B-38,5,5,GLASS,4)}for(let x=0;x<42;x++)if(x%5<1)R(x,B-20,1,20,0x5b6673);R(0,B-20,42,2,0x7a8590);for(const [x,y,r] of[[24,B-60,15],[10,B-52,13],[34,B-50,11],[18,B-73,11]])bush(x,y,r,[0x24404a,0x33565c,0x4a7478,0x7da3a0],6);R(20,B-46,5,46,0x6d5249);R(20,B-46,2,46,0x8a6a5c);
 // 校舎
 o=spot('hall');{const x=150,w=250,t=66;sch(x,t+12,w,B-t-12,0xa88a72);R(x+w,t+14,8,B-t-14,0x6c574f);roof(x-6,t-4,w+20,17,0x50606e,10);shade(x,t+13,w,4,.6);R(x,B-47,w,2,0x6b4a3f);
  R(x+104,t-28,42,26,0xa88a72);for(let j=0;j<24;j+=5)R(x+104,t-24+j,42,1,0x80685a);roof(x+100,t-38,50,11,0x50606e,12);for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){const d=Math.hypot(i,j);if(d<8.6)P(x+125+i,t-15+j,d>7?0x5d4a40:GLASS,d>7?0:4)}R(x+125,t-20,1,6,0x2c2430);R(x+125,t-15,4,1,0x2c2430);
  for(let i=0;i<5;i++)if(i!==2)win(x+12+i*48,t+22,30,16,0x5d4a40,{v:[9,20],h:[7]});win(x+12+2*48,t+22,30,16,0x5d4a40,{v:[9,20],h:[7]});
  R(x+108,B-40,36,40,0x4a3a38);R(x+111,B-37,30,37,GLASS,3);R(x+125,B-37,2,37,0x4a3a38);R(x+111,B-24,30,1,0x4a3a38);R(x+100,B-44,52,4,0x6c574f);R(x+100,B-40,3,40,0x7b5a48);R(x+149,B-40,3,40,0x7b5a48);
  R(x+113,B-58,28,17,0x3d4a45);glyph('学',x+111,B-57,0xf2e3cc,5);glyph('校',x+127,B-57,0xf2e3cc,5);
  win(x+176,B-37,56,18,0x5d4a40,{v:[13,27,41],h:[8]})}
 // 教室(中が見える)
 {const x=160,y=B-39,w=84,h=39;o=spot('hall');R(x-2,y-2,w+4,h+2,0x4a3a38);o=spot('room');R(x,y,w,h-2,0x3b3540,1);R(x,y+h-6,w,4,0x7b5a48);R(x+3,y+3,22,12,0x2f4a45);R(x+3,y+3,22,1,0x9a7f68);R(x+3,y+15,22,1,0x9a7f68);R(x+6,y+6,9,1,0xd6dcd0);R(x+6,y+9,13,1,0xa9b8ae);}
 // 図書室のガラスの壁
 o=spot('lib');{const x=500,w=98,t=74;plaster(x,t+6,w,B-t-6,0xb9b3a4);R(x+w,t+8,7,B-t-8,0x716c66);R(x-3,t,w+13,6,0xd6d0c0);R(x-3,t+6,w+13,1,0x5f5b56);glyph('本',x-1,t+8,0x46525f,5);R(x+13,t+22,72,72,0x4c545e);R(x-2,B-3,w+2,3,0x8d8773)}
 // 花壇
 [['bedA',640],['bedB',684],['bedC',728]].forEach(([id,x],n)=>{o=spot(id);brick(x,B-9,34,9,0x9a6a5c);R(x-1,B-10,36,2,0xc4a08c);for(let i=0;i<34;i++)P(x+i,B-11,0x4a3a38);
  for(let i=0;i<13;i++){const bx=x+2+i*2.5,h=7+h2(i,n+3)*12|0;R(bx,B-11-h,1,h,GR[1+(i%2)]);if(i%3)P(bx+1,B-11-(h>>1),GR[2]);const fy=B-12-h;R(bx-1,fy,3,2,0xb8a0a8,8);P(bx,fy-1,0xb8a0a8,9);P(bx,fy,0xe8dcc8,7)}R(x+13,B-7,9,6,0xe8e0cc);R(x+15,B-5,5,1,0x7a8088)});
 // 雨水の樽の土台、鉄棒、水のない(ある)プール
 o=NEAR;R(612,B-3,18,3,0x7a7f86);
 for(const [x,h] of[[424,22],[444,28],[464,34]]){R(x,B-h,2,h,0x6f8794);R(x+20,B-h,2,h,0x6f8794);R(x,B-h,22,2,0xa9c0c8)}
 R(0,B-1,W,1,0x8d8773);
 lamp(478,'lib');lamp(792,'gate2');
 for(const x of[408,606]){o=NEAR;R(x,64,3,B-62,0x6d747c);R(x,64,1,B-62,0x99a1a8);R(x-7,70,17,2,0x5a626b)}for(const d of[0,5]){wire(0,408,54+d,70+d,12);wire(408,606,70+d,70+d,10);wire(606,W-1,70+d,58+d,10)}
},
// ── 水路と灯籠工房 ──
canal(){
 // 工房
 o=spot('shop');{const x=70,w=170,t=70;siding(x,t+14,w,B-t-14,0x7f6a5c,6);R(x+w,t+16,7,B-t-16,0x4f423c);roof(x-8,t-2,w+24,17,0x3e4f63,12);shade(x,t+15,w,5,.6);
  R(x+6,B-60,w-50,58,0x3a2f33);R(x+8,B-58,w-54,56,0x4a3a38,1);R(x+8,B-4,w-54,3,0x7b5a48);for(const q of[B-36,B-13])R(x+10,q,w-58,3,0x8a6a55);for(const q of[x+8,x+64,x+118])R(q,B-58,3,56,0x5d4a40);
  R(x+w-38,B-36,26,36,0x4a3a38);for(let j=0;j<33;j++)for(let i=0;i<22;i++)P(x+w-36+i,B-34+j,(i%5===4||j%7===6)?0x6b5548:GLASS,(i%5===4||j%7===6)?0:4);
  R(x+w-42,B-58,34,18,0x5d4a40);glyph('工',x+w-41,B-56,0xf2e3cc,5);glyph('房',x+w-26,B-56,0xf2e3cc,5);
  for(let i=0;i<9;i++){const q=x+4+i*18;R(q,t+16,1,5,0x3a3030);R(q-3,t+20,7,8,[0xd8b48a,0xc9907a,0x9ab0b4][i%3],i%2?4:3);R(q-3,t+20,7,1,0x3a3030);R(q-3,t+28,7,1,0x3a3030)}}
 for(let i=0;i<5;i++){R(16+i*8,B-40-i%2*4,2,40+i%2*4,0x8a7a5c);}R(12,B-30,44,2,0x6b5a45);R(12,B-14,44,2,0x6b5a45); // 竹の束
 // 段々の水路の石組み
 o=spot('sluice');for(let y=44;y<B;y++){const hw=(26+(y-44)*.62)|0;for(let x=370-hw;x<370+hw+1;x++){const r=((y-44)/7)|0,q=((x+(r%2)*8)/15)|0,ed=(y-44)%7===6||(x+(r%2)*8)%15===14;P(x,y,mul(0x6f7b88,(.74+h2(q,r+31)*.28)*(ed?.68:1)*(h2(q,r+5)<.12?.85:1)))}P(370-hw,y,0x9aa6ae);P(370+hw,y,0x47505c)}R(342,42,57,3,0xaab4ba);
 for(const [x,y,r] of[[312,B-10,8],[324,B-6,6],[430,B-9,9],[443,B-5,6],[330,96,5],[411,92,6]])bush(x,y,r,GR);
 // 橋
 o=spot('bridge');for(let x=470;x<560;x++){const k=(x-515)/45,y=B-6-Math.round((1-k*k)*13);R(x,y,1,4,0xa3745a);P(x,y,0xd2a07c);R(x,y+4,1,2,0x6b4a3f);if((x-470)%11<2)R(x,y-12,(x-470)%11?0:2,12,0xb0564c);P(x,y-12,0xd0766a);P(x,y-11,0xb0564c);P(x,y-6,0x9a4a44)}
 // 水車小屋
 o=spot('mill');{const x=600,w=70,t=88;siding(x,t+12,w,B-t-12,0x8f7a66,5);R(x+w,t+14,6,B-t-14,0x574a44);roof(x-6,t-3,w+18,15,0x6a5a4c,9);shade(x,t+13,w,4,.62);win(x+10,t+26,16,14,0x5d4a40,{v:[8],h:[6]});R(x+36,B-32,19,32,0x4a3a38);R(x+38,B-30,15,30,0x6d5a4c);for(let i=0;i<4;i++)R(x+38+i*4,B-30,1,30,0x54453c);R(x+48,B-15,2,3,0xe4c48a);R(560,B-52,44,4,0x7b5a48);R(560,B-52,44,1,0xa9835f);R(566,B-48,3,48,0x5d4a40);}
 // 柳
 o=spot('willow');{for(let y=96;y<B;y++){const w=3+(y-96)**2/1500,s=722+Math.sin(y*.06)*4;for(let i=-w;i<w;i++)P(s+i,y,mul(0x6d5a49,i<-w*.3?1.3:i>w*.4?.65:1))}const f=[0x24404a,0x33565c,0x4a7478,0x7da3a0];for(const [x,y,r] of[[722,84,17],[704,92,14],[741,91,15],[722,70,12]])bush(x,y,r,f,6);for(let k=0;k<26;k++){const x=690+k*2.6,L=18+h2(k,4)*34|0,y0=88+Math.abs(k-13)*1.1;for(let j=0;j<L;j++)P(x+Math.sin(j*.12+k)*1.5,y0+j,f[1+(h2(k,j>>1)*3|0)],7+(h2(k,j)*3|0))}}
 lamp(268,'lampC1');lamp(772,'lampC2');
 o=NEAR;R(0,B-1,W,1,0x8b95a0);for(const x of[262,584]){R(x,66,3,B-64,0x6d747c);R(x,66,1,B-64,0x99a1a8);R(x-7,72,17,2,0x5a626b)}for(const d of[0,5]){wire(0,262,60+d,72+d,10);wire(262,584,72+d,72+d,14);wire(584,W-1,72+d,64+d,10)}
},
// ── 横町 ──
alley(){
 // 石段(丘へ)
 o=spot('steps');for(let k=0;k<11;k++){R(8+k*2,B-6-k*7,44-k*2,7,mul(0x7c858f,1-k*.035));R(8+k*2,B-6-k*7,44-k*2,1,0xb4bcc1)}for(const x of[4,54])R(x,B-34,5,34,0x6c6a72);bush(4,B-60,12,GR);bush(58,B-70,10,GR);bush(56,B-44,6,GR);
 // 写真館
 o=spot('photo');{const x=84,w=170,t=60;plaster(x,t+4,w,B-t-4,0xb7a58f);R(x+w,t+6,6,B-t-6,0x6f655c);R(x-3,t,w+12,5,0xd8cab2);R(x-3,t+5,w+12,1,0x5f564c);shade(x,t+6,w,4,.7);
  for(let i=0;i<3;i++)win(x+14+i*32,t+17,18,18,0x5d4a40,{v:[8],h:[7],cur:i===1});R(x+120,t+13,40,20,0x37474f);R(x+120,t+13,40,1,0x7fa3a6);glyph('写',x+123,t+16,0xf2e3cc,5);glyph('真',x+140,t+16,0xf2e3cc,5);
  R(x+6,B-56,120,45,0x4a3a38);R(x+8,B-54,116,41,0x2f2a34,1);R(x+6,B-11,120,11,0x7a5a4c);R(x+6,B-11,120,1,0xa98470);
  R(x+134,B-42,26,42,0x4a3a38);R(x+136,B-40,22,40,0x7a4a48);R(x+139,B-36,16,18,GLASS,4);R(x+154,B-16,2,3,0xe4c48a);
  for(let j=0;j<8;j++)for(let i=-2;i<130;i++)P(x+4+i,B-64+j,mul((((i+60)/8)|0)%2?0x5f7f86:0xe8dcc4,1.06-j*.04))}
 // 影絵の白い壁
 o=spot('wall');{const x=272,w=150,t=70;plaster(x,t,w,B-t,0xcfc8b8);R(x-2,t-4,w+5,5,0x8f8678);R(x-2,t+1,w+5,1,0x5f584e);for(let k=0;k<7;k++){const y=t+12+k*13;for(let i=0;i<10;i++)if(h2(k,i)<.3)R(x+i*15,y,9,1,0xbab2a2)}R(x,B-8,w,8,0x8a8274);R(x,B-8,w,1,0xa8a090)}
 // 映画館
 o=spot('cinema');{const x=446,w=170,t=48;brick(x,t+6,w,B-t-6,0x7a5058);R(x+w,t+9,7,B-t-9,0x4c3239);R(x-4,t,w+15,7,0xc4b29e);R(x-4,t+7,w+15,1,0x54464a);
  R(x+52,t-22,66,24,0x3a3246);R(x+52,t-22,66,1,0x8a7fa0);for(let i=0;i<13;i++){P(x+55+i*5,t-20,0,5);P(x+55+i*5,t-1,0,5)}glyph('映',x+66,t-18,0xf2e3cc,5);glyph('画',x+88,t-18,0xf2e3cc,5);
  for(const q of[x+8,x+w-34]){R(q,t+16,26,36,0x4a3a44);R(q+2,t+18,22,32,GLASS,3);R(q+5,t+24,8,14,0xc9645a);R(q+11,t+30,9,16,0x4f8a92);R(q+4,t+20,16,2,0xf2e3cc,5)}
  R(x-2,B-62,w+4,16,0x54404a);R(x-2,B-62,w+4,1,0x9a7f88);R(x-2,B-47,w+4,1,0x33262e);
  R(x+44,B-44,82,44,0x4a3a44);for(let i=0;i<4;i++){R(x+47+i*19,B-41,17,41,0x8a4a4e);R(x+50+i*19,B-37,11,24,GLASS,4);R(x+60+i*19,B-19,2,3,0xe4c48a)}
  R(x+8,B-42,28,26,0x37474f);R(x+10,B-40,24,22,0x243038);for(let i=0;i<4;i++){R(x+12,B-38+i*5,6,2,0xe8dcc4);R(x+21,B-38+i*5,10,2,0xa9b8ae)}
  R(x+w-36,B-40,26,40,0x5d4a50);R(x+w-34,B-36,22,15,GLASS,4);R(x+w-34,B-19,22,2,0xc9a27c)}
 // 飲み屋と湯屋
 o=spot('bath');{const x=634,w=92,t=84;siding(x,t+12,w,B-t-12,0x93806c,5);R(x+w,t+14,5,B-t-14,0x5a4c42);roof(x-6,t-4,w+16,17,0x3f5670,12);shade(x,t+13,w,4,.62);R(x+w-16,16,9,t-12,0x8f8a86);R(x+w-16,16,3,t-12,0xb5b0aa);R(x+w-17,14,11,3,0x6c6864);
  for(let j=0;j<17;j++)for(let i=0;i<46;i++)if(i%15!==14||j<4)P(x+18+i,B-42+j,mul(0x8a4a5e,j===0?1.35:j>14?.8:1));glyph('湯',x+33,B-41,0xf2e3cc,5);R(x+18,B-24,46,24,0x3a2f33);R(x+20,B-24,42,24,GLASS,2);win(x+70,B-37,13,14,0x5d4a40,{v:[6]});R(x+6,B-20,8,20,0x7b5a48)}
 lamp(262,'lampW');lamp(434,'wall');lamp(744,'lampE');
 for(const [a,b,y,c] of[[90,250,52,14],[420,640,40,10]])for(let i=0;i<=16;i++){const k=i/16,x=a+(b-a)*k,yy=y+c*4*k*(1-k);o=NEAR;if(!OWN[(yy|0)*W+(x|0)]){R(x,yy,1,2,0x3a3030);R(x-1,yy+2,3,3,0xd8b48a,4)}}
 o=NEAR;for(const d of[0,5]){wire(0,262,44+d,60+d,9);wire(262,628,60+d,60+d,14);wire(628,W-1,60+d,52+d,7)}R(626,56,3,B-54,0x6d747c);R(626,56,1,B-54,0x99a1a8);R(619,60,17,2,0x5a626b);
},
// ── 丘 ──
hill(){
 const G=S.ground;o=NEAR;
 for(let x=0;x<W;x++){const g=G(x);for(let y=g;y<B-2;y++){const d=y-g,n=h2(x>>1,y>>1);let c=d<3?0x6f9a6c:d<9+n*5?0x4a7558:0x35564e;c=mul(c,.88+n*.26);if(d>12&&h2(x>>3,y>>2)<.09)c=mul(0x7a828a,.8+n*.3);P(x,y,c)}if(h2(x,5)<.5)R(x,g-1-(h2(x,6)*3|0),1,3,h2(x,7)<.5?0x7fae6b:0x46805a);if(h2(x,15)<.045){R(x,g-5,1,4,0x46805a);R(x-1,g-6,3,2,0xb8a0a8,8)}}
 // 石段
 for(let k=0;k<20;k++){const x=62+k*9,g=G(x+4);R(x,g-2,11,4,0x9aa3aa);R(x,g-2,11,1,0xc8ced1);R(x,g+2,11,2,0x59626e)}
 // 石灯籠
 const toro=(id,x)=>{o=spot(id);const g=G(x);R(x-5,g-3,11,4,0x7a828a);R(x-2,g-14,5,11,0x8d959b);R(x-2,g-14,1,11,0xb4bcc1);R(x-5,g-16,11,2,0x9aa3aa);R(x-4,g-23,9,7,0x7a828a);R(x-2,g-22,5,5,GLASS,5);for(let j=0;j<4;j++)R(x-7+j,g-27+(3-j)*1+0,15-j*2,1,0x9aa3aa);R(x-1,g-30,3,3,0xb4bcc1)};
 toro('t1',84);toro('t2',168);toro('t3',250);
 // 測量の杭
 o=spot('pole');{const x=318,g=G(318);R(x,g-104,3,104,0xd8d4c8);R(x+2,g-104,1,104,0x8f8b82);for(let i=0;i<13;i++)R(x,g-104+i*8,3,i%2?4:0,0xc9645a);R(x-7,g-98,17,2,0xc9645a);R(x-7,g-98,17,1,0xe88a7c);R(x-12,g-22,14,10,0x8a6a55);R(x-11,g-21,12,8,0xe8e0cc);for(let i=0;i<3;i++)R(x-9,g-19+i*2,8,1,0x7a8088)}
 // 天文台
 o=spot('dome');{const x=424,w=112,g=G(480),t=g-86;plaster(x,t,w,86,0xc4c2b8);R(x+w,t+3,7,83,0x77766f);R(x-4,t-4,w+14,5,0xe4e0d2);R(x-4,t+1,w+14,1,0x5f5e58);
  for(let j=0;j<40;j++){const hw=Math.sqrt(1600-(40-j)**2)*1.12|0;for(let i=-hw;i<=hw;i++){const l=1.12-(i+hw)/(2*hw+1)*.6;P(480+i,t-44+j,mul(0x8fa3aa,l*((i+60)%13===0?.8:1)))}}
  for(let j=0;j<34;j++)R(486+(j*.12|0),t-43+j,9,1,0x1b2638,j>4?2:0);R(496,t-58,5,24,0x5f6a72);R(494,t-62,9,5,0x8f9aa2);
  R(x+15,t+4,82,80,0x4c545e);R(x-4,g-3,w+12,3,0x8d8773)}
 // ベンチと望遠鏡
 o=spot('bench2');{const x=606,g=G(612);R(x,g-10,30,2,0xb98362);R(x,g-6,30,2,0x9a6b52);R(x-1,g-1,32,2,0xc89470);for(const q of[x+3,x+26])R(q,g-10,2,17,0x46525f);R(x+44,g-17,2,17,0x6d747c);R(x+38,g-22,15,5,0x4f7f96);R(x+38,g-22,15,1,0x8fc0cc);R(x+52,g-24,3,8,0x35566a)}
 for(const [x,r] of[[26,16],[8,13],[700,15],[714,12]]){o=spot(x<100?'t1':'lampH');R(x-1,G(x)-22,3,22,0x574039);for(let k=0;k<5;k++)bush(x,G(x)-20-k*8,r-k*2.4|0,[0x1d3a3c,0x26504a,0x35685a,0x5a8a70],0)}
 lamp(664,'lampH',G(664));
}
};
paint[id]();
// 持ち主が決まっていない所は、いちばん近い灯りに任せる
const mx=new Float32Array(SPOTS.length+1);
for(let y=0;y<WL;y++)for(let x=0;x<W;x++){const p=y*W+x;if(!OWN[p])continue;if(OWN[p]===NEAR){let b=1e9,k=1;SPOTS.forEach((s,i)=>{const d=Math.abs(s.x-x+(h2(x>>1,(y>>1)+i*7)-.5)*26)+Math.abs(s.y-y)*.2;if(d<b){b=d;k=i+1}});OWN[p]=k}
 const s=SPOTS[OWN[p]-1],d=Math.hypot(x-s.x,y-s.y)+h2(x,y)*14;THR[p]=d;if(d>mx[OWN[p]])mx[OWN[p]]=d}
const lum=c=>(c>>16&255)*.3+(c>>8&255)*.6+(c&255)*.1;
for(let y=0;y<WL;y++)for(let x=0;x<W;x++){const p=y*W+x;if(!OWN[p])continue;THR[p]/=mx[OWN[p]];
 if(y&&x&&x<W-1&&(!OWN[p-1]||!OWN[p+1]||!OWN[p-W]))EDGE[p]=2;else if(x&&y&&y<B-2&&(Math.abs(lum(COL[p])-lum(COL[p-1]))>42||Math.abs(lum(COL[p])-lum(COL[p-W]))>42||!EM[p]!==!EM[p-1]||!EM[p]!==!EM[p-W]))EDGE[p]=1}

return{COL,OWN,EM,THR,EDGE,W};
}
