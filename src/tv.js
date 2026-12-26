// ---------- the big screen: one engine for every shared-screen game ----------
// Everything here is safe to mirror to a telly: no secrets on screen, answers only after Reveal.
let TV=null,tvTick=null;
const TC=['#c8323a','#2467b8','#f2b632','#1f8f4e'];
const topics=()=>{let t=(ls.get('topics',TOPICS.map(x=>x[0]).filter(k=>k!=='kidz'))).filter(k=>MC[k]);if(TV&&TV.id==='night'||RM&&RM.game==='room'){const m=ls.get('mix','all');if(m==='xmas')t=['xmas'];if(m==='any')t=t.filter(k=>k!=='xmas')}return t.length?t:['general']};
const mcItems=n=>{const by=topics().map(k=>draw(MC[k]).map(q=>({q,k})));const out=[];let j=0;const ord=shuf(by);while(out.length<n&&ord.some(b=>b.length)){const b=ord[j++%ord.length];if(b.length)out.push(mk(b.shift()))}return shuf(out)};
function mk({q,k}){const [t,...o]=q.split('~');const opts=shuf(o);return {id:q,q:t,opts,ok:opts.indexOf(o[0]),topic:TOPICS.find(x=>x[0]===k)[1]}}
const pick=(o,n)=>draw(mixOf(o.any,o.xmas)).slice(0,n);
const yr=y=>y<0?`about ${-y} BC`:String(y);
const opt=(i,t,cls='')=>`<div class="opt ${cls}" style="--c:${TC[i]};--t:${i===2?'#2a1a00':'#fff'}"><i>${i+1}</i><span>${esc(t)}</span></div>`;
const KIND={
 mc:{name:'The Big Quiz',rule:'Four answers. When the clock runs out, every team holds up one to four fingers.',timed:true,up:'Fingers up!',pts:1,
  make:mcItems,ask:it=>`<p class="tvk">${esc(it.topic)}</p><div class="tvq">${esc(it.q)}</div><div class="opts">${it.opts.map((o,i)=>opt(i,o)).join('')}</div>`,
  rev:it=>`<p class="tvk">${esc(it.topic)}</p><div class="tvq">${esc(it.q)}</div><div class="opts">${it.opts.map((o,i)=>opt(i,o,i===it.ok?'yes':'dim')).join('')}</div>`},
 emoji:{name:'Emoji Decoder',rule:'What do the pictures spell out? Shout it. First team to get it scores.',timed:true,up:'Any last guesses?',pts:1,
  make:n=>pick(EMO,n).map(x=>{const [e,a,c]=x.split('~'),as=asOf(a);return {id:x,e,a:as[0],as,c}}),
  ask:it=>`<p class="tvk">${esc(it.c)}</p><div class="emo">${it.e}</div>`,rev:it=>`<p class="tvk">${esc(it.c)}</p><div class="emo sm">${it.e}</div><div class="tva">${esc(it.a)}</div>`},
 slow:{name:'Slow Reveal',rule:'Five clues, hardest first. Guess on clue one for 5 points, clue five for 1. One guess per team per clue.',
  make:n=>pick(SLOW,n).map(x=>{const [a,c]=x.split('~'),as=asOf(a);return {id:x,a:as[0],as,c:c.split('^'),n:1}}),pts:it=>6-it.n,
  ask:it=>`<p class="tvk">Who, what, where or when? Worth <b>${6-it.n}</b></p><ol class="clues">${it.c.slice(0,it.n).map((c,i)=>`<li class="${i===it.n-1?'new':''}"><b>${5-i}</b>${esc(c)}</li>`).join('')}</ol>`,
  extra:it=>it.n<5?'<button class="gold" data-tv="clue">Next clue</button>':'',
  rev:it=>`<p class="tvk">Worth ${6-it.n}. It was…</p><div class="tva">${esc(it.a)}</div><p class="tvs">${esc(it.c[4])}</p>`},
 before:{name:'Before or After',rule:'Which came first? Hold up one finger or two.',timed:true,up:'Fingers up!',pts:1,
  make:n=>{let l=draw(mixOf(EV.any,EV.xmas)).map(x=>x.split('~')),out=[];while(out.length<n){if(l.length<2)l=shuf(mixOf(EV.any,EV.xmas)).map(x=>x.split('~'));const a=l.shift(),gap=b=>Math.abs(b[1]-a[1]),near=l.findIndex(b=>gap(b)>=2&&gap(b)<=(Math.min(a[1],b[1])<1900?250:25)),i=near<0?l.findIndex(b=>gap(b)>=2):near;if(i<0)continue;const b=l.splice(i,1)[0];out.push({id:a.join('~'),a,b})}return out},
  ask:it=>`<div class="tvq">Which came first?</div><div class="opts two">${opt(0,it.a[0])}${opt(1,it.b[0])}</div>`,
  rev:it=>{const f=+it.a[1]<+it.b[1];return `<div class="tvq">Which came first?</div><div class="opts two">${opt(0,it.a[0]+': '+yr(+it.a[1]),f?'yes':'dim')}${opt(1,it.b[0]+': '+yr(+it.b[1]),f?'dim':'yes')}</div>`}},
 fact:{name:'Fact or Fib',rule:'Stand up for fact, sit down for fib. Move before the clock hits zero.',timed:true,up:'Freeze!',pts:1,
  make:n=>pick(FACT,n).map(x=>{const [s,t,w]=x.split('~');return {id:x,s,t:+t,w}}),
  ask:it=>`<div class="tvq">${esc(it.s)}</div><div class="opts two">${opt(3,'Stand: fact').replace('<i>4</i>','')}${opt(0,'Sit: fib').replace('<i>1</i>','')}</div>`,
  rev:it=>`<div class="tvq sm">${esc(it.s)}</div><div class="stamp ${it.t?'y':'n'}">${it.t?'Fact!':'Fib!'}</div><p class="tvs">${esc(it.w)}</p>`},
 near:{name:'Near Enough',rule:'Every answer is a number. Each team writes one down. Closest gets 2 points.',timed:true,up:'Pens down, show your numbers!',pts:2,
  make:n=>pick(NEAR,n).map(x=>{const [q,a]=x.split('~');return {id:x,q,a}}),ask:it=>`<div class="tvq big1">${esc(it.q)}</div>`,rev:it=>`<div class="tvq sm">${esc(it.q)}</div><div class="tva num">${esc(it.a)}</div><p class="tvs">Closest team takes the points</p>`},
 list:{name:'Name the Lot',rule:'Find everything on the list. Tap a tile when your team names it: 1 point each. Three wrong and it passes on.',own:true,
  make:n=>pick(LISTS,n).map(x=>{const [q,a]=x.split('~');return {id:x,q,a:a.split(',').map(y=>y.split('/')[0]),o:{},st:0}}),
  ask:it=>`<div class="tvq sm">${esc(it.q)}</div><div class="lot n${it.a.length>9?12:it.a.length}">${it.a.map((a,i)=>`<button data-lot="${i}" class="${it.o[i]!=null?'on':''}">${it.o[i]!=null?esc(a):`<b>${esc(a[0])}</b>${'_ '.repeat(Math.min(6,a.length-1))}`}</button>`).join('')}</div><div class="xs" aria-label="${it.st} strikes">${[0,1,2].map(i=>`<i class="${i<it.st?'on':''}">✕</i>`).join('')}</div>`,
  extra:()=>'<button class="pri" data-tv="strike">Wrong!</button>',
  rev:it=>`<div class="tvq sm">${esc(it.q)}</div><div class="lot n${it.a.length>9?12:it.a.length}">${it.a.map((a,i)=>`<button disabled class="${it.o[i]!=null?'on':'miss'}">${esc(a)}</button>`).join('')}</div>`},
 tune:{name:'Tune Teaser',rule:'Listen, then shout the title. First team to name the tune scores.',pts:1,
  make:n=>pick(TUNES,n).map(x=>{const [a,t]=x.split('~'),as=asOf(a);return {id:x,a:as[0],as,t}}),
  ask:()=>`<div class="tvq">What's this tune?</div><div class="eq" id="eq" aria-hidden="true">${'<i></i>'.repeat(9)}</div>`,extra:()=>'<button class="gold" data-tv="tune">Play the tune</button>',
  rev:it=>`<p class="tvk">It was…</p><div class="tva">${esc(it.a)}</div>`},
 sketch:{name:'Sofa Sketch',rule:'One artist draws with a finger. Everyone else guesses. No letters or numbers.',pts:1,secs:75,own:true,
  make:n=>pick(SKETCH,n).map(x=>({id:x,a:x,s:0})),
  ask:it=>it.s?'':`<div class="tvq">Everyone but the artist: eyes shut!</div><p class="tvs">Artist, hold the button to see your word. Let go before they look.</p><button class="peek" id="peek">Hold to peek</button>`,
  rev:it=>`<div class="tva">${esc(it.a)}</div>${it.img?`<img class="skimg" alt="The drawing" src="${it.img}">`:''}`}
};
const BIG=['mc','emoji','before','fact','slow','near','tune'];
const TVG={quiz2:['mc',10],emoji:['emoji',10],slow:['slow',6],before:['before',10],fact:['fact',10],near:['near',6],list:['list',4],tune:['tune',8],sketch:['sketch',6]};
const tvT=()=>ls.get('tvT',25);
const mixRow=()=>`<h3>Theme</h3><div class="chips">${[['all','Mix of everything'],['any','No Christmas'],['xmas','Christmas only']].map(([k,n])=>`<button class="chip" data-mix="${k}" aria-pressed="${ls.get('mix','all')===k}">${n}</button>`).join('')}</div>`;
const topicRow=()=>{const t=topics();return `<h3>Topics</h3><div class="chips quick"><button data-tset2="all">All</button><button data-tset2="music">Music</button><button data-tset2="dec">Decades</button><button data-tset2="noxmas">No Christmas</button><button data-tset2="kidz">Kids</button></div><div class="chips">${TOPICS.map(([k,n])=>`<button class="chip" data-topic="${k}" aria-pressed="${t.includes(k)}">${n}</button>`).join('')}</div>`};
const teamRow=()=>`<h3>Teams</h3><div class="row" style="margin-top:0"><div class="step"><button data-act="tvTm" aria-label="Fewer teams">−</button><output>${S.teams.length}</output><button data-act="tvTp" aria-label="More teams">+</button></div></div><div class="tnames">${S.teams.map((t,i)=>`<input value="${esc(t.n)}" data-tn="${i}" maxlength="18" aria-label="Team ${i+1} name">`).join('')}</div>`;
function tvSetup(id){
 const g=G(id),len=ls.get('len_'+id,1),topicG=['night','quiz2','grid'].includes(id),timed=id==='night'||(TVG[id]&&KIND[TVG[id][0]].timed);
 const L=id==='night'?['Quick (about 15 min)','Full show (about 30 min)']:TVG[id]?[`${Math.ceil(TVG[id][1]/2)} rounds`,`${TVG[id][1]} rounds`]:null;
 app.innerHTML=`<div class="big">${g.name}</div><p class="tvline">${ICON.tv}<span>Mirror your phone to the telly and turn it sideways. No telly? Prop the phone where everyone can see it.</span><button class="ghost" data-act="tvHelp">How?</button></p>
 <button class="pri start" data-tvgo="${id}">Start</button>
 <ol class="how">${g.how.map(h=>`<li>${h}</li>`).join('')}</ol>
 ${id!=='wheel'?teamRow():''}
 ${L?`<h3>Length</h3><div class="chips">${L.map((n,i)=>`<button class="chip" data-len="${id}:${i}" aria-pressed="${len===i}">${n}</button>`).join('')}</div>`:''}
 ${topicG?topicRow():''}${(id==='night'||(TVG[id]&&id!=='quiz2'))?mixRow():''}
 ${timed||id==='grid'?`<h3>Thinking time</h3><div class="chips">${[[15,'15 seconds'],[25,'25 seconds'],[40,'40 seconds'],[0,'No clock']].map(([s,n])=>`<button class="chip" data-tvt="${s}" aria-pressed="${tvT()===s}">${n}</button>`).join('')}</div>`:''}
 ${id==='wheel'?`<h3>On the wheel</h3><div class="chips"><button class="chip" data-wh="f" aria-pressed="${ls.get('wh','f')==='f'}">Forfeits</button><button class="chip" data-wh="n" aria-pressed="${ls.get('wh','f')==='n'}">Our names (${names().length})</button></div><p class="note">Change the names in Table tools, Make teams.</p>`:''}`;
 window.scrollTo(0,0);
}
function tvStart(id){
 const len=ls.get('len_'+id,1);tvStop();if(!S.teams.length){S.teams=[{n:'Team Tinsel',s:0},{n:'Team Sprout',s:0}];save()}
 wake(true);SFX.ready();sess(SFX.mode>0);modal.innerHTML='';
 TV={id,sc:S.teams.map(()=>0),ri:0,i:0,ph:'intro',giv:{},act:S.turn%S.teams.length,rounds:[]};
 if(id==='wheel')return wheel();if(id==='derby')return derbyBets();
 if(id==='grid'){const t=shuf(topics());while(t.length<5){t.push(shuf(TOPICS.map(x=>x[0]).filter(k=>!t.includes(k)&&k!=='kidz'))[0])}
  TV.grid=t.slice(0,5).map(k=>({k,n:TOPICS.find(x=>x[0]===k)[1],c:[0,1,2,3,4].map(j=>{const a=MC[k],s=Math.floor(j*a.length/5),e=Math.floor((j+1)*a.length/5);return {it:mk({q:draw(a.slice(s,e))[0],k}),done:false}})}));TV.ph='board';return tvR()}
 if(id==='night'){const n=len?{mc:6,emoji:5,before:5,fact:5,slow:3,near:3,tune:4,tiles:3}:{mc:4,emoji:3,before:3,fact:3,slow:1,near:0,tune:2,tiles:2};
  TV.rounds=['mc',...shuf(BIG.slice(1))].filter(k=>n[k]).map(k=>({k,items:KIND[k].make(n[k])}));
  const used=TV.rounds[0].items.map(x=>x.id);TV.rounds.push({k:'mc',x2:true,items:mcItems(40).filter(x=>!used.includes(x.id)).slice(0,3)})}
 else{const [k,n]=TVG[id];TV.rounds=[{k,items:KIND[k].make(len?n:Math.ceil(n/2))}]}
 tvR();
}
const sess=on=>{try{if(navigator.audioSession)navigator.audioSession.type=on?'playback':'auto'}catch(e){}};
function tvStop(){clearInterval(tvTick);tvTick=null;tuneStop();cancelAnimationFrame(tvStop.raf)}
const rd=()=>TV.cell?{k:'mc',items:[TV.cell.it]}:TV.rounds[TV.ri];
const item=()=>TV.cell?TV.cell.it:rd().items[TV.i];
const worth=()=>{if(TV.cell)return TV.cell.v;const r=rd(),p=KIND[r.k].pts;return (typeof p==='function'?p(item()):p||1)*(r.x2?2:1)};
const pills=(on)=>S.teams.map((t,i)=>`<button class="tp ${on(i)?'on':''}" data-tp="${i}" aria-pressed="${!!on(i)}"><span>${esc(t.n)}</span><b>${TV.sc[i]}</b></button>`).join('');
const KC={mc:'blue',emoji:'pink',slow:'teal',before:'green',fact:'orange',near:'red',list:'gold',tune:'orange',tiles:'gold',sketch:'teal'};
const KI={mc:'four',emoji:'emoji',slow:'slow',before:'before',fact:'fact',near:'near',list:'lot',tune:'tune',tiles:'peel',sketch:'draw'};
const thm=()=>{if(isP())return PI(RM.game).c;const fx=fxHT();if(fx)return fx;const k=RM?(cq().k&&RM.ph!=='lobby'&&RM.ph!=='end'&&RM.ph!=='stand'?cq().k:''):TV&&TV.rounds&&TV.rounds.length&&TV.ph!=='stand'&&TV.ph!=='end'?rd().k:TV&&TV.cell?'mc':'';return RM&&k&&cq().fin?'red':KC[k]||(RM?'blue':TV&&(G(TV.id)||{}).c)||'green'};
const TVBG=`<div class="tvbg" aria-hidden="true"><i class="bm b1"></i><i class="bm b2"></i><i class="bm b3"></i><i class="bm b4"></i><i class="flr"></i><i class="blb"></i><i class="blb l2"></i></div>`;
// the stage stays put between screens; only its contents change, and entrances play once per question
const frame=(top,main,bar,cls='',key='')=>{
 let r=stage.querySelector('.stage.tv');
 if(!r){stage.innerHTML=`<div class="stage tv">${TVBG}<div class="tvtop"></div><div class="tvmain" id="tvm"></div><div class="tvbar"></div></div>`;r=stage.firstChild}
 const same=key&&r.dataset.key===key;r.dataset.key=key;r.className=`stage tv th-${thm()} ${cls}`;
 const [,tp,m,b]=r.children;tp.innerHTML=top+(RM?menuBtn():sndBtn()+'<button class="ghost" data-tv="quit">End</button>');m.className='tvmain'+(same?' still':'');m.innerHTML=main;b.innerHTML=bar;
 if(!same)m.querySelectorAll('.tvq').forEach(q=>{if(!q.children.length){let n=0;q.innerHTML=q.innerHTML.split(' ').map(w=>`<span class="w" style="--i:${n++}">${w}</span>`).join(' ')}});
 if(RM&&!isP())fxPaint(r,rState(),RM.me?'me':'',same);fitTv();return !same};
const slam=(n,av='')=>{if(CALM.matches)return;const e=document.createElement('div');e.className='slam';e.innerHTML=`<b>${av}${esc(n)}!</b>`;document.body.appendChild(e);setTimeout(()=>e.remove(),950)};
// deal the options out one by one, with a sound for each
const deal=(at=380,gap=110)=>{const me=stage.querySelector('#tvm'),k=me.innerHTML.length,n=me.querySelectorAll('.opt').length;for(let i=0;i<n;i++)setTimeout(()=>{if(document.contains(me)&&me.querySelectorAll('.opt').length===n&&!me.querySelector('.yes'))SFX.play('deal',i)},(CALM.matches?0:at)+i*gap)};
const hold1=(ms)=>{const b=stage.querySelector('.tvbar .pri');if(b&&!CALM.matches){b.disabled=true;setTimeout(()=>{b.disabled=false},ms)}};
const isOpt=k=>k==='mc'||k==='before'||k==='fact';
function fitTv(){const m=document.getElementById('tvm');if(!m||m.classList.contains('scr')&&m.closest('.pg'))return;const an=m.getAnimations?m.getAnimations({subtree:true}).filter(a=>a.animationName).map(a=>[a.effect.target,a.effect.pseudoElement,a.animationName,a.currentTime]):[];m.classList.add('m');let k=1.25;do{m.style.setProperty('--k',k);k-=.05}while(k>.35&&(m.scrollHeight>m.clientHeight+1||m.scrollWidth>m.clientWidth+1||[...m.querySelectorAll('.opt,.lot button,.tva,.tvq,.iname,.crown,.sec b,.boom,.sp2 b,.fhw2,.lb,.br span,.pc>b')].some(e=>e.scrollWidth>e.clientWidth+1)));m.classList.remove('m');if(an.length)m.getAnimations({subtree:true}).forEach(a=>{const o=an.find(o=>o[0]===a.effect.target&&o[1]===a.effect.pseudoElement&&o[2]===a.animationName);if(o)a.currentTime=o[3];else if(a.animationName&&a.effect.getTiming().iterations!==Infinity)a.finish()})}
addEventListener('resize',()=>{if(!TV)return;if(document.getElementById('skc'))skSize();fitTv()});
const letters=s=>{let n=0;return s.split(' ').map(w=>`<span class="lw">${[...w].map(c=>`<span class="lt" style="--i:${n++}">${esc(c)}</span>`).join('')}</span>`).join(' ')};
const introHtml=(k,name,rule)=>`<div class="intro"><div class="iico">${ICON[KI[k]]||ICON.night}</div><div class="iname" aria-label="${esc(name)}">${letters(name)}</div><p class="irule">${esc(rule)}</p></div>`;
function tvR(){
 clearInterval(tvTick);tvTick=null;const T0=TV,ph=TV.ph,key=[TV.id,TV.ri,TV.i,ph,TV.cell?TV.cell.it.id:''].join('|');
 if(ph==='end')return tvEnd();
 if(ph==='board'){const left=TV.grid.some(c=>c.c.some(x=>!x.done));if(!left){TV.ph='end';return tvR()}
  return frame(`<b>${esc(S.teams[TV.act].n)} to pick</b><span class="sp"></span>`,`<div class="gb">${TV.grid.map((c,i)=>`<div class="gh">${esc(c.n)}</div>`).join('')}${[0,1,2,3,4].map(j=>TV.grid.map((c,i)=>`<button class="bl" style="--c:${['#c8323a','#2467b8','#1f8f4e','#b5377a','#0f7f86'][i]}" data-cell="${i}:${j}" ${c.c[j].done?'disabled':''} aria-label="${esc(c.n)} for ${j+1}">${c.c[j].done?'':j+1}</button>`).join('')).join('')}</div>`,S.teams.map((t,i)=>`<div class="tp ${i===TV.act?'on':''}"><span>${esc(t.n)}</span><b>${TV.sc[i]}</b></div>`).join('')+'<button class="ghost" data-tv="fin">Finish</button>','bd','board'),SFX.music('lobby')}
 const r=rd(),K=KIND[r.k],it=item();
 if(ph==='intro'){SFX.music('');SFX.play('title');
  return frame(TV.id==='night'?`<b>Round ${TV.ri+1} of ${TV.rounds.length}</b><span class="sp"></span>`:'<span class="sp"></span>',introHtml(r.x2?'':r.k,r.x2?'Double Points Finale':K.name,r.x2?'Three last questions, everything worth double. Fingers up, one to four.':K.rule),'<button class="pri" data-tv="play">Let\'s go</button>','',key)}
 if(ph==='stand'){SFX.music('lobby');frame('<b>The scores so far</b><span class="sp"></span>',bars(),`<button class="pri" data-tv="nextRound">Next round</button>`,'',key);const l=S.teams.map((t,i)=>({s:TV.sc[i],o:(TV.prev||[])[i]||0}));runBars(l);TV.prev=TV.sc.slice();return}
 const no=TV.cell?`<b>${esc(it.topic)} for ${TV.cell.v}</b>`:`<b>${r.x2?'Finale, double points':K.name}</b><span>${TV.i+1} of ${r.items.length}</span>`;
 if(ph==='ask'){
  S.seen[it.id]=1;SFX.music(r.k==='tune'?'':r.k==='list'?'lobby':'think');
  if(r.k==='sketch'&&it.s)return skDraw(it,no);
  const own=K.own&&r.k!=='sketch',t=tvT(),timed=K.timed&&t;
  const nw=frame(`${no}<span class="sp"></span>${timed?`<div class="clock" id="clk">${t}</div>`:''}`,K.ask(it),`${own?pills(i=>r.k==='tiles'?i===it.b:i===TV.act):''}${K.extra?K.extra(it):''}${r.k==='sketch'?'<button class="pri" data-tv="skgo">I\'ve got it, start drawing</button>':`<button class="${K.extra&&r.k!=='list'?'pri':'okb'}" data-tv="rev">${r.k==='tiles'?'Give up':own?'Show the rest':'Reveal'}</button>`}`,'',key);if(nw&&isOpt(r.k))deal();
  if(r.k==='sketch')peek(it);if(r.k==='tiles'&&it.b!=null)tyFocus();
  if(timed)tvClock(t,()=>{const m=document.getElementById('tvm');if(m){const u=document.createElement('div');u.className='upb';u.textContent=K.up;m.appendChild(u)}});
  return;
 }
 // reveal
 save();const last=!TV.cell&&TV.i>=r.items.length-1,lastR=TV.ri>=TV.rounds.length-1;
 frame(`${no}<span class="sp"></span>${r.k==='list'?'':r.k==='tiles'?'':`<span class="got">Tap who got it: +${worth()}</span>`}`,K.rev(it),`${pills(i=>TV.giv[i])}<button class="pri" data-tv="next">${TV.cell?'Board':last?(lastR?'Final scores':'Scores'):'Next'}</button>`,'rv',key);SFX.music('');hold1(isOpt(r.k)?1250:500);
}
let clkEnd=0;
function tvClock(t,done){clkEnd=Date.now()+t*1000;let lastS=t;tvTick=setInterval(()=>{const l=(clkEnd-Date.now())/1000,c=document.getElementById('clk'),s=Math.max(0,Math.ceil(l));if(c)c.style.setProperty('--p',Math.max(0,l/t));if(!c){clearInterval(tvTick);return}if(s!==lastS){lastS=s;c.textContent=s;c.classList.toggle('low',s<=5);if(s<=5&&s>0)SFX.play('tick',1)}if(l<=0){clearInterval(tvTick);tvTick=null;SFX.music('');bell(false);done()}},100)}
// leaderboard: rows start in the old order and slide past each other to the new one
const barRows=l=>{const mx=Math.max(1,...l.map(x=>x.s));return `<div class="bars">${l.map((x,i)=>({...x,i})).sort((a,b)=>b.s-a.s).slice(0,8).map((t,i)=>`<div class="br" data-i="${t.i}"><span>${t.av||''}${esc(t.n)}</span><div style="width:${10+Math.max(0,t.s)/mx*50}%;${t.c||`background:${TC[t.i%4]};color:${t.i%4===2?'#2a1a00':'#fff'}`}">${t.s}</div></div>`).join('')}</div>`};
const bars=()=>barRows(S.teams.map((t,i)=>({n:t.n,s:TV.sc[i]})));
function runBars(l){
 const rows=[...stage.querySelectorAll('.br')];if(CALM.matches||!rows.length)return;
 const y=rows.map(e=>e.offsetTop),old=rows.slice().sort((a,b)=>l[b.dataset.i].o-l[a.dataset.i].o||rows.indexOf(a)-rows.indexOf(b)),mo=Math.max(1,...l.map(x=>x.o));
 rows.forEach((e,i)=>{const x=l[e.dataset.i],b=e.lastElementChild,w=b.style.width;e.animate([{transform:`translateY(${y[old.indexOf(e)]-y[i]}px)`},{transform:'none'}],{duration:800,delay:900,easing:'cubic-bezier(.5,0,.2,1)',fill:'backwards'});b.animate([{width:10+x.o/mo*50+'%'},{width:w}],{duration:800,delay:200,easing:'cubic-bezier(.3,.7,.2,1)',fill:'backwards'});b.textContent=x.o;setTimeout(()=>{if(b.isConnected){count(b,x.o,x.s,800);SFX.play('score',i)}},200+i*60)});
 setTimeout(()=>rows[0]&&rows[0].isConnected&&SFX.play('whoosh'),900);
}
// podium: third, second, then the winner
const winV=x=>x.k&&/s$/i.test(x.n)?' win!':' wins!';
const podium=(l,more='')=>{l=l.slice().sort((a,b)=>b.s-a.s);const top=l.slice(0,3),rk=x=>l.filter(y=>y.s>x.s).length,t1=top.filter(x=>rk(x)===0),o=[top[1],top[0],top[2]].filter(Boolean);
 return `<div class="crown">${!l.length||l[0].s<=0?'Nobody scored. Impressive.':t1.length>1?'It\'s a draw!':esc(l[0].n)+winV(l[0])}</div><div class="pod">${o.map(x=>`<div class="pc p${rk(x)+1}">${x.av?`<div class="pav">${x.av}</div>`:''}<b>${esc(x.n)}</b><div><span>${rk(x)+1}</span><i>${x.s} point${x.s===1?'':'s'}</i></div></div>`).join('')}</div>${l.length>3?`<p class="rest">${l.slice(3,9).map(x=>`<span>${x.k?'':x.av||''}${esc(x.n)} <b>${x.s}</b></span>`).join(' ')}${l.length>9?` and ${l.length-9} more`:''}</p>`:''}${more}`};
function finale(ok,T=2050){SFX.music('');if(CALM.matches){SFX.play('win');return}const me=stage.querySelector('.pod');SFX.play('drum',T/1000-.05);hold1(T+550);const on=()=>me&&me.isConnected;setTimeout(()=>{if(!on())return;if(!ok)return SFX.play('aww');SFX.play('win');burst();for(let i=0;i<6;i++)setTimeout(()=>on()&&FX.firework(),500+i*520)},T);setTimeout(()=>on()&&SFX.music('lobby'),7000)}
function tvEnd(){
 if(!TV.banked){TV.banked=true;TV.sc.forEach((s,i)=>{S.teams[i].s+=s});save()}
 const l=S.teams.map((t,i)=>({n:t.n,s:TV.sc[i]}));
 frame('<b>Final scores</b><span class="sp"></span>',podium(l),`<button class="ghost" data-tv="leave">All games</button><button class="pri" data-tvgo="${TV.id}">Play again</button>`,'win','end');finale(Math.max(...TV.sc)>0);
}
const midGame=()=>RM?!['lobby','end'].includes(RM.ph):TV&&(TV.ph==='race'||TV.sc.some(x=>x>0)&&TV.ph!=='end'||TV.i>0||TV.ri>0&&TV.ph!=='end');
function tvAct(a,b){
 if(wiping||!TV&&a!=='quit'&&a!=='leave')return;const it=TV&&TV.rounds&&(TV.cell||TV.rounds.length)?item():null;
 ({quit(){if(midGame()||RM&&pid().some(i=>i!=='me'&&live(i))){SFX.play('tap');modal.innerHTML=`<div class="modal"><div role="alertdialog" aria-label="End the game"><h3 style="margin-top:0">End the game?</h3><p>${RM?'Everyone\'s phones will drop out.':'The scores from this game won\'t be saved.'}</p><div class="row"><button class="pri" data-tv="stay">Keep playing</button><button class="ghost" data-tv="leave">End it</button></div>${RM&&RM.ng>0&&RM.game!=='p_crown'?'<button class="gold start" style="margin-top:10px" data-r="crown">Crown tonight\'s champion first</button>':''}</div></div>`}else tvAct('leave')},stay(){modal.innerHTML=''},leave(){modal.innerHTML='';SFX.music('');roomClose();tvStop();TV=null;sess(false);wake(false);stage.innerHTML='';home()},
  play(){wipe(()=>{if(!TV)return;TV.ph='ask';TV.giv={};tvR()})},
  rev(){tuneStop();const k=rd().k;TV.ph='rev';tvR();if(isOpt(k)){const m=stage.querySelector('.rv');SFX.play('suspense');setTimeout(()=>{if(m&&m.isConnected&&TV&&TV.ph==='rev'&&m.classList.contains('rv')){SFX.play('right');const y=m.querySelector('.yes,.stamp');if(y)FX.at(y,26)}},CALM.matches?0:900)}else{SFX.play('right');if(k!=='list'&&k!=='tiles')burst()}},
  clue(){it.n++;SFX.play('deal',it.n);tvR()},
  strike(){it.st++;SFX.play('wrong');jolt();if(it.st>=3){it.st=0;TV.act=(TV.act+1)%S.teams.length}tvR();const m=document.querySelector('.tv .xs');if(m)m.classList.add('sh')},
  tune(){tunePlay(it.t)},
  tile(){it.bad=null;tileUp(it);tvR()},count(){const x=it.bad;if(x)tilesWin(it,x.b,x.w)},
  skgo(){it.s=1;tvR()},
  next(){TV.giv={};
   if(TV.cell){TV.cell.ref.done=true;TV.cell=null;TV.act=(TV.act+1)%S.teams.length;return wipe(()=>{if(TV){TV.ph='board';tvR()}})}
   if(TV.i<rd().items.length-1){TV.i++;TV.ph='ask';TV.act=(TV.act+1)%S.teams.length}
   else return wipe(()=>{if(!TV)return;TV.ph=TV.ri<TV.rounds.length-1?'stand':'end';tvR()});tvR()},
  nextRound(){wipe(()=>{if(!TV)return;TV.ri++;TV.i=0;TV.ph='intro';tvR()})},fin(){TV.ph='end';tvR()},spin2(){spinWheel()},race(){race()},again(){derbyBets()}
 })[a]?.();
}
// ---------- tunes ----------
let tuneO=[],tuneTo=0;
function tuneStop(){tuneO.forEach(o=>{try{o.stop()}catch(e){}});tuneO=[];clearTimeout(tuneTo);const e=document.getElementById('eq');if(e)e.classList.remove('on')}
function tunePlay(t){
 tuneStop();try{SFX.ready();
 const N={c:0,d:2,e:4,f:5,g:7,a:9,b:11},B=.36;let at=actx.currentTime+.12;
 t.split(' ').forEach(x=>{const [n,d]=x.split(':'),len=(+d||1)*B;if(n!=='r'){const m=12*(+n.slice(-1)+1)+N[n[0]]+(n[1]==='#'?1:0),f=440*2**((m-69)/12);
  [[1,'triangle',.22],[2,'sine',.07]].forEach(([h,ty,v])=>{const o=actx.createOscillator(),g=actx.createGain();o.type=ty;o.frequency.value=f*h;g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(v,at+.02);g.gain.exponentialRampToValueAtTime(.001,at+Math.max(.12,len*.95));o.connect(g).connect(SFX.mode?SFX.bus():actx.destination);o.start(at);o.stop(at+len+.02);tuneO.push(o)})}
  at+=len});
 const e=document.getElementById('eq');if(e)e.classList.add('on');tuneTo=setTimeout(()=>{const q=document.getElementById('eq');if(q)q.classList.remove('on')},(at-actx.currentTime)*1000);
 const b=document.querySelector('[data-tv=tune]');if(b)b.textContent='Play it again'}catch(e){}
}
// ---------- sofa sketch ----------
function peek(it){const p=document.getElementById('peek'),off=()=>{p.textContent='Hold to peek';p.classList.remove('on')},on=e=>{e.preventDefault();p.textContent=it.a;p.classList.add('on')};
 p.addEventListener('pointerdown',on);['pointerup','pointerleave','pointercancel'].forEach(x=>p.addEventListener(x,off));p.addEventListener('contextmenu',e=>e.preventDefault());p.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')on(e)});p.addEventListener('keyup',off)}
let SK=null;
function skDraw(it,no){
 SK={st:[],c:'#111',it};
 frame(`${no}<span class="sp"></span><div class="clock" id="clk">75</div>`,'<canvas id="skc" aria-label="Drawing area"></canvas>',`${['#111','#c8323a','#2467b8','#1f8f4e','#e8902a'].map((c,i)=>`<button class="sw ${i?'':'on'}" data-sw="${c}" style="--c:${c}" aria-label="Colour ${i+1}"></button>`).join('')}<button class="ghost" data-skc="undo">Undo</button><button class="ghost" data-skc="clear">Clear</button><button class="okb" data-skc="done">Done</button>`,'sk');
 skSize();const c=document.getElementById('skc');let cur=null;
 const pt=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
 c.addEventListener('pointerdown',e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(x){}cur={c:SK.c,p:[pt(e)]};SK.st.push(cur);skPaint()});
 c.addEventListener('pointermove',e=>{if(cur){cur.p.push(pt(e));skPaint()}});['pointerup','pointercancel'].forEach(x=>c.addEventListener(x,()=>{cur=null}));
 tvClock(KIND.sketch.secs,skDone);
}
function skSize(){const c=document.getElementById('skc');if(!c)return;const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);c.width=r.width*d;c.height=r.height*d;skPaint()}
function skPaint(){const c=document.getElementById('skc');if(!c)return;const x=c.getContext('2d');x.fillStyle='#fffdf7';x.fillRect(0,0,c.width,c.height);x.lineCap=x.lineJoin='round';x.lineWidth=Math.max(5,c.height/45);
 SK.st.forEach(s=>{x.strokeStyle=s.c;x.beginPath();s.p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a*c.width,b*c.height));if(s.p.length===1)x.lineTo(s.p[0][0]*c.width+.1,s.p[0][1]*c.height);x.stroke()})}
function skDone(){const c=document.getElementById('skc');if(c)SK.it.img=c.toDataURL('image/png');tvAct('rev')}
// ---------- wheel ----------
const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
const wheelBox=w=>{
 const n=w.length,col=['#c8323a','#f2b632','#1f8f4e','#2467b8'],seg=w.map((x,i)=>{const a=i/n*2*Math.PI-Math.PI/2,b=(i+1)/n*2*Math.PI-Math.PI/2,m=(i+.5)/n*360-90,c=n%4===1&&i===n-1?'#b5377a':col[i%4];
  return `<path d="M100 100L${100+96*Math.cos(a)} ${100+96*Math.sin(a)}A96 96 0 ${n<=2?1:0} 1 ${100+96*Math.cos(b)} ${100+96*Math.sin(b)}Z" fill="${c}"/><text transform="rotate(${m} 100 100)" x="190" y="103.5" text-anchor="end" ${x[0].length>11?`textLength="${Math.min(66,x[0].length*5.2)}" lengthAdjust="spacingAndGlyphs"`:''} fill="${c==='#f2b632'?'#2a1a00':'#fff'}">${esc(cut(x[0],16))}</text>`}).join('');
 return `<div class="wbox"><div class="wclip"><svg id="wsvg" viewBox="0 0 200 200" aria-hidden="true">${seg}<circle cx="100" cy="100" r="13" fill="#fff8ee"/><path d="M100 91l2.600 6 6.400.500-5 4.300 1.600 6.200-5.600-3.500-5.600 3.500 1.600-6.200-5-4.300 6.400-.500z" fill="#c8323a"/></svg></div><div class="rim">${[...Array(16)].map((_,i)=>`<i style="--r:${i*22.5}deg;--i:${i%2}"></i>`).join('')}</div><i class="ptr"></i></div>`};
function wheel(){
 const nm=ls.get('wh','f')==='n'&&names().length>1;
 TV.w=nm?shuf(names()).slice(0,14).map(n=>[n,n]):draw(WHEEL.fam.concat(S.adult?WHEEL.adult:[])).slice(0,12).map(x=>x.split('>'));TV.a=0;TV.nm=nm;
 frame(`<b>${nm?'Whose turn?':'Wheel of Forfeits'}</b><span class="sp"></span>`,`<div class="wh">${wheelBox(TV.w)}<div class="wres" id="wres" aria-live="polite">${nm?'Spin to pick someone':'Lost a round? Spin.'}</div></div>`,'<button class="pri" data-tv="spin2" id="spb">Spin the wheel</button>');
}
function spinWheel(){
 const n=TV.w.length,k=Math.floor(Math.random()*n),sv=document.getElementById('wsvg'),b=document.getElementById('spb'),res=document.getElementById('wres'),me=TV;if(!sv||b.disabled)return;b.disabled=true;res.textContent='Round it goes…';
 const from=TV.a%360,to=360*(CALM.matches?1:6)+360-((k+.5)/n*360)+(Math.random()-.5)*(300/n)*.8,dur=CALM.matches?300:5200,t0=performance.now();let seg=-1;const ptr=stage.querySelector('.ptr');SFX.play('whoosh');sv.parentNode.parentNode.classList.add('spin');
 const step=t=>{if(TV!==me||!sv.isConnected)return;const q=Math.min(1,Math.max(0,(t-t0)/dur)),a=from+(to-from)*(1-Math.pow(1-q,3.4));sv.style.transform=`rotate(${a}deg)`;const g=Math.floor(a/(360/n));if(g!==seg){seg=g;SFX.play('click');if(!CALM.matches)ptr.animate([{transform:'rotate(-22deg)'},{transform:'none'}],{duration:130})}
  if(q<1){tvStop.raf=requestAnimationFrame(step);return}TV.a=a;b.disabled=false;b.textContent='Spin again';sv.parentNode.parentNode.classList.remove('spin');SFX.play('right');FX.confetti(70);res.innerHTML=`<b>${esc(TV.w[k][0])}</b>${TV.nm?'':`<span>${esc(TV.w[k][1])}</span>`}`;fitTv()};
 tvStop.raf=requestAnimationFrame(step);
}
// ---------- reindeer derby ----------
const RUN=[['Gravy Boat','#c8323a'],['Turbo Ted','#2467b8'],['Tinsel Toes','#f2b632'],['Sir Trots','#1f8f4e'],['Nana\'s Slipper','#b5377a'],['Soggy Sprout','#0f7f86']];
const deer=c=>`<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M44 14l-2-10M42 8l-5-4M48 13l2-10M50 7l5-4" stroke="#e9d3b0" stroke-width="2.6" stroke-linecap="round" fill="none"/><g class="lg" stroke="#7a4a2a" stroke-width="4" stroke-linecap="round"><path d="M16 28l-5 13M21 29l3 12M36 29l-4 12M40 28l6 12"/></g><ellipse cx="28" cy="25" rx="17" ry="8.5" fill="#a0643a"/><path d="M38 26l5-13q7-3 12 3l3 4q-2 4-8 3l-4 8z" fill="#a0643a"/><circle cx="58" cy="19" r="3" fill="#ff4b4b"/><circle cx="50" cy="16" r="1.6" fill="#1b0d05"/><path d="M19 17h17v11H19z" fill="${c}"/><path d="M10 21q-5-2-5-6" stroke="#fff8ee" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`;
function derbyBets(){
 if(!TV.bet)TV.bet=S.teams.map(()=>-1);else TV.bet=S.teams.map(()=>-1);TV.ph='bets';TV.act=0;derbyView();
}
const lanes=()=>`<div class="lanes">${RUN.map(([n,c],i)=>`<button class="lane" data-lane="${i}" style="--c:${c}"><span class="ln">${esc(n)}</span><span class="who">${S.teams.map((t,j)=>TV.bet[j]===i?esc(t.n):'').filter(Boolean).join(', ')}</span><span class="run" id="run${i}">${deer(c)}</span></button>`).join('')}</div>`;
function derbyView(){const all=TV.bet.every(b=>b>=0);frame(`<b>${all?'Bets are in!':esc(S.teams[TV.act].n)+', tap your reindeer'}</b><span class="sp"></span>`,lanes(),pills(i=>!all&&i===TV.act)+`<button class="pri" data-tv="race" ${all?'':'disabled'}>And they're off!</button>`,'dby','bets');SFX.music('lobby')}
function race(){
 if(!TV.bet.every(b=>b>=0))return;TV.ph='race';const me=TV;
 frame('<b id="com">They\'re off!</b><span class="sp"></span>',lanes(),'<span class="got">3 points for the winner, 1 for second place</span>','dby go');
 const p=RUN.map(()=>0),v=RUN.map(()=>.07),fin=[];let last=0,ch=0,cm=0,hf=0,hot=false;SFX.play('title');SFX.music('race');
 const SAY=['{a} is flying!','{a} leads from {b}','{b} is closing in','{c} has stopped to look at a mince pie','{a} by an antler!','What a race this is'];
 const step=t=>{if(TV!==me||!document.getElementById('run0'))return;const dt=Math.min(.05,last?(t-last)/1000:0);last=t;
  if(t>ch){ch=t+650;RUN.forEach((_,i)=>v[i]=.035+Math.random()*.085)}
  p.forEach((x,i)=>{if(x<1){p[i]=Math.min(1,x+v[i]*dt);if(p[i]>=1)fin.push(i)}const e=document.getElementById('run'+i);e.style.left=`calc(${p[i]*100}% - ${p[i]} * var(--dw))`});
  if(t>hf){hf=t+115;SFX.play('hoof')}if(!hot&&Math.max(...p)>.78){hot=true;SFX.play('cheer',4);document.getElementById('com').textContent='Into the final stretch!';cm=t+2500}
  if(t>cm&&!fin.length){cm=t+2000;const o=p.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]).map(x=>RUN[x[1]][0]);const s=SAY[Math.floor(Math.random()*SAY.length)];document.getElementById('com').textContent=s.replace('{a}',o[0]).replace('{b}',o[1]).replace('{c}',o[5])}
  if(fin.length>=2){TV.bet.forEach((b,i)=>{const w=b===fin[0]?3:b===fin[1]?1:0;TV.sc[i]+=w;S.teams[i].s+=w});save();SFX.music('');SFX.play('win');burst();FX.at(document.getElementById('run'+fin[0]),40);TV.ph='raced';
   const top=document.querySelector('.tv .tvtop b'),bar=document.querySelector('.tv .tvbar');top.textContent=`${RUN[fin[0]][0]} wins! ${RUN[fin[1]][0]} second.`;bar.innerHTML=pills(i=>TV.bet[i]===fin[0])+'<button class="pri" data-tv="again">Next race</button>';document.querySelectorAll('.lane').forEach((l,i)=>l.classList.toggle('w',i===fin[0]));document.querySelector('.tv').classList.remove('go');fitTv();return}
  tvStop.raf=requestAnimationFrame(step)};
 tvStop.raf=requestAnimationFrame(step);
}
// ---------- how to get it on the telly ----------
function tvHelp(){
 back.hidden=false;stage.innerHTML='';route.set('tv');
 app.innerHTML=`<div class="big">Put it on the telly</div>
 <div class="panel"><h3 style="margin-top:0">iPhone to a TV with AirPlay</h3><ol class="steps"><li>Put the phone and the TV on the same Wi-Fi.</li><li>Swipe down from the top-right corner to open Control Centre.</li><li>Tap Screen Mirroring (two overlapping rectangles) and pick your TV. Type the code if it shows one.</li><li>Turn off Portrait Orientation Lock, in Control Centre too.</li><li>Come back here, start a big-screen game and turn the phone sideways. It fills the telly.</li></ol><p class="note">Works with an Apple TV, and with most recent Samsung, LG, Sony and Roku TVs.</p></div>
 <div class="panel"><h3 style="margin-top:0">TV not in the list?</h3><ol class="steps"><li><b>Cable:</b> an Apple USB-C or Lightning to HDMI adapter shows the phone on any TV.</li><li><b>Laptop:</b> plug it into the TV with HDMI and open the address below. Space reveals and moves on.</li><li><b>Android phone:</b> use Smart View, Cast or Screen cast in the quick settings.</li></ol><p class="addr">adamdowdall.github.io/christmas-games</p></div>
 <div class="panel"><h3 style="margin-top:0">Who does what</h3><p style="margin:0">One person holds the phone and hosts. Everyone else watches the telly and answers with fingers, shouting or pen and paper. Answers stay hidden until the host taps Reveal, so the host can play too.</p><p style="margin:10px 0 0"><b>Stop mirroring</b> before any game marked Secret screen. Those show a secret word.</p></div>
 <button class="pri start" data-act="toHome">Pick a game</button>`;
 window.scrollTo(0,0);
}
