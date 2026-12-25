// ---------- picture tiles, shared by the one-phone game and Buzzer Night ----------
const norm=(s,art)=>{s=String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ');return (art?s:s.replace(/\b(the|a|an)\b/g,' ')).replace(/ /g,'')};
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]};
// grade a typed guess: {ok:true} is spot on, {near:'answer'} is clearly the right thing misspelled, null is wrong
const SKIP=new Set('the a an in of on at to for your my his her their our is its it im youre with'.split(' '));
const sound=w=>w.replace(/ph/g,'f').replace(/(gh|h)(?=[^aeiou]|$)/g,'').replace(/[ck]+|q/g,'k').replace(/z/g,'s').replace(/(.)\1+/g,'$1').replace(/(?!^)[aeiouy]/g,'');
const toks=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(w=>w&&!SKIP.has(w));
const sameW=(a,b)=>a===b||b.length>2&&((b.length>5||a[0]===b[0])&&lev(a,b)<=(b.length>6?2:1)||a.length>2&&a[0]===b[0]&&sound(a).length>1&&sound(a)===sound(b));
function grade(g,as){
 const x=norm(g);if(!x)return null;if(as.some(a=>norm(a)===x||norm(a,1)===norm(g,1)))return {ok:true};
 const gt=toks(g);for(const a of as){
  if([0,1].some(t=>{const p=norm(g,t),y=norm(a,t);return y.length>3&&Math.abs(p.length-y.length)<=3&&lev(p,y)<=Math.max(1,Math.min(4,Math.floor(y.length/5)))}))return {near:a};
  const at=toks(a);if(at.length>1&&gt.length>=at.length&&gt.length<=at.length+1&&(l=>at.every(w=>{const i=l.findIndex(v=>sameW(v,w));if(i<0)return false;l.splice(i,1);return true}))(gt.slice()))return {near:a}}
 return null;
}
const dymHtml=(who,a)=>`<div class="dym" role="alertdialog" aria-label="Did you mean"><p>${esc(who)}, did you mean</p><b>${esc(a)}?</b><div><button class="okb" data-r="dyes">Yes</button><button class="ghost" data-r="dno">No, retype</button></div></div>`;
const picItem=x=>{const as=x[0].split('/');return {id:'pic:'+as[0],a:as[0],as,bg:x[1],svg:x[2],o:[Math.floor(Math.random()*9)]}};
const picMake=n=>{const by={};[...PIC.any,...PIC.xmas].forEach(x=>by[x[0]]=x);return draw(mixOf(PIC.any,PIC.xmas).map(x=>x[0])).slice(0,n).map(k=>{const it=picItem(by[k]);S.seen[k]=1;return it})};
const picHtml=(it,all)=>{const nw=it.an!==it.o.length?it.o[it.o.length-1]:-1;it.an=it.o.length;return `<div class="pic ${all?'all':''}"><svg viewBox="0 0 160 90" style="background:${it.bg}" role="img" aria-label="${all?esc(it.a):'Hidden picture'}">${it.svg}</svg>${`<div class="cov">${[0,1,2,3,4,5,6,7,8].map(i=>`<i class="${it.o.includes(i)?'op':all?'go':''} ${nw===i?'nw':''}" style="--i:${i}"></i>`).join('')}</div>`}</div>`};
const covered=it=>9-it.o.length;
const tileUp=it=>{const l=shuf([0,1,2,3,4,5,6,7,8].filter(i=>!it.o.includes(i)));if(l.length){it.o.push(l[0]);SFX.play('peel')}return l.length>0};
const typer=(who,ph)=>`<form class="typer" data-typer><label for="tyi">${esc(who)}, type your guess</label><div><input id="tyi" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="${ph}"><button class="okb" type="submit">Go</button></div></form>`;
const tyFocus=()=>{const i=document.getElementById('tyi');if(i)i.focus({preventScroll:true})};
KIND.tiles={name:'Peel the Picture',rule:'The picture shows a well-known phrase. Buzz in and type your guess. Get it wrong and another tile peels away.',own:true,
 make:picMake,pts:it=>it.w||covered(it)+1,
 ask:it=>`${it.dy?dymHtml(S.teams[it.b].n,it.dy.a):it.b!=null?typer(S.teams[it.b].n,'What is it?'):''}${picHtml(it)}${it.bad&&it.b==null?`<p class="wrong fade">“${esc(it.bad.g)}” is wrong!</p>`:''}`,
 extra:it=>it.b!=null?'':`${it.bad?'<button class="ghost" data-tv="count">Count it anyway</button>':''}${covered(it)?'<button class="gold" data-tv="tile">Another tile</button>':''}`,
 rev:it=>`<div class="tva pa">${esc(it.a)}</div>${picHtml(it,1)}`};
TVG.tiles=['tiles',10];BIG.push('tiles');
function tilesGuess(it,g){const b=it.b,q=grade(g,it.as);if(q&&q.near){it.dy={a:q.near};SFX.play('near');return tvR()}it.b=null;if(q)return tilesWin(it,b);it.bad={g,b,w:covered(it)+1};SFX.play('wrong');if(!tileUp(it)){TV.ph='rev';it.w=1}tvR();jolt()}
function tilesWin(it,b,w){it.dy=null;it.w=w||covered(it)+1;it.b=null;TV.giv={[b]:worth()};TV.sc[b]+=worth();TV.ph='rev';SFX.play('right');SFX.play('cheer',1.4,.3);tvR();burst()}
// ---------- Buzzer Night: everyone on their own phone ----------
let RM=null;
const CH='ABCDEFGHJKLMNPQRSTUVWXYZ',WEB='adamdowdall.github.io/christmas-games/';
const canLink=()=>/(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname)&&!!(window.crypto&&crypto.subtle);
const RMODE={mix:'The big mix',quiz:'Quiz only',pics:'Pictures only'};
const optsOf=(k,it)=>k==='mc'?it.opts:k==='before'?[it.a[0],it.b[0]]:['Fact','Fib'];
const okOf=(k,it)=>k==='mc'?it.ok:k==='before'?(+it.a[1]<+it.b[1]?0:1):it.t?0:1;
const ansOf=(k,it)=>k==='fact'?(it.t?'Fact':'Fib'):k==='mc'?it.opts[it.ok]:k==='before'?optsOf(k,it)[okOf(k,it)]:it.a;
const noWeb=()=>`<div class="panel"><b>This one needs the web version.</b><p>Phones can't link up inside Claude. Open this address in Safari or Chrome, or use the icon on your Home Screen:</p><p class="addr">${WEB}</p></div>`;
const noTv=()=>ls.get('notv',false);
const PL=[...PIC.any,...PIC.xmas];
function roomSetup(){
 const g=G('room'),nt=noTv(),me=nt||ls.get('mePlay',true),mode=ls.get('rmode','mix');
 app.innerHTML=`<div class="big">${g.name}</div>${canLink()?'':noWeb()}
 <h3>Is there a telly?</h3><div class="chips"><button class="chip" data-r="tv1" aria-pressed="${!nt}">Yes, use the telly</button><button class="chip" data-r="tv0" aria-pressed="${nt}">No, just phones</button></div>
 <p class="note" style="margin-bottom:14px">${nt?'Every phone shows the questions, pictures and scores.':'The telly shows the questions. Phones are the buzzers.'}</p>
 <button class="pri start" data-r="open" ${canLink()?'':'disabled'}>Open the room</button>
 ${oldRoom()&&canLink()?`<button class="gold start" style="margin-top:10px" data-r="resume">Carry on with room ${esc(oldRoom().code)}</button>`:''}
 <ol class="how">${g.how.map(h=>`<li>${h}</li>`).join('')}</ol>
 ${nt?'':`<h3>Are you playing on this phone too?</h3><div class="chips"><button class="chip" data-r="me1" aria-pressed="${me}">Yes, I'm playing</button><button class="chip" data-r="me0" aria-pressed="${!me}">No, it's just the screen</button></div>`}
 ${me?`<label class="fld" for="mename">Your name<input id="mename" maxlength="14" value="${esc(ls.get('me',''))}" placeholder="Your name"></label><p class="note">${nt?'You host and play on this phone. It has the Start and Next buttons.':'Mirror this phone to the telly and tap your answers on it. The telly never shows which one you tapped.'}</p>`:'<p class="note">Best on a laptop plugged into the telly, or an iPad you are mirroring. Join from your own phone like everyone else. The first phone in gets the Start and Next buttons.</p>'}
 <h3>What to play</h3><div class="chips">${Object.entries(RMODE).map(([k,n])=>`<button class="chip" data-r="mode" data-v="${k}" aria-pressed="${mode===k}">${n}</button>`).join('')}</div>
 <h3>Length</h3><div class="chips">${['Quick','Full'].map((n,i)=>`<button class="chip" data-len="room:${i}" aria-pressed="${ls.get('len_room',0)===i}">${n} (${rCount(mode,i)} questions)</button>`).join('')}</div>
 ${mode==='pics'?'':topicRow()}${mixRow()}
 <h3>Thinking time</h3><div class="chips">${[[15,'15 seconds'],[25,'25 seconds'],[40,'40 seconds']].map(([s,n])=>`<button class="chip" data-tvt="${s}" aria-pressed="${(tvT()||25)===s}">${n}</button>`).join('')}</div>`;
 window.scrollTo(0,0);
}
const rCount=(m,l)=>m==='pics'?[6,12][l]:[14,28][l];
function rItems(){
 const l=ls.get('len_room',0),m=ls.get('rmode','mix'),mk1=(k,n)=>n?KIND[k].make(n).map(it=>({k,it})):[];
 if(m==='pics')return mk1('tiles',rCount(m,l));
 const n=(m==='quiz'?{mc:8,before:3,fact:3}:{mc:5,before:2,fact:2,emoji:2,tiles:3});
 // rounds of the same kind sit in small runs so the show keeps changing
 const P={};for(const k in n)P[k]=mk1(k,n[k]*(l+1));
 const want=rCount(m,l);while(Object.values(P).flat().length<want)P.mc.push(...mk1('mc',1));
 const out=[];let keys=Object.keys(P);while(keys.length){for(const k of keys)out.push(...P[k].splice(0,k==='mc'?2:1));keys=keys.filter(k=>P[k].length)}return out;
}
const keep=()=>{if(!RM)return;const {code,pl,ph,i,n,go,items,me,met,nt}=RM;ls.set('room',{at:Date.now(),code,pl,ph,i,n,go,items:ph==='end'?[]:items,me,met,nt})};
const oldRoom=()=>{const o=ls.get('room',null);return o&&o.code&&Date.now()-o.at<72e5&&o.ph!=='end'?o:null};
async function roomOpen(o){
 const nm=(ls.get('me','')||'Host').slice(0,14),code=[...crypto.getRandomValues(new Uint32Array(5))].map(x=>CH[x%CH.length]).join('');
 SFX.ready();sess(SFX.mode>0);wake(true);tvStop();
 const R0=RM={code,pl:Object.create(null),ph:'lobby',i:-1,n:0,go:0,items:[],nt:noTv(),me:noTv()||ls.get('mePlay',true),up:false,last:0};TV={id:'room',sc:[]};
 if(RM.me)RM.pl.me={n:nm,s:0,t:Date.now()};
 if(o){Object.assign(RM,{code:o.code,i:o.i,n:o.n+1,go:o.go+1,items:o.items,me:o.me,nt:!!o.nt,met:o.met||{},ph:o.ph==='lobby'||o.i<0?'lobby':'stand',ans:{},out:{},won:{},bz:[]});RM.pl=Object.assign(Object.create(null),o.pl);if(RM.ph==='stand'&&['ask','type','dym','how'].includes(o.ph))RM.i--}
 rDraw();
 try{const L=await link(RM.code,'h',m=>RM===R0&&rMsg(m),u=>{if(RM!==R0)return;RM.up=u;const e=document.getElementById('rst');if(e)e.textContent=rStat();if(u)rCast()});if(RM!==R0)L.close();else RM.net=L}catch(e){RM.err=true;const x=document.getElementById('rst');if(x)x.textContent=rStat()}
 RM===R0&&(RM.hb=setInterval(()=>rCast(),2500));RM===R0&&(tvTick=setInterval(rTick,100));
}
function roomClose(){if(!RM)return;ls.set('room',null);const r=RM;RM=null;clearInterval(r.hb);clearTimeout(r.to);if(r.net){r.net.send({t:'bye'});setTimeout(()=>r.net.close(),400)}}
const rStat=()=>RM.err?'This browser can\'t link phones.':RM.up?'Room is open':'Connecting…';
const pid=()=>Object.keys(RM.pl),pn=id=>RM.pl[id]?RM.pl[id].n:'Someone';
const cap=()=>RM.me?'':pid().sort((a,b)=>RM.pl[a].t-RM.pl[b].t).find(i=>Date.now()-RM.pl[i].seen<15000)||'';
const cq=()=>RM.items[RM.i]||{},isB=k=>k==='emoji'||k==='tiles';
function rCast(){
 if(!RM||!RM.net)return;RM.last=Date.now();const {k,it}=cq(),r=RM,pl={};pid().forEach(i=>pl[i]=[r.pl[i].n,r.pl[i].s]);
 const o={t:'s',ph:r.ph,n:r.n,go:r.go,k:k?(isB(k)?'b':'o'):'',pl,cap:cap(),i:r.i+1,of:r.items.length};
 if(k&&(r.ph==='ask'||r.ph==='type'||r.ph==='dym')){o.q=k==='mc'?it.q:k==='before'?'Which came first?':k==='fact'?it.s:KIND[k].name;if(!isB(k)){o.op=optsOf(k,it);o.in=Object.keys(r.ans)}else{if(r.ph==='dym')o.dy=r.dy.a;o.who=r.ph!=='ask'?r.who:'';o.out=Object.keys(r.out)}}
 if(k&&r.ph==='rev'){o.a=ansOf(k,it);o.w=r.won}
 if(r.nt){o.nt=1;o.l=Math.max(0,r.end-Date.now())||0;o.tt=r.tot||1;if(k){o.kd=k;const rv=r.ph==='rev';if(k==='tiles')o.d={pi:PL.findIndex(x=>x[0].split('/')[0]===it.a),o:it.o};else if(k==='emoji')o.d={e:it.e,c:it.c,...(rv?{a:it.a}:{})};else if(rv)o.d=it;else if(k==='mc')o.d={topic:it.topic}}
  if(r.said&&r.ph==='ask')o.sd=[pn(r.said.id),r.said.g]}
 r.net.send(o);
}
function rMsg(m){
 const id=String(m.id||'');if(!/^[a-z0-9]{8,24}$/.test(id))return;const now=Date.now();
 if(m.t==='hi'){const n=String(m.nm||'').replace(/\s+/g,' ').trim().slice(0,14)||'Player';if(!RM.pl[id]){if(pid().length>=24)return;RM.pl[id]={n,s:0,t:now};RM.pl[id].seen=now;SFX.play('join');if(RM.ph==='lobby')rDraw();else rBar();rCast()}
  else{const was=now-RM.pl[id].seen;RM.pl[id].seen=now;if(RM.pl[id].n!==n){RM.pl[id].n=n;if(RM.ph==='lobby')rDraw();else rBar()}if(was>6000)rCast()}return}
 const p=RM.pl[id];if(!p)return;p.seen=now;
 if(m.t==='next'){if(id===cap()&&m.n===RM.n&&m.ph===RM.ph)rGo();return}
 if(m.n!==RM.n)return;
 if(m.t==='ans')rAns(id,m.v,m.ms);else if(m.t==='buzz'&&m.go===RM.go)rBuzz(id,m.ms);else if(m.t==='dym'&&m.go===RM.go&&RM.ph==='dym'&&RM.who===id)rDym(!!m.v);else if(m.t==='guess'&&m.go===RM.go&&RM.ph==='type'&&RM.who===id)rJudge(m.v);
}
const lead=()=>pid().map(i=>({id:i,n:RM.pl[i].n,s:RM.pl[i].s,o:RM.pl[i].ps||0}));
const RRULE={mc:'Tap the right answer. The faster you are, the more you score.',before:'Which came first? Tap one.',fact:'True or made up? Tap Fact or Fib.',emoji:'Work out what the emojis say. Buzz, then type it.',tiles:'A well-known phrase is hiding. Buzz, then type it. Wrong guesses peel a tile.'};
function rGo(){ // Start / Next
 if(!RM||wiping||RM.sus||Date.now()-(RM.at||0)<450)return;
 if(RM.ph==='lobby'||RM.ph==='end'){if(!pid().length)return;pid().forEach(i=>{RM.pl[i].s=0;RM.pl[i].ps=0});RM.items=rItems();RM.i=-1;RM.met={}}
 else if(RM.ph!=='rev'&&RM.ph!=='stand')return;
 if(RM.ph==='rev'&&RM.i<RM.items.length-1&&(RM.i+1)%7===0)return rWipe(()=>{RM.ph='stand';RM.n++;rDraw();rCast()})
 if(RM.i>=RM.items.length-1)return rWipe(()=>{RM.ph='end';RM.n++;rDraw();rCast()})
 rWipe(()=>{RM.i++;RM.n++;const {k,it}=cq();S.seen[it.id]=1;save();RM.ph='ask';RM.ans={};RM.out={};RM.won={};RM.bz=[];RM.who='';RM.said=null;RM.left=k==='tiles'?12000:(tvT()||25)*1000;if(!RM.met[k]){RM.met[k]=1;RM.ph='how';RM.end=Date.now()+4200;rDraw();rCast()}else rOpen()},RM.ph==='rev'&&RM.items[RM.i+1]&&RM.met[RM.items[RM.i+1].k]);
}
const rWipe=(f,soft)=>{const R=RM,go=()=>{if(RM===R)f()};soft?go():wipe(go)};
function rOpen(){RM.ph='ask';RM.go++;RM.bz=[];RM.who='';RM.t0=Date.now();RM.end=RM.t0+RM.left;RM.tot=RM.left;rDraw();rCast()}
const ms=v=>Math.max(0,Math.min(120000,Number(v)||0));
function rAns(id,v,t){
 const {k,it}=cq();if(RM.ph!=='ask'||isB(k)||RM.ans[id])return;v=+v;if(!(Number.isInteger(v)&&v>=0&&v<optsOf(k,it).length))return;
 RM.ans[id]={v,ms:Math.min(ms(t),Date.now()-RM.t0)};SFX.play('lock');rBar();rCast();if(pid().filter(i=>i==='me'||Date.now()-RM.pl[i].seen<15000).every(i=>RM.ans[i]))setTimeout(((n)=>()=>RM&&RM.n===n&&RM.ph==='ask'&&rRev())(RM.n),700);
}
// buzzes carry the player's own reaction time; wait a moment so a slow connection can't cost anyone the buzz
function rBuzz(id,t){if(RM.ph!=='ask'||!isB(cq().k)||RM.out[id]||RM.bz.some(b=>b.id===id))return;RM.bz.push({id,ms:Math.min(ms(t),Date.now()-RM.t0)});if(RM.bz.length===1){const go=RM.go,n=RM.n;setTimeout(()=>{if(!RM||RM.go!==go||RM.n!==n||RM.ph!=='ask')return;const w=RM.bz.sort((a,b)=>a.ms-b.ms)[0];RM.left=Math.max(3000,RM.end-Date.now());RM.who=w.id;RM.ph='type';RM.end=Date.now()+25000;RM.tot=25000;SFX.play('buzz');slam(pn(w.id));rDraw();rCast();if(w.id==='me')tyFocus()},pid().length<2?0:400)}}
function rJudge(g){
 g=String(g||'').slice(0,60);const {k,it}=cq(),id=RM.who,w=k==='tiles'?2*(covered(it)+1):10;if(!RM.pl[id])return;
 const q=grade(g,it.as||[it.a]);if(q&&q.near){RM.dy={a:q.near,w,left:Math.max(8000,RM.end-Date.now())};RM.ph='dym';RM.end=Date.now()+12000;RM.tot=12000;SFX.play('near');rDraw();rCast();return}if(q){rWin(id,w);return}
 RM.said={g:g||'(no answer)',id,w};SFX.play('wrong');jolt();
 if(k==='tiles'){if(!covered(it))return rRev();tileUp(it);RM.left=12000}
 else{RM.out[id]=1;if(pid().every(i=>RM.out[i]))return rRev()}
 rOpen();
}
function rDym(y){const d=RM.dy;if(RM.ph!=='dym'||!d)return;RM.dy=null;if(y)return rWin(RM.who,d.w);RM.go++;RM.ph='type';RM.end=Date.now()+d.left;rDraw();rCast();if(RM.who==='me')tyFocus()}
function rWin(id,w){RM.won={[id]:w};RM.pl[id].s+=w;RM.said=null;RM.ph='rev';RM.at=Date.now();SFX.play('right');SFX.play('cheer',1.6,.3);burst();rDraw();rCast()}
function rRev(){
 const {k,it}=cq();RM.ph='rev';
 if(!isB(k)){const ok=okOf(k,it),T=(tvT()||25)*1000;for(const id in RM.ans)if(RM.ans[id].v===ok&&RM.pl[id]){const p=10+Math.max(0,Math.round(5*(1-RM.ans[id].ms/T)));RM.won[id]=p;RM.pl[id].s+=p}}
 RM.at=Date.now();const won=Object.keys(RM.won).length,R=RM,n=RM.n,done=()=>{if(RM!==R||RM.n!==n)return;RM.sus=false;SFX.play(won?'right':'aww');if(won>2)SFX.play('cheer',1.2,.2);const y=stage.querySelector('.yes,.stamp');if(y&&!isB(k))FX.at(y,30);rBar();stage.querySelectorAll('#rpl .tp.on').forEach(e=>rise(e,e.querySelector('b').textContent));rCast()};
 // hold the phones back until the telly has shown the answer
 if(isB(k)||CALM.matches){rDraw();done()}else{RM.sus=true;rDraw();if(RM.nt)rCast();SFX.play('suspense');hold1(1300);setTimeout(done,950)}
}
function rTick(){
 if(!RM||!['ask','type','dym','how'].includes(RM.ph))return;const {k,it}=cq(),l=RM.end-Date.now(),c=document.getElementById('clk'),s=Math.max(0,Math.ceil(l/1000));if(c)c.style.setProperty('--p',Math.max(0,Math.min(1,l/(RM.tot||l||1))));
 if(c&&c.textContent!==String(s)){c.textContent=s;c.classList.toggle('low',s<=5);if(s<=5&&s>0)SFX.play('tick',1)}
 if(l>0||RM.bz.length&&RM.ph==='ask')return;
 if(RM.ph==='how')return rOpen();if(RM.ph==='dym')return rDym(true);if(RM.ph==='type')return rJudge('');
 if(k==='tiles'&&covered(it)){tileUp(it);RM.said=null;RM.left=covered(it)?12000:15000;return rOpen()}
 rRev();
}
const rPills=()=>{const {k}=cq(),l=pid();if(RM.sus)return '';const on=i=>RM.ph==='ask'?!!RM.ans[i]:RM.ph==='type'||RM.ph==='dym'?RM.who===i:RM.won&&RM.won[i];
 if(RM.ph==='ask'&&!isB(k)&&l.length>6)return `<span class="got">${Object.keys(RM.ans).length} of ${l.length} locked in</span>`;
 if(RM.ph==='rev'&&l.length>6){const w=l.filter(on);return `<span class="got">${w.length?w.slice(0,4).map(i=>esc(pn(i))+' +'+RM.won[i]).join(', ')+(w.length>4?` and ${w.length-4} more`:''):'Nobody got it'}</span>`}
 if(l.length>6)return '';
 return l.map(i=>`<div class="tp ${on(i)?'on':''} ${RM.out&&RM.out[i]&&RM.ph==='ask'?'off':''}"><span>${esc(pn(i))}</span><b>${RM.ph==='ask'&&!isB(k)?(RM.ans[i]?'In':'…'):RM.ph==='rev'&&RM.won[i]?'+'+RM.won[i]:RM.pl[i].s}</b></div>`).join('')};
const rBar=()=>{const e=document.getElementById('rpl');if(e)e.innerHTML=rPills();const s=document.getElementById('rin');if(s&&RM.ans&&RM.ans.me)s.hidden=false};
const joinUrl=()=>(canLink()?location.origin+location.pathname:'https://'+WEB)+'#join-'+RM.code;
function qrSvg(t){const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+3} ${y+3}h1v1h-1z`;return `<svg class="qr" viewBox="0 0 ${n+6} ${n+6}" role="img" aria-label="QR code to join" shape-rendering="crispEdges"><path d="M0 0h${n+6}v${n+6}H0z" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
function rDraw(){
 const r=RM,{k,it}=cq(),qk=r.n+(r.ph==='rev'?'r':'q');keep();SFX.music({lobby:'lobby',stand:'lobby',ask:'think',type:'think',dym:'think',end:'x'}[r.ph]==='x'?'':{lobby:'lobby',stand:'lobby',ask:'think',type:'think',dym:'think'}[r.ph]||'');const nx=(t)=>`<button class="pri" data-r="go">${t}</button>`;
 if(r.ph==='lobby'){const n=pid().length;return frame(`<b>Join in on your phone</b><span class="sp"></span><span id="rst">${rStat()}</span>`,`<div class="lob">${qrSvg(joinUrl())}<div><p class="tvs">Point your camera at the square, or go to <b>${WEB.replace(/\/$/,'').replace('/','/<wbr>')}</b>, tap Join and type</p><div class="code" aria-label="Room code">${r.code}</div><div class="who2">${n?pid().map(i=>`<span>${esc(pn(i))}</span>`).join(''):'<em>Waiting for the first player</em>'}</div></div></div>`,`<button class="pri" data-r="go" ${n?'':'disabled'}>Start with ${n} player${n===1?'':'s'}</button><button class="ghost" data-r="share">Send the link</button>`,'','lobby')}
 if(r.ph==='how'){SFX.play('title');return frame('<span class="sp"></span>',introHtml(k,KIND[k].name,RRULE[k]),'<span class="got">Phones at the ready</span>','','how'+r.n)}
 if(r.ph==='stand'){const l=lead();frame(`<b>The scores so far</b><span class="sp"></span>`,barRows(l),nx('Carry on'),'','st'+r.n);runBars(l);pid().forEach(i=>r.pl[i].ps=r.pl[i].s);return}
 if(r.ph==='end'){const l=lead();frame('<b>Final scores</b><span class="sp"></span>',podium(l),nx('Play again'),'win','end'+r.n);finale(l.some(x=>x.s>0));return}
 const top=`<b>${KIND[k].name}</b><span>${r.i+1} of ${r.items.length}</span><span class="sp"></span>${r.ph==='rev'?'':'<div class="clock" id="clk"></div>'}`;
 if(r.ph==='rev')return frame(top,KIND[k].rev(it),`<div id="rpl" class="rpl">${rPills()}</div>${nx(r.i>=r.items.length-1?'Final scores':'Next')}`,'rv',qk);
 const me=r.me&&r.pl.me,mine=r.ph!=='ask'&&r.who==='me',main=k==='tiles'?`${mine?(r.ph==='dym'?dymHtml(pn('me'),r.dy.a):typer(pn('me'),'What is it?')):''}${picHtml(it)}`:(mine?(r.ph==='dym'?dymHtml(pn('me'),r.dy.a):typer(pn('me'),'What is it?')):'')+KIND[k].ask(it).replace('Stand: fact','Fact').replace('Sit: fib','Fib');
 const msg=r.ph!=='ask'&&!mine?`<b class="msg think">${esc(pn(r.who))} ${r.ph==='dym'?'is checking the spelling…':'is typing…'}</b>`:r.ph==='ask'&&r.said?`<b class="msg bad">${esc(pn(r.said.id))}: “${esc(r.said.g)}” is wrong!</b>`:'';
 const nw=frame(msg?top.replace(/^.*?<\/span>/,()=>msg):top,main,`<div id="rpl" class="rpl">${rPills()}</div>${r.ph==='ask'&&r.said?'<button class="ghost" data-r="count">Count it</button>':''}${r.ph==='ask'&&isB(k)?`${me&&!r.out.me?'<button class="buz" data-r="buzz">Buzz!</button>':''}`:''}${r.ph==='ask'&&!isB(k)&&me?'<span class="got" id="rin" hidden>You\'re locked in</span>':''}${r.ph==='ask'?`<button class="ghost" data-r="skip">${isB(k)?'Give up':'Reveal'}</button>`:''}`,'rm',qk);if(nw&&!isB(k))deal();
 if(!isB(k)){stage.querySelectorAll('.opt').forEach((e,i)=>{e.dataset.ropt=i;if(me)e.setAttribute('role','button')});rBar()}
 rTick();
}
// ---------- the player's phone ----------
let PJ=null;
const mid=()=>{let i=ls.get('pid','');if(!/^[a-z0-9]{8,24}$/.test(i)){i=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>(b%36).toString(36)).join('');ls.set('pid',i)}return i};
function joinView(code=''){
 back.hidden=false;stopTick();tvStop();stage.innerHTML='';TV=null;route.set(code?'join-'+code:'join');
 app.innerHTML=`<div class="big">Join the game</div>${canLink()?'':noWeb()}<form data-join><label class="fld" for="jc">Room code<input id="jc" class="jc" maxlength="5" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" value="${esc(code)}" placeholder="ABCDE"></label><label class="fld" for="jn">Your name<input id="jn" maxlength="14" autocomplete="off" value="${esc(ls.get('me',''))}" placeholder="Your name"></label><p class="note" id="jerr" role="alert"></p><button class="pri start" type="submit" ${canLink()?'':'disabled'}>Join</button></form>`;
 window.scrollTo(0,0);
}
async function join(code,nm){
 SFX.ready();SFX.play('open');wake(true);const J=PJ={code,nm,id:mid(),st:null,key:'',heard:0,since:Date.now(),t0:0};
 stage.innerHTML='<div class="stage pj"></div>';J.ck=setInterval(pClock,100);pDraw();modal.innerHTML='';
 try{const L=await link(code,'p',m=>PJ===J&&pMsg(m),()=>{if(PJ===J){hi();pDraw()}});if(PJ!==J){L.close();return}J.net=L}catch(e){J.err=true;pDraw()}
 const hi=()=>J.net&&J.net.send({t:'hi',id:J.id,nm:J.nm});hi();
 J.hb=setInterval(()=>{if(PJ!==J)return;J.b=(J.b||0)+1;if(J.b%(J.st?4:2)===0)hi();if(J.pend)J.net&&J.net.send(J.pend);if(Date.now()-(J.heard||J.since)>9000)pDraw()},1000);
}
function leave(){if(!PJ)return;const j=PJ;PJ=null;clearInterval(j.hb);clearInterval(j.ck);j.net&&j.net.close();wake(false)}
function pMsg(m){
 const J=PJ;if(m.t==='bye'){J.over=true;J.pend=null;J.key='';pDraw();return}
 if(m.t!=='s'||!m.pl||typeof m.pl!=='object')return;const o=J.st;J.st=m;J.heard=Date.now();J.over=false;J.end=Date.now()+(+m.l||0);
 if(o&&(o.ph!==m.ph))J.key='';if(!o||o.n!==m.n||o.go!==m.go){J.t0=Date.now();if(!o||o.n!==m.n)J.pick=null;J.pend=null;J.buzzed=false}
 if(J.pend){const p=J.pend.t;if(p==='ans'&&(m.in||[]).includes(J.id)||p==='buzz'&&m.ph!=='ask'||p==='guess'&&m.ph!=='type'||p==='dym'&&m.ph!=='dym'||p==='next'&&m.ph!==J.pend.ph)J.pend=null}
 pDraw();
}
const pClock=()=>{const J=PJ,c=document.getElementById('clk');if(!J||!J.st||!c)return;const l=Math.max(0,J.end-Date.now()),s=String(Math.ceil(l/1000));c.style.setProperty('--p',Math.min(1,l/(+J.st.tt||1)));if(c.textContent!==s){c.textContent=s;c.classList.toggle('low',s<=5)}};
// no telly: this phone shows everything itself
function pFull(J,m){
 const k=KIND[m.kd]?m.kd:'mc',my=m.pl[J.id],pt=+my[1]||0,main=(h,c='')=>`<div class="tvmain ${c}" id="tvm">${h}</div>`,strip=(t,c='')=>`<p class="pstrip ${c}">${t}</p>`,nm=i=>esc((m.pl[i]||['Someone'])[0]);
 const vk=m.n+(m.ph==='rev'?'r':'q'),st=J.vk===vk?'still':'';J.vk=vk;
 const d=m.d||{};let it=d;if(k==='tiles'){const x=PL[d.pi];if(!x)return main('<div class="tvq">Look at the host\'s phone for this one</div>');if(!J.pic||J.pic.pi!==d.pi)J.pic={pi:d.pi,a:x[0].split('/')[0],bg:x[1],svg:x[2],an:(d.o||[]).length};it=J.pic;it.o=(d.o||[]).map(Number)}
 if(m.ph==='how')return main(introHtml(k,KIND[k].name,RRULE[k]));
 const list=()=>Object.entries(m.pl).map(([i,x])=>({id:i,n:x[0],s:+x[1]||0,o:(J.pv||{})[i]||0}));
 if(m.ph==='stand'){J.fx=()=>{runBars(J.bl);J.pv=Object.fromEntries(J.bl.map(x=>[x.id,x.s]))};J.bl=list();return strip('The scores so far')+main(barRows(J.bl))+strip('The host taps Carry on')}
 if(m.ph==='end'){J.bl=list();const w=pt>0&&J.bl.every(x=>x.s<=pt);J.fx=()=>{J.pv={};setTimeout(()=>{if(PJ===J&&J.st.ph==='end'&&J.bl.some(x=>x.s>0)){burst();if(w)SFX.play('win');for(let i=0;i<5;i++)setTimeout(()=>PJ===J&&J.st.ph==='end'&&FX.firework(1),500+i*520)}},CALM.matches?0:2050)};return main(podium(J.bl))}
 if(m.ph==='rev'){const w=m.w&&+m.w[J.id];return main(KIND[k].rev(it),st)+strip(w?`+${w} points`:m.k==='b'?(Object.keys(m.w||{})[0]?`${nm(Object.keys(m.w)[0])} got it!`:'Nobody got it'):'Not this time','res '+(w?'good':'bad'))}
 if(m.k==='o'){const p=J.pick;return `<p class="tvk pk">${esc(m.d&&m.d.topic||KIND[k].name)}</p><p class="pq big">${esc(m.q||'')}</p><div class="popts ${p!=null?'still':''} n${(m.op||[]).length}">${(m.op||[]).map((t,i)=>`<button data-r="pans" data-v="${i}" ${p!=null?'disabled':''} class="${p===i?'mine':p!=null?'nope':''}" style="--c:${TC[i%4]};--t:${i===2?'#2a1a00':'#fff'}"><i>${i+1}</i><span>${esc(t)}</span></button>`).join('')}</div>${strip(p!=null?'Locked in':'Faster answers score more')}`}
 const own=m.who===J.id,out=(m.out||[]).includes(J.id),pic=k==='tiles'?picHtml(it):KIND.emoji.ask(it);
 if(own)return `<div class="pown">${m.ph==='dym'?dymHtml(J.nm,m.dy||''):typer(J.nm,'What is it?')}</div>`+main(pic,st);
 const t=m.who?`${nm(m.who)} ${m.ph==='dym'?'is checking the spelling…':'is typing…'}`:m.sd?`${esc(m.sd[0])}: “${esc(m.sd[1])}” is wrong!`:k==='tiles'?'What\'s the phrase?':'What do the emojis say?';
 return strip(t,m.sd&&!m.who?'bad':'')+`<div class="pgo">${main(pic,st)}<button class="bigbuz" data-r="pbuzz" ${J.buzzed||m.who||out?'disabled':''}>${out?'Out':J.buzzed?'Buzzed!':'Buzz!'}</button></div>`;
}
const pSend=o=>{const J=PJ;J.pend={...o,id:J.id,n:J.st.n};J.net.send(J.pend)};
function pDraw(){
 const J=PJ,el=stage.querySelector('.pj');if(!J||!el)return;const m=J.st,lost=!J.over&&Date.now()-(J.heard||J.since)>9000,mePl=m&&m.pl[J.id];
 const key=[J.over,J.err,lost,m&&m.ph,m&&m.n,m&&m.go,m&&m.who,m&&m.cap===J.id,J.pick,J.buzzed,!!mePl,m&&m.ph==='lobby'&&Object.keys(m.pl).length,m&&m.dy,(m&&m.out||[]).includes(J.id),mePl&&mePl[1],m&&m.sd,m&&m.nt&&m.ph==='stand'&&m.n].join();if(key===J.key)return;J.key=key;
 const full=m&&m.nt&&mePl&&!J.err&&!J.over&&!lost&&m.ph!=='lobby',late=full&&m.ph==='rev'&&m.k==='o'&&!CALM.matches&&J.dn!==m.n?+(m.w||{})[J.id]||0:0;
 const top=`<div class="tvtop"><b>${esc(J.nm)}</b><span class="sp"></span>${full&&['ask','type','dym'].includes(m.ph)?'<div class="clock" id="clk"></div>':''}${mePl?`<span class="pscore"><span id="pts">${(+mePl[1]||0)-late}</span> points</span>`:''}<button class="ghost" data-r="leave">Leave</button></div>`;
 const say=(a,b='',c='')=>`<div class="pmid ${c}"><div class="crown2">${a}</div><p>${b}</p></div>`;let h='';
 const next=m&&m.cap===J.id?t=>`<button class="pri pnext" data-r="pnext">${t}</button>`:()=>'';
 if(J.err)h=say('Can\'t connect','This browser can\'t link up. Try Safari or Chrome.');
 else if(J.over)h=say('Room closed','Thanks for playing.');
 else if(lost)h=say(J.heard?'Reconnecting…':'Can\'t find that room',J.heard?'Hold on, trying again.':'Check the code and your internet. Still trying…');
 else if(!m||!mePl)h=say('Joining…',`Room ${esc(J.code)}`);
 else if(m.ph==='lobby')h=say('You\'re in!',m.cap===J.id?'You\'re the captain. Start when everyone has joined.':m.nt?'We start soon.':'Watch the telly. We start soon.','good')+next(`Start with ${Object.keys(m.pl).length}`);
 else if(full)h=pFull(J,m);
 else if(m.ph==='how')h=say('Get ready','Watch the telly.');
 else if(m.ph==='stand')h=say(`${+mePl[1]||0} points`,'Scores are on the telly.')+next('Carry on');
 else if(m.ph==='end'){const s=Object.values(m.pl).map(x=>+x[1]||0),r=1+s.filter(x=>x>+mePl[1]).length;h=say(r===1?'You won!':`You came ${r}${['th','st','nd','rd'][r%100>10&&r%100<14?0:r%10]||'th'}`,`${+mePl[1]||0} points`,r===1?'good':'')+next('Play again')}
 else if(m.ph==='rev'){const w=m.w&&+m.w[J.id];h=say(w?`+${w}`:'Not this time',`The answer: ${esc(m.a||'')}`,w?'good':'bad')+next(m.i>=m.of?'Final scores':'Next')}
 else if(m.k==='o'){h=J.pick!=null?say('Locked in',esc((m.op||[])[J.pick]||'')):`<p class="pq">${esc(m.q||'')}</p><div class="popts n${(m.op||[]).length}">${(m.op||[]).map((t,i)=>`<button data-r="pans" data-v="${i}" style="--c:${TC[i%4]};--t:${i===2?'#2a1a00':'#fff'}"><i>${i+1}</i><span>${esc(t)}</span></button>`).join('')}</div>`}
 else if(m.who===J.id&&m.ph==='dym')h=dymHtml(J.nm,m.dy||'');
 else if(m.who===J.id)h=typer(J.nm,'What is it?')+'<p class="pq">Be quick, the clock is running.</p>';
 else if(m.who)h=say(`${esc((m.pl[m.who]||['Someone'])[0])} buzzed`,'Fingers crossed they get it wrong.');
 else if((m.out||[]).includes(J.id))h=say('You\'re out of this one','Back in for the next question.','bad');
 else h=`<p class="pq">${esc(m.q||'')}. Look at the telly.</p><button class="bigbuz" data-r="pbuzz" ${J.buzzed?'disabled':''}>${J.buzzed?'Buzzed!':'Buzz!'}</button>`;
 el.className='stage pj'+(full?` tv nt th-${m.ph==='stand'||m.ph==='end'?'blue':KC[m.kd]||'blue'}${m.ph==='rev'?' rv':m.ph==='end'?' win':''}`:'');
 if(full){if(!el.querySelector('.tvbg'))el.innerHTML=TVBG;el.querySelectorAll(':scope>:not(.tvbg)').forEach(x=>x.remove());el.insertAdjacentHTML('beforeend',top+h);fitTv();pClock();const f=J.fx;J.fx=null;if(f)f()}else el.innerHTML=top+h;if(m&&m.who===J.id&&m.ph==='type')tyFocus();
 if(m&&m.ph==='rev'&&!lost&&J.dn!==m.n){J.dn=m.n;setTimeout(()=>{if(PJ!==J||J.st.n!==m.n)return;const p=document.getElementById('pts');if(late&&p)count(p,+p.textContent,+mePl[1]||0);if(m.w&&m.w[J.id]){bell(true);burst()}else SFX.play('back')},full&&m.k==='o'&&!CALM.matches?950:0)}
}
const dy=v=>{if(!v)kb.focus({preventScroll:true});if(PJ){pSend({t:'dym',go:PJ.st.go,v});stage.querySelector('.pj').innerHTML='<div class="pmid"><div class="crown2">One second…</div></div>'}else if(RM)rDym(v);else if(TV){const it=item();it.dy=null;if(v)tilesWin(it,it.b);else tvR()}};
// opening the keyboard is only allowed inside a tap, so the buzz tap focuses a stand-in field first
const kb=document.createElement('input');kb.className='kb';kb.setAttribute('aria-hidden','true');kb.tabIndex=-1;document.body.appendChild(kb);
document.addEventListener('click',e=>{
 const o=e.target.closest('[data-ropt]');if(o&&RM&&RM.me){if(RM.nt&&RM.ph==='ask'&&!RM.ans.me){stage.querySelectorAll('.opt').forEach(x=>x.classList.toggle('nope',x!==o));o.classList.add('mine')}rAns('me',+o.dataset.ropt,Date.now()-RM.t0);return}
 const b=e.target.closest('[data-r]');if(!b||b.disabled)return;const re=()=>{const y=scrollY;roomSetup();window.scrollTo(0,y)};
 if(b.matches('.chip'))SFX.play('tap');else if(!['pans','pbuzz','buzz'].includes(b.dataset.r))SFX.play('pop');
 ({open:()=>roomOpen(),resume:()=>roomOpen(oldRoom()),me1(){ls.set('mePlay',true);re()},me0(){ls.set('mePlay',false);re()},tv1(){ls.set('notv',false);re()},tv0(){ls.set('notv',true);re()},
  share(){if(!RM)return;const url=joinUrl();if(navigator.share)navigator.share({title:'Game night',text:`Join our game. Room ${RM.code}`,url}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>toast('Link copied'),()=>toast('Use the code instead'))},mode(){ls.set('rmode',b.dataset.v);re()},
  go:()=>rGo(),skip(){if(RM&&RM.ph==='ask')rRev()},buzz(){if(!RM)return;kb.focus({preventScroll:true});rBuzz('me',Date.now()-RM.t0);b.disabled=true},
  count(){if(RM&&RM.said&&RM.ph==='ask'){const s=RM.said;if(RM.pl[s.id])rWin(s.id,s.w)}},
  joinv:()=>joinView(),dyes(){dy(true)},dno(){dy(false)},leave(){leave();stage.innerHTML='';home()},
  pnext(){const J=PJ;b.disabled=true;pSend({t:'next',ph:J.st.ph})},pans(){const J=PJ;J.pick=+b.dataset.v;SFX.play('lock');pSend({t:'ans',v:J.pick,ms:Date.now()-J.t0});pDraw()},
  pbuzz(){const J=PJ;J.buzzed=true;SFX.play('buzz');kb.focus({preventScroll:true});pSend({t:'buzz',go:J.st.go,ms:Date.now()-J.t0});pDraw()}
 })[b.dataset.r]?.();
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.matches('[data-join]')){const c=document.getElementById('jc').value.toUpperCase().replace(/[^A-Z]/g,''),n=document.getElementById('jn').value.trim(),er=document.getElementById('jerr');if(c.length!==5){er.textContent='The code is five letters.';return}if(!n){er.textContent='Type your name first.';return}ls.set('me',n);join(c,n);return}
 if(e.target.matches('[data-typer]')){const v=document.getElementById('tyi').value.trim();if(!v)return;
  if(PJ&&PJ.st){pSend({t:'guess',go:PJ.st.go,v});stage.querySelector('.pj').innerHTML='<div class="pmid"><div class="crown2">Checking…</div></div>';return}
  if(RM)return rJudge(v);if(TV&&rd().k==='tiles')tilesGuess(item(),v)}
});
document.addEventListener('input',e=>{if(e.target.id==='mename')ls.set('me',e.target.value.trim().slice(0,14));if(e.target.id==='jc')e.target.value=e.target.value.toUpperCase()});
if(/^localhost$/.test(location.hostname))window.__ans=()=>RM&&cq().it.a;

// a phone call or a locked screen shouldn't eat the clock
let hidAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hidAt=Date.now();return}if(!hidAt)return;const d=Date.now()-hidAt;hidAt=0;clkEnd+=d;if(RM&&RM.end){RM.end+=d;if(RM.t0)RM.t0+=d;rCast()}if(RM||TV||PJ)wake(true)});
