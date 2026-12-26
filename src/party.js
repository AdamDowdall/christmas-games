// ---------- party games where every phone has its own private screen ----------
// The host runs the round and sends everyone the shared view plus their own secret part.
const isP=()=>!!RM&&RM.game!=='room';
const allOf=(...o)=>{const ks=['fam','kids'].concat(S.adult?['adult']:[]);return ks.flatMap(k=>mixOf((o[1]||{})[k],o[0][k]))};
const some=(l,n)=>{l=draw(l).slice(0,n);l.forEach(x=>S.seen[x]=1);return l};
const liveIds=()=>pid().filter(live),turnOf=()=>{const c=RM.tc=RM.tc||{},l=liveIds().sort((a,b)=>RM.pl[a].t-RM.pl[b].t),h=l.map(i=>c[i]).filter(x=>x!=null),mn=PG[RM.game].turns||!h.length?0:Math.min(...h);l.forEach(i=>{if(c[i]==null)c[i]=mn});if(!PG[RM.game].turns)l.forEach(i=>{const o=l.filter(j=>j!==i).map(j=>c[j]);if(o.length)c[i]=Math.max(c[i],Math.min(...o)-1)});const lj=RM.g.j||RM.g.a,w=l.sort((a,b)=>c[a]-c[b]||(a===lj)-(b===lj))[0]||pid()[0];c[w]=(c[w]||0)+1;return w};
const won=(id,p)=>{if(RM.pl[id]&&p){RM.won[id]=(RM.won[id]||0)+p;RM.pl[id].s+=p}};
const tidy=(t,n=60)=>{t=String(t||'').replace(/\s+/g,' ').trim().slice(0,n).replace(/[.\s]+$/,'');return t.charAt(0).toUpperCase()+t.slice(1)};
const numOf=t=>{const m=String(t).replace(/,/g,'').match(/-?\d+(\.\d+)?/);return m?+m[0]:NaN};
const tally=()=>{const c={};Object.values(RM.g.v).forEach(x=>c[x]=(c[x]||0)+1);return c};
// drawing helpers
const nmO=(m,i)=>i==='santa'?'Santa':esc((m.pl[i]||['Someone'])[0]),avO=(m,i)=>avSvg((m.pl[i]||[])[2]),faces=(m,l)=>l.length?`<span class="avr">${l.slice(0,8).map(i=>avO(m,i)).join('')}</span>`:'';
const ptext=(t,c='')=>`<div class="tvq pq2 ${c}">${t}</div>`,gapTx=q=>esc(q).replace('____','<u class="gap"></u>'),gapIn=(q,a)=>{const t=tidy(a);return esc(q).replace('____',()=>`<u class="fill">${esc(/^____/.test(q)?t:t)}</u>`)};
const pickL=(m,id,ctx,a,opts,o={})=>`<div class="plist n${opts.length} ${o.c||''}">${opts.map((h,i)=>{const p=ctx.pick;return id&&!o.view?`<button data-r="act" data-a="${a}" data-v="${o.v?o.v[i]:i}" ${p!=null||o.no===i||o.v&&o.no===o.v[i]?'disabled':''} class="${p!=null&&String(p)===String(o.v?o.v[i]:i)?'mine':p!=null||o.no===i||o.v&&o.no===o.v[i]?'nope':''}" style="--c:${o.col?o.col[i]:TC[i%4]};--t:${!o.col&&i%4===2||o.dark===i?'#2a1a00':'#fff'}">${h}</button>`:`<div style="--c:${o.col?o.col[i]:TC[i%4]};--t:${!o.col&&i%4===2||o.dark===i?'#2a1a00':'#fff'}">${h}</div>`}).join('')}</div>`;
const askBox=(label,ph,num,max=60)=>`<form class="typer" data-typer data-act2 autocomplete="off"><label for="tyi">${esc(label)}</label><div><input id="tyi" maxlength="${max}" ${num?'inputmode="decimal"':''} autocomplete="off" autocorrect="${num?'off':'on'}" spellcheck="${!num}" enterkeyhint="send" placeholder="${ph}"><button class="okb" type="submit">Send</button></div></form>`;
const wait2=m=>{const l=(m.rq||[]).filter(i=>!(m.in||[]).includes(i));return !l.length?'All in!':l.length<4?`Waiting for ${l.map(i=>nmO(m,i)).join(' and ').replace(/ and (?=.* and )/g,', ')}`:`${m.in.length} of ${m.rq.length} in`};
const PALET=['#1b1b22','#d3323c','#2467b8','#1f8f4e','#e8902a','#8a4fc0','#ffffff'];
const PG={
 p_fib:{min:2,len:[5,10],items:n=>some(mixOf(FIBS.any,FIBS.xmas),n).map(x=>{const [q,a,...d]=x.split('~');return {q,a,d}}),
  rule:'Everyone writes a fake answer. Then spot the truth. 10 points for the truth, 5 for each person you fool.',
  begin(){RM.g={f:{},v:{}};pgPh('write',80,pid())},
  act(id,a,v){const it=pit(),g=RM.g;
   if(a==='type'&&RM.ph==='write'){const t=tidy(v);if(!t)return 'Type something first';if(grade(t,[it.a]))return 'That\'s the real answer! Make one up instead.';g.f[id]=t;return}
   if(a==='vote'&&RM.ph==='vote'){v=+v;if(!g.o[v])return 'Pick one';if(g.o[v].by.includes(id))return 'That one is yours';g.v[id]=v;return}return 'x'},
  time(){const it=pit(),g=RM.g;
   if(RM.ph==='write'){const o=[{t:tidy(it.a),ok:1,by:[]}];for(const i in g.f){const s=o.find(x=>norm(x.t)===norm(g.f[i]));if(s)s.by.push(i);else o.push({t:g.f[i],by:[i]})}for(const d of it.d)if(o.length<4&&!o.some(x=>norm(x.t)===norm(d)))o.push({t:tidy(d),by:[],h:1});g.o=shuf(o);return pgPh('vote',45,pid())}
   for(const i in g.v){const o=g.o[g.v[i]];if(o.ok)won(i,10);else o.by.forEach(b=>won(b,5))}pgPh('show')},
  view(){const g=RM.g,p=RM.ph;return {q:pit().q,o:p==='vote'?g.o.map(x=>x.t):0,r:p==='show'?g.o.map((x,i)=>({t:x.t,ok:x.ok,by:x.by,h:x.h,pk:Object.keys(g.v).filter(j=>g.v[j]===i)})).sort((a,b)=>(a.ok||0)-(b.ok||0)||a.pk.length-b.pk.length):0}},
  priv(id){const i=RM.ph==='vote'?RM.g.o.findIndex(x=>x.by.includes(id)):-1;return {no:i}},
  html(m,id,c,p){const v=m.v;if(m.ph==='write')return {b:ptext(gapTx(v.q)),i:id?askBox('Your fake answer','Make it sound true',0,40):'',s:'Write a fib to fill the gap'};
   if(m.ph==='vote')return {b:ptext(gapTx(v.q),'sm2')+pickL(m,id,c,'vote',v.o.map(esc),{no:p.no}),s:'Which one is true?',scr:1};
   return {b:ptext(gapIn(v.q,v.r.find(x=>x.ok).t).replace('class="fill"',`class="fill late" style="--l:${v.r.filter(x=>x.ok||x.pk.length||!x.h).length}"`),'sm2')+`<div class="rl slow2">${v.r.filter(x=>x.ok||x.pk.length||!x.h).map((x,i,l)=>`<div class="${x.ok?'truth':''}" style="--i:${i}"><b>${esc(x.t)}</b><small>${x.ok?'The truth':x.h?'A house fib':'Fib by '+x.by.map(j=>nmO(m,j)).join(' and ')}</small>${faces(m,x.pk)}</div>`).join('')}</div>`,scr:1}}},
 p_point:{min:3,len:[8,16],items:n=>some(allOf(LIKELY,LIKELY_G),n).map(q=>({q})),rule:'Vote for who fits best. 10 points if you agree with the crowd. If nobody agrees, nobody scores.',
  begin(){RM.g={v:{}};pgPh('vote',40,pid());RM.g.o=pid()},
  act(id,a,v){if(a!=='vote'||RM.ph!=='vote'||!RM.pl[v])return 'x';RM.g.v[id]=v},
  time(){const c=tally(),mx=Math.max(0,...Object.values(c));if(mx>1)for(const i in RM.g.v)if(c[RM.g.v[i]]===mx)won(i,10);pgPh('show')},
  view(){return {q:pit().q,o:pid(),c:RM.ph==='show'?tally():0,v:RM.ph==='show'?RM.g.v:0}},
  html(m,id,c){const v=m.v,q=ptext(`Who's most likely to ${esc(v.q)}?`,m.ph==='vote'?'':'sm2');if(m.ph==='vote')return {b:q+pickL(m,id,c,'vote',v.o.map(i=>avO(m,i)+`<span>${nmO(m,i)}</span>`),{v:v.o,c:'ppl'}),s:'Tap a name. Yes, you can pick yourself.',scr:1};return {b:q+votes(m,v.o,v.c,v.v),scr:1}}},
 p_wyr:{min:2,len:[8,16],items:n=>some(allOf(WYR,WYR_G),n).map(x=>{const [a,b]=x.split('~');return {a,b}}),rule:'Pick a side in secret. 5 points for being with the majority.',
  begin(){RM.g={v:{}};pgPh('vote',35,pid())},act(id,a,v){v=+v;if(a!=='vote'||RM.ph!=='vote'||v!==0&&v!==1)return 'x';RM.g.v[id]=v},
  time(){const c=tally(),x=c[0]||0,y=c[1]||0;if(x>1&&!y||y>1&&!x)RM.mt=(RM.mt||0)+1;if(x!==y)for(const i in RM.g.v)if(RM.g.v[i]===(x>y?0:1))won(i,RM.i===RM.items.length-1?10:5);pgPh('show')},
  view(){const it=pit();return {o:[it.a,it.b],l:RM.i===RM.items.length-1?1:0,v:RM.ph==='show'?RM.g.v:0}},
  html(m,id,c){return {b:ptext('Would you rather…','sm2')+(m.ph==='vote'?pickL(m,id,c,'vote',m.v.o.map(esc),{c:'two2'}):split(m,m.v.o)),s:m.ph==='vote'?m.v.l?'Last one: double points!':'Pick a side':''}}},
 p_never:{min:2,len:[8,16],items:n=>some(allOf(NEVER,NEVER_G),n).map(q=>({q})),rule:'Own up in secret, then guess how many of you have. Spot on is 10 points, one out is 4.',
  begin(){RM.g={v:{}};pgPh('vote',35,pid())},act(id,a,v){v=+v;if(a==='count'&&RM.ph==='count'){if(!(v>=0&&v<=7&&v%1===0))return 'x';RM.g.c[id]=v;return}if(a!=='vote'||RM.ph!=='vote'||v!==0&&v!==1)return 'x';RM.g.v[id]=v},
  time(){const g=RM.g,n=Math.min(7,Object.values(g.v).filter(x=>x===0).length);if(RM.ph==='vote'){if(!Object.keys(g.v).length)return pgPh('show');g.c={};return pgPh('count',25,pid())}for(const i in g.c)won(i,g.c[i]===n?10:Math.abs(g.c[i]-n)===1?4:0);pgPh('show')},view(){const g=RM.g,s=RM.ph==='show';return {q:pit().q,k:Math.min(7,pid().length),v:s?g.v:0,c:s?g.c||{}:0}},
  html(m,id,c){const o=['I have','Never!'],hv=m.ph==='show'?Math.min(7,Object.values(m.v.v||{}).filter(x=>x===0).length):0,sp=m.ph==='show'?Object.keys(m.v.c||{}).filter(i=>m.v.c[i]===hv&&m.pl[i]):[];return {b:ptext(`Never have I ever ${esc(m.v.q)}`)+(m.ph==='vote'?pickL(m,id,c,'vote',o,{c:'two2'}):m.ph==='count'?pickL(m,id,c,'count',Array.from({length:m.v.k+1},(_,i)=>i===0?'Nobody':i===7?'7 or more':String(i)),{c:m.v.k>4?'cnt8':'two2'}):split(m,o)+(sp.length?`<p class="tvs">Spot on: ${andL(sp.map(i=>nmO(m,i)))}</p>`:'')),s:m.ph==='vote'?'Be honest. It shows who in a moment.':m.ph==='count'?'How many of you have?':''}}},
 p_elf:{min:3,len:[3,6],items(n){const ps=PACKS.filter(p=>['gfood','gplaces','ganimals','gthings','gsport','gjobs'].includes(p.id));return draw(ps.flatMap(p=>p.w)).slice(0,n).map(w=>{S.seen[w]=1;const p=ps.find(x=>x.w.includes(w));return {w,p:p.n,o:shuf([w,...shuf(p.w.filter(x=>x!==w)).slice(0,5)])}})},
  rule:'Everyone gets the same secret word, except the odd elf. Say one clue each, then vote.',
  begin(){const l=shuf(liveIds());RM.g={e:l[l.length>1?1+Math.floor(Math.random()*(l.length-1)):0],v:{},l};pgPh('secret',0,[])},
  act(id,a,v){const g=RM.g;if(a==='vote'&&RM.ph==='vote'){if(!RM.pl[v]||v===id)return 'x';g.v[id]=v;return}if(a==='word'&&RM.ph==='last'&&id===g.e){g.gw=+v;setTimeout((n=>()=>RM&&RM.n===n&&PG.p_elf.time())(RM.n),350);return}return 'x'},
  time(){const g=RM.g;if(RM.ph==='secret')return pgPh('vote',60,g.l);
   if(RM.ph==='vote'){const c=tally(),mx=Math.max(0,...Object.values(c)),top=Object.keys(c).filter(i=>c[i]===mx);g.c=top.length===1&&top[0]===g.e;if(g.c){for(const i in g.v)if(g.v[i]===g.e&&i!==g.e)won(i,10);return live(g.e)?pgPh('last',30,[g.e]):pgPh('show')}won(g.e,15);return pgPh('show')}
   g.ok=g.gw!=null&&pit().o[g.gw]===pit().w;if(g.ok)won(g.e,10);pgPh('show')},
  view(){const g=RM.g,p=RM.ph;return {p:pit().p,l:g.l,e:p==='last'||p==='show'?g.e:0,o:p==='last'?pit().o:0,w:p==='show'?pit().w:0,c:p==='show'?g.c:0,ok:g.ok,v:p==='show'?g.v:0}},
  priv(id){return RM.ph==='secret'||RM.ph==='vote'?id===RM.g.e?{e:1}:RM.g.l.includes(id)?{w:pit().w}:{}:{}},
  html(m,id,c,p){const v=m.v;
   if(m.ph==='secret')return {b:(id?p.e?`<div class="sec elf"><p>You are the</p><b>Odd Elf!</b><p>The topic is ${esc(v.p)}. Blend in.</p></div>`:p.w?`<div class="sec"><p>The secret word is</p><b>${esc(p.w)}</b><p>Don't make your clue too easy</p></div>`:ptext('You\'re in from the next round.','sm2'):ptext('Look at your own phone. Keep it secret!'))+`<div class="ord">${v.l.map((i,n)=>`<span>${n+1}. ${avO(m,i)}${nmO(m,i)}</span>`).join('')}</div>`,s:'Go round in this order. One word each, out loud.'};
   if(m.ph==='vote')return {b:ptext('Who is the odd elf?','sm2')+pickL(m,id,c,'vote',v.l.map(i=>avO(m,i)+`<span>${nmO(m,i)}</span>`),{v:v.l,no:id,c:'ppl'}),s:c.pick!=null?wait2(m):p.w?`Your word: ${esc(p.w)}`:p.e?'You\'re the elf. Vote like you\'re not.':'Vote on your phone',scr:1};
   if(m.ph==='last')return {b:`<div class="who3">${avO(m,v.e)}<b>${nmO(m,v.e)} was the odd elf!</b></div>`+pickL(m,id,c,'word',v.o.map(esc),{view:id!==v.e}),s:id===v.e?'Caught! Guess the word to steal 10 points':'Caught! One last chance to guess the word',scr:1};
   const cn={};Object.values(v.v).forEach(x=>cn[x]=(cn[x]||0)+1);
   return {b:`<div class="who3">${avO(m,v.e)}<b>${nmO(m,v.e)} was the odd elf</b></div>${ptext(`The word was <u class="fill">${esc(v.w)}</u>`,'sm2')}<p class="tvs">${v.c?v.ok?'Caught, but guessed the word!':'Caught, and no idea what the word was.':'Got away with it! 15 points.'}</p>`+votes(m,v.l,cn,v.v),scr:1}}},
 p_sketch:{min:2,len:[6,12],items:n=>some(SKETCHES(),n).map(w=>({w})),rule:'One artist draws on their phone. Everyone sees it live and races to type the answer.',
  begin(){RM.ink=[];RM.g={a:turnOf(),ok:[],l:[]};pgPh('draw',85,pid().filter(i=>i!==RM.g.a))},
  act(id,a,v){const g=RM.g,w=pit().w;if(a!=='type'||RM.ph!=='draw'||id===g.a)return 'x';if(g.ok.includes(id))return;const q=gradeQ(v,[w],1);
   if(q&&q.ok){won(id,Math.max(4,15-3*g.ok.length));won(g.a,4);g.ok.push(id);SFX.play('right');return}
   if(q&&q.near)return '~'+q.near;g.l=[[id,tidy(v)],...g.l].slice(0,3);SFX.play('back');return 'Not that!'},
  time(){pgPh('show')},view(){const g=RM.g;return {a:g.a,ok:g.ok,l:g.l,w:RM.ph==='show'?pit().w:0}},priv(id){return id===RM.g.a?{w:pit().w}:{}},
  html(m,id,c,p){const v=m.v,art=id===v.a,cv=`<canvas id="ink" class="${art&&m.ph==='draw'?'art':''}" width="1000" height="750" aria-label="The drawing"></canvas>`;
   if(m.ph==='show')return {b:`<div class="tva">${esc(v.w)}</div>${cv}<p class="tvs">${v.ok.length?`Got it: ${v.ok.map(i=>nmO(m,i)).join(', ')}`:'Nobody got it!'}</p>`,cls:'sk2'};
   const got=v.ok.includes(id);
   return {b:cv,cls:'sk2',i:id&&!art&&!got?askBox('What is it?','Type your guess',0,40):'',s:art?`Draw <b class="dw">${esc(p.w||'')}</b>`:got?'You got it!':v.l.length?v.l.map(x=>`${nmO(m,x[0])}: ${esc(x[1])}?`).join('  '):`${nmO(m,v.a)} is drawing`,
    f:art?`<div class="pal">${PALET.map((x,i)=>`<button data-r="col" data-v="${i}" class="${(c.col||0)===i?'on':''}" style="--c:${x}" aria-label="${i===6?'Rubber':'Colour '+(i+1)}">${i===6?'Rub':''}</button>`).join('')}<button class="ghost" data-r="inkx">Clear</button></div>`:''}}},
 p_pud:{min:2,len:[5,10],items:n=>some(['fam'].concat(S.adult?['adult']:[]).flatMap(k=>mixOf(PUD_G[k],PUD[k])),n).map(q=>({q})),rule:'The pudding jumps between phones. Say an answer, then tap to throw it on. Bad answer? Send it back! Don\'t be holding it at the bang.',
  begin(){const l=shuf(liveIds());RM.g={l,h:l[0],at:Date.now(),bang:Date.now()+18000+Math.random()*26000};pgPh('bomb',0,[])},
  act(id,a,v){const g=RM.g;
   // sending it back: anyone but the person who gave the answer, once per pass, and never straight into the bang
   if(a==='back'){if(RM.ph!=='bomb'||(g.bc||0)>2||!g.pv||v!==g.pv||id===g.pv||!RM.pl[g.pv]||!live(g.pv))return 'x';g.h=g.pv;g.pv='';g.bk=1;g.bc=(g.bc||0)+1;g.at=Date.now();g.bang=Math.max(g.bang,g.at+5000);SFX.play('wrong');jolt();return}if(a!=='pass'||RM.ph!=='bomb'||id!==g.h||Date.now()-g.at<1400)return 'x';g.pv=id;g.bk=0;const l=g.l.filter(i=>RM.pl[i]&&live(i)),i=l.indexOf(id);g.h=l[(i+1)%l.length];g.at=Date.now();SFX.play('whoosh');return},
  tick(){const g=RM.g,l=g.bang-Date.now();if(l<=0)return PG.p_pud.time();const gap=l<6000?260:l<14000?480:850;if(Date.now()-(g.tk||0)>gap){g.tk=Date.now();SFX.play('tick',l<6000)}if(Date.now()-g.at>4000&&!live(g.h)){const l2=g.l.filter(live);if(l2.length){g.h=l2[0];g.at=Date.now();pgSync()}}},
  time(){const g=RM.g;pid().forEach(i=>i!==g.h&&won(i,5));SFX.play('bang');pgPh('show')},
  view(){const g=RM.g,l=g.l.filter(i=>RM.pl[i]&&live(i));return {q:pit().q,nx:l.length>2?l[(l.indexOf(g.h)+1)%l.length]:'',h:RM.g.h,pv:(RM.g.bc||0)>2?'':RM.g.pv||'',bk:RM.g.bk||0}},
  html(m,id){const v=m.v,mine=id===v.h;if(m.ph==='bomb')return {b:ptext(esc(v.q),'sm2')+(mine?`<button class="pudb" data-r="act" data-a="pass" data-v="1">${ICON.pud}<b>Pass it!</b></button>`:`<div class="who3 tall">${avO(m,v.h)}<b>${nmO(m,v.h)} has the pudding</b></div>${id&&v.nx===id?'<p class="tvs">You\'re next! Think of one.</p>':''}`),s:v.bk?mine?'Sent back! Give a better answer':`${nmO(m,v.h)} has to try again`:mine?'Say an answer out loud, then tap':'No repeats!',cls:mine?'hotp':'',f:id&&v.pv&&v.pv!==id?`<button class="cream" data-r="act" data-a="back" data-v="${v.pv}">Bad answer! Back to ${nmO(m,v.pv)}</button>`:''};
   return {b:`<div class="boom">Bang!</div><div class="who3">${avO(m,v.h)}<b>${nmO(m,v.h)} was holding it</b></div><p class="tvs">5 points to everyone else</p>`}}},
 p_derby:{min:1,len:[3,6],items:n=>Array.from({length:n},()=>({})),rule:'Back a reindeer, then tap to cheer it on. Cheering helps a little, luck does the rest. 15 points for the winner, 5 for second.',
  begin(){RM.g={v:{}};pgPh('bet',30,pid())},act(id,a,v){v=+v;if(a!=='vote'||RM.ph!=='bet'||!RUN[v])return 'x';RM.g.v[id]=v},
  time(){const g=RM.g;if(RM.ph==='bet'){g.b=shuf([0,1,2,3,4,5]).reduce((o,i,r)=>(o[i]=Math.round((9+r*.42+Math.random()*.4)*100)/100,o),[]);g.t=g.b.slice();g.ch={};const s=g.t.slice().sort((a,b)=>a-b);SFX.play('title');SFX.music('race');return pgPh('race',s[1]+.7,[])}
   const o=[0,1,2,3,4,5].sort((a,b)=>g.t[a]-g.t[b]);g.o=o;for(const i in g.v)won(i,(g.v[i]===o[0]?15:g.v[i]===o[1]?5:0)*(derbyX()?2:1));SFX.play('cheer',2);pgPh('show')},
  view(){const g=RM.g;return {x:derbyX(),t:RM.ph==='bet'?0:g.t,v:RM.ph==='bet'?0:g.v,o:RM.ph==='show'?g.o:0}},
  html(m,id,c){const v=m.v;if(m.ph==='bet')return {b:ptext(v.x?'Last race: double points!':'Back your reindeer','sm2')+pickL(m,id,c,'vote',RUN.map(r=>`<i class="dr">${deer(r[1])}</i><span>${esc(r[0])}</span>`),{col:RUN.map(r=>r[1]),dark:2,c:'ppl'}),scr:1};
   const bk=i=>Object.keys(v.v).filter(j=>v.v[j]===i);
   if(m.ph==='race')return {b:`<div class="lanes">${RUN.map(([n,k],i)=>`<div class="lane ${id&&v.v[id]===i?'mine2':''}"><span class="ln">${esc(n)}</span><span class="who">${bk(i).length?faces(m,bk(i)):''}</span><span class="run">${deer(k)}</span></div>`).join('')}</div>`,cls:'dby go',f:id&&v.v[id]!=null?`<button class="okb big5 chr" data-r="chr" style="--c:${RUN[v.v[id]][1]}">Tap to cheer!</button>`:'',s:id&&v.v[id]!=null?`Come on, ${esc(RUN[v.v[id]][0])}!`:'They\'re off!'};
   return {b:`<div class="who3 tall"><i class="dr">${deer(RUN[v.o[0]][1])}</i><b>${esc(RUN[v.o[0]][0])} wins!</b></div><div class="rl">${v.o.slice(0,3).map((r,i)=>`<div style="--i:${i}"><b>${i+1}. ${esc(RUN[r][0])}</b>${faces(m,bk(r))}</div>`).join('')}</div>`,scr:1}}},
 p_near:{min:2,len:[6,12],items:n=>some(mixOf(NEAR.any,NEAR.xmas),n).map(x=>{const [q,a]=x.split('~');return {q,a,n:numOf(a)}}).filter(x=>!isNaN(x.n)).slice(0,n),rule:'Every answer is a number. Closest gets 15 points, next closest 8, and 5 extra for spot on.',
  begin(){RM.g={v:{}};pgPh('write',50,pid())},act(id,a,v){const n=numOf(v);if(a!=='type'||RM.ph!=='write')return 'x';if(isNaN(n)||Math.abs(n)>1e12)return 'Type a number';RM.g.v[id]=n},
  time(){const n=pit().n,g=RM.g,l=Object.keys(g.v).map(i=>[i,Math.abs(g.v[i]-n)]).sort((a,b)=>a[1]-b[1]),d=[...new Set(l.map(x=>x[1]))];l.forEach(([i,x])=>won(i,(x===d[0]?15:x===d[1]?8:0)+(x===0?5:0)));g.l=l.map(x=>x[0]);pgPh('show')},
  view(){const s=RM.ph==='show';return {q:pit().q,a:s?pit().a:0,l:s?RM.g.l.map(i=>[i,RM.g.v[i]]):0}},
  html(m,id){const v=m.v;return m.ph==='write'?{b:ptext(esc(v.q)),i:id?askBox('Your number','0',1,14):'',s:'Closest wins'}:{b:ptext(esc(v.q),'sm2')+`<div class="tva num">${esc(v.a)}</div><div class="rl">${v.l.map(([i,n],k)=>`<div class="${k?'':'truth'}" style="--i:${k}"><b>${n.toLocaleString('en-GB',{useGrouping:!(n>1000&&n<2100)})}</b><small>${nmO(m,i)}</small>${avO(m,i)}</div>`).join('')||'<div><b>No guesses</b></div>'}</div>`,scr:1}}},
 p_lot:{min:1,len:[4,8],items:n=>some(mixOf(LISTS.any,LISTS.xmas),n).map(x=>{const [q,a]=x.split('~');return {q,a:a.split(',').map(y=>y.split('/')[0]),al:a.split(',').map(y=>y.split('/'))}}),rule:'Fill the board together. Type as many as you can. 3 points for each one you find first.',
  begin(){RM.g={o:{}};pgPh('find',75,[])},
  act(id,a,v){const it=pit(),g=RM.g;if(a!=='type'||RM.ph!=='find')return 'x';const q=it.a.map((x,i)=>[i,gradeQ(v,it.al[i])]).filter(x=>x[1]).sort((x,y)=>(y[1].ok?1:0)-(x[1].ok?1:0))[0];if(!q)return 'Not on the list';const i=q[0];if(g.o[i])return `${it.a[i]}: ${pn(g.o[i])} got there first`;g.o[i]=id;won(id,3);SFX.play('score',Object.keys(g.o).length);if(it.a.every((_,j)=>g.o[j]))setTimeout((n=>()=>RM&&RM.n===n&&PG.p_lot.time())(RM.n),900);return '+'+it.a[i]},
  time(){pgPh('show')},view(){const it=pit(),s=RM.ph==='show';return {q:it.q,a:it.a.map((x,i)=>RM.g.o[i]||s?[x,RM.g.o[i]||0]:[x[0],1])}},
  html(m,id){const v=m.v,n=v.a.length;return {b:ptext(esc(v.q),'sm2')+`<div class="lot n${n>9?12:n}">${v.a.map(([t,w])=>`<div class="lb ${w===1?'':w?'on':'miss'}">${w===1?`<b>${esc(t)}</b>${'_ '.repeat(4)}`:`${w?avO(m,w):''}<span>${esc(t)}</span>`}</div>`).join('')}</div>`,i:m.ph==='find'&&id?askBox('Type one, then another','Quick!',0,40):''}}}
};
const SKETCHES=()=>mixOf(SKETCH.any,SKETCH.xmas);
const votes=(m,ids,c,v)=>{const mx=Math.max(1,...Object.values(c));return `<div class="vb">${ids.slice().sort((a,b)=>(c[b]||0)-(c[a]||0)).slice(0,8).map((i,k)=>`<div class="${c[i]===mx?'top':''}" style="--i:${k}">${avO(m,i)}<b>${nmO(m,i)}</b><span style="--w:${(c[i]||0)/mx}">${c[i]||0}</span>${faces(m,Object.keys(v).filter(j=>v[j]===i))}</div>`).join('')}</div>`};
const split=(m,o,col=TC)=>{const v=m.v.v,l=k=>Object.keys(v).filter(i=>v[i]===k),n=Math.max(1,Object.keys(v).length);return `<div class="sp2">${o.map((t,k)=>{const q=l(k);return `<div style="--c:${col[k]};--w:${q.length/n};--t:${col[k]==='#f3b02a'?'#2a1a00':'#fff'}" class="${q.length>l(1-k).length?'top':''} ${q.length>6?'mini':''}"><b>${esc(t)}</b><strong>${q.length}</strong><div>${q.map(i=>`<span>${avO(m,i)}<em>${nmO(m,i)}</em></span>`).join('')||'<em>Nobody</em>'}</div></div>`}).join('')}</div>`};
// games you can move an open room to
const PMORE={p_wyr:['Tough Choices','wyr','pink'],p_never:['Never Have I Ever','never','red'],p_pud:['Pass the Pudding','pud','orange'],p_derby:['Reindeer Derby','derby','green'],p_near:['Near Enough','near','red'],p_lot:['Name the Lot','lot','gold']};
const PI=id=>{if(id==='p_crown')return {name:'Champion of the Night',ic:'night',c:'gold'};const g=G(id);return g?{name:g.name,ic:g.ic,c:g.c}:PMORE[id]?{name:PMORE[id][0],ic:PMORE[id][1],c:PMORE[id][2]}:{name:'Buzzer Night',ic:'buzz',c:'blue'}};
// existing games that can also be played with everyone on their own phone
const ONPH={night:['room','mix'],quiz2:['room','mc'],grid:['room','mc'],quiz:['room','quiz'],emoji:['room','emoji'],slow:['room','slow'],tune:['room','tune'],before:['room','before'],fact:['room','fact'],tiles:['room','pics'],near:['p_near'],list:['p_lot'],derby:['p_derby'],sketch:['p_sketch'],draw:['p_sketch'],odd:['p_elf'],wyr:['p_wyr'],likely:['p_point'],never:['p_never'],pud:['p_pud']};
// ---- running a round on the host ----
const pit=()=>RM.items[RM.i]||{};
function pgPh(ph,secs=0,need=[]){const R=RM;R.ph=ph;R.n++;R.got={};R.er={};R.need=need;R.at=Date.now();R.tot=secs*1000;R.end=secs?Date.now()+R.tot:0;R.ls=null;R.ctx.pick=null;
 if(ph==='show'){const w=Object.keys(R.won).length;if(!['p_pud','p_cards'].includes(R.game))SFX.play(w?'right':'aww');}else SFX.play(ph==='race'?'whoosh':ph==='twist'?'title':'open');save();rDraw();rCast()}
const pgEnd=now=>{const R=RM,f=()=>{R.ph='end';R.n++;rBank();rDraw();rCast()};now?f():rWipe(f)};
function pgGo(){
 const R=RM,P=PG[R.game];if(wiping||Date.now()-(R.at||0)<450)return;
 const next=soft=>rWipe(()=>{R.i++;R.won={};if(R.i===0){R.ph='how';R.n++;R.end=Date.now()+5600;R.tot=0;R.at=Date.now();rDraw();rCast()}else P.begin()},soft);
 if(R.ph==='lobby'||R.ph==='end'){const n=liveIds().length;if(R.game==='p_crown')return;if(n<P.min){toast(`This one needs at least ${P.min} players`);return}if(liveIds().some(i=>i!=='me'))pid().forEach(i=>{if(i!=='me'&&Date.now()-R.pl[i].seen>45000)delete R.pl[i]});R.tc={};R.gc={};R.mt=0;pid().forEach(i=>{R.pl[i].s=0;R.pl[i].ps=0});R.g={};R.items=P.mk?P.mk(n):P.items(R.game==='p_sketch'?evenOut(P.len[R.len],n):P.len[R.len]);R.i=-1;return next()}
 if(R.ph==='show'){if(R.i>=R.items.length-1&&P.turns&&liveIds().some(i=>(R.tc[i]||0)<P.turns[R.len]))R.items.push(P.items()[0]);if(P.over?P.over():R.i>=R.items.length-1)return P.aw?rWipe(()=>P.aw()||pgEnd(1)):pgEnd();if((R.i+1)%(P.st||3)===0)return rWipe(()=>{R.ph='stand';R.n++;rDraw();rCast()});return next(!(R.items[R.i+1]||{}).sp)}
 if(R.ph==='stand')return (P.over?P.over():R.i>=R.items.length-1)?P.aw?rWipe(()=>P.aw()||pgEnd(1)):pgEnd():next();if(R.ph==='how')return;P.time();
}
function pgAct(id,m){
 const R=RM;if(m.n!==R.n||!R.pl[id])return;R.sq=R.sq||{};const key=m.n+':'+m.s,ks=(R.sk=R.sk||{})[id]=(R.sk[id]||[]).slice(-14);if(ks.includes(key))return rCast();ks.push(key);R.sq[id]=key;
 const e=PG[R.game].act(id,String(m.a||''),m.v);if(m.n!==R.n)return;R.er[id]=e||'';
 if(!e&&R.ph==='write'&&!R.need.includes(id))R.need.push(id);
 if(!e&&R.need.includes(id)&&!R.got[id]){R.got[id]=1;if(!['p_sketch'].includes(R.game))SFX.play('lock');if(allIn()&&(R.fa=Date.now()))setTimeout((n=>()=>RM===R&&R.n===n&&allIn()&&PG[R.game].time())(R.n),750)}
 pgSync();
}
const allIn=()=>{const l=(RM.need||[]).filter(i=>RM.pl[i]&&live(i));return !RM.frz&&l.length>0&&l.every(i=>RM.got[i])&&!['judge','last'].includes(RM.ph)};
const pgSync=()=>{rDraw();rCast()};
function pgState(){
 const R=RM,P=PG[R.game],pl={},pv={},on=!['how','stand','end','lobby'].includes(R.ph);pid().forEach(i=>{pl[i]=[R.pl[i].n,R.pl[i].s,R.pl[i].av||0];if(on)pv[i]={s:(R.sq||{})[i],e:(R.er||{})[i],...(P.priv?P.priv(i):{})}});
 const o={t:'s',pg:R.game,ph:R.ph,n:R.n,go:0,pl,cap:cap(),i:R.i+1,of:P.of?P.of():R.items.length,nt:R.nt?1:0,l:R.end?Math.max(0,R.end-Date.now()):0,tt:R.tot,in:Object.keys(R.got||{}),rq:R.need||[],w:R.ph==='show'?R.won:{},pv};
 if(on)o.v=P.view();if(R.ph==='show'&&P.lst)o.lst=P.lst();if(R.ph==='stand'&&P.news)o.nw=P.news();if(R.ph==='end'&&R.g.aw)o.aw=R.g.aw;if(R.ph==='end'&&P.fin)o.hits=R.hits=R.hits||P.fin();else R.hits=0;if(R.ph==='end'){if(R.game!=='p_crown'){o.nx=nxCount();o.nt2=nightTop()}if(R.mt!=null&&R.items.length&&pid().length===2&&['p_wyr','p_brain'].includes(R.game))o.mt=[R.mt,R.items.length]}if(R.game==='p_sketch'&&R.ink){let k=0;while(R.ink[k]!==undefined)k++;o.ik=k}return o;
}
function pgHost(){const m=JSON.parse(JSON.stringify(pgState()));keep();SFX.music(['show','end','race','bomb','how','twist','awards'].includes(m.ph)?(m.ph==='race'?'race':''):m.ph==='stand'||m.ph==='secret'||m.ph==='draw'?'lobby':'think');RM.ctx.end=RM.end;pgPaint(stage,RM.ctx,m,RM.me?'me':null,true)}
function pgTick(){const R=RM,P=PG[R.game];if(holdOn())return;/* the host's own clock has to be moved on too, not just redrawn when somebody answers */if(['lobby','stand','end','show'].includes(R.ph))return;if(R.ph==='how'){if(Date.now()>R.end)P.begin();return}if(P.tick&&R.ph==='bomb'){P.tick();return}
 // someone's phone has dropped out: don't let the room wait for it
 if(Date.now()-(R.ck||0)>1000){R.ck=Date.now();if(R.up&&Date.now()-R.at>2500){if(allIn()&&Date.now()-(R.fa||0)>700)return P.time();const a=R.g&&(R.g.a||R.g.j);if(a&&!(R.pl[a]&&live(a))&&liveIds().length){if(R.game==='p_cards'&&R.ph==='judge')return P.crowd();if(['ready','tell','spin','choose'].includes(R.ph)){R.g.a=turnOf();if(R.g.q)R.g.q=PG.p_ban.whoG();if(R.ph==='choose'||R.ph==='tell')R.need=R.ph==='choose'?[R.g.a]:[];pgSync()}else if(['draw','perf','lift','dare'].includes(R.ph)){toast(`${pn(a)} has gone. Moving on.`);return P.time()}}}}
 if(!R.end)return;const l=R.end-Date.now(),s=Math.ceil(l/1000);if(s!==R.ls){R.ls=s;if(s<=5&&s>0&&R.ph!=='race'&&R.ph!=='twist')SFX.play('tick',1)}if(l<=0){R.end=0;P.time()}}
// ---- painting: each part of the screen only changes when its own content does, so typing is never interrupted ----
function pgPaint(box,x,m,id,host){
 let r=box.querySelector('.stage.pg');if(!r){box.innerHTML=`<div class="stage tv pj nt pg">${TVBG}<div class="tvtop"></div><div class="pstrip"></div><div class="pown"></div><div class="tvmain" id="tvm"></div><div class="pfoot"></div></div>`;r=box.firstElementChild;x.h={};x.mk=''}
 const [,tp,st,ow,mn,ft]=r.children,P=PG[m.pg],g=PI(m.pg),pv=m.pv&&m.pv[id]||{},me=id&&m.pl[id],put=(e,k,h)=>{if(x.h[k]===h)return false;x.h[k]=h;if(k==='m'&&P.mor&&x.mk===m.n+'|'+m.ph)P.mor(e,h);else e.innerHTML=h;return true};
 if(x.n!==m.n){x.n=m.n;x.pick=null;x.er='';x.sent=null;x.auto=0}if(pv.s&&x.sent===pv.s){x.sent=null;if(pv.e){x.pick=null;x.er=pv.e==='x'?'':pv.e;if(x.er&&x.er[0]!=='+')SFX.play('near')}else x.er=''}
 const rows=Object.entries(m.pl).map(([i,p])=>({id:i,n:p[0],s:+p[1]||0,o:(x.pv||{})[i]||0,av:avSvg(p[2])}));let o,after=null;
 if(m.ph==='how')o={b:`<div class="intro"><div class="iico">${ICON[g.ic]}</div><div class="iname" aria-label="${esc(g.name)}">${letters(g.name)}</div><p class="irule">${esc(P.rule)}</p></div>`};
 else if(m.pg==='p_crown'){o={b:`<div class="tvk">Champion of the night</div>`+podium(rows),cls:'win'};after=()=>{if(host)finale(true);else setTimeout(()=>{if(x.n===m.n){burst();SFX.play('win');for(let i=0;i<8;i++)setTimeout(()=>x.n===m.n&&FX.firework(1),500+i*420)}},CALM.matches?0:2050)}}
 else if(m.ph==='stand'){o={b:(P.std||barRows)(rows),scr:!!P.std,s:esc(m.nw||'The scores so far'),f:P.standF&&(host||m.cap===id)?P.standF():''};after=()=>{runBars(rows);x.pv=Object.fromEntries(rows.map(q=>[q.id,q.s]))}}
 else if(m.ph==='end'){o={b:(P.pod||podium)(rows,(m.mt?`<p class="rest">You two matched ${+m.mt[0]} times out of ${+m.mt[1]}</p>`:'')+nightHtml(m.nt2)+(P.more?P.more(m):'')),cls:(id&&m.pl[id]&&+m.pl[id][1]>0&&rows.every(q=>q.s<=+m.pl[id][1])?'iwon ':'')+'win'+(m.hits&&m.hits.length?' hasb':''),scr:!!(P.pod||m.hits&&m.hits.length)};after=()=>{x.pv={};if(host)finale(rows.some(q=>q.s>0));else setTimeout(()=>{if(x.n===m.n&&rows.some(q=>q.s>0)){burst();for(let i=0;i<4;i++)setTimeout(()=>x.n===m.n&&FX.firework(1),500+i*520)}},CALM.matches?0:2050)}}
 else{const f0=x.v5;o=P.html(m,id,x,pv);if(P.perf&&m.ph==='perf'){const q=m.v.got[0],k=m.n+':'+m.v.k;if(q&&f0&&f0!==k&&(x.un||0)===(m.v.u||0)&&f0.split(':')[0]===String(m.n)&&(id===m.v.a||!id||P===PG.p_fh)&&x.tk!==f0)setTimeout(()=>flashFb(q[2]===1,q[0]),0);x.v5=k;x.un=m.v.u||0}else x.v5=''}
 if(m.ph==='show'&&me){const w=+(m.w||{})[id]||0;o.s=`<span class="${w||m.pg==='p_cards'&&m.v.j===id?'yay':'sulk'}">${avSvg(me[2])}</span>`+(w?`+${w} points`:o.js||'No points this time');o.sc=w?'good res':'res'}
 const near=x.er&&x.er[0]==='~'?x.er.slice(1):'',plus=x.er&&x.er[0]==='+'?x.er.slice(1):'',sent=me&&(m.in||[]).includes(id);
 r.className=`stage tv pj nt pg th-${o.th||g.c} pg-${m.pg} ${id?'':'big4'} ${o.cls||''} ${m.ph==='show'?'shw':''}`;
 const live2=!['how','stand','end','show','twist','awards'].includes(m.ph);
 put(tp,'t',`<b>${me?avSvg(me[2])+`<span class="nm">${esc(me[0])}</span>`:esc(g.name)}</b>${(live2||m.ph==='show')&&!(host&&me&&live2&&m.tt)?`<span>${m.of?`${m.i} of ${m.of}`:`Card ${m.i}`}</span>`:''}<span class="sp"></span>${live2&&m.tt?'<div class="clock" id="clk"></div>':''}${me?`<span class="pscore">${+me[1]||0} pts</span>`:''}${host?menuBtn():'<button class="ghost" data-r="leave">Leave</button>'}`);
 let s=o.s||'',sc=o.sc||'';if(live2&&me){if(near){s='';}else if(plus){s=`${esc(plus)}! +3`;sc='good'}else if(x.er){s=esc(x.er);sc='bad'}else if(sent&&!['p_sketch','p_lot','p_elf'].includes(m.pg))s=wait2(m)}
 if(!id&&live2&&(m.rq||[]).length&&m.ph!=='judge'&&!['p_sketch'].includes(m.pg))s=(o.s?o.s+'. ':'')+wait2(m);
 st.className='pstrip '+sc;st.style.setProperty('--sl',m.pg==='p_fib'&&m.ph==='show'?m.v.r.filter(q=>q.ok||q.pk.length||!q.h).length*.55:m.pg==='p_cards'?1.6:.7);st.hidden=!s;put(st,'s',s);
 const own=near?`<div class="dym"><p>Did you mean</p><b>${esc(near)}?</b><div><button class="okb" data-r="pdy">Yes</button><button class="ghost" data-r="pdn">No, retype</button></div></div>`:sent&&!['p_sketch','p_lot'].includes(m.pg)?'':o.i||'';put(ow,'o',own);ow.hidden=!own;
 const mk=m.n+'|'+m.ph,b=o.b;mn.className=`tvmain ${x.mk===mk&&!P.mor?'still':''} ${o.scr&&id?'scr':''}`;
 const ch=put(mn,'m',b);if(ch&&!x.ty){}
 const cap2=host||m.cap===id,lab={show:m.lst?esc(m.lst):m.i>=m.of?'Final scores':'Next',awards:m.v&&m.v.k<m.v.of-1?'Next award':'Final scores',stand:'Carry on',end:'Play again',secret:'Everyone\'s had a turn. Vote!',check:'All agreed',dare:(m.in||[]).length?'That\'s the verdict':'Skip the vote'}[m.ph],q=host?'go':'pnext',c=cap2&&m.ph!=='how'&&!(P.perf&&m.ph==='perf'&&m.v&&m.v.a===id)&&m.pg!=='p_crown'?lab?`<button class="pri" data-r="${q}">${lab}</button>`:!['race','whirl'].includes(m.ph)?`<button class="ghost skp" data-r="${q}">${m.pg==='p_pud'?'End round':m.ph==='judge'?m.v&&(m.v.d||nlAll(m.v.sp))?'Skip to the vote':'Let everyone vote':'Skip'}</button>`:'':'';
 put(ft,'f',(o.f||'')+(m.ph==='end'?nxHtml(m.nx,host?RM.nv&&RM.nv.me:PJ&&PJ.nv,cap2):'')+(c||(!cap2&&['show','stand','end'].includes(m.ph)?'<p class="note">Waiting for the host</p>':''))+(cap2&&m.ph==='end'?'<button class="gold" data-r="chg">Another game</button>':'')+(m.ph==='end'&&m.hits&&m.hits.length&&(id||!host)?'<button class="cream" data-r="bpic">Save the best cards</button>':''));ft.hidden=!ft.innerHTML;
 if(ch||x.w!==r.clientWidth+'x'+mn.clientHeight){x.w=r.clientWidth+'x'+mn.clientHeight;if(!mn.classList.contains('scr'))P.fit?P.fit(mn):fitTv();else mn.style.setProperty('--k',1);moreCue(mn)}
 if(x.mk!==mk&&m.ph==='show'&&mn.classList.contains('scr'))setTimeout(()=>{const t=mn.querySelector('.slow2 .truth');if(t&&t.isConnected&&mn.scrollHeight>mn.clientHeight+8)t.scrollIntoView({block:'end',behavior:CALM.matches?'auto':'smooth'})},CALM.matches?0:mn.querySelectorAll('.slow2>div').length*550)
 if(x.mk!==mk){x.mk=mk;turnUp(m,id,me);if(after)after();if(m.ph==='awards'){if(host)SFX.play('drum',1);setTimeout(()=>{if(x.n!==m.n)return;const w=m.v.aw[1]===id;if(host||w){SFX.play(w?'win':'right');if(host)SFX.play('cheer',1.4,.2)}if(host||w)burst()},CALM.matches?0:1150)}if(m.ph==='race')runRace(x,m,mn);if(m.ph==='whirl')runWheel(x,m,mn);if(m.ph==='show'&&!host&&me&&m.pg!=='p_cards'){setTimeout(()=>{if(x.n===m.n){(m.w||{})[id]?(bell(true),burst()):SFX.play('back')}},m.pg==='p_cards'&&!CALM.matches?1150:m.pg==='p_fib'&&!CALM.matches?mn.querySelectorAll('.slow2>div').length*550:0)}if(m.ph==='bomb'&&m.v.h===id&&!host)SFX.play('near')}
 else if(ch&&m.ph==='bomb'&&m.v.h===id){SFX.play('near');if(navigator.vibrate)navigator.vibrate(80)}
 if(m.v&&m.v.hl){if(x.hl!=null&&x.hl!==m.v.hl[1])haUp((m.pl[m.v.hl[0]]||[])[2]);x.hl=m.v.hl[1]}else x.hl=0;
 if(P.fx)P.fx(x,m,id,host,mn);x.m=m;x.id=id;if(m.pg==='p_sketch'&&m.v){if(x.inkI!==m.i){x.inkI=m.i;x.ink=host?RM.ink:[];x.done=0}if(host)x.ink=RM.ink;inkPaint(x,ch)}
 pgClock(x);
}
const turnUp=(m,id,me)=>{if(!me||!m.v||!['ready','tell','spin','choose','draw'].includes(m.ph)&&!(m.pg==='p_cards'&&['pick','judge'].includes(m.ph)))return;const nl=m.pg==='p_cards',vr=nl&&(m.v.d||nlAll(m.v.sp)),mine=m.v.a===id||nl&&m.v.j===id;if(!mine||nl&&vr&&m.ph==='pick')return;SFX.play('near');if(nl&&m.ph==='judge'&&!vr&&m.v.sp!=='dip')return;slam(nl?vr?'You read them':'You\'re the judge':'Your turn',avSvg(me[2]))};
const pgClock=x=>{const c=document.getElementById('clk'),m=x.m,c5=document.getElementById('cd5');
 if(c5&&m){const s=String(Math.max(1,Math.ceil((x.end-Date.now())/1000)));if(c5.textContent!==s){c5.textContent=s;if(PJ)SFX.play('tick',1)}}
 // a new turn starts ready; if no motion readings turn up, ask for the buttons instead
 if(m&&m.pg==='p_fh'&&m.ph==='perf'&&x.id===m.v.a&&x.fhn!==m.n){x.fhn=m.n;T2.armed=false;if(PJ)SFX.play('gong');setTimeout(()=>{if(pctx()===x&&x.m.n===m.n&&fhMine()&&!tiltOn())pgSend('notilt',1)},900)}
 if(!c||!m||!m.tt)return;const l=Math.max(0,x.end-Date.now()),s=String(Math.ceil(l/1000));c.style.setProperty('--p',Math.min(1,l/m.tt));if(c.textContent!==s){c.textContent=s;c.classList.toggle('low',s<=5)}
 // time nearly up: hand in whatever has been typed
 if(l<900&&l>0&&x.auto!==m.n&&['write','five','pick'].includes(m.ph)){x.auto=m.n;const f=document.querySelector('[data-five]')||document.querySelector('[data-act2]');if(f&&[...f.querySelectorAll('input')].some(i=>i.value.trim()))f.requestSubmit()}};
const derbyX=()=>RM.items.length>1&&RM.i===RM.items.length-1?1:0;
// cheering: phones count their own taps and send the running total, so a lost message does no harm
function derbyCheer(id,m){const R=RM,g=R&&R.g;if(!g||R.game!=='p_derby'||R.ph!=='race'||m.n!==R.n||g.v[id]==null||!g.b)return;
 const s=(Date.now()-R.at)/1000,v=Math.floor(+m.v);if(!(v>0))return;g.ch[id]=Math.max(g.ch[id]||0,Math.min(v,Math.ceil(s*9)));
 const k=g.v[id],l=Object.keys(g.v).filter(i=>g.v[i]===k&&R.pl[i]&&live(i)),a=l.reduce((z,i)=>z+(g.ch[i]||0),0)/Math.max(1,l.length);
 if(g.t[k]>s+.5)g.t[k]=Math.max(s+.4,Math.min(g.t[k],Math.round((g.b[k]-.5*Math.min(1,a/42))*100)/100));
 const o=g.t.slice().sort((x,y)=>x-y);R.end=Math.max(Date.now()+300,R.at+(o[1]+.9)*1000);
 if(Date.now()-(g.cs||0)>400){g.cs=Date.now();rCast();const x=R.ctx;if(x&&x.m&&x.m.n===R.n&&x.m.v)x.m.v.t=g.t}}
function runRace(x,m,mn){const t0=performance.now(),e=[...mn.querySelectorAll('.run')],pp=[];let hf=0,cs=0;x.cz=0;const f=t=>{if(x.n!==m.n||!e[0].isConnected)return;const s=Math.max(0,(t-t0)/1000),T=x.m&&x.m.n===m.n&&x.m.v&&x.m.v.t||m.v.t;if(t>cs&&x.cz&&x.cz!==x.cy){cs=t+500;x.cy=x.cz;if(PJ)PJ.net&&PJ.net.send({t:'chr',id:PJ.id,n:m.n,v:x.cz});else derbyCheer('me',{n:m.n,v:x.cz})}e.forEach((r,i)=>{const q=Math.min(1,s/T[i]),p0=Math.min(1,Math.max(0,q+.07*Math.sin(s*(1.1+i*.23)+i*1.7)*Math.sin(Math.PI*q))),l0=pp[i];pp[i]=l0==null?p0:q>=1?Math.min(1,l0+Math.max(.004,(1-l0)*.3)):l0+(p0-l0)*.12;const p=pp[i];r.style.left=`calc(${p*100}% - ${p} * var(--dw))`});if(RM&&t>hf){hf=t+115;SFX.play('hoof')}requestAnimationFrame(f)};requestAnimationFrame(f)}
// ---- live drawing: small numbered pieces, so a lost one can be asked for again ----
const inkOk=c=>c===0||Array.isArray(c)&&c.length===2&&PALET[c[0]]&&Array.isArray(c[1])&&c[1].length<=120&&c[1].length%2===0&&c[1].every(n=>Number.isFinite(n)&&Math.abs(n)<2000);
function inkPaint(x,all){const cv=document.getElementById('ink');if(!cv||!x.ink)return;const g=cv.getContext('2d');if(all||!x.done){g.fillStyle='#fffdf7';g.fillRect(0,0,1000,750);x.done=0}
 while(x.ink[x.done]!==undefined){const c=x.ink[x.done++];if(c===0){g.fillStyle='#fffdf7';g.fillRect(0,0,1000,750);continue}const p=c[1];g.strokeStyle=c[0]===6?'#fffdf7':PALET[c[0]];g.lineWidth=c[0]===6?60:13;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);if(p.length===2)g.lineTo(p[0]+.1,p[1]);g.stroke()}}
const moreCue=e=>{e.classList.toggle('mr',e.classList.contains('scr')&&e.scrollHeight-e.scrollTop-e.clientHeight>20)};
document.addEventListener('scroll',e=>{if(e.target.id==='tvm')moreCue(e.target)},true);
const pctx=()=>PJ?PJ.ctx:RM&&RM.ctx;
const inkAdd=c=>{const x=pctx();if(!x||!x.ink||x.ink.length>1500)return;const k=x.ink.length;x.ink.push(c);inkPaint(x);if(PJ)PJ.net&&PJ.net.send({t:'ink',id:PJ.id,i:x.m.i,k,c});else RM.net&&RM.net.send({t:'ink',i:x.m.i,k,c})};
let pen=null;
const penXY=e=>{const c=document.getElementById('ink').getBoundingClientRect();return [Math.round((e.clientX-c.left)/c.width*1000),Math.round((e.clientY-c.top)/c.height*750)]};
const penFlush=()=>{if(!pen||!pen.p.length)return;const l=pen.p.slice(-2);inkAdd([(pctx()||{}).col||0,pen.p]);pen.p=[];pen.l=l};
document.addEventListener('pointerdown',e=>{if(!e.target.matches||!e.target.matches('#ink.art'))return;e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch(_){}pen={id:e.pointerId,p:penXY(e),l:null,f:0}});
document.addEventListener('pointermove',e=>{if(!pen||e.pointerId!==pen.id||!document.querySelector('#ink.art'))return;if(!pen.p.length&&pen.l)pen.p=pen.l.slice();(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]).forEach(q=>{const a=penXY(q),b=pen.p.slice(-2);if(Math.hypot(a[0]-b[0],a[1]-b[1])>5)pen.p.push(...a)});const t=performance.now();if(pen.p.length>2&&(t-pen.f>110||pen.p.length>90)){pen.f=t;penFlush()}});
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,e=>{if(pen&&e.pointerId===pen.id){if(document.querySelector('#ink.art'))penFlush();pen=null}}));
function pgInk(m,id){ // host side
 const R=RM;if(R.game!=='p_sketch'||m.i!==R.i+1)return;
 if(m.t==='inkq'){const k=Math.max(0,m.k|0),cs=[];for(let i=k;i<k+70&&R.ink[i]!==undefined;i++)cs.push(R.ink[i]);if(cs.length)R.net.send({t:'inkb',i:m.i,k,cs});return}
 if(R.ph!=='draw'||id!==R.g.a||!Number.isInteger(m.k)||m.k<0||m.k>1500||!inkOk(m.c))return;if(R.ink[m.k]===undefined){R.ink[m.k]=m.c;inkPaint(R.ctx);R.net.send({t:'ink',i:m.i,k:m.k,c:m.c})}}
function pjInk(J,m){const x=J.ctx;if(!x||!x.ink||m.i!==x.inkI||x.m.v.a===J.id)return;(m.t==='inkb'?m.cs:[m.c]).forEach((c,j)=>{if(inkOk(c)&&x.ink[m.k+j]===undefined)x.ink[m.k+j]=c});inkPaint(x)}
function pjInkSync(J,m){const x=J.ctx;if(!x||!x.ink||m.ik==null||!m.v||x.inkI!==m.i)return;if(m.v.a===J.id){if(m.ik<x.ink.length&&x.lk===m.ik)for(let k=m.ik;k<Math.min(x.ink.length,m.ik+12);k++)J.net.send({t:'ink',id:J.id,i:m.i,k,c:x.ink[k]});x.lk=m.ik}else if(x.done<m.ik){if(x.lk===x.done||x.done===0)J.net.send({t:'inkq',id:J.id,i:m.i,k:x.done});x.lk=x.done}}
// ---- a player's (or the playing host's) taps ----
let pseq=0;
function pgSend(a,v){const x=pctx();if(!x||!x.m)return;const s=(++pseq)+'.'+Math.random().toString(36).slice(2,6),o={t:'act',n:x.m.n,a,v,s};x.er='';x.sent=x.m.n+':'+s;x.last=v;if(PJ){const q={...o,id:PJ.id},p=PJ.pend;if(p&&p.t==='act'&&p.n===q.n){PJ.q=(PJ.q||[]).slice(-7);PJ.q.push(q)}else{PJ.pend=q;PJ.net&&PJ.net.send(q)}}else pgAct('me',o)}
const pgRe=()=>{const x=pctx();if(!x||!x.m)return;pgPaint(stage,x,x.m,x.id,!PJ)};
