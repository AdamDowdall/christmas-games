// ---------- state ----------
const ls={get(k,d){try{const v=localStorage.getItem('xg_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('xg_'+k,JSON.stringify(v))}catch(e){}}};
const S={adult:ls.get('adult',false),teams:ls.get('teams',[{n:'Team Tinsel',s:0},{n:'Team Sprout',s:0}]),turn:ls.get('turn',0),sel:ls.get('sel',{}),secs:ls.get('secs',{}),names:ls.get('names','Mum\nDad\nGran\nAlfie\nPoppy\nUncle Rob'),seen:null};
// what has already come up, newest last, so tomorrow night starts with fresh questions
{let n=0;const o={};ls.get('seen',[]).forEach(x=>o[x]=++n);S.seen=new Proxy(o,{set(t,x){delete t[x];t[x]=++n;return true}})}
let seenT=0;const save=()=>{clearTimeout(seenT);seenT=setTimeout(()=>ls.set('seen',Object.keys(S.seen).slice(-2500)),400);ls.set('teams',S.teams);ls.set('turn',S.turn);ls.set('sel',S.sel);ls.set('secs',S.secs);ls.set('names',S.names);ls.set('adult',S.adult)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const app=document.getElementById('app'),stage=document.getElementById('stage'),modal=document.getElementById('modal'),back=document.getElementById('back'),adultBtn=document.getElementById('adultBtn');
const packsOK=()=>PACKS.filter(p=>p.k!=='adult'||S.adult);
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
let lock=null;const wake=async on=>{try{if(on&&navigator.wakeLock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}else if(lock){lock.release();lock=null}}catch(e){}};
document.addEventListener('pointerup',()=>{if((RM||PJ)&&!lock)wake(true)});
let tick=null;const stopTick=()=>{clearInterval(tick);tick=null};
const fmt=s=>{s=Math.max(0,Math.ceil(s));return s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):String(s)};
const draw=w=>{const seen=S.seen;return shuf(w).sort((a,b)=>(seen[a]||0)-(seen[b]||0))};

// ---------- views ----------
const SCENE=(()=>{const pine=(x,y,s,f,g)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-60Q8-42 20-34 13-33 11-34 18-20 30-12 21-11 18-13 26 2 40 10 20 17 0 17T-40 10Q-26 2-18-13-21-11-30-12-18-20-11-34-13-33-20-34-8-42 0-60z" fill="${f}"/><path d="M0-60Q8-42 20-34 13-33 11-34 18-20 30-12 21-11 18-13 26 2 40 10 20 17 0 17z" fill="${g}"/></g>`;
 const st=[[24,30],[62,74],[96,22],[140,58],[176,18],[214,46],[262,24],[300,70],[338,20],[374,52],[44,112],[120,104],[236,98],[352,108]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1:1.7}" class="tw" style="animation-delay:${-i*.6}s"/>`).join('');
 return `<svg class="scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="#071a33"/><stop offset=".62" stop-color="#12506a"/><stop offset="1" stop-color="#2f8d8c"/></linearGradient><linearGradient id="au" x2="0" y2="1"><stop stop-color="#4fe0a0" stop-opacity="0"/><stop offset=".7" stop-color="#4fe0a0" stop-opacity=".42"/><stop offset="1" stop-color="#7ff0d0" stop-opacity="0"/></linearGradient><linearGradient id="sn" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#cfe4ee"/></linearGradient></defs>
 <path d="M-20-200h440v500h-440z" fill="url(#sk)"/><g fill="#fff">${st}</g>
 <path class="a1" d="M-60 60Q40-10 130 50T320 30T480 60V150Q400 100 300 140T120 130T-60 160z" fill="url(#au)"/><path class="a2" d="M-60 30Q60 90 160 30T360 60T480 20V100Q380 150 280 90T80 120T-60 90z" fill="url(#au)"/>
 <circle cx="362" cy="150" r="16" fill="#fff4cf"/><circle cx="357" cy="146" r="2.500" fill="#ecdca6"/><circle cx="367" cy="155" r="4" fill="#ecdca6"/>
 <g class="slay" fill="#061426"><path d="M4 12q0 9 10 9h17q8 0 8-10h-6q0 4-4 4H16q-5 0-5-7H4z"/><circle cx="22" cy="7" r="4.500"/><path d="M39 13l22-3" stroke="#061426" stroke-width="1"/>${[60,80].map(x=>`<path d="M${x} 9h11l4-5 5 1-3 4-3 5 3 6-5-4H${x+4}l-6 5 3-7z"/>`).join('')}<circle cx="87" cy="6" r="1.600" fill="#ff4b4b"/></g>
 <path d="M-20 196Q50 150 120 186T260 172T420 190V300H-20z" fill="#2b7486"/><path d="M-20 214Q80 184 170 210T420 200V300H-20z" fill="#8cc3cf"/>
 ${pine(36,214,.62,'#175c53','#0f4540')}${pine(72,212,.45,'#175c53','#0f4540')}${pine(150,212,.5,'#175c53','#0f4540')}${pine(374,208,.7,'#175c53','#0f4540')}${pine(338,206,.5,'#175c53','#0f4540')}
 <path d="M-20 236Q90 206 210 234T420 226V300H-20z" fill="url(#sn)"/>
 <path d="M206 186h104v62H206z" fill="#8a3b33"/><path d="M310 186h12v58l-12 4z" fill="#64261f"/><path d="M282 140h16v28h-16z" fill="#64261f"/><path d="M279 136h22v8h-22z" fill="#fff"/><g fill="#dcebf0" class="smk"><circle cx="291" cy="126" r="5"/><circle cx="296" cy="114" r="7"/><circle cx="290" cy="100" r="9"/></g>
 <path d="M194 190L258 142 330 190z" fill="#4a1c1a"/><path d="M190 192L258 138 334 192Q322 200 312 192 300 202 288 193 274 203 260 194 246 203 232 193 218 202 206 194 196 200 190 192z" fill="#fff"/>
 <path d="M216 200h50v32h-50z" fill="#ffd36b"/><g class="tele"><path d="M233 206h18v11h-18z" fill="#dff8ff"/></g><path d="M240 217h4v4h-4z" fill="#3a2230"/><g fill="#3a2230"><circle cx="223" cy="220" r="4"/><path d="M216 232q0-9 7-9t7 9z"/><circle cx="260" cy="219" r="4"/><path d="M253 232q0-10 7-10 6 0 6 6v4z"/><circle cx="241" cy="225" r="3"/><path d="M235 232q0-5 6-5t6 5z"/></g><path d="M216 200h50v32h-50zM241 200v5" fill="none" stroke="#fff8ee" stroke-width="3"/>
 <path d="M278 206q0-9 9-9t9 9v42h-18z" fill="#1c7f46"/><circle cx="287" cy="211" r="5" fill="none" stroke="#d8f0a0" stroke-width="2.500"/><circle cx="292" cy="228" r="1.500" fill="#ffd36b"/>
 <g class="fl">${[...Array(11)].map((_,i)=>`<circle cx="${200+i*12}" cy="${193+(i%2?5:1)}" r="2.200" fill="${['#ff5a5f','#ffd257','#62c8ff','#4fe08a'][i%4]}" style="animation-delay:${-i*.3}s"/>`).join('')}</g>
 <g><circle cx="152" cy="236" r="17" fill="#fff"/><path d="M152 219a17 17 0 0 1 0 34 24 24 0 0 0 0-34z" fill="#c4dbe6"/><circle cx="152" cy="211" r="11" fill="#fff"/><path d="M152 200a11 11 0 0 1 0 22 16 16 0 0 0 0-22z" fill="#c4dbe6"/><path d="M142 219q10 6 20 0l1 4q-11 6-22 0zM156 222l5 14-6 1-3-13z" fill="#e2383f"/><path d="M142 202h20v3h-20zM145 188h14v14h-14z" fill="#1d2a3a"/><circle cx="148" cy="209" r="1.400"/><circle cx="156" cy="209" r="1.400"/><path d="M152 212l-11 3 11 1z" fill="#f08a3c"/></g>
 ${pine(96,250,1,'#1f7f5c','#125a45')}${pine(364,250,1.15,'#1f7f5c','#125a45')}
 <path d="M-20 262Q70 240 190 262T420 252V320H-20z" fill="#fff"/><path d="M-20 280Q120 262 240 280T420 274V320H-20z" fill="#dcecf3"/></svg>`})();
const sndIc=()=>{const m=SFX.mode;return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor"/>${m===0?'<path d="M16 9l5 6M21 9l-5 6"/>':m===1?'<path d="M15.500 9.500q2 2.500 0 5"/>':'<path d="M15.500 9.500q2 2.500 0 5M18.500 7q4 5 0 10"/>'}</svg>`};
const SNDL=['Silent','Sound effects only','Sound and music'];
const sndBtn=()=>`<button class="snd ghost" data-snd aria-label="Sound: ${SNDL[SFX.mode]}">${sndIc()}</button>`;
const toast=t=>{let e=document.getElementById('toast');if(e)e.remove();e=document.createElement('div');e.id='toast';e.setAttribute('role','status');e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),1700)};
const enter=()=>{if(!CALM.matches)app.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.8,.2,1)'})};
let CUR='';let FIL=ls.get('fil','all');if(!['all','one','multi','tv'].includes(FIL))FIL='all';
const tile=(g,i=0)=>`<button style="--i:${Math.min(i,9)}" class="tile c-${g.c} ${g.id==='night'||g.id==='room'?'wide':''}" data-go="${g.id}"><span class="ti">${ICON[g.ic]}</span><b>${g.name}</b><small>${g.d}</small>${g.po?'<em>Secret screen</em>':''}</button>`;
function heroL(t,n){return t.split(' ').map(w=>`<em>${[...w].map(c=>`<i style="--i:${n++}">${c}</i>`).join('')}</em>`).join(' ')}
function startRow(){return `<h3 class="sec">Start here</h3><div class="srow">${[['data-r="phx" data-v="room"','a_w','c-blue','The quiz show','Everyone plays, 10 to 15 minutes'],['data-go="fh"','','c-red','Forehead Frenzy','One phone, a minute a go'],['data-r="phx" data-v="p_brain"','','c-gold','Same Brain','All ages, about 5 minutes'],['data-r="phx" data-v="p_point"','','c-green','Point the Finger','Big laughs, about 5 minutes']].map(([d,ic,c,n,s])=>{const v=(d.match(/data-v="(\w+)"/)||[])[1];return `<button ${d} class="tile ${c}"><span class="ti">${ICON[v?PI(v).ic:G('fh').ic]}</span><span class="tx"><b>${n}</b><small>${s}</small></span></button>`}).join('')}</div>`}
function home(){
 stopTick();tvStop();TV=null;back.hidden=true;stage.innerHTML='';
 const secs=FIL==='multi'?[]:SECTIONS.filter(([k])=>FIL==='tv'?k==='tv':FIL==='one'?k!=='tv'&&k!=='net':true),twin=['p_elf','p_sketch','p_point'];
 app.innerHTML=`<section class="hero">${SCENE}<div class="htx"><h2 class="go" aria-label="Let the games begin!"><span aria-hidden="true">${heroL('Let the',0)}</span> <span aria-hidden="true">${heroL('games begin!',7)}</span>${[[3,18],[95,8],[88,62],[10,88],[52,-8]].map(([x,y],i)=>`<b class="tw" style="left:${x}%;top:${y}%;--i:${i}"></b>`).join('')}</h2></div></section>
 ${backIn()}<div class="cta"><button class="pri wide9" data-r="hostp">${ICON.phones}<span>Play together on your phones<small>One QR code, every game</small></span></button><button class="gold" data-r="joinv">Join a game</button><button class="cream" data-act="surprise">Surprise me</button></div><p class="tlk"><button class="ghost" data-act="tvHelp">${ICON.tv}<span>Put it on the telly</span></button></p>
 ${S.teams.some(t=>t.s)?`<button class="board" data-act="toTools" aria-label="Scoreboard">${S.teams.slice().sort((a,b)=>b.s-a.s).map(t=>`<span>${esc(t.n)}<b>${t.s}</b></span>`).join('')}</button>`:''}
 <div class="seg" role="group" aria-label="Show">${[['all','All'],['multi','Everyone\'s phones'],['one','One phone'],['tv','Telly']].map(([k,n])=>`<button data-fil="${k}" aria-pressed="${FIL===k}">${n}</button>`).join('')}</div>
 ${FIL==='all'?startRow():''}${FIL==='multi'?GSEC.map(([t,l])=>`<h3 class="sec">${t}</h3><div class="grid">${l.map(mTile).join('')}</div>`).join(''):''}${secs.map(([k,n])=>`<h3 class="sec">${n}</h3><div class="grid">${GAMES.filter(g=>g.sec===k&&!twin.includes(g.id)).map((g,i)=>tile(g,i)).join('')}</div>`).join('')}
 <p class="mode">${S.adult?'Grown-ups mode is on: cheeky packs, forfeits and questions are mixed in.':'Family mode. Tap Grown-ups at the top for cheeky 18+ extras.'}</p>`;
 route.set('');
 window.scrollTo(0,0);SFX.music('');if(home.on)enter();home.on=1;
}
const G=id=>GAMES.find(g=>g.id===id);
const route={set(h){try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch(e){}},go(){const h=location.hash.slice(1),g=GAMES.find(x=>x.h===h);if(/^join(-|$)/.test(h))joinView(h.slice(5).toUpperCase().replace(/[^A-Z]/g,'').slice(0,5));else if(h==='tv')tvHelp();else if(h==='host')hostView();else if(PMORE['p_'+h])roomSetup('p_'+h);else if(g)setup(g.id);else home()}};
addEventListener('hashchange',()=>{roomClose();leave();stopTick();tvStop();TV=null;stage.innerHTML='';route.go()});
function chipsFor(g){
 const list=packsOK();
 let sel=S.sel[g.id]||g.packs||[];sel=sel.filter(id=>list.some(p=>p.id===id));if(!sel.length)sel=[list[0].id];S.sel[g.id]=sel;
 const chip=p=>`<button class="chip ${p.k==='adult'?'adult':''}" data-pack="${p.id}" aria-pressed="${sel.includes(p.id)}">${p.n}${p.k==='adult'?' 18+':''}</button>`;
 return `<div class="chips quick"><button data-pset="all">Everything</button><button data-pset="any">No Christmas</button><button data-pset="xmas">Christmas only</button></div><div id="packs"><div class="chips">${list.filter(p=>!p.x).map(chip).join('')}</div><p class="note lab">Christmas</p><div class="chips">${list.filter(p=>p.x).map(chip).join('')}</div></div>`;
}
const teamLine=()=>S.teams.length?`<div class="panel turn">Up next: <strong>${esc(S.teams[S.turn%S.teams.length].n)}</strong><button class="ghost" data-act="nextTeam">Skip to next team</button></div>`:'';
function setup(id){setup0(id);if(ONPH[id]){const b=app.querySelector('.big');if(b){const s=[...app.querySelectorAll('button.start')].find(x=>x.dataset.act||x.dataset.tvgo),go=s&&/^Start|^Pick a letter/.test(s.textContent.trim());b.insertAdjacentHTML('afterend',`<div class="way2 ${go?'':'way1'}">${go?`<button class="pri" data-r="solo">${ICON.fh}<span>${s.dataset.tvgo?'Play on this screen':'Play on this phone'}</span></button>`:''}<button class="gold onph" data-r="ph" data-v="${id}">${ICON.phones}<span>Everyone on their own phone</span></button></div>`)}}}
function setup0(id){
 const g=G(id);if(CUR!==id||back.hidden)setTimeout(enter,0);CUR=id;SFX.music('');back.hidden=false;stopTick();roomClose();leave();tvStop();TV=null;stage.innerHTML='';
 route.set(g.h);
 if(g.type==='tv')return id==='room'||PG[id]?roomSetup(id):tvSetup(id);
 if(g.type==='tools')return tools();
 if(g.type==='deck')return deckStart(id);
 if(g.type==='pud')return pudSetup();
 if(g.type==='five')return fiveSetup();
 if(g.type==='quiz')return quizSetup();
 if(g.type==='wyr')return wyrStart();
 const secs=S.secs[g.id]||g.secs;
 app.innerHTML=`<div class="big">${g.name}</div>${g.po?'<p class="tvline po"><b>Phone only.</b><span>It shows a secret word, so stop mirroring to the telly first.</span></p>':''}<ol class="how">${g.how.map(h=>`<li>${h}</li>`).join('')}</ol>
 ${g.type==='odd'?oddOpts():''}
 ${g.bans?mixRow()+`<p class="note">${mixOf(BAN_G,BAN).length} cards${S.adult?` plus ${BAN_A.length} cheeky ones`:''}.</p>`:`<h3>Word packs</h3>${chipsFor(g)}`}
 ${g.fh?`<h3>Scoring</h3><div class="chips"><button class="chip" data-act="tiltT" aria-pressed="${ls.get('tilt',true)}">Tilt to score</button></div><p class="note">Tilt the phone down for got it, up to pass. Works in the Xmas Games app and Safari. Turn it off to get Pass and Got it buttons instead.</p>`:''}
 ${g.type==='round'?`<h3>Timer</h3><div class="chips" id="secs">${[30,45,60,90].map(s=>`<button class="chip" data-secs="${s}" aria-pressed="${s===secs}">${s} seconds</button>`).join('')}</div>`:''}
 ${g.team?teamLine():''}
 <button class="pri start" data-act="${g.type==='odd'?'oddGo':'go'}" data-g="${g.id}">Start</button>`;
 window.scrollTo(0,0);
}
// ---------- round games ----------
let R=null;
function deckFor(g){
 if(g.bans){const m=mixOf(BAN_G,BAN);return draw(S.adult?m.concat(BAN_A):m)}
 const w=[].concat(...packsOK().filter(p=>S.sel[g.id].includes(p.id)).map(p=>p.w));return draw([...new Set(w)]);
}
// ---------- tilt to score ----------
const T2={ok:false,asked:false,on:false,armed:false,last:0};
function tiltAsk(){
 try{const D=window.DeviceOrientationEvent;if(!D)return;
  if(typeof D.requestPermission==='function'){if(T2.ok)return;D.requestPermission().then(r=>{T2.ok=r==='granted'}).catch(()=>{T2.ok=false})}
  else T2.ok=true}catch(e){T2.ok=false}
}
const landscape=()=>{try{const a=screen.orientation?screen.orientation.angle:window.orientation;if(typeof a==='number')return Math.abs(a)===90||a===270}catch(e){}return innerWidth>innerHeight};
// true once the phone has really sent motion readings, not just allowed them
const tiltOn=()=>!!(T2.ok&&T2.seen&&ls.get('tilt',true));
addEventListener('deviceorientation',e=>{
 if(e.beta!=null&&e.gamma!=null)T2.seen=true;
 if(tiltOn()&&fhMine()){if(!landscape())return;const g=Math.abs(e.gamma);if(g>70){T2.armed=true;return}
  if(T2.armed&&g<45&&Date.now()-T2.last>600&&fhTilt(Math.abs(e.beta)>90?1:0)){T2.armed=false;T2.last=Date.now()}return}
 if(!T2.ok||!ls.get('tilt',true)||!R||!R.g.fh||!R.end||Date.now()>R.end||!document.getElementById('st'))return;
 const b=e.beta,g=e.gamma;if(b==null||g==null||!landscape())return;
 const ag=Math.abs(g);
 if(ag>70){T2.armed=true;return}
 if(T2.armed&&ag<45&&Date.now()-T2.last>600){T2.armed=false;T2.last=Date.now();mark(Math.abs(b)>90?1:0)}
});
function go(id,fs){
 const g=G(id);const secs=S.secs[g.id]||g.secs;
 R={g,deck:deckFor(g),i:0,log:[],secs,team:g.team&&S.teams.length?S.turn%S.teams.length:-1};
 T2.on=false;if(g.fh&&ls.get('tilt',true))tiltAsk();
 if(g.fh&&fs){try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}}
 wake(true);
 let n=g.fh?5:3;
 const who=R.team>=0?esc(S.teams[R.team].n)+', ':'';
 const cd=()=>{stage.innerHTML=`<div class="stage"><div class="card"><p class="hint">${g.fh?'Turn the phone sideways and hold it on your forehead, screen facing out.':who+'get ready…'}</p><div class="cd">${n}</div><p class="hint">${g.fh?(T2.ok&&ls.get('tilt',true)?'Tilt down: got it. Tilt up: pass.':'Use the Pass and Got it buttons.'):'Describer only: no peeking, guessers!'}</p></div><button class="ghost" data-act="toHome">Cancel</button></div>`;beep(520,.15)};
 cd();stopTick();
 tick=setInterval(()=>{n--;if(n>0)cd();else{stopTick();bell(true);R.end=Date.now()+secs*1000;T2.armed=false;play();tick=setInterval(timer,200)}},1000);
}
function cur(){if(R.i>=R.deck.length){R.deck=R.deck.concat(deckFor(R.g));}return R.deck[R.i]}
function play(){
 const w=cur(),g=R.g,left=(R.end-Date.now())/1000;
 let word=w,bans='';
 if(g.bans){const [a,b]=w.split('>');word=a;bans=`<ul class="bans"><li class="lab">Don't say</li>${b.split(',').map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`}
 if(g.fh){
  const tl=T2.ok&&ls.get('tilt',true);
  stage.innerHTML=`<div class="stage fh2" id="st"><div class="clock" id="clk">${fmt(left)}</div><button class="quit" data-act="endRound">End</button>
  <div class="word fhw">${esc(word)}</div><p class="hint">${tl?'Tilt down: got it · Tilt up: pass':'Tilt is off or blocked here, so use the buttons'}</p>
  ${tl?'':'<div class="mini"><button class="ghost" data-act="pass">Pass</button><button class="okb" data-act="got">Got it</button></div>'}
  <div class="cane"><div id="cane" style="width:${left/R.secs*100}%"></div></div></div>`;
 }else{
  const tm=R.team>=0?`<span>${esc(S.teams[R.team].n)}</span>`:`<span>${g.name}</span>`;
  stage.innerHTML=`<div class="stage" id="st"><div class="bar">${tm}<div class="clock" id="clk">${fmt(left)}</div><button class="ghost" data-act="endRound">End</button></div><div class="cane"><div id="cane" style="width:${left/R.secs*100}%"></div></div>
  <div class="card"><div class="word">${esc(word)}</div>${bans}</div>
  <div class="acts"><button class="ghost" data-act="pass">Pass</button>${g.bans?'<button class="pri" data-act="buzz">Buzz!</button>':''}<button class="okb" data-act="got">Got it</button></div></div>`;
 }
 fitWord();
}
// shrink the word until it fits its screen: no cut-off words or lines, whatever the phone or orientation
function fitWord(){
 const st=document.getElementById('st'),w=st&&st.querySelector('.word');if(!w)return;
 const fh=st.classList.contains('fh2'),card=st.querySelector('.card');
 const W=(fh?st.clientWidth-32:card.clientWidth-20),H=fh?st.clientHeight-130:0;
 w.style.maxWidth=W+'px';
 let f=Math.min(fh?130:84,Math.floor(st.clientHeight*(fh?.32:.2)));
 const fits=()=>w.scrollWidth<=w.clientWidth+1&&(fh?w.offsetHeight<=H:card.scrollHeight<=card.clientHeight+1);
 do{w.style.fontSize=f+'px';f-=2}while(f>=20&&!fits());
}
addEventListener('resize',()=>{if(R&&document.getElementById('st'))fitWord()});
window.__show=x=>{if(R){R.deck[R.i]=x;play()}};
function timer(){
 const left=(R.end-Date.now())/1000,c=document.getElementById('clk'),cn=document.getElementById('cane');if(cn)cn.style.width=Math.max(0,left/R.secs*100)+'%';
 if(c){c.textContent=fmt(left);c.classList.toggle('low',left<=10)}
 if(left<=5&&left>0&&Math.abs(left-Math.round(left))<.11)beep(660,.08,'square');
 if(left<=0){stopTick();bell(false);buzz([200,100,200]);results()}
}
function mark(v){
 if(!R||R.fb)return;const w=cur();S.seen[w]=1;R.log.push({w,v});R.i++;
 if(v>0){bell(true);buzz(40)}else beep(v<0?160:330,.15,v<0?'square':'sine');
 if(R.g.fh){
  const st=document.getElementById('st');if(!st){play();return}
  const ok=v>0,fb=document.createElement('div');fb.className='fb '+(ok?'ok':'no');
  fb.innerHTML=`<div class="mk">${ok?'<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff"/><path d="M28 52l15 15 30-32" stroke="#1e9e52" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>':'<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff"/><path d="M34 34l32 32M66 34L34 66" stroke="#c8323a" stroke-width="11" stroke-linecap="round"/></svg>'}</div><div class="fbt">${ok?'Correct!':'Pass'}</div><div class="fbw">${esc(w.split('>')[0])}</div>`;
  st.appendChild(fb);if(ok)burst();buzz(ok?[40,40,40]:[120]);
  R.fb=true;setTimeout(()=>{if(!R)return;R.fb=false;if(R.end&&Date.now()<R.end&&document.getElementById('st'))play()},750);
  return;
 }
 play();const st=document.getElementById('st');if(st){st.classList.add(v>0?'flash-ok':'flash-no')}
}
function results(){
 wake(false);try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}
 const sc=R.log.reduce((a,b)=>a+b.v,0),g=R.g;
 const team=R.team>=0?S.teams[R.team]:null;
 stage.innerHTML=`<div class="stage" style="overflow:auto"><div class="bar"><b>Time's up!</b><button class="ghost" data-act="toHome">Games</button></div>
 <div style="text-align:center;margin:12px 0"><div class="score">${sc}</div><div>${team?esc(team.n)+' scored':'points'}</div><p class="hint">${sc>=10?'Absolute cracker of a round!':sc>=6?'Ho ho ho, nicely done!':sc>=3?'Not bad at all.':'Tough crowd. Next time!'}</p></div>
 <p class="note">Tap any word to fix a mistake.</p>
 <ul class="res">${R.log.map((l,i)=>`<li><button class="${l.v>0?'g':'p'}" data-fix="${i}"><span>${esc(l.w.split('>')[0])}</span><span>${l.v>0?'Got it':l.v<0?'Buzzed −1':'Passed'}</span></button></li>`).join('')||'<li class="note">No cards played.</li>'}</ul>
 <div class="row">${team?`<button class="pri" data-act="bank">Add ${sc} to ${esc(team.n)} and next team</button>`:`<button class="pri" data-act="again">Play again</button>`}<button class="ghost" data-act="setupAgain">Change packs</button></div></div>`;
 if(sc>0)burst();
}
// ---------- odd elf out ----------
let O=null;
const oddOpts=()=>{const p=ls.get('oddP',5),i=ls.get('oddI',1),h=ls.get('oddH',true);return `<h3>Players</h3><div class="row">
 <div class="step"><button data-step="oddP:-1" aria-label="Fewer players">−</button><output id="oddP">${p}</output><button data-step="oddP:1" aria-label="More players">+</button></div><span>players</span>
 <div class="step"><button data-step="oddI:-1" aria-label="Fewer imposters">−</button><output id="oddI">${i}</output><button data-step="oddI:1" aria-label="More imposters">+</button></div><span>imposter${i>1?'s':''}</span></div>
 <div class="row"><button class="chip" id="oddH" data-act="oddH" aria-pressed="${h}">Imposter sees the pack name</button><button class="chip" data-act="oddN" aria-pressed="${ls.get('oddN',false)}">Use our names (${names().length})</button></div>`};
const names=()=>S.names.split('\n').map(s=>s.trim()).filter(Boolean);
const pname=i=>O.nm?O.nm[i]:'Player '+(i+1);
function oddGo(){
 const nm=ls.get('oddN',false)&&names().length>=3?names():null,g=G('odd'),p=nm?nm.length:ls.get('oddP',5),n=Math.min(ls.get('oddI',1),p-2),deck=deckFor(g),word=deck[0];S.seen[word]=1;
 const packName=packsOK().filter(x=>S.sel.odd.includes(x.id)&&x.w.includes(word)).map(x=>x.n)[0]||'';
 const imp=shuf([...Array(p).keys()]).slice(0,n);
 O={p,word,packName,imp,i:0,nm,hint:ls.get('oddH',true)};wake(true);oddCard();
}
function oddCard(){
 if(O.i>=O.p)return oddTalk();
 stage.innerHTML=`<div class="stage"><div class="bar"><b>Odd Elf Out</b><button class="ghost" data-act="toHome">Quit</button></div>
 <p style="text-align:center;font-size:20px">Pass the phone to <b>${esc(pname(O.i))}</b></p>
 <div class="reveal" id="rv" role="button" tabindex="0">Press and hold to peek<br><small>Let go to hide it</small></div>
 <div class="acts" style="margin-top:12px"><button class="okb" data-act="oddNext">Seen it. Next player</button></div></div>`;
 const rv=document.getElementById('rv'),isImp=O.imp.includes(O.i);
 const show=e=>{e.preventDefault();rv.className='reveal on'+(isImp?' imp':'');rv.innerHTML=isImp?`<b style="font-size:34px">You're the imposter!</b><span>${O.hint&&O.packName?'Pack: '+esc(O.packName):'Blend in and listen hard.'}</span>`:`<span>The secret word is</span><b class="word">${esc(O.word)}</b>`};
 const hide=()=>{rv.className='reveal';rv.innerHTML='Press and hold to peek<br><small>Let go to hide it</small>'};
 rv.addEventListener('pointerdown',show);rv.addEventListener('pointerup',hide);rv.addEventListener('pointerleave',hide);rv.addEventListener('pointercancel',hide);rv.addEventListener('contextmenu',e=>e.preventDefault());
 rv.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')show(e)});rv.addEventListener('keyup',hide);
}
function oddTalk(){
 const first=Math.floor(Math.random()*O.p)+1;O.end=Date.now()+180000;
 stage.innerHTML=`<div class="stage"><div class="bar"><b>Odd Elf Out</b><div class="clock" id="clk">3:00</div><button class="ghost" data-act="toHome">Quit</button></div>
 <div class="card"><p style="font-size:20px">Everyone's seen their card.</p><div class="word" style="font-size:clamp(30px,8vw,56px)">${esc(pname(first-1))} starts</div>
 <p>Go round twice, one word each. Then vote on who the imposter is.</p></div>
 <div class="acts"><button class="pri" data-act="oddReveal">Reveal the imposter</button></div></div>`;
 stopTick();tick=setInterval(()=>{const l=(O.end-Date.now())/1000,c=document.getElementById('clk');if(c)c.textContent=fmt(l);if(l<=0){stopTick();beep(220,.6,'sawtooth')}},250);
}
function oddReveal(){
 stopTick();wake(false);bell(true);setTimeout(burst,50);
 stage.innerHTML=`<div class="stage"><div class="card"><p>The imposter${O.imp.length>1?'s were':' was'}</p><div class="word" style="color:var(--red)">${O.imp.map(i=>esc(pname(i))).join(' & ')}</div><p>The secret word was</p><div class="word" style="color:var(--gold)">${esc(O.word)}</div></div>
 <div class="acts"><button class="ghost" data-act="toHome">Games</button><button class="pri" data-act="oddGo">New round</button></div></div>`;
}
// ---------- quiz ----------
let Q=null;
// phones that saved their topics before the new ones arrived: if every old topic was on, turn the new ones on too (once)
{const t=ls.get('topics',0),N=['ktv','ads','sweet','brit','words','s20'];if(t&&!ls.get('topv',0)){if(TOPICS.every(([k])=>t.includes(k)||N.includes(k)||k==='kidz'||k==='xmas'))ls.set('topics',[...new Set([...t,...N])])}ls.set('topv',5);const t2=ls.get('topics',0);if(t2&&!ls.get('topv6',0)&&TOPICS.every(([k])=>t2.includes(k)||k==='scot'||k==='kidz'||k==='xmas'))ls.set('topics',[...new Set([...t2,'scot'])]);ls.set('topv6',1)}
TOPICS.forEach(([k,n])=>{if(k==='xmas')return;const id='g_'+k;QUIZ[id]=MC[k].filter(q=>!/of these/.test(q)).map(q=>q.split('~').slice(0,2).join('~'));QSETS.push([id,n,1])});
function quizSetup(){
 const g=G('quiz');let set=(S.sel.quiz||['g_general','g_music','g_film','g_geo','fam']).filter(k=>QUIZ[k]&&(k!=='adult'||S.adult));if(!set.length)set=['fam'];S.sel.quiz=set;
 const opts=QSETS.filter(([k])=>k!=='adult'||S.adult),qchip=([k,n])=>`<button class="chip ${k==='adult'?'adult':''}" data-qset="${k}" aria-pressed="${set.includes(k)}">${n}</button>`;
 app.innerHTML=`<div class="big">${g.name}</div><ol class="how">${g.how.map(h=>`<li>${h}</li>`).join('')}</ol>
 <h3>Questions</h3><div class="chips" id="qsets">${opts.filter(o=>o[2]).map(qchip).join('')}</div><p class="note lab">Christmas</p><div class="chips">${opts.filter(o=>!o[2]).map(qchip).join('')}</div>
 <p class="note">${opts.reduce((a,[k])=>a+QUIZ[k].length,0)} questions in all. Pick as many rounds as you like.</p>
 <h3>How many?</h3><div class="chips" id="qn">${[10,20,30].map(n=>`<button class="chip" data-qn="${n}" aria-pressed="${(ls.get('qn',10))===n}">${n} questions</button>`).join('')}</div>
 <p class="note">Scores go to the teams in Table tools → Scores.</p>
 <button class="pri start" data-act="quizGo">Start the quiz</button>`;
}
function quizGo(){
 const keys=(S.sel.quiz||['g_general','g_music','g_film','g_geo','fam']).filter(k=>QUIZ[k]&&(k!=='adult'||S.adult));
 const all=draw([].concat(...keys.map(k=>QUIZ[k])));
 Q={list:all.slice(0,ls.get('qn',10)),i:0,shown:false};quizCard();
}
function quizCard(){
 if(Q.i>=Q.list.length){stage.innerHTML=`<div class="stage" style="overflow:auto"><div class="card"><div class="big">Final scores</div>${scoreList()}</div><div class="acts"><button class="ghost" data-act="toHome">Games</button><button class="pri" data-act="quizGo">Another round</button></div></div>`;return}
 const [q,a]=Q.list[Q.i].split('~');
 stage.innerHTML=`<div class="stage" style="overflow:auto"><div class="bar"><b>Question ${Q.i+1} of ${Q.list.length}</b><button class="ghost" data-act="toHome">Quit</button></div>
 <div class="card"><div class="q">${esc(q)}</div><div class="ans">${Q.shown?esc(a):''}</div></div>
 ${Q.shown?`<p class="note" style="text-align:center">Who got it? Tap a team, or Next.</p><div class="acts" style="margin-bottom:10px">${S.teams.map((t,i)=>`<button class="gold" data-pt="${i}">${esc(t.n)} +1</button>`).join('')}</div><div class="acts"><button class="pri" data-act="qNext">Next question</button></div>`:`<div class="acts"><button class="pri" data-act="qShow">Reveal answer</button></div>`}</div>`;
}
const scoreList=()=>`<div style="width:100%;max-width:420px">${S.teams.slice().sort((a,b)=>b.s-a.s).map((t,i)=>`<div class="row" style="justify-content:space-between;font-size:22px;font-weight:900;margin-top:6px"><span>${i===0?'Winner: ':''}${esc(t.n)}</span><span style="color:var(--gold)">${t.s}</span></div>`).join('')}</div>`;
// ---------- would you rather ----------
let W=null;
function wyrStart(){
 const keys=['fam','kids'].concat(S.adult?['adult']:[]);
 W={list:draw([].concat(...keys.map(k=>mixOf(WYR_G[k],WYR[k])))),i:0};wyrCard();
}
function wyrCard(){
 if(W.i>=W.list.length){W.list=draw(W.list);W.i=0}
 const [a,b]=W.list[W.i].split('~');
 app.innerHTML=`<div class="big">Would you rather…</div><div class="wyr"><button data-wy="0">${esc(a)}</button><p class="or">or</p><button data-wy="1">${esc(b)}</button></div>
 <div class="row"><button class="pri start" data-act="wyrNext">Next one</button></div><p class="note">${W.list.length} dilemmas${S.adult?', grown-up ones included':''}. Tap an option to pick your side.</p>${mixRow()}`;
 // keep 'or' between: grid places 3 items; style tweak
 window.scrollTo(0,0);
}
// ---------- deck games (most likely, never, jokes) ----------
let D=null;
function deckStart(id){const g=G(id);const keys=['fam','kids'].concat(S.adult?['adult']:[]).filter(k=>g.data[k]);D={g,list:draw([].concat(...keys.map(k=>g.data2?mixOf(g.data2[k],g.data[k]):g.data[k]))),i:0,shown:false};deckCard()}
function deckCard(){
 const g=D.g;if(D.i>=D.list.length){D.list=draw(D.list);D.i=0}
 const [a,b]=D.list[D.i].split('~');S.seen[D.list[D.i]]=1;
 app.innerHTML=`<div class="big">${g.name}</div><p class="hint">${g.lead}</p>
 <div class="panel prompt"><div class="q">${g.pre?`<span class="pre">${g.pre}</span>`:''}${esc(a)}${g.pre?'?':''}</div>${b!=null?`<div class="ans">${D.shown?esc(b):''}</div>`:''}</div>
 ${b!=null&&!D.shown?`<button class="gold start" data-act="dShow">Pull the cracker</button>`:`<button class="pri start" data-act="dNext">Next card</button>`}
 <p class="note">${D.list.length} cards${S.adult&&g.data.adult?', grown-up ones included':''}.</p>${g.data2?mixRow():''}
 <details class="panel"><summary><b>How to play</b></summary><ol class="how">${g.how.map(h=>`<li>${h}</li>`).join('')}</ol></details>`;
 window.scrollTo(0,0);
}
// ---------- pass the pudding ----------
let PD=null;
const pudSvg='<svg viewBox="0 0 60 60" width="150" height="150" aria-hidden="true">'+ICON.pud.slice(ICON.pud.indexOf('>')+1);
function pudSetup(){const keys=['fam'].concat(S.adult?['adult']:[]);PD={cats:draw([].concat(...keys.map(k=>mixOf(PUD_G[k],PUD[k])))),i:0};pudReady()}
function pudReady(){
 stopTick();wake(false);const c=PD.cats[PD.i%PD.cats.length];S.seen[c]=1;
 stage.innerHTML=`<div class="stage"><div class="bar"><b>Pass the Pudding</b><button class="ghost" data-act="toHome">Quit</button></div>
 <div class="card"><p class="hint">Name…</p><div class="q" style="font-size:clamp(30px,8vw,48px)">${esc(c)}</div>
 <p class="hint">Say one, tap Pass, hand it on. No repeats. Whoever's holding it at the bang is out.</p><div class="mixp">${mixRow()}</div></div>
 <div class="acts"><button class="ghost" data-act="pudSkip">Different category</button><button class="pri" data-act="pudGo">Light the pudding</button></div></div>`;
}
function pudGo(){
 wake(true);bell(true);const dur=18000+Math.random()*32000,t0=Date.now();PD.end=t0+dur;let next=0;
 const c=PD.cats[PD.i%PD.cats.length];
 stage.innerHTML=`<div class="stage"><div class="bar"><b>Pass the Pudding</b><button class="ghost" data-act="pudStop">Stop</button></div>
 <div class="card"><div class="q pq9">${esc(c)}</div><button class="pudbtn" id="pb" data-act="pudPass" aria-label="Pass">${pudSvg}<span>Pass!</span></button><p class="hint">The fuse is lit…</p></div></div>`;
 stopTick();tick=setInterval(()=>{const now=Date.now(),left=PD.end-now;if(left<=0){stopTick();pudBang();return}const f=(now-t0)/dur;if(now>=next){beep(520+f*520,.05,'square');next=now+Math.max(110,650*(1-f))}},30);
}
function pudBang(){
 wake(false);SFX.play('bang');burst();setTimeout(()=>FX.pop(innerWidth/2,innerHeight*.4,40,'#ffb347'),0);
 stage.innerHTML=`<div class="stage bang"><div class="card"><div class="cd" style="color:#fff">BANG!</div><p style="font-size:22px">Whoever's holding the phone is out.</p></div>
 <div class="acts"><button class="ghost" data-act="toHome">Games</button><button class="gold" data-act="pudNext">Next category</button></div></div>`;
}
// ---------- festive five ----------
let F=null;
function fiveSetup(){
 const g=G('five'),secs=S.secs.five||60;
 app.innerHTML=`<div class="big">${g.name}</div><ol class="how">${g.how.map(h=>`<li>${h}</li>`).join('')}</ol>
 ${mixRow()}<h3>Timer</h3><div class="chips" id="secs">${[45,60,90,120].map(x=>`<button class="chip" data-fsecs="${x}" aria-pressed="${x===secs}">${fmt(x)}${x>=60?' min':' sec'}</button>`).join('')}</div>
 <button class="pri start" data-act="fiveGo">Pick a letter</button>`;
 window.scrollTo(0,0);
}
function fiveGo(){
 const secs=S.secs.five||60;F={L:LETTERS[Math.floor(Math.random()*LETTERS.length)],cats:shuf([...new Set(mixOf(FIVE_G,FIVE))]).slice(0,5),secs,end:Date.now()+secs*1000};
 wake(true);bell(true);
 stage.innerHTML=`<div class="stage" style="overflow:auto"><div class="bar"><b>Festive Five</b><div class="clock" id="clk">${fmt(secs)}</div><button class="ghost" data-act="fiveEnd">End</button></div><div class="cane"><div id="cane" style="width:100%"></div></div>
 <div class="card"><div class="letter">${F.L}</div><ol class="five">${F.cats.map(c=>`<li>${esc(c)}</li>`).join('')}</ol></div></div>`;
 stopTick();tick=setInterval(()=>{const l=(F.end-Date.now())/1000,c=document.getElementById('clk'),cn=document.getElementById('cane');if(c){c.textContent=fmt(l);c.classList.toggle('low',l<=10)}if(cn)cn.style.width=Math.max(0,l/F.secs*100)+'%';if(l<=0){stopTick();fiveEnd()}},200);
}
function fiveEnd(){
 stopTick();wake(false);bell(false);buzz([200,100,200]);
 stage.innerHTML=`<div class="stage" style="overflow:auto"><div class="bar"><b>Pens down!</b><button class="ghost" data-act="toHome">Games</button></div>
 <div class="card"><div class="letter">${F.L}</div><ol class="five">${F.cats.map(c=>`<li>${esc(c)}</li>`).join('')}</ol><p class="hint">Read answers out. 1 point for each answer nobody else wrote. Points go on the Scores tab.</p></div>
 <div class="acts"><button class="ghost" data-act="toTools">Scores</button><button class="pri" data-act="fiveGo">New letter</button></div></div>`;
}
// ---------- secret santa ----------
let SS=null;
function ssGo(){
 const n=names();if(n.length<3){tool(`<p>Add at least three names in Make teams first.</p>`);return}
 let to;do{to=shuf(n)}while(to.some((x,i)=>x===n[i]));
 SS={n,to,i:0};ssCard();
}
function ssCard(){
 if(SS.i>=SS.n.length){stage.innerHTML=`<div class="stage"><div class="card"><div class="big">All drawn!</div><p class="hint">Everyone knows who they're buying for. Keep it secret!</p></div><div class="acts"><button class="pri" data-act="ssDone">Back to tools</button></div></div>`;burst();return}
 stage.innerHTML=`<div class="stage"><div class="bar"><b>Secret Santa</b><button class="ghost" data-act="ssDone">Stop</button></div>
 <p style="text-align:center;font-size:20px">Pass the phone to <b>${esc(SS.n[SS.i])}</b></p>
 <div class="reveal" id="rv" role="button" tabindex="0">Press and hold to see<br><small>Let go to hide it</small></div>
 <div class="acts" style="margin-top:12px"><button class="okb" data-act="ssNext">Got it. Next person</button></div></div>`;
 hold(document.getElementById('rv'),`<span>You're buying for</span><b class="word">${esc(SS.to[SS.i])}</b>`,'Press and hold to see<br><small>Let go to hide it</small>',false);
}
function hold(rv,on,off,red){
 const show=e=>{e.preventDefault();rv.className='reveal on'+(red?' imp':'');rv.innerHTML=on};
 const hide=()=>{rv.className='reveal';rv.innerHTML=off};
 rv.addEventListener('pointerdown',show);rv.addEventListener('pointerup',hide);rv.addEventListener('pointerleave',hide);rv.addEventListener('pointercancel',hide);rv.addEventListener('contextmenu',e=>e.preventDefault());
 rv.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')show(e)});rv.addEventListener('keyup',hide);
}
function tSanta(){
 tool(`<p><b>Secret Santa draw.</b> Uses the names from Make teams (${names().length} people). Pass the phone round: each person holds to see who they're buying for. Nobody gets themselves.</p><button class="pri start" data-act="ssGo">Draw names</button>`);
}
// ---------- tools ----------
let T={tab:ls.get('tab','score'),dice:2,tEnd:0,tLeft:60,tRun:false};
function tools(){
 back.hidden=false;
 const tabs=[['score','Scores'],['dice','Dice'],['timer','Timer'],['teams','Make teams'],['santa','Secret Santa'],['first','Who goes first']];
 app.innerHTML=`<div class="big">Table tools</div><div class="tabs" role="tablist">${tabs.map(([k,n])=>`<button data-tab="${k}" aria-pressed="${T.tab===k}">${n}</button>`).join('')}</div><div class="panel" id="tool"></div>`;
 ({score:tScore,dice:tDice,timer:tTimer,teams:tTeams,santa:tSanta,first:tFirst})[T.tab]();
 route.set('tools');
}
const tool=h=>{document.getElementById('tool').innerHTML=h};
function tScore(){
 tool(`${S.teams.map((t,i)=>`<div class="team"><input id="tn${i}" value="${esc(t.n)}" data-tn="${i}" aria-label="Team name"><button data-sc="${i}:-1" aria-label="Minus one">−</button><output>${t.s}</output><button class="gold" data-sc="${i}:1" aria-label="Plus one">+</button></div>`).join('')}
 <div class="row"><button data-act="addTeam">Add team</button><button class="ghost" data-act="zero">Reset scores</button>${S.teams.length>1?'<button class="ghost" data-act="delTeam">Remove last team</button>':''}</div>
 <p class="note">Chatterbox, Zip It!, Mime Time, Doodle Dash and the quiz add their points here. Saved on this phone.</p>`);
}
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const die=v=>`<div class="die roll" aria-label="${v}">${[...Array(9).keys()].map(i=>`<i class="${PIPS[v].includes(i)?'v':''}"></i>`).join('')}</div>`;
function tDice(r){
 const vals=r||[...Array(T.dice)].map(()=>6);
 tool(`<div class="row"><span>Dice:</span><div class="step"><button data-act="dMinus" aria-label="Fewer dice">−</button><output>${T.dice}</output><button data-act="dPlus" aria-label="More dice">+</button></div></div>
 <div class="dice">${vals.map(die).join('')}</div>${r?`<p style="text-align:center;font-size:22px;font-weight:900">Total ${r.reduce((a,b)=>a+b,0)}</p>`:''}
 <button class="pri start" data-act="roll">Roll</button>`);
}
function tTimer(){
 const left=T.tRun?(T.tEnd-Date.now())/1000:T.tLeft;
 tool(`<div class="chips">${[30,60,120,300].map(s=>`<button class="chip" data-tset="${s}">${fmt(s)}${s>=60?' min':' sec'}</button>`).join('')}</div>
 <div class="tbig" id="tbig">${fmt(left)}</div>
 <div class="acts"><button class="ghost" data-act="tReset">Reset</button><button class="pri" data-act="tToggle">${T.tRun?'Pause':'Start'}</button></div>`);
}
function tTeams(){
 tool(`<label for="names"><b>Who's playing?</b> One name per line.</label><textarea id="names">${esc(S.names)}</textarea>
 <div class="row"><span>Split into</span><div class="step"><button data-act="nMinus" aria-label="Fewer teams">−</button><output id="nt">${ls.get('nt',2)}</output><button data-act="nPlus" aria-label="More teams">+</button></div><span>teams</span></div>
 <button class="pri start" data-act="split">Shuffle into teams</button><div id="split" style="margin-top:14px"></div><p class="note">Sample names to start; type over them with your own.</p>`);
}
function tFirst(){
 tool(`<p>Uses the names from Make teams.</p><div class="pick" id="pick">?</div><button class="pri start" data-act="spin">Pick someone</button>`);
}
const TN=['Team Tinsel','Team Sprout','Team Bauble','Team Pudding','Team Holly','Team Cracker'];

// ---------- events ----------
document.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-go]');if(!b)return;const d=b.dataset;
 if(b.matches('.tile'))SFX.play('open');else if(b.id==='back')SFX.play('back');else if(!d.r&&!d.tv&&!d.act&&!d.lot&&!d.tp&&!d.cell&&!d.lane&&b.id!=='adultBtn'&&!('snd' in d))SFX.play('tap');
 if('snd' in d){SFX.cycle();document.querySelectorAll('[data-snd]').forEach(x=>{x.innerHTML=sndIc();x.setAttribute('aria-label','Sound: '+SNDL[SFX.mode])});toast(SNDL[SFX.mode]);return}
 if(d.go){setup(d.go);return}
 if(d.fil){FIL=d.fil;ls.set('fil',FIL);const y=scrollY;home();window.scrollTo(0,y);return}
 if(d.tv){tvAct(d.tv,b);return}
 if(d.tvgo){tvStart(d.tvgo);return}
 const re=()=>{const y=scrollY,g=G(CUR);if(g)setup(g.id);window.scrollTo(0,y)};
 if(d.mix){ls.set('mix',d.mix);re();return}
 if(d.len){const [k,v]=d.len.split(':');ls.set('len_'+k,+v);re();return}
 if(d.tvt){ls.set('tvT',+d.tvt);re();return}
 if(d.wh){ls.set('wh',d.wh);re();return}
 if(d.topic){const t=topics(),i=t.indexOf(d.topic);if(i>=0){if(t.length>1)t.splice(i,1)}else t.push(d.topic);ls.set('topics',t);re();return}
 if(d.tset2){const A=TOPICS.map(x=>x[0]);ls.set('topics',{all:A.filter(k=>k!=='kidz'),music:['music'],dec:A.filter(k=>/^s\d/.test(k)),noxmas:A.filter(k=>k!=='xmas'&&k!=='kidz'),kidz:['kidz']}[d.tset2]);re();return}
 if(d.pset){const g=app.querySelector('[data-g]').dataset.g,hum=g==='hum';S.sel[g]=hum?{all:['gsongs','songs'],any:['gsongs'],xmas:['songs']}[d.pset]:packsOK().filter(p=>d.pset==='all'?p.k==='all':d.pset==='any'?!p.x&&p.k==='all':p.x&&p.k==='all').map(p=>p.id);save();re();return}
 if(d.cell){const [i,j]=d.cell.split(':').map(Number),x=TV.grid[i].c[j];TV.cell={it:x.it,v:j+1,ref:x};TV.giv={};if(wiping)return;SFX.play('pop');FX.at(b,24);wipe(()=>{if(TV){TV.ph='ask';tvR()}});return}
 if(d.lane&&TV&&TV.ph==='bets'){TV.bet[TV.act]=+d.lane;SFX.play('lock');const n=TV.bet.indexOf(-1);if(n>=0)TV.act=n;derbyView();return}
 if(d.lot){const it=item(),i=+d.lot;if(it.o[i]!=null){TV.sc[it.o[i]]--;delete it.o[i]}else{it.o[i]=TV.act;TV.sc[TV.act]++;SFX.play('right');FX.at(b,20)}tvR();if(Object.keys(it.o).length===it.a.length){burst();SFX.play('cheer');tvAct('rev')}return}
 if(d.tp){const i=+d.tp;if(TV.ph==='ask'){if(rd().k==='tiles'){const it=item();it.bad=it.dy=null;it.b=it.b===i?null:i;if(it.b!=null){SFX.play('buzz');slam(S.teams[i].n)}tvR();return}TV.act=i;tvR();return}if(TV.ph==='bets'){TV.act=i;TV.bet[i]=-1;derbyView();return}if(TV.ph!=='rev'||rd().k==='list')return;const w=worth();if(TV.giv[i]){TV.sc[i]-=TV.giv[i];delete TV.giv[i];SFX.play('back')}else{TV.giv[i]=w;TV.sc[i]+=w;SFX.play('right');rise(b,'+'+w);FX.at(b,22)}b.classList.toggle('on',!!TV.giv[i]);b.setAttribute('aria-pressed',!!TV.giv[i]);b.querySelector('b').textContent=TV.sc[i];return}
 if(d.sw){SK.c=d.sw;b.parentNode.querySelectorAll('.sw').forEach(x=>x.classList.toggle('on',x===b));return}
 if(d.skc){if(d.skc==='done')skDone();else{if(d.skc==='undo')SK.st.pop();else SK.st=[];skPaint()}return}
 if(d.pack){const g=app.querySelector('[data-g]')?.dataset.g||'odd';const s=S.sel[g]||[];const i=s.indexOf(d.pack);if(i>=0){if(s.length>1)s.splice(i,1)}else s.push(d.pack);S.sel[g]=s;save();document.querySelectorAll('#packs .chip').forEach(c=>c.setAttribute('aria-pressed',s.includes(c.dataset.pack)));return}
 if(d.secs){const g=app.querySelector('[data-g]').dataset.g;S.secs[g]=+d.secs;save();b.parentNode.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c===b));return}
 if(d.step){const [k,v]=d.step.split(':');let n=ls.get(k,k==='oddP'?5:1)+ +v;const p=ls.get('oddP',5);n=k==='oddP'?Math.max(3,Math.min(15,n)):Math.max(1,Math.min(Math.max(1,Math.floor((p-1)/2)),n));ls.set(k,n);setup('odd');return}
 if(d.qset){const s=S.sel.quiz;const i=s.indexOf(d.qset);if(i>=0){if(s.length>1)s.splice(i,1)}else s.push(d.qset);save();quizSetup();return}
 if(d.qn){ls.set('qn',+d.qn);quizSetup();return}
 if(d.fix!=null){const l=R.log[+d.fix];l.v=l.v>0?0:1;results();return}
 if(d.pt!=null){S.teams[+d.pt].s++;save();bell(true);b.textContent='+1 given';b.disabled=true;return}
 if(d.wy!=null){b.parentNode.querySelectorAll('[data-wy]').forEach(x=>{x.style.opacity=x===b?'1':'.45';x.classList.toggle('pick',x===b)});bell(true);return}
 if(d.tab){T.tab=d.tab;ls.set('tab',d.tab);tools();return}
 if(d.sc){const [i,v]=d.sc.split(':');S.teams[+i].s+= +v;save();tScore();return}
 if(d.fsecs){S.secs.five=+d.fsecs;save();fiveSetup();return}
 if(d.tset){T.tRun=false;stopTick();T.tLeft=+d.tset;tTimer();return}
 const a=d.act;if(!a)return;
 const acts={
  surprise:()=>{if(FIL==='multi'){const t=shuf([...app.querySelectorAll('.tile')])[0];SFX.play('win');burst();return t.click()}const l=shuf(GAMES.filter(g=>g.type!=='tools'&&(FIL==='tv'?g.type==='tv':FIL==='one'?g.type!=='tv':true)&&g.id!==ls.get('last','')));ls.set('last',l[0].id);const t=[...app.querySelectorAll('.tile')];let k=0;const hop=()=>{t.forEach(x=>x.classList.remove('hot'));if(!document.contains(t[0]))return;if(k<9){t[Math.floor(Math.random()*Math.min(6,t.length))].classList.add('hot');beep(400+k*50,.05,'triangle');k++;setTimeout(hop,60+k*9)}else{bell(true);setup(l[0].id);burst()}};hop()},
  tvHelp:()=>tvHelp(),
  tvTp:()=>{if(S.teams.length<6){S.teams.push({n:TN.find(n=>!S.teams.some(t=>t.n===n))||'Team '+(S.teams.length+1),s:0});save();re()}},
  tvTm:()=>{if(S.teams.length>2){S.teams.pop();S.turn=0;save();re()}},
  tiltT:()=>{const v=!ls.get('tilt',true);ls.set('tilt',v);b.setAttribute('aria-pressed',v);if(v)tiltAsk()},
  go:()=>go(d.g,true),again:()=>go(R.g.id,true),setupAgain:()=>{stage.innerHTML='';setup(R.g.id)},
  got:()=>mark(1),pass:()=>mark(0),buzz:()=>mark(-1),
  endRound:()=>{stopTick();results()},
  bank:()=>{const sc=R.log.reduce((x,y)=>x+y.v,0);S.teams[R.team].s+=sc;S.turn=(R.team+1)%S.teams.length;save();go(R.g.id,false)},
  nextTeam:()=>{S.turn=(S.turn+1)%S.teams.length;save();setup(app.querySelector('[data-g]').dataset.g)},
  toHome:()=>{stopTick();tvStop();wake(false);stage.innerHTML='';try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}home()},
  oddGo:()=>oddGo(),oddNext:()=>{O.i++;oddCard()},oddReveal:()=>oddReveal(),
  oddN:()=>{ls.set('oddN',!ls.get('oddN',false));setup('odd')},
  oddH:()=>{const v=!ls.get('oddH',true);ls.set('oddH',v);b.setAttribute('aria-pressed',v)},
  quizGo:()=>quizGo(),qShow:()=>{Q.shown=true;bell(true);quizCard()},qNext:()=>{Q.i++;Q.shown=false;quizCard()},
  wyrNext:()=>{W.i++;wyrCard()},
  addTeam:()=>{S.teams.push({n:TN.find(n=>!S.teams.some(t=>t.n===n))||'Team '+(S.teams.length+1),s:0});save();tScore()},
  delTeam:()=>{S.teams.pop();S.turn=0;save();tScore()},
  zero:()=>{S.teams.forEach(t=>t.s=0);S.turn=0;save();tScore()},
  dMinus:()=>{T.dice=Math.max(1,T.dice-1);tDice()},dPlus:()=>{T.dice=Math.min(6,T.dice+1);tDice()},
  roll:()=>{beep(300,.1,'triangle');tDice([...Array(T.dice)].map(()=>1+Math.floor(Math.random()*6)))},
  tReset:()=>{T.tRun=false;stopTick();tTimer()},
  tToggle:()=>{if(T.tRun){T.tLeft=(T.tEnd-Date.now())/1000;T.tRun=false;stopTick()}else{T.tEnd=Date.now()+T.tLeft*1000;T.tRun=true;tick=setInterval(()=>{const l=(T.tEnd-Date.now())/1000,el=document.getElementById('tbig');if(el)el.textContent=fmt(l);if(l<=0){stopTick();T.tRun=false;T.tLeft=0;bell(false);buzz([300,100,300]);if(el)tTimer()}},200)}tTimer()},
  nMinus:()=>{ls.set('nt',Math.max(2,ls.get('nt',2)-1));document.getElementById('nt').textContent=ls.get('nt',2)},
  nPlus:()=>{ls.set('nt',Math.min(6,ls.get('nt',2)+1));document.getElementById('nt').textContent=ls.get('nt',2)},
  split:()=>{const names=shuf(S.names.split('\n').map(s=>s.trim()).filter(Boolean)),n=ls.get('nt',2),out=[...Array(n)].map(()=>[]);names.forEach((x,i)=>out[i%n].push(x));
   document.getElementById('split').innerHTML=`<div class="teams-out">${out.map((t,i)=>`<div><b>${TN[i]}</b><br>${t.map(esc).join(', ')||'Nobody yet'}</div>`).join('')}</div><button class="gold start" data-act="useTeams" data-n="${n}">Use these teams on the scoreboard</button>`},
  useTeams:()=>{S.teams=[...Array(+d.n)].map((_,i)=>({n:TN[i],s:0}));S.turn=0;save();T.tab='score';ls.set('tab','score');tools()},
  spin:()=>{const names=S.names.split('\n').map(s=>s.trim()).filter(Boolean);const el=document.getElementById('pick');if(!names.length){el.textContent='Add names first';return}let k=0;const tot=14+Math.floor(Math.random()*names.length);const step=()=>{el.textContent=names[k%names.length];beep(400+k*20,.05,'triangle');k++;if(k<tot)setTimeout(step,60+k*12);else{bell(true);burst()}};step()},
  dShow:()=>{D.shown=true;bell(true);deckCard()},dNext:()=>{D.i++;D.shown=false;deckCard()},
  pudGo:()=>pudGo(),pudSkip:()=>{PD.i++;pudReady()},pudNext:()=>{PD.i++;pudReady()},pudStop:()=>pudReady(),
  pudPass:()=>{beep(880,.06);buzz(30);const p=document.getElementById('pb');if(p){p.classList.remove('hop');void p.offsetWidth;p.classList.add('hop')}},
  fiveGo:()=>fiveGo(),fiveEnd:()=>fiveEnd(),toTools:()=>{stage.innerHTML='';T.tab='score';setup('tools')},
  ssGo:()=>ssGo(),ssNext:()=>{SS.i++;ssCard()},ssDone:()=>{stage.innerHTML='';T.tab='santa';tools()},
  adultYes:()=>{S.adult=true;save();modal.innerHTML='';syncAdult();home()},adultNo:()=>{modal.innerHTML=''}
 };
 acts[a]&&acts[a]();
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.dataset.tn!=null){S.teams[+t.dataset.tn].n=t.value.slice(0,30)||'Team';save()}
 if(t.id==='names'){S.names=t.value;save()}
});
document.addEventListener('keydown',e=>{
 if(TV&&stage.firstChild&&!/BUTTON|INPUT/.test(document.activeElement?.tagName||'')){const q=s=>stage.querySelector(s);
  if([' ','Enter','ArrowRight'].includes(e.key)){const b=q('[data-tv=rev]')||q('.tvbar .pri:not([disabled])');if(b){e.preventDefault();b.click()}return}
  if(TV.ph==='rev'&&/^[1-6]$/.test(e.key)){q(`[data-tp="${e.key-1}"]`)?.click();return}}
 if(!R||!document.getElementById('st'))return;if(e.key==='ArrowRight')mark(1);if(e.key==='ArrowLeft')mark(0)});
back.addEventListener('click',()=>{stopTick();home()});
if(ls.get('v',2)<3){S.sel={};ls.set('v',3);save()}
const syncAdult=()=>{adultBtn.setAttribute('aria-pressed',S.adult);adultBtn.textContent=S.adult?'Grown-ups on':'Grown-ups'};
adultBtn.addEventListener('click',()=>{
 if(S.adult){S.adult=false;save();syncAdult();home();return}
 modal.innerHTML=`<div class="modal"><div><h3 style="margin-top:0">Grown-ups mode (18+)</h3><p>Adds cheeky packs (After the sherry, Awkward family), saucier quiz questions and would-you-rathers. Innuendo, drinking and dating jokes; nothing explicit.</p><p>Best switched on once the kids are in bed.</p><div class="row"><button class="ghost" data-act="adultNo">Not now</button><button class="pri" data-act="adultYes">I'm 18+, turn it on</button></div></div></div>`;
});
// snow
const sn=document.getElementById('snow');sn.innerHTML=[...Array(36)].map(()=>`<i style="left:${Math.random()*100}%;animation-duration:${8+Math.random()*10}s;animation-delay:-${Math.random()*18}s;opacity:${.2+Math.random()*.6};transform:scale(${.5+Math.random()})"></i>`).join('');
const lc=['#e2383f','#f6c64f','#3fbf6a','#4fb3e8','#fff'];document.getElementById('lights').innerHTML=[...Array(60)].map((_,i)=>`<i style="left:${i*40+15}px;background:${lc[i%5]};box-shadow:0 0 10px ${lc[i%5]};animation-delay:-${(i*.37)%2.4}s"></i>`).join('');
const hd=document.querySelector('header');const hro=new ResizeObserver(()=>document.documentElement.style.setProperty('--hh',hd.offsetHeight+'px'));hro.observe(hd);
{const ins=document.getElementById('install');let top=true;try{top=window.top===window}catch(e){top=false}
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 if(top&&ios&&!standalone&&!ls.get('noInstall',false)){ins.innerHTML='<span>Make it an app: tap Share, then Add to Home Screen.</span><button id="insX" aria-label="Hide tip">Got it</button>';ins.hidden=false;document.getElementById('insX').addEventListener('click',()=>{ins.hidden=true;ls.set('noInstall',true)})}}
const sb=document.getElementById('sndBtn');sb.innerHTML=sndIc();sb.setAttribute('aria-label','Sound: '+SNDL[SFX.mode]);
syncAdult();route.go();
// pop-ups take the focus, and Escape closes the ones that can be closed
new MutationObserver(()=>{const d=modal.querySelector('[role=dialog],[role=alertdialog]');if(d&&!d.contains(document.activeElement)){d.tabIndex=-1;d.focus({preventScroll:true})}}).observe(modal,{childList:true});
addEventListener('keydown',e=>{if(e.key==='Escape'){const b=modal.querySelector('[data-r=chx],[data-tv=stay],[data-r=nlx],[data-r=rox]');if(b)b.click()}});
}
</script>
</body>
</html>
