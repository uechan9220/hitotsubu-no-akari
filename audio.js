// 録音した楽器の音を、その場で1音ずつ鳴らして合奏にする。灯りがひとつともるたびに、パートがひとつ増える
const SND={"bs":[["bs_As0",34.04],["bs_C1",36.08],["bs_D1",38.1],["bs_E0",28.0],["bs_Fs1",42.0],["bs_G0",30.9]],"ce":[["ce_A2",57.02],["ce_D2",50.08],["ce_E3",64.02],["ce_G1",42.94]],"dr":[["dr_hat",null],["dr_kick",null],["dr_rim",null],["dr_shd",null],["dr_shu",null],["dr_sn",null]],"gl":[["gl_C5",84.12],["gl_C6",96.16],["gl_G4",79.08],["gl_G5",91.12],["gl_G6",103.16]],"hp":[["hp_A4",68.9],["hp_B3",58.92],["hp_B5",82.92],["hp_C5",71.88],["hp_D4",61.88],["hp_D6",85.96],["hp_E5",75.88],["hp_F4",64.98],["hp_G3",54.94],["hp_G5",78.94]],"pn":[["pn_A1",44.94],["pn_A2",57.06],["pn_A3",69.04],["pn_A4",81.06],["pn_Cs2",49.0],["pn_Cs3",61.06],["pn_Cs4",73.08],["pn_Cs5",85.0],["pn_F2",53.02],["pn_F3",65.04],["pn_F4",77.04]],"vb":[["vb_A4",81.0],["vb_B3",71.0],["vb_C5",84.0],["vb_D4",74.0],["vb_E3",64.0],["vb_E5",88.0],["vb_F4",77.0],["vb_G3",67.0]],"vn":[["vn_A3",68.92],["vn_C4",71.94],["vn_E4",76.02],["vn_Fs3",65.98]]};
const Au=(()=>{
 let C=null,bus={},buf={},noise,ready=false,hush=false,layers={},next=0,step=0,timer=0,shown=[];
 // 場面ごとの曲。CH = 8小節の[低音, 和音]、MEL = [小節, 16分の位置, 音, 長さ(拍)]。どれも「町の歌」の断片からできている
 const SONGS={
  street:{bpm:74,sw:1,CH:[[43,[54,57,59,62]],[42,[52,57,61,64]],[40,[50,55,59,66]],[45,[55,59,62,66]],[43,[54,59,62,69]],[42,[57,61,64,66]],[47,[57,61,62,66]],[45,[55,59,62,64]]],MEL:[[0,0,74,.5],[0,2,76,.5],[0,4,78,1.5],[0,10,81,.5],[0,12,78,1],[1,0,76,2],[1,10,73,.75],[2,0,71,1],[2,6,74,.5],[2,8,78,2],[3,4,76,1],[3,8,74,.5],[3,10,71,1.5],[4,0,74,.5],[4,2,76,.5],[4,4,78,1.5],[4,10,81,.5],[4,12,83,1],[5,0,81,2],[5,10,78,.75],[6,0,78,1],[6,6,76,.5],[6,8,74,2],[7,4,71,.5],[7,6,74,.5],[7,8,76,2]],CNT:[[0,59],[8,57],[0,57],[8,61],[0,59],[8,62],[0,62],[8,59],[0,59],[8,62],[0,61],[8,57],[0,61],[8,62],[0,59],[8,57]]},
  slope:{bpm:64,sw:.5,CH:[[40,[55,59,62,66]],[45,[55,59,62,64]],[38,[54,57,61,64]],[47,[54,57,62,64]],[43,[54,59,62,66]],[42,[52,57,61,64]],[40,[55,59,62,64]],[45,[57,61,64,66]]],
   MEL:[[0,0,78,1],[0,6,76,.5],[0,8,74,2],[2,0,73,1],[2,6,74,.5],[2,8,69,2],[4,0,71,.5],[4,2,74,.5],[4,4,78,1.5],[4,12,76,1],[5,0,73,2],[6,0,74,1],[6,6,71,.5],[6,8,69,2]]},
  school:{bpm:82,sw:.6,CH:[[38,[57,62,66,69]],[43,[59,62,66,67]],[45,[57,61,64,69]],[47,[59,62,66,69]],[43,[59,62,66,67]],[42,[57,62,66,69]],[40,[55,59,64,67]],[45,[57,61,64,67]]],
   MEL:[[0,0,74,.5],[0,2,76,.5],[0,4,78,.5],[0,6,81,.5],[0,8,78,1],[1,0,83,1],[1,6,81,.5],[1,8,78,1],[2,0,76,.5],[2,2,78,.5],[2,4,76,1],[2,8,73,1.5],[4,0,74,.5],[4,2,76,.5],[4,4,78,.5],[4,6,81,.5],[4,8,83,1.5],[5,0,81,1],[5,8,78,1],[6,0,79,1],[6,6,76,.5],[6,8,74,1],[7,0,76,2]]},
  canal:{bpm:58,sw:0,CH:[[47,[54,57,61,62]],[43,[54,57,59,62]],[38,[54,57,62,64]],[42,[52,57,61,64]],[47,[54,57,61,62]],[43,[55,59,62,66]],[40,[55,59,62,66]],[42,[54,57,61,64]]],
   MEL:[[0,0,78,2],[0,10,76,.5],[0,12,78,1],[1,0,74,2],[2,0,81,1.5],[2,6,78,.5],[2,8,76,2],[4,0,78,1],[4,4,83,2],[4,12,81,1],[5,0,78,2],[6,0,76,1],[6,6,74,.5],[6,8,71,2],[7,0,73,2]]},
  alley:{bpm:88,sw:1.5,CH:[[40,[55,59,62,66]],[45,[55,59,61,66]],[38,[54,57,61,64]],[47,[51,57,61,66]],[40,[55,59,62,66]],[45,[55,58,61,66]],[42,[57,61,64,66]],[47,[57,61,63,66]]],
   MEL:[[0,2,78,.5],[0,4,79,.5],[0,6,78,.5],[0,8,74,1],[1,2,76,.5],[1,6,78,.5],[1,8,73,1.5],[2,4,74,.5],[2,6,76,.5],[2,8,78,1],[2,12,81,1],[4,2,83,.5],[4,4,81,.5],[4,6,78,.5],[4,8,79,1],[5,2,78,.5],[5,6,76,.5],[5,8,70,1],[6,0,73,1],[6,6,76,.5],[6,8,78,1.5],[7,8,75,1]]},
  hill:{bpm:50,sw:0,CH:[[43,[54,57,59,62]],[42,[54,57,62,66]],[40,[54,55,59,62]],[47,[54,57,61,62]],[43,[54,57,59,66]],[45,[54,57,59,64]],[38,[54,57,61,64]],[38,[54,57,59,64]]],
   MEL:[[0,0,74,1],[0,4,76,1],[0,8,78,2],[1,0,81,3],[2,8,78,1],[2,12,76,1],[3,0,83,3],[4,8,81,2],[6,0,78,2],[6,8,76,2]]}};
 SONGS.title={...SONGS.street,bpm:56,sw:.2};
 for(const k in SONGS)if(!SONGS[k].CNT)SONGS[k].CNT=SONGS[k].CH.flatMap(([,v],i)=>[[0,v[i%2?1:2]],[8,v[i%2?0:1]]]);
 let song=SONGS.street,CH=song.CH,MEL=song.MEL,CNT=song.CNT,S16=60/song.bpm/4;
 const VOICE=['vb','hp','gl','hp','gl','vb'];                          // 粒の色ごとの楽器
 const SHIFT={vb:0,hp:0,gl:12};
 const rnd=a=>(Math.random()-.5)*a;
 const file=new Promise((ok,ng)=>{const e=document.createElement('script');e.src='snd.js';e.async=true;e.onload=ok;e.onerror=ng;document.head.append(e)});
 file.catch(()=>console.warn('音のファイルを読めませんでした'));
 const load=async()=>{await file;await Promise.all(Object.values(SND).flat().map(async([n])=>{const s=atob(window.SNDB[n]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);buf[n]=await new Promise((ok,ng)=>C.decodeAudioData(u.buffer,ok,ng))}));window.SNDB=null;ready=true};
 const G=(v,to)=>{const g=C.createGain();g.gain.value=v;g.connect(to);return g};
 // 設定の音量。8がもとの大きさ
 let vol=[8,8,8],asleep=false;const lv=v=>(v/8)**1.6;
 function setVol(tc=.05){const now=C.currentTime,put=(g,v)=>tc?g.gain.setTargetAtTime(v,now,tc):g.gain.value=v;put(bus.music,.9*lv(vol[0]));put(bus.revM,lv(vol[0]));put(bus.sfx,.75*lv(vol[1]));put(bus.rev,lv(vol[1]));put(bus.amb,.5*lv(vol[2]))}
 function init(){
  if(C){C.resume();return}
  C=new(window.AudioContext||window.webkitAudioContext)();C.resume();
  const lim=C.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.25;
  bus.master=G(1,C.destination);lim.connect(bus.master);
  bus.sfx=G(0,lim);bus.amb=G(0,lim);
  // 古いテープのような、ごく小さな音程のゆれ
  const wow=C.createDelay(.1);wow.delayTime.value=.02;const l=C.createOscillator(),lg=G(.0005,wow.delayTime);l.frequency.value=.55;l.connect(lg);l.start();
  const warm=C.createBiquadFilter();warm.type='lowpass';warm.frequency.value=5600;warm.Q.value=.3;bus.duck=G(1,lim);wow.connect(warm);warm.connect(bus.duck);bus.music=G(0,wow);
  const len=C.sampleRate*2.6|0,ir=C.createBuffer(2,len,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let p=0;for(let i=0;i<len;i++){const k=i/len;p+=(Math.random()*2-1-p)*(.55-.4*k);d[i]=p*Math.pow(1-k,2.6)}}
  const cv=C.createConvolver();cv.buffer=ir;cv.connect(G(.9,lim));bus.rev=G(1,cv);bus.revM=G(0,cv);setVol(0);
  // 水の音と、レコードのちりちり
  const nb=C.createBuffer(1,C.sampleRate*6,C.sampleRate),d=nb.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=(b+.02*(Math.random()*2-1))/1.02;d[i]=b*3}const F=C.sampleRate*.3|0;for(let i=0;i<F;i++)d[i]=d[i]*(i/F)+d[d.length-F+i]*(1-i/F);
  const n=C.createBufferSource();n.buffer=nb;n.loop=true;n.loopEnd=5.7;const f=C.createBiquadFilter();f.type='bandpass';f.frequency.value=520;f.Q.value=.5;const wg=G(.32,bus.amb);n.connect(f);f.connect(wg);n.start();const wl=C.createOscillator();wl.frequency.value=.13;wl.connect(G(.13,wg.gain));wl.start();
  const cb=C.createBuffer(1,C.sampleRate*7,C.sampleRate),q=cb.getChannelData(0);for(let k=0;k<60;k++){const at=Math.random()*(q.length-200)|0,a=.05+Math.random()**4*.4;for(let i=0;i<40;i++)q[at+i]+=a*(Math.random()*2-1)*Math.exp(-i/7)}
  const cs=C.createBufferSource();cs.buffer=cb;cs.loop=true;bus.vinyl=G(0,bus.amb);cs.connect(bus.vinyl);cs.start();
  load().catch(e=>console.warn('音を用意できませんでした',e));next=C.currentTime+.3;timer=setInterval(tick,40);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)C.suspend();else if(!asleep){C.resume()}});
 }
 function play(k,m,t,v,dur,to,rev=.25,pan=0){
  const set=SND[k];if(!C||!set)return;let s=set[0];if(m!=null)for(const x of set)if(Math.abs(x[1]-m)<Math.abs(s[1]-m))s=x;const b=buf[s[0]];if(!b)return;
  t=Math.max(t,C.currentTime);const n=C.createBufferSource();n.buffer=b;if(m!=null)n.playbackRate.value=2**((m-s[1])/12);
  const g=C.createGain();g.gain.setValueAtTime(v,t);if(dur){g.gain.setValueAtTime(v,t+dur);g.gain.exponentialRampToValueAtTime(.0008,t+dur+.6);}
  n.connect(g);let o=g;if(C.createStereoPanner){o=C.createStereoPanner();o.pan.value=pan;g.connect(o)}o.connect(to);if(rev){const r=C.createGain();r.gain.value=rev;o.connect(r);r.connect(to===bus.sfx?bus.rev:bus.revM);n.onended=()=>{o.disconnect();r.disconnect()}}else n.onended=()=>o.disconnect();n.start(t);if(dur)n.stop(t+dur+.7)}
 const drum=(n,t,v,to,pan=0)=>{const b=buf['dr_'+n];if(!b)return;const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.playbackRate.value=1+rnd(.03);g.gain.value=v*(1+rnd(.24));s.connect(g);g.connect(to);const r=C.createGain();r.gain.value=.08;g.connect(r);r.connect(to===bus.sfx?bus.rev:bus.revM);s.onended=()=>{g.disconnect();r.disconnect()};s.start(Math.max(t,C.currentTime))};
 // どの灯りが、どのパートを受け持つか
 const PART={
  lantern(s,b,t,to){const[,v]=CH[b];if(s===0)v.forEach((m,i)=>play('pn',m,t+i*.028+rnd(.008),.42-.04*i+rnd(.05),2.3,to,.3,-.12));if(s===10&&b%2===0){play('pn',v[2]+12,t,.2,1,to,.4,.1);play('pn',v[3]+12,t+.03,.22,1,to,.4,.1)}},
  lampA(s,b,t,to){if(s%2===0)drum(s%4?'shu':'shd',t,s%4?.075:.12,to)},
  cafe(s,b,t,to){const[,v]=CH[b];if(s===6)[v[1]+12,v[3]].forEach((m,i)=>play('pn',m,t+i*.015,.26,.5,to,.3,.18));if(s===13&&b%2)[v[2],v[3]].forEach(m=>play('pn',m+12,t,.17,.35,to,.35,.18))},
  vend(s,b,t,to,c){const[,v]=CH[b];if(b%2&&(s===12||s===14))play('gl',(s===12?v[3]:v[1])+24,t,.1,0,to,.6,.4)},
  guitar(s,b,t,to,c){const i=[0,3,6,8,11,14].indexOf(s);if(i>=0){const v=CH[b][1],k=VOICE[c];play(k,[v[0],v[2],v[3],v[1]+12,v[3],v[2]][i]+SHIFT[k],t+rnd(.012),(k==='gl'?.09:.24)*(i?.8:1)+rnd(.03),0,to,.3,-.35)}},
  cat(s,b,t,to,c){if(b%4===3&&(s===13||s===15)||b%4===1&&s===14){const k=VOICE[c],v=CH[b][1];play(k,v[s===15?3:2]+12+SHIFT[k]*0,t,(k==='gl'?.09:.2),0,to,.55,.35)}},
  tree(s,b,t,to){if(s===0){const[r,v]=CH[b];play('vn',v[3],t,.13,2.9,to,.5,.3);play('vn',v[2]+12,t+.05,.1,2.9,to,.5,-.3);play('ce',r+12,t,.16,2.9,to,.4,0)}},
  bench(s,b,t,to){if(s%4===2)drum('hat',t,.07,to);if(s===15&&b%2)drum('hat',t,.04,to)},
  lampB(s,b,t,to){if(s===0||s===10||(s===7&&b%2))drum('kick',t,s?.32:.46,to)},
  record(s,b,t,to){const r=CH[b][0]-(CH[b][0]>43?12:0);if(s===0)play('bs',r,t+.01,.62,1.1,to,.06);if(s===7)play('bs',r+12,t+.01,.3,.25,to,.06);if(s===10)play('bs',r,t+.01,.46,.6,to,.06);if(s===14&&b%2===0)play('bs',r+7,t+.01,.34,.3,to,.06)},
  lampC(s,b,t,to){if(s===4||s===12)drum('rim',t+.012,.16,to);if(s===12&&b===7)drum('sn',t,.05,to)},
  yatai(s,b,t,to){for(let i=b*2;i<b*2+2;i++)if(CNT[i][0]===s)play('ce',CNT[i][1],t,.2,1.45,to,.4,-.2)},
  clock(s,b,t,to,c){for(const n of MEL)if(n[0]===b&&n[1]===s){const k=VOICE[c];play(k,n[2]+SHIFT[k]*0,t+rnd(.014),(k==='gl'?.17:.4)+(n[2]-76)*.008+rnd(.04),k==='gl'?0:n[3]*.81+.5,to,.42,.05);play('pn',n[2],t+.01,.13,n[3]*.8,to,.4,.05)}}};
 function tick(){if(!C||C.state!=='running')return;if(next<C.currentTime-.2)next=C.currentTime+.05;
  while(next<C.currentTime+.16){const s=step%16,b=(step>>4)%8;const t=next+((s%2?S16*.2:0)+(s%4===2?S16*.12:0))*song.sw;
   if(ready&&!hush){if(s===0&&!layers.lantern){const v=CH[b][1];play('pn',v[b%2?3:0]+12,t,.16,2,bus.music,.6)}
    for(const k in layers)PART[k](s,b,t,layers[k].g,layers[k].c)}
   shown.push([t,step]);step++;next+=S16}}
 return{init,get ready(){return ready},get ctx(){return C},get bus(){return bus},
  volume(...v){vol=v;if(C)setVol()},
  sleep(v){asleep=v;if(!C)return;if(v){bus.master.gain.setTargetAtTime(0,C.currentTime,.3);setTimeout(()=>asleep&&C.suspend(),1600)}else{C.resume();bus.master.gain.setTargetAtTime(1,C.currentTime,.3)}},
  add(id,c){if(!C||!PART[id])return;if(!layers[id]){const g=G(0,bus.music);g.gain.setTargetAtTime(1,C.currentTime+.4,.7);layers[id]={g,c}}else layers[id].c=c;if(id==='record')bus.vinyl.gain.setTargetAtTime(.5,C.currentTime,1)},
  drop(k){const l=layers[k];if(!C||!l)return;delete layers[k];l.g.gain.setTargetAtTime(0,C.currentTime,1.6);setTimeout(()=>l.g.disconnect(),9000)},
  clear(){for(const k in layers){const g=layers[k].g;g.gain.setTargetAtTime(0,C.currentTime,.4);setTimeout(()=>g.disconnect(),4000)}layers={};if(C)bus.vinyl.gain.setTargetAtTime(0,C.currentTime,.5)},
  beat(){if(!C)return 0;while(shown.length>1&&shown[1][0]<=C.currentTime)shown.shift();const a=shown[0];return a&&a[0]<=C.currentTime?(a[1]%16+Math.min(1,(C.currentTime-a[0])/S16))/4:0},
  chord(){return CH[(Math.max(0,step-1)>>4)%8][1]},
  pick(c,n){const v=this.chord(),k=VOICE[c];play(k,v[n%4]+12+(k==='gl'?12:0),0,(k==='gl'?.16:.36)+rnd(.05),0,bus.sfx,.5,rnd(.5))},
  place(c,full){if(!C)return;const v=this.chord(),k=VOICE[c],t0=Math.max(C.currentTime+.02,next-S16);const d=bus.duck.gain;d.cancelScheduledValues(t0);d.setTargetAtTime(.55,t0,.03);d.setTargetAtTime(1,t0+.7,.35);
   const run=full?[v[0],v[1],v[2],v[3],v[1]+12,v[3]+12]:[v[1],v[3],v[2]+12];run.forEach((m,i)=>play(k,m+(k==='gl'?24:12)*(k==='gl'?1:i<1?0:1),t0+i*S16/2,(k==='gl'?.15:.4)*(.75+i*.07),0,bus.sfx,.6,(i/run.length-.4)*.8));if(full)play('pn',CH[(step>>4)%8][0],t0,.4,1.5,bus.sfx,.4)},
  finale(){if(!C)return;const t=C.currentTime+.1;[62,66,69,74,78,81,86,90].forEach((m,i)=>{play('hp',m,t+i*.1,.34,0,bus.sfx,.7,(i-4)*.12);if(i>3)play('gl',m,t+i*.1+.05,.1,0,bus.sfx,.8)});[50,57].forEach(m=>play('ce',m,t,.2,4,bus.sfx,.6));[66,69,74].forEach(m=>play('vn',m,t+.2,.12,4,bus.sfx,.7))},
  tick(){play('pn',88,0,.1,.1,bus.sfx,.3)},
  // 場面が変わるとき
  scene(k){for(const l in layers){const g=layers[l].g;if(C){g.gain.setTargetAtTime(0,C.currentTime,.3);setTimeout(()=>g.disconnect(),3000)}}layers={};hush=false;song=SONGS[k];CH=song.CH;MEL=song.MEL;CNT=song.CNT;S16=60/song.bpm/4;step=0;if(C){next=C.currentTime+.7;bus.vinyl.gain.setTargetAtTime(0,C.currentTime,.5)}},
  hush(){hush=true},
  note(m,v=.5,at=0){if(!C)return;const t=C.currentTime+.02+at;play('gl',m+12,t,.2*v*2,0,bus.sfx,.6);play('pn',m,t,.44*v*2,1.3,bus.sfx,.45)},
  sfx(k,c=0){if(!C)return;const v=this.chord(),n=v[c%4];if(k==='lamp'){play(VOICE[c%6]||'vb',n+12,0,.3,0,bus.sfx,.5);drum('rim',0,.12,bus.sfx)}else if(k==='cell'){play('gl',n+24,0,.1,0,bus.sfx,.4);play('pn',n+12,0,.16,.3,bus.sfx,.3)}else if(k==='off')play('pn',v[0],0,.2,.18,bus.sfx,.2);else if(k==='tick')drum('rim',0,.2,bus.sfx);else if(k==='talk')play('pn',v[c%4]+12,0,.05,.06,bus.sfx,.2);else if(k==='drop'){play('hp',n+12,0,.34,0,bus.sfx,.7);play('gl',n+24,C.currentTime+.09,.07,0,bus.sfx,.8)}else if(k==='mix')[0,1,2,3].forEach(i=>play('hp',v[i]+12,C.currentTime+i*.07,.32,0,bus.sfx,.6))},
  solve(){if(!C)return;const v=this.chord(),t=Math.max(C.currentTime+.05,next-S16);[v[0],v[2],v[1]+12,v[3]+12,v[0]+24].forEach((m,i)=>{play('hp',m,t+i*.09,.36,0,bus.sfx,.6,(i-2)*.2);play('gl',m+12,t+i*.09+.04,.08,0,bus.sfx,.8)});play('ce',v[0],t,.18,2.4,bus.sfx,.5)},
  // ため息。録音ではなく、雑音の高さをゆっくり下げて作る
  sigh(){if(!C)return;const t=C.currentTime+.05,b=C.createBuffer(1,C.sampleRate*4,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=C.createBufferSource();n.buffer=b;const g=C.createGain();for(const[f0,f1,q,a]of[[620,380,3,1],[1500,980,4,.5],[2700,2100,3,.18]]){const f=C.createBiquadFilter();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0*1.15,t);f.frequency.linearRampToValueAtTime(f0*1.25,t+.7);f.frequency.setValueAtTime(f0,t+.95);f.frequency.exponentialRampToValueAtTime(f1,t+2.9);n.connect(f);f.connect(G(a,g))}
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.1,t+.6);g.gain.linearRampToValueAtTime(.004,t+.92);g.gain.linearRampToValueAtTime(.55,t+1.2);g.gain.exponentialRampToValueAtTime(.001,t+3.2);g.connect(bus.sfx);const r=G(.35,bus.rev);g.connect(r);n.start(t);n.stop(t+3.6)}}
})();
