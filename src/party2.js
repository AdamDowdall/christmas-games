// ---------- the pass-the-phone games, rebuilt so nobody has to pass a phone ----------
const inPacks=l=>PACKS.filter(p=>l.includes(p.id)&&(p.k!=='adult'||S.adult)&&(ls.get('mix','all')!=='any'||p.id[0]==='g')&&(ls.get('mix','all')!=='xmas'||p.id[0]!=='g'));
const wordsOf=l=>{const p=inPacks(l);return (p.length?p:PACKS.filter(x=>l.includes(x.id)&&x.k!=='adult')).flatMap(x=>x.w)};
const seats=n=>Array.from({length:liveIds().length*n},()=>({}));
const bigMk=ok=>`<div class="mk">${ok?'<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff"/><path d="M28 52l15 15 30-32" stroke="#1e9e52" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>':'<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff"/><path d="M33 33l34 34M67 33L33 67" stroke="#c8323a" stroke-width="11" stroke-linecap="round"/></svg>'}</div>`;
const flashFb=(ok,w)=>{const s=stage.querySelector('.pg');if(!s)return;const o=s.querySelector('.fb');if(o)o.remove();const d=document.createElement('div');d.className='fb '+(ok?'ok':'no');d.innerHTML=bigMk(ok)+`<div class="fbt">${ok?'Correct!':'Pass'}</div><div class="fbw">${esc(w||'')}</div>`;s.appendChild(d);setTimeout(()=>d.remove(),850)};
// one performer at a time, a minute each, as many words as they can
function perf(o){return {min:3,turns:[1,2],len:['once each','twice each'],items:()=>seats(PG[o.id].turns[RM.len]),rule:o.rule,perf:1,
 begin(){const used=new Set((RM.g.used||[]));let w=draw(o.words()).filter(x=>!used.has(x));if(w.length<12)w=draw(o.words());RM.g={a:turnOf(),w:w.slice(0,40),k:0,got:[],used:[...used]};pgPh('ready',0,[])},
 act(id,a,v){const g=RM.g,me=id===g.a;if(a==='start'&&RM.ph==='ready'&&me){SFX.play('gong');pgPh('perf',o.secs||60,[]);return}
  if(RM.ph!=='perf'||Date.now()-(g.at||0)<500)return 'x';const w=g.w[g.k],nx=(who,k)=>{g.got.push([w.split('>')[0],who,k]);S.seen[w]=1;g.used.push(w);g.at=Date.now();g.k=(g.k+1)%g.w.length};
  if(a==='who'&&me&&!o.fh&&RM.pl[v]&&v!==id){won(v,10);won(id,5);nx(v,1);SFX.play('right');return}
  if(a==='hit'&&o.fh&&!me&&+v===g.k){won(g.a,10);nx(g.a,1);SFX.play('right');return}
  if(a==='pass'&&(me||o.fh)&&(me||+v===g.k)){nx(0,0);SFX.play('back');return}
  if(a==='foul'&&o.ban&&!me&&+v===g.k){won(g.a,-5);nx(0,-1);SFX.play('buzz');jolt();return}return 'x'},
 time(){if(RM.ph==='ready')return pgPh('show');pgPh('show')},
 view(){const g=RM.g;return {a:g.a,k:g.k,got:RM.ph==='show'?g.got:g.got.slice(-1),c:g.got.filter(x=>x[2]===1).length}},
 priv(id){const g=RM.g;return RM.ph==='perf'&&((id===g.a)!==!!o.fh||o.ban&&id!==g.a)?{w:g.w[g.k]}:{}},
 html(m,id,c,p){const v=m.v,me=id===v.a,L=v.got[v.got.length-1],last=L?L[2]===1?`${nmO(m,L[1])}: ${esc(L[0])}!`:L[2]<0?`Banned word! It was ${esc(L[0])}`:o.fh?`Passed: ${esc(L[0])}`:'Passed':'';
  const card=w=>{const [t,b]=String(w||'').split('>');return `<div class="sec wd"><b>${esc(t)}</b>${b?`<ul>${b.split(',').map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`};
  if(m.ph==='ready')return {b:`<div class="who3 tall">${avO(m,v.a)}<b>${me?'Your turn!':`${nmO(m,v.a)} is up`}</b></div><p class="tvs">${me?o.you:o.them}</p>${me?'<button class="gold go3" data-r="act" data-a="start" data-v="1">I\'m ready</button>':''}`};
  if(m.ph==='perf'){
   if(me&&!o.fh)return {b:card(p.w)+`<p class="tvs hd3">Who got it?</p>`+pickL(m,id,{},'who',Object.keys(m.pl).filter(i=>i!==id).map(i=>avO(m,i)+`<span>${nmO(m,i)}</span>`),{v:Object.keys(m.pl).filter(i=>i!==id),c:'ppl'}),s:last||o.go,f:`<button class="ghost" data-r="act" data-a="pass" data-v="${v.k}">Pass</button>`,scr:1};
   if(o.fh)return me?{b:`<div class="iico">${ICON[PI(m.pg).ic]}</div>${ptext('Everyone else can see your word')}<p class="tvs">Listen to their clues and shout your guess</p>`,s:last||'What are you?',f:`<button class="ghost" data-r="act" data-a="pass" data-v="${v.k}">Pass</button>`}:{b:p.w?card(p.w):ptext(`${nmO(m,v.a)} is guessing`),s:last||`Give ${nmO(m,v.a)} clues. Don't say the word!`,f:p.w?`<button class="okb big5" data-r="act" data-a="hit" data-v="${v.k}">They got it!</button>`:''};
   return {b:o.ban&&p.w?card(p.w)+`<p class="tvs">${nmO(m,v.a)} mustn't say any of these. Your lips are sealed!</p>`:`<div class="who3 tall">${avO(m,v.a)}<b>${o.doing(nmO(m,v.a))}</b></div>${ptext(o.shout,'sm2')}`,s:last||`${v.c} so far`,f:o.ban&&p.w?`<button class="pri big5" data-r="act" data-a="foul" data-v="${v.k}">Banned word!</button>`:''}}
  return {b:`<div class="who3">${avO(m,v.a)}<b>${nmO(m,v.a)}: ${v.c} right</b></div><div class="rl">${v.got.map((x,i)=>`<div class="${x[2]===1?'':'off2'}" style="--i:${Math.min(i,9)*.4}"><b>${esc(x[0])}</b><small>${x[2]===1?nmO(m,x[1]):x[2]<0?'Banned word':'Passed'}</small></div>`).join('')||'<div><b>Time\'s up, and not a single one!</b></div>'}</div>`,scr:1}}}}
Object.assign(PG,{
 p_talk:perf({id:'p_talk',words:()=>wordsOf(['gfaces','gplaces','gfood','gthings','xmas']),rule:'Describe the word without saying it. Everyone else shouts. 10 points for guessing, 5 for describing.',you:'Describe each word without saying it. Tap whoever gets it first.',them:'Get ready to shout out the answer.',go:'Describe it, don\'t say it',doing:n=>`${n} is describing`,shout:'Shout it out!'}),
 p_act:perf({id:'p_act',secs:75,words:()=>wordsOf(['gact','gfilm','gsport','act']),rule:'Charades. Act it out in silence while everyone shouts. 10 points for guessing, 5 for acting.',you:'Act out each one without a sound. Tap whoever gets it first.',them:'Watch closely and shout it out.',go:'No talking!',doing:n=>`${n} is acting`,shout:'Shout it out!'}),
 p_hum:perf({id:'p_hum',secs:75,words:()=>wordsOf(['gsongs','songs']),rule:'Hum the tune, no words. First to shout the title gets 10 points, 5 for the hummer.',you:'Hum each song. No words! Tap whoever names it first.',them:'Listen, then shout the title.',go:'Hum it, no words',doing:n=>`${n} is humming`,shout:'Name that song!'}),
 p_fh:perf({id:'p_fh',fh:1,secs:60,words:()=>wordsOf(['gfilm','gfaces','gchar','ganimals','faces']),rule:'Phone on your forehead. Everyone else gives clues. Tilt down when you get it, up to pass. 10 points each.',you:'Tap ready, then hold your phone sideways on your forehead, screen facing out. If it asks about motion, tap Allow.',them:'You\'ll see the word. Give clues without saying it.'}),
 p_ban:perf({id:'p_ban',ban:1,secs:60,words:()=>{const m=mixOf(BAN_G,BAN);return S.adult?m.concat(BAN_A):m},rule:'Describe the word without the five banned ones. Two or more slip-ups will cost you.',you:'Describe the top word. Say a banned one and someone will catch you: minus 5.',them:'One team-mate at a time guesses with eyes shut. Everyone else watches for banned words.',go:'Avoid the banned words'})
});
// banned words: one guesser looks at their phone, the rest are referees
{const B=PG.p_ban,b0=B.begin,h0=B.html,a0=B.act;B.rule='Describe the word without saying the five banned ones. The guesser gets 10 points, you get 5. Say a banned word and lose 5.';
 B.begin=()=>{b0();const l=liveIds().filter(i=>i!==RM.g.a);RM.g.q=l[Math.floor(Math.random()*l.length)];pgSync()};
 const v0=B.view,p0=B.priv;B.view=()=>({...v0(),q:RM.g.q});B.priv=id=>id===RM.g.q?{}:p0(id);B.act=(id,a,v)=>a==='who'&&v!==RM.g.q||a==='foul'&&id===RM.g.q?'x':a0(id,a,v);
 B.html=(m,id,c,p)=>{const v=m.v,g=id===v.q;if(m.ph==='ready')return {b:`<div class="who3">${avO(m,v.a)}<b>${id===v.a?'You describe':nmO(m,v.a)+' describes'}</b></div><div class="who3">${avO(m,v.q)}<b>${g?'You guess':nmO(m,v.q)+' guesses'}</b></div><p class="tvs">${id===v.a||g||!id?'Everyone else listens for banned words.':'You\'re a referee. Tap the button if you hear a banned word.'}</p>${id===v.a?'<button class="gold go3" data-r="act" data-a="start" data-v="1">I\'m ready</button>':''}`};
  if(m.ph==='perf'&&id===v.a){const r=h0(m,id,c,p);r.b=r.b.replace(/<p class="tvs hd3">[\s\S]*$/,'');r.f=`<button class="okb big5" data-r="act" data-a="who" data-v="${v.q}">${nmO(m,v.q)} got it!</button>`+r.f;return r}
  if(m.ph==='perf'&&g){const r=h0(m,id,c,{});r.b=`<div class="who3 tall">${avO(m,v.a)}<b>${nmO(m,v.a)} is describing</b></div>${ptext('Shout it out!','sm2')}`;return r}return h0(m,id,c,p)}}
Object.assign(PG,{
 p_joke:{min:2,turns:[1,2],len:['once each','twice each'],items:()=>{const l=some(mixOf(JOKES_G,JOKES),liveIds().length*PG.p_joke.turns[RM.len]);return l.map(x=>{const [q,a]=x.split('~');return {q,a}})},rule:'Read the joke out in your best cracker voice. 5 points for a laugh, 3 for a groan.',
  begin(){RM.g={a:turnOf(),v:{}};pgPh('tell',0,[])},act(id,a,v){const g=RM.g;if(a==='told'&&RM.ph==='tell'&&id===g.a){SFX.play('drum',.6);pgPh('vote',30,pid().filter(i=>i!==g.a));return}v=+v;if(a!=='vote'||RM.ph!=='vote'||id===g.a||v!==0&&v!==1)return 'x';g.v[id]=v},
  time(){if(RM.ph==='tell')return pgPh('vote',30,pid().filter(i=>i!==RM.g.a));for(const i in RM.g.v)won(RM.g.a,RM.g.v[i]?3:5);if(Object.keys(RM.g.v).length)SFX.play('cheer',1.2,.2);pgPh('show')},
  view(){return {a:RM.g.a,q:pit().q,p:RM.ph==='tell'?0:pit().a,v:RM.ph==='show'?RM.g.v:0}},priv(id){return id===RM.g.a?{p:pit().a}:{}},
  html(m,id,c,p){const v=m.v,me=id===v.a,o=['Ha ha!','Groan'];if(m.ph==='tell')return {b:ptext(esc(v.q))+(me?`<div class="sec"><p>Punchline</p><b class="pl2">${esc(p.p||'')}</b></div><button class="gold go3" data-r="act" data-a="told" data-v="1">I've said it</button>`:`<div class="who3">${avO(m,v.a)}<b>${nmO(m,v.a)} is telling it</b></div>`),s:me?'Read it out, pause, then the punchline':'Can you guess the punchline?'};
   const top=ptext(esc(v.q),'sm2')+`<div class="tva pa">${esc(v.p)}</div>`;return m.ph==='vote'?{b:top+(me||!id?'':pickL(m,id,c,'vote',o,{c:'two2'})),s:me?'How did it go down?':'Be fair'}:{b:top+split(m,o)}}},
 p_wheel:{min:2,turns:[1,2],len:['once each','twice each'],items:()=>seats(PG.p_wheel.turns[RM.len]),rule:'Take turns to spin. Do the forfeit and get 10 points. Everyone else decides if you really did it.',
  begin(){const w=RM.g.w&&RM.i%6?RM.g.w:draw(WHEEL.fam.concat(S.adult?WHEEL.adult:[])).slice(0,12);RM.g={w,a:turnOf(),v:{}};pgPh('spin',0,[])},
  act(id,a,v){const g=RM.g;if(a==='spin'&&RM.ph==='spin'&&id===g.a)return PG.p_wheel.time();v=+v;if(a!=='vote'||RM.ph!=='dare'||id===g.a||v!==0&&v!==1)return 'x';g.v[id]=v},
  time(){const g=RM.g;if(RM.ph==='spin'){g.k=Math.floor(Math.random()*g.w.length);g.j=(Math.random()-.5)*.8;pgPh('whirl',5.4,[]);RM.tot=0;return}if(RM.ph==='whirl'){SFX.play('right');return pgPh('dare',0,pid().filter(i=>i!==g.a))}
   const l=Object.values(g.v);if(l.filter(x=>x===0).length>=l.length/2)won(g.a,10);pgPh('show')},
  view(){const g=RM.g;return {w:g.w.map(x=>x.split('>')[0]),a:g.a,k:RM.ph==='spin'?-1:g.k,j:g.j,t:RM.ph==='dare'||RM.ph==='show'?g.w[g.k]:0,v:RM.ph==='show'?g.v:0}},
  html(m,id,c){const v=m.v,me=id===v.a;if(m.ph==='spin'||m.ph==='whirl')return {b:wheelBox(v.w.map(x=>[x])),cls:'whl',s:m.ph==='whirl'?'Round it goes…':me?'Your turn to spin!':`${nmO(m,v.a)} to spin`,f:me&&m.ph==='spin'?'<button class="gold big5" data-r="act" data-a="spin" data-v="1">Spin!</button>':''};
   const [t,d]=v.t.split('>'),top=`<div class="who3">${avO(m,v.a)}<b>${me?'Your forfeit':nmO(m,v.a)}</b></div><div class="sec"><b>${esc(t)}</b><p>${esc(d||'')}</p></div>`;
   return m.ph==='dare'?{b:top+(id&&!me?pickL(m,id,c,'vote',['They did it!','Chickened out'],{c:'two2',col:['#1f8a4c','#c8323a']}):''),s:me?'Go on then!':'Did they really do it?'}:{b:top+split(m,['Did it','Chickened out'])}}},
 p_brain:{min:2,len:[6,12],items:n=>some(mixOf(BRAIN.any,BRAIN.xmas),n).map(q=>({q})),rule:'Everyone types the first thing that comes to mind. 5 points for every person who thinks the same.',
  begin(){RM.g={v:{}};pgPh('write',40,pid())},act(id,a,v){const t=tidy(v);if(a!=='type'||RM.ph!=='write')return 'x';if(!t)return 'Type something';RM.g.v[id]=t},
  time(){const g=RM.g,o=[];for(const i in g.v){const s=o.find(x=>norm(x.t)===norm(g.v[i])||grade(g.v[i],[x.t]));s?s.by.push(i):o.push({t:g.v[i],by:[i]})}o.sort((a,b)=>b.by.length-a.by.length);o.forEach(x=>x.by.forEach(i=>won(i,5*(x.by.length-1))));g.o=o;pgPh('show')},
  view(){return {q:pit().q,o:RM.ph==='show'?RM.g.o:0}},
  html(m,id){const v=m.v;return m.ph==='write'?{b:ptext(`Name ${esc(v.q)}`),i:id?askBox('First thing you think of','Match the others',0,30):'',s:'Think like everyone else'}:{b:ptext(`Name ${esc(v.q)}`,'sm2')+`<div class="rl">${v.o.map((x,i)=>`<div class="${x.by.length>1?'truth':''}" style="--i:${i}"><b>${esc(x.t)}</b><small>${x.by.map(j=>nmO(m,j)).join(', ')}</small>${faces(m,x.by)}</div>`).join('')||'<div><b>Nobody answered!</b></div>'}</div>`,scr:1}}},
 p_five:{min:2,len:[3,6],items:n=>shuf(LETTERS).slice(0,n).map(l=>({l,c:shuf([...new Set(mixOf(FIVE_G,FIVE))]).slice(0,5)})),rule:'One letter, five categories. 10 points if nobody else wrote it, 5 if they did.',
  begin(){RM.g={f:{},x:{}};pgPh('five',90,pid())},
  act(id,a,v){const g=RM.g;if(a==='five'&&RM.ph==='five'){if(!Array.isArray(v))return 'x';g.f[id]=v.slice(0,5).map(tidy);return}
   if(a==='x'&&RM.ph==='check'){v=String(v);const [c,p]=v.split(':');if(!g.f[p]||!g.f[p][+c]||p===id)return 'x';const s=g.x[v]=g.x[v]||[];const i=s.indexOf(id);i<0?s.push(id):s.splice(i,1);return}return 'x'},
  out(c,p){return (RM.g.x[c+':'+p]||[]).length>Math.max(1,liveIds().length-1)/2},
  ok(c,p){const t=RM.g.f[p]&&RM.g.f[p][c]||'';return !!t&&norm(t)[0]===pit().l.toLowerCase()&&!PG.p_five.out(c,p)},
  time(){const g=RM.g;if(RM.ph==='five')return pgPh('check',0,[]);for(let c=0;c<5;c++){const l=Object.keys(g.f).filter(p=>PG.p_five.ok(c,p));l.forEach(p=>won(p,l.some(q=>q!==p&&norm(g.f[q][c])===norm(g.f[p][c]))?5:10))}pgPh('show')},
  view(){const g=RM.g,it=pit();return {l:it.l,c:it.c,r:RM.ph==='five'?0:it.c.map((_,c)=>Object.keys(g.f).filter(p=>g.f[p][c]).map(p=>[p,g.f[p][c],PG.p_five.ok(c,p)?1:0,(g.x[c+':'+p]||[]).length]))}},
  html(m,id){const v=m.v,L=`<div class="ltr">${esc(v.l)}</div>`;if(m.ph==='five')return id?{b:`<form class="five5" data-five>${L}${v.c.map((c,i)=>`<label for="f5${i}">${esc(c)}<input id="f5${i}" maxlength="30" autocomplete="off" spellcheck="false" enterkeyhint="${i<4?'next':'send'}" placeholder="${esc(v.l)}…"></label>`).join('')}<button class="okb start" type="submit">Done</button></form>`,s:'Everything starts with '+esc(v.l),scr:1}:{b:L+`<div class="ord">${v.c.map(c=>`<span>${esc(c)}</span>`).join('')}</div>`};
   return {b:`${v.c.map((c,k)=>`<div class="f5r"><b>${esc(c)}</b><div>${v.r[k].map(([p,t,ok,x])=>`<button ${id&&m.ph==='check'&&p!==id?`data-r="act" data-a="x" data-v="${k}:${p}"`:'disabled'} class="${ok?'':'bad5'}">${avO(m,p)}<span>${esc(t)}</span>${x?`<i>${x}</i>`:''}</button>`).join('')||'<em>Nothing</em>'}</div></div>`).join('')}`,s:m.ph==='check'?'Tap any answer you object to. Most votes knocks it out.':'',scr:1}}},
 p_grid:{min:2,len:[10,25],items:n=>Array.from({length:n},()=>({})),rule:'Take turns to pick a topic and a number. Everyone answers. Bigger numbers are harder and worth more.',
  begin(){let G0=RM.g.b;if(!G0){const t=shuf(topics());while(t.length<5)t.push(shuf(TOPICS.map(x=>x[0]).filter(k=>!t.includes(k)&&k!=='kidz'))[0]);G0=t.slice(0,5).map(k=>({k,n:TOPICS.find(x=>x[0]===k)[1],d:[0,0,0,0,0]}))}RM.g={b:G0,a:turnOf(),v:{}};pgPh('choose',30,[RM.g.a])},
  pickC(i,j){const g=RM.g,c=g.b[i],a=MC[c.k],s=Math.floor(j*a.length/5),e=Math.floor((j+1)*a.length/5);c.d[j]=1;g.w=(j+1)*5;const q=draw(a.slice(s,e))[0];S.seen[q]=1;g.it=mk({q,k:c.k});pgPh('vote',tvT()||25,pid())},
  act(id,a,v){const g=RM.g;if(a==='cell'&&RM.ph==='choose'&&id===g.a){const [i,j]=String(v).split(':').map(Number);if(!g.b[i]||g.b[i].d[j]!==0)return 'x';PG.p_grid.pickC(i,j);return}v=+v;if(a!=='vote'||RM.ph!=='vote'||!g.it.opts[v])return 'x';g.v[id]=v},
  time(){const g=RM.g;if(RM.ph==='choose'){const l=g.b.flatMap((c,i)=>c.d.map((d,j)=>d?0:[i,j])).filter(Boolean);return PG.p_grid.pickC(...l[Math.floor(Math.random()*l.length)])}for(const i in g.v)if(g.v[i]===g.it.ok)won(i,g.w);pgPh('show')},
  view(){const g=RM.g,p=RM.ph;return p==='choose'?{a:g.a,b:g.b}:{t:g.it.topic,w:g.w,q:g.it.q,o:g.it.opts,ok:p==='show'?g.it.ok:-1,v:p==='show'?g.v:0}},
  html(m,id,c){const v=m.v,CO=['#c8323a','#2467b8','#1f8f4e','#b5377a','#0f7f86'];if(m.ph==='choose'){const me=id===v.a;return {b:`<div class="gb g5">${v.b.map(x=>`<div class="gh">${esc(x.n)}</div>`).join('')}${[0,1,2,3,4].map(j=>v.b.map((x,i)=>`<button class="bl" style="--c:${CO[i]}" ${me&&!x.d[j]?`data-r="act" data-a="cell" data-v="${i}:${j}"`:''} ${x.d[j]?'disabled':''} aria-label="${esc(x.n)} for ${(j+1)*5}">${x.d[j]?'':(j+1)*5}</button>`).join('')).join('')}</div>`,s:me?'Your pick!':`${nmO(m,v.a)} is picking`}}
   if(m.ph==='vote')return {b:`<p class="tvk">${esc(v.t)} for ${v.w}</p>`+ptext(esc(v.q),'sm2')+pickL(m,id,c,'vote',v.o.map(esc)),scr:1};
   return {b:ptext(esc(v.q),'sm2')+`<div class="rl">${v.o.map((t,i)=>`<div class="${i===v.ok?'truth':'off2'}" style="--i:${i===v.ok?4:i}"><b>${esc(t)}</b>${faces(m,Object.keys(v.v).filter(j=>v.v[j]===i))}</div>`).join('')}</div>`,scr:1}}}
});
Object.assign(PMORE,{p_grid:['Bauble Board','grid','gold'],p_fh:['Forehead Frenzy','fh','red'],p_talk:['Chatterbox','talk','blue'],p_ban:['Zip It!','ban','orange'],p_act:['Mime Time','act','pink'],p_hum:['Hum Bug','hum','gold'],p_brain:['Same Brain','brain','gold'],p_five:['Festive Five','five','blue'],p_joke:['Cracker Jokes','joke','green'],p_wheel:['Wheel of Forfeits','wheel','pink']});
Object.assign(ONPH,{grid:['p_grid'],fh:['p_fh'],talk:['p_talk'],ban:['p_ban'],act:['p_act'],hum:['p_hum'],brain:['p_brain'],five:['p_five'],joke:['p_joke'],wheel:['p_wheel']});
// forehead: the guesser's phone is the card, and tilting it scores. Buttons only if motion is blocked
{const F=PG.p_fh,b0=F.begin,a0=F.act,v0=F.view,h0=F.html;
 F.begin=()=>{b0();RM.g.nt=0};
 F.act=(id,a,v)=>{const g=RM.g,me=id===g.a;if(a==='start'){if(RM.ph!=='ready'||!me)return 'x';pgPh('lift',5,[]);return}
  if(a==='notilt'){if(!me||RM.ph!=='perf'||g.nt)return 'x';g.nt=1;return}
  if(a==='tilt'){const [k,y]=String(v).split(':').map(Number);if(!me||RM.ph!=='perf'||g.nt||k!==g.k)return 'x';const w=g.w[k];if(y===1){won(id,10);SFX.play('right')}else SFX.play('back');g.got.push([w,y===1?id:0,y===1?1:0]);S.seen[w]=1;g.used.push(w);g.at=Date.now();g.k=(k+1)%g.w.length;return}
  if(!g.nt)return 'x';return a0(id,a,v)};
 F.time=()=>{if(RM.ph==='lift'){SFX.play('gong');return pgPh('perf',F.secs,[])}pgPh('show')};F.secs=60;
 F.view=()=>({...v0(),nt:RM.g.nt});F.priv=id=>{const g=RM.g;return RM.ph==='perf'&&(id!==g.a||!g.nt)?{w:g.w[g.k]}:{}};
 F.html=(m,id,c,p)=>{const v=m.v,me=id===v.a;
  if(m.ph==='lift')return me?{b:'<div class="cd5" id="cd5"></div><p class="tvs">Sideways, on your forehead, screen facing out</p>',s:'Tilt down: got it. Tilt up: pass.',cls:'fhx'}:{b:`<div class="who3 tall">${avO(m,v.a)}<b>${nmO(m,v.a)} is getting ready</b></div><div class="cd5" id="cd5"></div>`,s:`Give ${nmO(m,v.a)} clues. Don't say the word!`};
  if(m.ph==='perf'&&!v.nt){if(me)return {b:tiltOn()?`<div class="fhw2">${esc(p.w||'')}</div>`:ptext('Phone on your forehead'),cls:'fhx'};
   if(p.w)return {b:`<div class="sec wd"><b>${esc(p.w)}</b></div><p class="tvs">${nmO(m,v.a)} tilts down for got it, up to pass.</p>`,s:`${v.c} right so far. Don't say the word!`}}
  return h0(m,id,c,p)}}
const fhMine=()=>{const x=pctx();return !!(x&&x.m&&x.m.pg==='p_fh'&&x.m.ph==='perf'&&x.m.v&&!x.m.v.nt&&x.id===x.m.v.a)};
// score straight away on this phone; the room catches up a moment later. One tilt per word, however slow the connection
const fhTilt=y=>{const x=pctx(),m=x.m,k=m.n+':'+m.v.k,w=(m.pv&&m.pv[x.id]||{}).w;if(x.tk===k||!w)return false;x.tk=k;flashFb(y===1,w);if(PJ){if(y===1){bell(true);burst()}else SFX.play('back')}if(navigator.vibrate)navigator.vibrate(y?[40,40,40]:120);pgSend('tilt',m.v.k+':'+y);return true};
const GSEC=[['Quiz and buzzers',['room','p_grid','p_near','p_lot','p_five']],['Bluff and create',['p_cards','p_fib','p_sketch','p_elf']],['Act, hum and describe',['p_act','p_fh','p_talk','p_ban','p_hum']],['Votes and laughs',['p_point','p_wyr','p_never','p_brain','p_joke','p_wheel','p_pud','p_derby']]];
function runWheel(x,m,mn){const sv=mn.querySelector('#wsvg'),pt=mn.querySelector('.ptr'),n=m.v.w.length,to=360*(CALM.matches?1:6)+360-((m.v.k+.5+m.v.j*.5)/n*360),dur=CALM.matches?300:4900,t0=performance.now();let sg=-1;mn.querySelector('.wbox').classList.add('spin');const f=t=>{if(!sv.isConnected)return;const q=Math.min(1,Math.max(0,(t-t0)/dur)),a=to*(1-Math.pow(1-q,3.4));sv.style.transform=`rotate(${a}deg)`;const g=Math.floor(a/(360/n));if(g!==sg){sg=g;if(RM)SFX.play('click');if(!CALM.matches)pt.animate([{transform:'rotate(-22deg)'},{transform:'none'}],{duration:130})}if(q<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
// ---- one QR code for the whole evening ----
const ICO_MENU='<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const menuBtn=()=>`<button class="snd ghost" data-r="menu" aria-label="Menu: invite, change game, sound, end">${ICO_MENU}</button>`;
const joinTx=()=>`<b>${WEB.replace(/\/$/,'').replace('/','/<wbr>')}</b>`;
const roomMenu=()=>{modal.innerHTML=`<div class="modal"><div role="dialog" aria-label="Room menu"><div class="mq">${qrSvg(joinUrl())}<div><p>Late to the party? Scan to join.</p><div class="code2">${RM.code}</div><button class="gold" data-r="share">Send the link</button></div></div><div class="mrow"><button class="cream" data-r="chx">Back to the game</button><button class="pri" data-r="chg">Change game</button><button class="ghost" data-snd aria-label="Sound: ${SNDL[SFX.mode]}">${sndIc()}</button><button class="ghost" data-tv="quit">End the room</button></div></div></div>`};
function hostView(){
 RG='room';CUR='host';back.hidden=false;stopTick();roomClose();leave();tvStop();TV=null;stage.innerHTML='';route.set('host');const nt=noTv();setTimeout(enter,0);
 app.innerHTML=`<div class="big">Everyone plays together</div>${canLink()?'':noWeb()}
 ${oldRoom()&&canLink()?`<button class="gold start" style="margin-bottom:14px" data-r="resume">Carry on with room ${esc(oldRoom().code)}</button>`:''}
 <label class="fld" for="mename">Your name<input id="mename" maxlength="14" value="${esc(ls.get('me',''))}" placeholder="Your name"></label>${charPick()}
 <h3>Is there a telly?</h3><div class="chips"><button class="chip" data-r="tv0" aria-pressed="${nt}">No, just phones</button><button class="chip" data-r="tv1" aria-pressed="${!nt}">Yes, this screen is on the telly</button></div>
 <div class="stick"><button class="pri start" data-r="openh" ${canLink()?'':'disabled'}>Open the room</button></div>
 <ol class="how"><li>Everyone scans one QR code. Nothing to install, no accounts.</li><li>Pick from ${GSEC.flatMap(x=>x[1]).length} games. Nobody has to scan again.</li><li>Latecomers can join halfway through.</li></ol>`;window.scrollTo(0,0);
}
