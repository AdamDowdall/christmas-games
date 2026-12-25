// ---------- sound: everything is synthesised here, no audio files ----------
let actx=null;
const SFX=(()=>{
 let out,wet,mus,nz,mode=ls.get('snd',2); // 2 sound and music, 1 sound only, 0 silent
 const ctx=()=>{
  if(!actx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;actx=new A();
   const lim=actx.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.attack.value=.003;lim.release.value=.2;lim.connect(actx.destination);
   out=actx.createGain();out.gain.value=mode?.9:0;out.connect(lim);mus=actx.createGain();mus.gain.value=0;mus.connect(lim);
   // short bright room, made from fading noise
   const n=actx.sampleRate*1.4|0,b=actx.createBuffer(2,n,actx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}
   const cv=actx.createConvolver();cv.buffer=b;wet=actx.createGain();wet.gain.value=.35;wet.connect(cv);cv.connect(out);
   const m=actx.sampleRate*2,q=actx.createBuffer(1,m,actx.sampleRate),d=q.getChannelData(0);for(let i=0;i<m;i++)d[i]=Math.random()*2-1;nz=q}
  if(actx.state!=='running')actx.resume().catch(()=>{});return actx};
 const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
 // one note: frequency, start offset, length, options
 const note=(f,at,d,{ty='triangle',v=.2,a=.005,to=0,rev=.4,bus=null,lp=0,det=0}={})=>{const t=actx.currentTime+at,o=actx.createOscillator(),g=actx.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);if(det)o.detune.value=det;env(g,t,a,v,d);let x=o;if(lp){const l=actx.createBiquadFilter();l.type='lowpass';l.frequency.value=lp;o.connect(l);x=l}x.connect(g);g.connect(bus||out);if(rev&&!bus){const s=actx.createGain();s.gain.value=rev;g.connect(s);s.connect(wet)}o.start(t);o.stop(t+a+d+.05)};
 const hiss=(at,d,{f=2000,to=0,q=1,v=.2,a=.005,ty='bandpass',rev=.2,bus=null}={})=>{const t=actx.currentTime+at,s=actx.createBufferSource(),l=actx.createBiquadFilter(),g=actx.createGain();s.buffer=nz;s.loop=true;l.type=ty;l.Q.value=q;l.frequency.setValueAtTime(f,t);if(to)l.frequency.exponentialRampToValueAtTime(to,t+a+d);env(g,t,a,v,d);s.connect(l);l.connect(g);g.connect(bus||out);if(rev&&!bus){const w=actx.createGain();w.gain.value=rev;g.connect(w);w.connect(wet)}s.start(t,Math.random());s.stop(t+a+d+.05)};
 const bell=(f,at,d=.9,v=.16,bus)=>{note(f,at,d,{ty:'sine',v,bus});note(f*2.76,at,d*.45,{ty:'sine',v:v*.35,bus});note(f*5.4,at,d*.2,{ty:'sine',v:v*.18,bus})};
 const brass=(fs,at,d,v=.09)=>fs.forEach(f=>[-7,7].forEach(det=>note(f,at,d,{ty:'sawtooth',v,a:.03,lp:2400,det})));
 const jingle=(at,v=.05,bus)=>[6200,7400,8900].forEach((f,i)=>hiss(at+i*.006,.09,{f,q:18,v:v*2.4,rev:.15,bus}));
 const kick=(at,v=.5,bus)=>note(140,at,.16,{ty:'sine',v,to:42,rev:0,bus});
 const M={C3:130.8,D3:146.8,E3:164.8,F3:174.6,G3:196,A3:220,B3:246.9,C4:261.6,D4:293.7,E4:329.6,F4:349.2,G4:392,A4:440,B4:493.9,C5:523.3,D5:587.3,E5:659.3,F5:698.5,G5:784,A5:880,B5:987.8,C6:1046.5,E6:1318.5,G6:1568};
 const L={
  tap(){note(520,0,.06,{ty:'sine',v:.16,to:760,rev:.1})},
  pop(){note(300,0,.1,{ty:'sine',v:.3,to:900,rev:.2})},
  open(){hiss(0,.28,{f:400,to:3200,q:.8,v:.16,a:.05});bell(M.E5,.08,.5,.1);bell(M.B5,.15,.7,.1)},
  back(){note(620,0,.12,{ty:'sine',v:.14,to:330,rev:.1})},
  whoosh(){hiss(0,.32,{f:300,to:4200,q:.7,v:.8,a:.12});jingle(.2,.04)},
  deal(i=0){hiss(0,.05,{f:2600,q:1.2,v:.2,rev:.1});note(M.C4*[1,1.125,1.25,1.5][i%4],0,.12,{ty:'triangle',v:.16})},
  lock(){kick(0,.3);note(M.G4,.02,.1,{v:.18});note(M.D5,.09,.16,{v:.18})},
  buzz(){[0,7,12].forEach(s=>note(196*2**(s/12),0,.42,{ty:'sawtooth',v:.12,lp:2600}));note(98,0,.45,{ty:'square',v:.12,lp:900});hiss(0,.08,{f:3000,v:.25})},
  // players' own buzzers
  bz0(){L.buzz()},
  bz1(){note(150,0,.5,{ty:'sine',v:.4,to:620});for(let i=0;i<5;i++)note(300+i*70,.12+i*.08,.07,{ty:'triangle',v:.2,to:200+i*60})},
  bz2(){[0,.24].forEach(t=>{note(430,t,.17,{ty:'sawtooth',v:.32,to:250,lp:1700});note(860,t,.12,{ty:'square',v:.08,to:480,lp:2200})})},
  bz3(){for(let i=0;i<7;i++)jingle(i*.09,i%2?.09:.17);bell(M.G5,0,.6,.14);bell(M.C6,.27,.7,.14)},
  bz4(){bell(M.E5,0,.9,.3);bell(M.C5,.34,1.1,.3)},
  bz5(){[0,.13,.26].forEach(t=>note(1900,t,.12,{ty:'sawtooth',v:.2,to:180,lp:4200}))},
  bz6(){for(let i=0;i<16;i++)note(95+Math.sin(i)*22-i*1.5,i*.034,.03,{ty:'sawtooth',v:.4,lp:900,rev:.05});hiss(0,.5,{f:500,q:.8,v:.2})},
  bz7(){[311,294,277].forEach((f,i)=>brass([f],i*.2,.17,.14));brass([262],.6,.6,.14)},
  right(){[M.C5,M.E5,M.G5,M.C6].forEach((f,i)=>bell(f,i*.075,.9,.17));brass([M.C4,M.E4,M.G4],.26,.45,.05);jingle(.3,.06);jingle(.42,.05)},
  wrong(){[[233,.0],[196,.2]].forEach(([f,t])=>[-12,12].forEach(d=>note(f,t,t?.55:.17,{ty:'sawtooth',v:.15,to:t?f*.82:0,lp:1300,det:d})));kick(.2,.4)},
  tick(hot){note(hot?1250:900,0,.035,{ty:'square',v:.16,rev:.1});if(hot)kick(0,.5)},
  gong(){[110,164,233,311].forEach((f,i)=>note(f,0,1.6-i*.25,{ty:'sine',v:.2-i*.03,a:.01}));hiss(0,.7,{f:900,q:.5,v:.12})},
  peel(){hiss(0,.24,{f:900,to:5200,q:1.4,v:.3,a:.04});note(420,.12,.12,{ty:'sine',v:.2,to:880})},
  drum(d=1){const n=Math.floor(d*26);for(let i=0;i<n;i++)hiss(i*d/n,.05,{f:220+Math.random()*60,q:.8,v:.12+.3*i/n,ty:'lowpass',rev:.1});hiss(d,.5,{f:7000,q:.4,v:.18,ty:'highpass'});kick(d,.5)},
  suspense(){[0,.28,.52].forEach((t,i)=>{kick(t,.4);note(M.A3*2**(i/12),t,.2,{ty:'triangle',v:.16})})},
  near(){bell(M.A4,0,.5,.16);bell(M.D5,.14,.8,.16)},
  score(i=0){bell(M.C5*2**([0,2,4,7,9,12][i%6]/12),0,.35,.18)},
  join(){note(M.G4,0,.1,{v:.2});note(M.C5,.08,.1,{v:.2});bell(M.E5,.16,.6,.16);jingle(.2,.05)},
  title(){brass([M.C3,M.G3,M.C4],0,.2,.1);brass([M.F3,M.C4,M.F4],.2,.2,.1);brass([M.G3,M.D4,M.G4,M.B4],.4,.22,.09);brass([M.C4,M.E4,M.G4,M.C5],.64,.9,.1);kick(0);kick(.2);kick(.4);kick(.64,.7);hiss(.64,.8,{f:7000,ty:'highpass',v:.14});for(let i=0;i<5;i++)jingle(.64+i*.12,.05)},
  win(){L.title();setTimeout(()=>mode&&ctx()&&(brass([M.F4,M.A4,M.C5],0,.25,.08),brass([M.G4,M.B4,M.D5],.27,.25,.08),brass([M.C4,M.G4,M.C5,M.E5],.55,1.5,.09),[M.C5,M.E5,M.G5,M.C6,M.E6,M.G6].forEach((f,i)=>bell(f,.55+i*.07,1.2,.1))),1050);L.cheer(3.4,.3)},
  cheer(d=1.8,at=0){for(let i=0;i<d*34;i++){const t=at+Math.random()*d;hiss(t,.03+Math.random()*.03,{f:900+Math.random()*1700,q:1.6,v:.5*(1-(t-at)/d*.8),rev:.5})}hiss(at,d,{f:1100,q:.6,v:.2,a:.2});[0,.25].forEach(t=>note(700,at+t+.3,.35,{ty:'sine',v:.03,to:1500}))},
  aww(){[M.A3,M.C4,M.F3*2].forEach(f=>note(f,0,.7,{ty:'sawtooth',v:.11,a:.12,to:f*.75,lp:800}))},
  click(){hiss(0,.018,{f:2600,q:2,v:.34,rev:.05});note(1500,0,.02,{ty:'square',v:.05,rev:0})},
  hoof(){note(190+Math.random()*60,0,.045,{ty:'sine',v:.16,to:90,rev:.05});hiss(0,.02,{f:700,v:.08,rev:0})},
  bang(){hiss(0,1.1,{f:900,to:60,q:.4,v:.5,ty:'lowpass'});note(110,0,.9,{ty:'sawtooth',v:.22,to:28,lp:500});kick(0,.55);hiss(.02,.3,{f:5000,ty:'highpass',v:.25})},
  firework(){note(500,0,.45,{ty:'sine',v:.1,to:1900});hiss(.5,.5,{f:1500,to:200,q:.5,v:.75,ty:'lowpass'});for(let i=0;i<9;i++)hiss(.62+Math.random()*.5,.02,{f:5000+Math.random()*3000,v:.12})}
 };
 // ---- music: sixteen-step loops, scheduled just ahead of time ----
 const hz=n=>440*2**((n-69)/12);
 const SONG={
  lobby:{bpm:116,sw:.16,v:.85,ch:[[48,64,67,71],[45,60,64,67],[50,65,69,72],[43,59,65,69]],mel:[76,,79,,81,79,,76,,,74,,76,,,,72,,76,,74,72,,69,,,67,,69,,,,74,,77,,81,77,,74,,,77,,76,,74,,71,,74,,79,,77,,74,,71,,67,,,,],
   step(s,b,t,bus){const c=this.ch[b%4];if(s%4===0)note(hz(c[0]-12+[0,7,12,7][s/4]),t,.24,{ty:'triangle',v:.34,bus,lp:700});if(s===4||s===12){hiss(t,.05,{f:5500,q:.8,v:.09,bus})}if(s%2===0)jingle(t,s%4?.018:.032,bus);if(s===3||s===6||s===11||s===14)c.slice(1).forEach(n=>note(hz(n),t,.13,{ty:'triangle',v:.055,bus}));const m=this.mel[(b%4)*16+s];if(m&&b%8>3)bell(hz(m),t,.45,.075,bus)}},
  think:{bpm:112,sw:0,v:.85,ch:[[45,57,60,64],[45,57,60,65],[45,57,62,65],[44,56,59,64]],
   step(s,b,t,bus){const c=this.ch[b%4];if(s%2===0)note(hz(c[0]-12),t,.12,{ty:'sawtooth',v:s%8?.12:.2,lp:420,bus});if(s%4===0)kick(t,.3,bus);if(s%4===2)hiss(t,.025,{f:8000,q:.8,v:.05,bus});const a=[1,2,3,2,1,3,2,3][s>>1];if(s%2===0)note(hz(c[a]+12),t+.02,.11,{ty:'triangle',v:.06,bus});if(s===0&&b%2===0)bell(hz(c[3]+24),t,.9,.03,bus)}},
  race:{bpm:158,sw:0,v:.8,ch:[[48,60,64,67],[48,60,64,67],[53,60,65,69],[55,59,62,67]],
   step(s,b,t,bus){const c=this.ch[b%4];if(s%4!==1)note(hz(c[0]-12+(s%8>3?7:0)),t,.07,{ty:'sawtooth',v:.16,lp:700,bus});if(s%4===0)kick(t,.36,bus);if(s%4===2)hiss(t,.05,{f:3000,v:.13,bus});const m=[3,3,3,,3,2,3,,3,3,3,,1,2,3,][s];if(m)note(hz(c[m]+12),t,.09,{ty:'square',v:.045,lp:2600,bus});if(s%2===0)jingle(t,.02,bus)}}
 };
 let cur='',tm=0,nx=0,st=0;
 const pump=()=>{if(!cur||!actx||actx.state!=='running')return;const s=SONG[cur],d=60/s.bpm/4;if(nx<actx.currentTime-.3)nx=actx.currentTime+.05;while(nx<actx.currentTime+.18){const k=st%16;s.step(k,st>>4,Math.max(0,nx-actx.currentTime+(k%2?d*s.sw:0)),mus);nx+=d;st++}};
 const music=n=>{n=mode===2?n:'';if(n===cur)return;const was=cur;cur=n;if(!ctx())return;const t=actx.currentTime;mus.gain.cancelScheduledValues(t);if(!n){mus.gain.setTargetAtTime(0,t,.12);clearInterval(tm);tm=0;return}
  mus.gain.setTargetAtTime(SONG[n].v,t,was?.05:.25);st=0;nx=t+.08;if(!tm)tm=setInterval(pump,45)};
 const wakeUp=()=>{if(actx&&actx.state!=='running'&&!document.hidden)actx.resume().catch(()=>{})};
 addEventListener('pointerdown',wakeUp,{passive:true});document.addEventListener('visibilitychange',()=>{if(!actx)return;if(document.hidden)actx.suspend().catch(()=>{});else wakeUp()});
 let want='';
 return {play(n,...a){if(!mode)return;try{if(ctx()&&L[n])L[n](...a)}catch(e){}},
  song:SONG,add(f){Object.assign(L,f({note,hiss,bell,brass,jingle,kick,M,L,hz,SONG}))},
  music(n){want=n;try{music(n)}catch(e){}},ready:()=>{try{return ctx()}catch(e){return null}},bus:()=>out,
  get mode(){return mode},cycle(){mode=(mode+2)%3;ls.set('snd',mode);if(actx)out.gain.setTargetAtTime(mode?.9:0,actx.currentTime,.02);const w=want;music('');if(mode===2)music(w);if(mode)L.tap&&ctx()&&L.tap()}};
})();
const beep=(f,d,ty)=>{if(!SFX.mode)return;const c=SFX.ready();if(!c)return;try{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type=ty||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(ty==='square'||ty==='sawtooth'?.09:.2,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.03,d));o.connect(g);g.connect(SFX.bus());o.start(t);o.stop(t+d+.05)}catch(e){}};
const bell=up=>SFX.play(up?'right':'gong');
