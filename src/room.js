// ---------- picture tiles, shared by the one-phone game and Buzzer Night ----------
const NUMW='zero one two three four five six seven eight nine ten'.split(' '),canon=s=>String(s).toLowerCase().replace(/\bx-?mas\b/g,'christmas').replace(/['’]?\bn\b['’]?/g,' and ').replace(/\b(10|[1-9])\b/g,d=>NUMW[d]).replace(/\b(viii|8th|eighth)\b/g,'eight').replace(/\b(ii|2nd|second)\b/g,'two').replace(/\b5th\b/g,'fifth').replace(/\b9th\b/g,'ninth').replace(/\bdr\b/g,'doctor');
const norm=(s,art)=>{s=canon(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ');return (art?s:s.replace(/\b(the|a|an)\b/g,' ')).replace(/ /g,'')};
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]};
// grade a typed guess: {ok:true} is spot on, {near:'answer'} is clearly the right thing misspelled, null is wrong
const SKIP=new Set('the a an in of on at to for your my his her their our is its it im youre with'.split(' '));
const sound=w=>w.replace(/ph/g,'f').replace(/(gh|h)(?=[^aeiou]|$)/g,'').replace(/[ck]+|q/g,'k').replace(/z/g,'s').replace(/(.)\1+/g,'$1').replace(/(?!^)[aeiouy]/g,'');
const toks=s=>canon(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(w=>w&&!SKIP.has(w));
const sameW=(a,b)=>a===b||b.length>2&&((b.length>5||a[0]===b[0])&&lev(a,b)<=(b.length>6?2:1)||a.length>2&&a[0]===b[0]&&sound(a).length>1&&sound(a)===sound(b));
function grade(g,as){
 const x=norm(g);if(!x)return null;const yr=a=>/^\d{4}$/.test(a);if(as.some(a=>norm(a)===x||norm(a,1)===norm(g,1)))return {ok:true};
 const gt=toks(g);for(const a of as){
  if([0,1].some(t=>{const p=norm(g,t),y=norm(a,t);return y.length>3&&!yr(y)&&Math.abs(p.length-y.length)<=3&&lev(p,y)<=Math.max(1,Math.min(4,Math.floor(y.length/5)))}))return {near:a};
  const at=toks(a);if(at.length>1&&gt.length>=at.length&&gt.length<=at.length+1&&(l=>at.every(w=>{const i=l.findIndex(v=>sameW(v,w));if(i<0)return false;l.splice(i,1);return true}))(gt.slice()))return {near:a}}
 return null;
}
// typed answers: right if the answer is in there somewhere. For pictures, the key words are enough, and a good part of it brings up "did you mean"
const DULL=new Set('christmas xmas santa reindeer head time little big red white man people one two three down back over under up out last new old when gives'.split(' '));let PWF=null;
function gradeQ(g,as,pic){
 const r=grade(g,as);if(r&&r.ok)return r;
 const ws=' '+toks(g).join(' ')+' ',gt=toks(g);
 if(gt.length<=12&&as.some(a=>{const t=toks(a);return t.join('').length>4&&!/^\d+$/.test(t.join(''))&&gt.length-t.length<=(t.length>1?4:pic||a===as[0]?2:0)&&ws.includes(' '+t.join(' ')+' ')}))return {ok:true};
 if(!pic||!gt.length)return r;
 if(!PWF){PWF={};PL.forEach(x=>new Set(toks(x[0].split('/')[0])).forEach(w=>PWF[w]=(PWF[w]||0)+1))}
 const alike=(v,w)=>v===w||v.length>2&&w.length>2&&(v===w+'s'||w===v+'s'||w===v+'ing'||v===w+'ing'||w===v+'d'||w===v+'ed'||v===w+'d'||v===w+'ed')||v[0]===w[0]&&Math.min(v.length,w.length)>4&&lev(v,w)<=(w.length>7?2:1);
 const wt=w=>w.length*(DULL.has(w)?.25:(PWF[w]||1)>1?.6:1);let best=0,hint=0;
 for(const a of as){const at=toks(a),l=gt.slice(),m=[];let ex=1;
  at.forEach(w=>{const i=l.findIndex(v=>alike(v,w));if(i>=0){if(l[i]!==w&&l[i]+'s'!==w&&l[i]!==w+'s')ex=0;l.splice(i,1);m.push(w)}});
  if(!m.length)continue;const sc=m.reduce((n,w)=>n+wt(w),0)/at.reduce((n,w)=>n+wt(w),0);
  const own=m.some(w=>w.length>3&&!DULL.has(w)&&(PWF[w]||1)<2);
  if(sc>=.5&&ex&&(!l.length||m.length>1&&l.length<=2&&own)&&m.some(w=>w.length>4&&!DULL.has(w)))best=1;
  if(l.filter(w=>!DULL.has(w)).length>m.length)continue;
  if(sc>=.5&&m.some(w=>w.length>3)&&(own||!l.length)||m.length>1&&sc>=.2||sc>=.2&&own)hint=1}
 return best?{ok:true}:r||(hint?{near:as[0]}:null);
}
// two people typed the same thing: plurals and slips count, short lookalikes such as cat and coat don't
const twin=(a,b)=>{const x=norm(a),y=norm(b),k=Math.min(x.length,y.length);return x===y||k>2&&(x+'s'===y||y+'s'===x)||k>4&&x[0]===y[0]&&(lev(x,y)<2||lev(x,y)<3&&(k>8||sound(x)===sound(y)))};
const dymHtml=(who,a)=>`<div class="dym" role="alertdialog" aria-label="Did you mean"><p>${esc(who)}, did you mean</p><b>${esc(a)}?</b><div><button class="okb" data-r="dyes">Yes</button><button class="ghost" data-r="dno">No, retype</button></div></div>`;
const picItem=x=>{const as=x[0].split('/');return {id:'pic:'+as[0],a:as[0],as,bg:x[1],svg:x[2],o:[Math.floor(Math.random()*9)]}};
const picMake=n=>{const by={};[...PIC.any,...PIC.xmas].forEach(x=>by[x[0]]=x);const sn=S.seen;return draw(mixOf(PIC.any,PIC.xmas).map(x=>x[0])).sort((a,b)=>(sn[a]||0)-(sn[b]||0)||(by[b].nw||0)-(by[a].nw||0)).slice(0,n).map(k=>{const it=picItem(by[k]);S.seen[k]=1;return it})};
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
function tilesGuess(it,g){const b=it.b,q=gradeQ(g,it.as,1);if(q&&q.near){it.dy={a:q.near};SFX.play('near');return tvR()}it.b=null;if(q)return tilesWin(it,b);it.bad={g,b,w:covered(it)+1};SFX.play('wrong');if(!tileUp(it)){TV.ph='rev';it.w=1}tvR();jolt()}
function tilesWin(it,b,w){it.dy=null;it.w=w||covered(it)+1;it.b=null;TV.giv={[b]:worth()};TV.sc[b]+=worth();TV.ph='rev';SFX.play('right');SFX.play('cheer',1.4,.3);tvR();burst()}
// ---------- Buzzer Night: everyone on their own phone ----------
let RM=null;
const CH='ABCDEFGHJKLMNPQRSTUVWXYZ',WEB='adamdowdall.github.io/christmas-games/';
const canLink=()=>/(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname)&&!!(window.crypto&&crypto.subtle);
const RMODE={mix:'The big mix',quiz:'Quiz only',pics:'Pictures only',emoji:'Emojis only',tune:'Tunes only',slow:'Clues only'},RONE={mc:'The Big Quiz',before:'Before or After',fact:'Fact or Fib'};
let RG='room';
const stepK=(k,it)=>k==='tiles'?covered(it)>0:k==='slow'?it.n<5:false,stepUp=(k,it)=>{if(k==='tiles')return tileUp(it);it.n++;SFX.play('deal',it.n)},worthR=(k,it)=>k==='tiles'?2*(covered(it)+1):k==='slow'?3*(6-it.n):10;
const roomAsk=(k,it)=>k==='tiles'?picHtml(it):KIND[k].ask(it).replace(/Worth <b>\d<\/b>/,()=>`Worth <b>${worthR(k,it)}</b>`);
const optsOf=(k,it)=>k==='mc'?it.opts:k==='before'?[it.a[0],it.b[0]]:['Fact','Fib'];
const okOf=(k,it)=>k==='mc'?it.ok:k==='before'?(+it.a[1]<+it.b[1]?0:1):it.t?0:1;
const ansOf=(k,it)=>k==='fact'?(it.t?'Fact':'Fib'):k==='mc'?it.opts[it.ok]:k==='before'?optsOf(k,it)[okOf(k,it)]:it.a;
const noWeb=()=>`<div class="panel"><b>This one needs the web version.</b><p>Phones can't link up inside Claude. Open this address in Safari or Chrome, or use the icon on your Home Screen:</p><p class="addr">${WEB}</p></div>`;
// a laptop starts as host only; phones and tablets start as a player
const LAP=matchMedia('(hover:hover) and (pointer:fine)').matches&&innerWidth>=900;
const noTv=()=>ls.get('notv',!LAP);
const hostQ=(nt,me,room)=>`<h3>Is this device a player?</h3><div class="hq"><button data-r="tv0" aria-pressed="${nt}"><b>I'm playing on it</b><small>You host and play. Best on a phone.</small></button><button data-r="tv1" aria-pressed="${!nt&&!me}"><b>Host only</b><small>Not a player, just the big screen. Best on a laptop, iPad or telly.</small></button>${room?`<button data-r="tvm" aria-pressed="${!nt&&me}"><b>Playing, and showing it on the telly</b><small>For one phone mirrored to the big screen.</small></button>`:''}</div>`;
const PL=[...PIC.any,...PIC.xmas];
function roomSetup(id=RG){
 RG=id;if(id!=='room')return partySetup(id);
 const g=G('room'),nt=noTv(),me=nt||ls.get('mePlay',false),mode=rmd();
 app.innerHTML=`<div class="big">${g.name}</div>${canLink()?'':noWeb()}
 ${hostQ(nt,me,1)}
 <p class="note" style="margin-bottom:14px">${nt?'Every phone shows the questions, pictures and scores.':'The big screen shows the questions. Phones are the buzzers.'}</p>
 <button class="pri start" data-r="open" ${canLink()?'':'disabled'}>${oldRoom()&&canLink()?'Start again':'Open the room'}</button>
 ${oldRoom()&&canLink()?`<button class="gold start" style="margin-top:10px" data-r="resume">Carry on with room ${esc(oldRoom().code)}</button>`:''}
 <ol class="how">${g.how.map(h=>`<li>${h}</li>`).join('')}</ol>
 ${me?`<label class="fld" for="mename">Your name<input id="mename" maxlength="14" value="${esc(ls.get('me',''))}" placeholder="Your name"></label>${charPick()}<p class="note">${nt?'You host and play on this phone. It has the Start and Next buttons.':'Mirror this phone to the telly and tap your answers on it. The telly never shows which one you tapped.'}</p>`:'<p class="note">Best on a laptop plugged into the telly, or an iPad you are mirroring. Join from your own phone like everyone else. The first phone in gets the Start and Next buttons.</p>'}
 ${teamSetup()}
 <h3>What to play</h3><div class="chips">${Object.entries({...RMODE,...(RONE[mode]?{[mode]:RONE[mode]}:{})}).map(([k,n])=>`<button class="chip" data-r="mode" data-v="${k}" aria-pressed="${mode===k}">${n}</button>`).join('')}</div>
 <h3>Length</h3><div class="chips">${['Quick','Full'].map((n,i)=>`<button class="chip" data-len="room:${i}" aria-pressed="${ls.get('len_room',0)===i}">${n} (${rCount(mode,i)} questions)</button>`).join('')}</div>
 ${['mix','quiz','mc'].includes(mode)?topicRow():''}${mixRow()}
 <h3>Thinking time</h3><div class="chips">${[[15,'15 seconds'],[25,'25 seconds'],[40,'40 seconds']].map(([s,n])=>`<button class="chip" data-tvt="${s}" aria-pressed="${(tvT()||25)===s}">${n}</button>`).join('')}</div>`;
 window.scrollTo(0,0);
}
const rCount=(m,l)=>m==='pics'||m==='slow'?[6,12][l]:m==='tune'||m==='emoji'?[8,16][l]:m==='mix'?[14,25][l]:[14,28][l];
function partySetup(id){
 const g=G(id)||{how:[PG[id].rule,'Everyone scans the QR code and picks a character. Nothing to install, no accounts.']},p=PI(id),nt=noTv(),P=PG[id];
 app.innerHTML=`<div class="big">${p.name}</div>${canLink()?'':noWeb()}
 ${hostQ(nt)}
 <p class="note" style="margin-bottom:14px">${nt?'Everyone else uses their own phone.':'Put this screen where everyone can see it. If you want to play too, join on your own phone like everyone else.'}</p>
 <button class="pri start" data-r="open" ${canLink()?'':'disabled'}>${oldRoom()&&canLink()?'Start again':'Open the room'}</button>
 ${oldRoom()&&canLink()?`<button class="gold start" style="margin-top:10px" data-r="resume">Carry on with room ${esc(oldRoom().code)}</button>`:''}
 <ol class="how">${g.how.map(h=>`<li>${h}</li>`).join('')}</ol>
 ${nt?`<label class="fld" for="mename">Your name<input id="mename" maxlength="14" value="${esc(ls.get('me',''))}" placeholder="Your name"></label>${charPick()}`:''}
 ${id==='p_cards'?nlSetup():(id==='p_fib'?famBox():'')+`<h3>Length</h3><div class="chips">${P.len.map((n,i)=>`<button class="chip" data-r="plen" data-v="${i}" aria-pressed="${ls.get('plen',0)===i}">${typeof n==='string'?'Everyone goes '+n:`${['Quick','Full'][i]} (${n} rounds)`}</button>`).join('')}</div>`}${['p_cards','p_elf','p_derby'].includes(id)?'':mixRow()}`;
 window.scrollTo(0,0);
}
const nlModal=()=>{modal.innerHTML=`<div class="modal"><div role="dialog" aria-label="Choose the deck">${nlSetup()}<div class="row"><button class="pri" data-r="nlx">Done</button></div></div></div>`},nlRe=()=>{const d=modal.querySelector('.modal>div');if(d){const y=d.scrollTop;nlModal();modal.querySelector('.modal>div').scrollTop=y}else{const y=scrollY;roomSetup();window.scrollTo(0,y)}};
addEventListener('input',e=>{if(e.target.id==='nlown')ls.set('nlown',e.target.value)});
const gList=()=>`<button class="gold start" style="margin:0 0 6px" data-r="surp">Surprise us</button><div class="glist">${GSEC.map(([t,l])=>`<h4>${t}</h4>${l.map(i=>{const p=PI(i),n=minOf(i),sh=RM&&n>liveIds().length;return `<button class="c-${p.c} ${sh?'few':''}" data-r="setg" data-v="${i}">${ICON[p.ic]}<span>${p.name}${n>2?`<small>${n} or more</small>`:''}</span></button>`}).join('')}`).join('')}</div>`;
function rItems(){
 const l=ls.get('len_room',0),m=RM.mode,mk1=(k,n)=>n?KIND[k].make(n).map(it=>({k,it})):[];
 if(m==='pics')return mk1('tiles',rCount(m,l));if(KIND[m])return mk1(m,rCount(m,l));
 if(m!=='quiz')return showItems(l);const n={mc:8,before:3,fact:3};
 // rounds of the same kind sit in small runs so the show keeps changing
 const P={};for(const k in n)P[k]=mk1(k,n[k]*(l+1));
 const want=rCount(m,l);while(Object.values(P).flat().length<want)P.mc.push(...mk1('mc',1));
 const out=[];let keys=Object.keys(P);while(keys.length){for(const k of keys)out.push(...P[k].splice(0,k==='mc'?2:1));keys=keys.filter(k=>P[k].length)}return out;
}
const keep=()=>{if(!RM)return;const {code,pl,ph,i,n,go,items,me,met,nt,tm,game,mode,g,len}=RM;const e=ph==='end',{night,ng,pld,tc,sh}=RM;ls.set('room',{at:Date.now(),code,pl,ph:e?'lobby':ph,i:e?-1:i,n,go,items:e?[]:items,me,met,nt,tm,game:game==='p_crown'?'room':game,mode,g:e?{}:g,len,night,ng,pld,tc,sh})};
const needName=()=>{const e=document.getElementById('mename');if(!e||e.value.trim())return true;e.scrollIntoView({block:'center'});e.focus({preventScroll:true});toast('Pop your name in first');return false};
const oldRoom=()=>{const o=ls.get('room',null);return o&&o.code&&Date.now()-o.at<72e5&&o.ph!=='end'?o:null};
async function roomOpen(o){
 const nm=(ls.get('me','')||'Host').slice(0,14),code=(oldRoom()||{}).code||[...crypto.getRandomValues(new Uint32Array(5))].map(x=>CH[x%CH.length]).join('');
 SFX.ready();sess(SFX.mode>0);wake(true);tvStop();
 const R0=RM={code,pl:Object.create(null),ph:'lobby',i:-1,n:0,go:0,items:[],nt:noTv(),me:noTv()||RG==='room'&&CUR!=='host'&&ls.get('mePlay',false),game:RG,mode:rmd(),len:ls.get('plen',0),ctx:{h:{}},g:{},won:{},up:false,last:0,tm:ls.get('rteam',false)?rTeams().map((n,i)=>({n:n.trim()||'Team '+(i+1),s:0,ps:0})):null};TV={id:'room',sc:[]};
 if(RM.me)RM.pl.me={n:nm,s:0,t:Date.now(),av:myAv(),bz:myBz(),tm:0};
 if(o){Object.assign(RM,{code:o.code,i:o.i,n:o.n+1,go:o.go+1,items:o.items,me:o.me,nt:!!o.nt,tm:o.tm||null,game:o.game||'room',mode:o.mode||'mix',g:o.g||{},len:o.len||0,night:o.night||{},ng:o.ng||0,pld:o.pld||{},tc:o.tc||{},sh:o.sh||null,met:o.met||{},ph:o.ph==='lobby'||o.i<0?'lobby':'stand',ans:{},out:{},won:{},bz:[]});RM.pl=Object.assign(Object.create(null),o.pl);if(RM.ph==='stand'&&!['rev','show','stand','awards','awd'].includes(o.ph)){RM.i--;const a=RM.g.j||RM.g.a;if(!RM.g.d&&RM.tc[a])RM.tc[a]--}}
 rDraw();
 try{const L=await link(RM.code,'h',m=>RM===R0&&rMsg(m),u=>{if(RM!==R0)return;RM.up=u;const e=document.getElementById('rst');if(e)e.textContent=rStat();if(u)rCast()});if(RM!==R0)L.close();else RM.net=L}catch(e){RM.err=true;const x=document.getElementById('rst');if(x)x.textContent=rStat()}
 RM.t9=RM.t9||Date.now();RM===R0&&(RM.hb=setInterval(()=>{rCast();if(RM&&!RM.up){const e=document.getElementById('rst');if(e)e.textContent=rStat()}if(RM&&RM.ph==='lobby'){const k=pid().filter(live).join();if(k!==RM.lvk){RM.lvk=k;rDraw()}}},2500));RM===R0&&(tvTick=setInterval(rTick,100));
}
const setGame=v=>{modal.innerHTML='';tuneStop();RM.sus=false;RM.fresh=false;RM.said=null;RM.who='';RM.won={};RM.ctx.v5='';RM.game=v;if(v==='room'){RMO.v='';RM.mode=rmd()}RM.ph='lobby';RM.n++;RM.i=-1;RM.items=[];RM.g={};RM.er={};RM.got={};stage.innerHTML='';SFX.play('open');rDraw();rCast();nlAsk()};
function roomClose(){if(!RM)return;pauseBar('');ls.set('room',null);const r=RM;RM=null;tuneStop();clearInterval(r.hb);clearTimeout(r.to);if(r.net){r.net.send({t:'bye'});setTimeout(()=>r.net.close(),400)}}
const rStat=()=>RM.err?'This browser can\'t link phones.':RM.up?'Room is open':Date.now()-(RM.t9||Date.now())>9000?'This Wi-Fi may be blocking the link. Try mobile data.':'Connecting…';
const pid=()=>Object.keys(RM.pl),pn=id=>RM.pl[id]?RM.pl[id].n:'Someone';
const cap=()=>RM.me?'':pid().sort((a,b)=>RM.pl[a].t-RM.pl[b].t).find(i=>Date.now()-RM.pl[i].seen<15000)||'';
const cq=()=>RM.items[RM.i]||{},isB=k=>k==='emoji'||k==='tiles'||k==='slow'||k==='tune';
function rCast(){if(!RM||!RM.net||RM.sus&&!RM.nt&&!isP())return;RM.last=Date.now();if(isP()&&RM.ph!=='lobby')return RM.net.send(pgState());/* the quick-fire questions are the one big thing, so they only go out every so often */const q=cq().k==='fire'&&RM.ph==='ask'&&RM.last-(RM.fqt||0)>1500;if(q)RM.fqt=RM.last;const s=rState(q);fxSee(s,RM.me?'me':'');RM.net.send(s)}
function rState(full){
 const {k}=cq(),it=cq().it||{},r=RM,pl={};pid().forEach(i=>pl[i]=[r.pl[i].n,r.pl[i].s,r.pl[i].av||0,r.pl[i].tm||0,...(r.pl[i].kd?[1]:[])]);
 const o={t:'s',ph:r.ph,n:r.n,go:r.go,k:k?shK(k)||(isB(k)?'b':'o'):'',pl,cap:cap(),i:r.i+1,of:r.items.length};if(isP())o.gn=PI(r.game).name;if(r.ph==='lobby'){o.gi=r.game;if(r.fresh)o.fr=1;o.wv=r.wv||0;if(r.game==='room')o.md=r.mode}if(r.ph==='end'){o.nx=nxCount();o.nt2=nightTop()}if(r.tm&&!isP()){o.tm=r.tm.map(x=>[x.n,x.s]);if(r.ph==='rev')o.tg=r.tg||{}}
 if(k&&(r.ph==='ask'||r.ph==='type'||r.ph==='dym')){o.q=k==='mc'?it.q:k==='before'?'Which came first?':k==='fact'?it.s:KIND[k].name;if(shK(k))o.in=Object.keys(r.ans);else if(!isB(k)){o.op=optsOf(k,it);o.in=Object.keys(r.ans)}else{if(r.ph==='dym')o.dy=r.dy.a;o.who=r.ph!=='ask'?r.who:'';o.out=Object.keys(r.out)}}
 if(k&&r.ph==='rev'){o.a=ansOf(k,it);o.w=r.won}
 if(r.nt){o.nt=1;o.l=Math.max(0,r.end-Date.now())||0;o.tt=r.tot||1;if(k){o.kd=k;const rv=r.ph==='rev';if(k==='tiles')o.d={pi:PL.findIndex(x=>x[0].split('/')[0]===it.a),o:it.o};else if(k==='emoji')o.d={e:it.e,c:it.c,...(rv?{a:it.a}:{})};else if(rv)o.d=it;else if(k==='slow')o.d={n:it.n,c:it.c.slice(0,it.n)};else if(k==='mc')o.d={topic:it.topic}}
  if(r.said&&r.ph==='ask')o.sd=[pn(r.said.id),r.said.g]}
 shState(o,full);return o;
}
function rMsg(m){
 const id=String(m.id||'');if(!/^[a-z0-9]{8,24}$/.test(id))return;const now=Date.now();
 if(m.t==='hi'){const n=String(m.nm||'').replace(/\s+/g,' ').trim().slice(0,14)||'Player';if(!RM.pl[id]){const tw=pid().find(j=>j!=='me'&&[RM.pl[j].n,RM.pl[j].raw||''].some(x=>x.toLowerCase()===n.toLowerCase())&&now-RM.pl[j].seen>8000);if(tw){seatSwap(tw,id);RM.pl[id].seen=now;RM.pl[id].av=avOk(m.av);rDraw();rCast();return}if(pid().length>=24)return;const nn=pid().some(j=>RM.pl[j].n.toLowerCase()===n.toLowerCase())?[2,3,4,5,6,7,8,9].map(k=>n.slice(0,12)+' '+k).find(x=>!pid().some(j=>RM.pl[j].n===x))||n:n;RM.pl[id]={n:nn,raw:n,s:0,t:now,av:avOk(m.av),bz:bzOk(m.bz),tm:smallT(),kd:m.kd?1:0};RM.nw=id;RM.pl[id].seen=now;SFX.play('join');if(RM.ph==='lobby'||isP())rDraw();else rBar();rCast()}
  else{const was=now-RM.pl[id].seen;RM.pl[id].seen=now;const P=RM.pl[id];if((P.raw||P.n)!==n||m.av!=null&&P.av!==avOk(m.av)||m.bz!=null&&P.bz!==bzOk(m.bz)){if((P.raw||P.n)!==n)P.n=n;P.raw=n;P.av=avOk(m.av);P.bz=bzOk(m.bz);if(RM.ph==='lobby'||isP())rDraw();else rBar()}if(was>6000)rCast()}return}
 const p=RM.pl[id];if(!p)return;p.seen=now;
 if(m.t==='gone'){if(['lobby','end'].includes(RM.ph))delete RM.pl[id];else p.seen=now-60000;toast(`${p.n} has left`);if(RM.ph==='lobby'||isP())rDraw();rCast();return}
 if(m.t==='wave'){if(RM.ph==='lobby')wave(id);return}if(m.t==='chr'){derbyCheer(id,m);return}if(m.t==='nv'){if(RM.ph==='end'&&(RM.nx||[]).includes(m.v)&&RM.nv[id]!==m.v){RM.nv[id]=m.v;SFX.play('pop');isP()?rDraw():nxPaint();rCast()}return}
 if(m.t==='ink'||m.t==='inkq'){if(isP())pgInk(m,id);return}
 if(m.t==='act'){if(isP())pgAct(id,m);return}
 if(m.t==='setg'){if(id===cap()&&(m.v==='room'||PG[m.v])&&['lobby','end'].includes(RM.ph)&&!wiping)setGame(m.v);return}
 if(m.t==='next'){if(id===cap()&&m.n===RM.n&&m.ph===RM.ph)rGo();return}
 if(m.n!==RM.n)return;
 if(m.t==='team'){if(RM.tm&&RM.ph==='lobby'&&Number.isInteger(m.v)&&RM.tm[m.v]&&p.tm!==m.v){p.tm=m.v;SFX.play('pop');rDraw();rCast()}return}
 if(SHM[m.t]){if(RM.game==='room')SHM[m.t](id,m.v,m.ms);return}
 if(m.t==='ans')rAns(id,m.v,m.ms);else if(m.t==='buzz'&&m.go===RM.go)rBuzz(id,m.ms);else if(m.t==='dym'&&m.go===RM.go&&RM.ph==='dym'&&RM.who===id)rDym(!!m.v);else if(m.t==='guess'&&m.go===RM.go&&RM.ph==='type'&&RM.who===id)rJudge(m.v);
}
const hop=id=>{const e=document.querySelector(`[data-w="${id}"]`);if(e&&!CALM.matches)e.animate([{transform:'none'},{transform:'translateY(-22px) scale(1.18) rotate(-6deg)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1.2)'})};
const wave=id=>{RM.wv=[id,((RM.wv||[])[1]||0)+1];SFX.play('bz'+bzOk(RM.pl[id].bz));hop(id);rCast()};
const mem=t=>pid().filter(i=>(RM.pl[i].tm||0)===t),live=i=>i==='me'||Date.now()-RM.pl[i].seen<15000;
const smallT=()=>{if(!RM.tm)return 0;let b=0;RM.tm.forEach((_,i)=>{if(mem(i).length<mem(b).length)b=i});return b};
const avs=l=>`<span class="avr">${l.slice(0,5).map(v=>avSvg(v)).join('')}</span>`;
const lead=()=>RM.tm?RM.tm.map((x,i)=>({n:x.n,s:x.s,o:x.ps||0,c:tmStyle(i),av:avs(mem(i).map(j=>RM.pl[j].av)),k:mem(i).length})).filter(x=>x.k):pid().map(i=>({id:i,n:RM.pl[i].n,s:RM.pl[i].s,o:RM.pl[i].ps||0,av:avSvg(RM.pl[i].av)}));
const starOf=l=>{const m=Math.max(0,...l.map(x=>x.s)),w=l.filter(x=>x.s===m);return m?`<p class="star">Star player${w.length>1?'s':''}: ${w.slice(0,3).map(x=>`${avSvg(x.av)}<b>${esc(x.n)}</b>`).join(' ')} with ${m} points</p>`:''};
// a quiz answer scores the team average, a buzz scores in full
const payTeams=k=>{RM.tg={};if(!RM.tm)return;RM.tm.forEach((x,t)=>{const l=mem(t),got=l.reduce((a,i)=>a+(RM.won[i]||0),0),n=isB(k)||k==='near'?1:Math.max(1,l.filter(i=>live(i)||RM.ans[i]).length),p=Math.round(got/n);if(p){RM.tg[t]=p;x.s+=p}})};
const RRULE={mc:'Tap the right answer. The faster you are, the more you score.',before:'Which came first? Tap one.',fact:'True or made up? Tap Fact or Fib.',emoji:'Work out what the emojis say. Buzz, then type it.',slow:'Five clues, hardest first. Buzz early for more points.',tune:'Listen, buzz, then type the title. The tune plays from the host.',tiles:'A well-known phrase is hiding. Buzz, then type it. Wrong guesses peel a tile.'};
function rGo(){ // Start / Next
 if(!RM||wiping||RM.sus||Date.now()-(RM.at||0)<450)return;if(isP())return pgGo();
 if(RM.ph==='lobby'||RM.ph==='end'){if(!pid().length)return;pid().forEach(i=>{RM.pl[i].s=0;RM.pl[i].ps=0});if(RM.tm)RM.tm.forEach(x=>{x.s=0;x.ps=0});if(liveIds().some(i=>i!=='me'))pid().forEach(i=>{if(i!=='me'&&Date.now()-RM.pl[i].seen>45000)delete RM.pl[i]});RM.items=rItems();RM.i=-1;RM.met={};RM.sh=shNew()}
 else if(RM.ph!=='rev'&&RM.ph!=='stand'&&RM.ph!=='awd')return;
 if(RM.ph==='rev'&&RM.i<RM.items.length-1&&shBrk())return rWipe(()=>{RM.ph='stand';RM.n++;rDraw();rCast()})
 if(RM.i>=RM.items.length-1&&cq().a&&RM.ph!=='awd'&&(RM.aw=shAwards()).length)return rWipe(()=>{RM.ph='awd';RM.n++;SFX.play('title');rDraw();rCast()});
 if(RM.i>=RM.items.length-1)return rWipe(()=>{RM.ph='end';RM.n++;rBank();rDraw();rCast()})
 rWipe(()=>{RM.i++;RM.n++;const q=cq(),{k,a}=q;if(q.pk)q.it=null;RM.dbl=RM.bet=null;if(q.it&&q.it.id)S.seen[q.it.id]=1;save();RM.ph='ask';RM.ans={};RM.out={};RM.won={};RM.tg={};RM.bz=[];RM.who='';RM.said=null;RM.left=k==='tiles'||k==='slow'?12000:k==='tune'?45000:(tvT()||25)*1000;RM.hw=!!a&&!RM.met['a_'+a];if(RM.hw||!RM.met[k]){RM.met[k]=1;if(a)RM.met['a_'+a]=1;RM.ph='how';RM.op=a&&!RM.i&&!CALM.matches?1:0;RM.end=Date.now()+(RM.hw?5200:4200)+(RM.op?FXO:0);rDraw();rCast()}else shOpen()},RM.ph==='rev'&&RM.items[RM.i+1]&&RM.met[RM.items[RM.i+1].k]&&!shBrk());
}
const rWipe=(f,soft)=>{const R=RM,go=()=>{if(RM===R)f()};soft?go():wipe(go)};
function rOpen(){RM.ph='ask';RM.go++;RM.bz=[];RM.who='';RM.t0=Date.now();RM.end=RM.t0+RM.left;RM.tot=RM.left;rDraw();rCast();if(cq().k==='tune'){RM.tn=Date.now()+9e9;setTimeout((n=>()=>RM&&RM.n===n&&RM.ph==='ask'&&rTune())(RM.n),350)}}
const rTune=()=>{tunePlay(cq().it.t);RM.tn=Date.now()+(tuneO.length?1500:0)};
const ms=v=>Math.max(0,Math.min(120000,Number(v)||0));
function rAns(id,v,t){
 const {k,it}=cq();if(RM.ph!=='ask'||isB(k)||shK(k)||RM.ans[id])return;v=+v;if(!(Number.isInteger(v)&&v>=0&&v<optsOf(k,it).length))return;
 RM.ans[id]={v,ms:Math.min(ms(t),Date.now()-RM.t0)};SFX.play('lock');rBar();rCast();if(!RM.frz&&pid().filter(i=>i==='me'||Date.now()-RM.pl[i].seen<15000).every(i=>RM.ans[i]))setTimeout(((n)=>()=>RM&&RM.n===n&&RM.ph==='ask'&&rRev())(RM.n),700);
}
// buzzes carry the player's own reaction time; wait a moment so a slow connection can't cost anyone the buzz
function rBuzz(id,t){if(RM.ph!=='ask'||!isB(cq().k)||RM.out[id]||RM.bz.some(b=>b.id===id))return;RM.bz.push({id,ms:Math.min(ms(t),Date.now()-RM.t0)});if(RM.bz.length===1){const go=RM.go,n=RM.n;setTimeout(()=>{if(!RM||RM.go!==go||RM.n!==n||RM.ph!=='ask')return;const w=RM.bz.sort((a,b)=>a.ms-b.ms)[0];RM.left=Math.max(3000,RM.end-Date.now());tuneStop();RM.who=w.id;RM.ph='type';RM.end=Date.now()+25000;RM.tot=25000;SFX.play('bz'+bzOk(RM.pl[w.id]&&RM.pl[w.id].bz));slam(pn(w.id),avSvg(RM.pl[w.id]&&RM.pl[w.id].av));rDraw();rCast();if(w.id==='me')tyFocus()},pid().length<2?0:400)}}
function rJudge(g){
 g=String(g||'').slice(0,60);const {k,it}=cq(),id=RM.who,w=worthR(k,it);if(!RM.pl[id])return rOpen();
 const q=gradeQ(g,it.as||[it.a],String(it.id).startsWith('pic:'));if(q&&q.near){RM.dy={a:q.near,w,left:Math.max(8000,RM.end-Date.now())};RM.ph='dym';RM.end=Date.now()+12000;RM.tot=12000;SFX.play('near');rDraw();rCast();return}if(q){rWin(id,w);return}
 if(cq().a)shS(id).x=(shS(id).x||0)+1;RM.said={g:g||'(no answer)',id,w};SFX.play('wrong');jolt();
 if(k==='tiles'||k==='slow'){if(!stepK(k,it))return rRev();stepUp(k,it);RM.left=12000;/* whoever got it wrong sits out until the next tile or clue */const o=RM.tm?mem(RM.pl[id].tm||0):[id];RM.out={};if(liveIds().some(i=>!o.includes(i)))o.forEach(i=>RM.out[i]=1)}
 else{(RM.tm?mem(RM.pl[id].tm||0):[id]).forEach(i=>RM.out[i]=1);if(liveIds().every(i=>RM.out[i]))return rRev()}
 rOpen();
}
function rDym(y){const d=RM.dy;if(RM.ph!=='dym'||!d)return;RM.dy=null;if(!RM.pl[RM.who])return rOpen();if(y)return rWin(RM.who,d.w);RM.go++;RM.ph='type';RM.end=Date.now()+d.left;rDraw();rCast();if(RM.who==='me')tyFocus()}
function rWin(id,w){RM.won={[id]:w};RM.pl[id].s+=w;if(cq().a)shS(id).z=(shS(id).z||0)+1;payTeams(cq().k);RM.said=null;RM.ph='rev';RM.at=Date.now();SFX.play('right');SFX.play('cheer',1.6,.3);burst();rDraw();rCast()}
function rRev(){
 const {k,it}=cq();tuneStop();RM.ph='rev';
 if(cq().a&&!isB(k)&&shScore());else if(!isB(k)){const ok=okOf(k,it),T=(tvT()||25)*1000;for(const id in RM.ans)if(RM.ans[id].v===ok&&RM.pl[id]){const p=(10+(RM.pl[id].kd?5:Math.max(0,Math.round(5*(1-RM.ans[id].ms/T)))))*(RM.dbl&&RM.dbl[id]?2:1);RM.won[id]=p;RM.pl[id].s+=p}if(RM.dbl)Object.assign(RM.sh.db,RM.dbl);if(cq().a)shCount();payTeams(k)}
 RM.at=Date.now();const won=Object.values(RM.won).filter(x=>x>0).length,R=RM,n=RM.n,done=()=>{if(RM!==R||RM.n!==n)return;RM.sus=false;if(cq().fin)SFX.play('gong');else{SFX.play(won?'right':'aww');if(won>2)SFX.play('cheer',1.2,.2)}const y=stage.querySelector('.yes,.stamp');if(y&&!isB(k))FX.at(y,30);rBar();fitTv();stage.querySelectorAll('#rpl .tp.on').forEach(e=>rise(e,e.querySelector('b').textContent));rCast()};
 // hold the phones back until the telly has shown the answer
 if(isB(k)||CALM.matches){rDraw();done()}else{RM.sus=true;rDraw();if(RM.nt)rCast();SFX.play('suspense');hold1(cq().fin&&cq().a?fxFinT():1300);setTimeout(done,950)}
}
function rTick(){
 if(isP()){pgTick();const x=RM&&isP()&&RM.ctx;if(x&&x.m){if(RM.end&&x.m.n===RM.n)x.end=RM.end;pgClock(x)}return}if(holdOn())return;if(RM&&RM.ph==='ask'&&cq().k==='tune'){const q=document.getElementById('eq');if(q&&!q.classList.contains('on')&&Date.now()>RM.tn+1500)rTune()}
 if(!RM||!['ask','type','dym','how','pick','dbl','bet'].includes(RM.ph))return;if(RM.op&&(RM.ph!=='how'||RM.end-Date.now()<=5200)){RM.op=0;if(RM.ph==='how'){rDraw();rCast()}}const {k,it}=cq();if(Date.now()-(RM.ck||0)>1000){RM.ck=Date.now();if(Date.now()-RM.t0>3000&&rIn())RM.end=Math.min(RM.end,Date.now())}const l=RM.end-Date.now(),c=document.getElementById('clk'),s=Math.max(0,Math.ceil(l/1000));if(c)c.style.setProperty('--p',Math.max(0,Math.min(1,l/(RM.tot||l||1))));fxTick(c?l:0,1);
 if(c&&c.textContent!==String(s)){c.textContent=s;c.classList.toggle('low',s<=5)}
 if(l<=150&&(RM.ph==='type'&&RM.who==='me'||RM.ph==='ask'&&k==='near')&&rush())return;
 if(l>0||RM.bz.length&&RM.ph==='ask')return;
 if(RM.ph==='how')return shOpen();if(['pick','dbl','bet'].includes(RM.ph))return l>-600?0:shSkip();/* an answer tapped on the last second is still on its way */if(RM.ph==='ask'&&!isB(k)&&l>-600)return;if(RM.ph==='dym')return rDym(true);if(RM.ph==='type')return rJudge('');
 if(stepK(k,it)){stepUp(k,it);RM.out={};RM.said=null;RM.left=stepK(k,it)?12000:15000;return rOpen()}
 rRev();
}
const rPills=()=>{const {k}=cq(),l=pid(),sh=['pick','dbl','bet'].includes(RM.ph);if(RM.sus||RM.ph==='awd'||RM.ph==='rev'&&cq().a&&(cq().fin||!RM.tm&&shK(k)))return '';if(sh||RM.ph==='ask'&&k==='fire')return shPills(l);
 if(RM.tm)return RM.tm.map((x,t)=>{const m=mem(t);if(!m.length)return '';const rv=RM.ph==='rev',o=isB(k),w=rv?m.filter(i=>RM.won[i]):RM.who&&RM.ph!=='ask'?m.filter(i=>i===RM.who):[],b=rv?(RM.tg[t]?sgn(RM.tg[t]):x.s):RM.ph==='ask'&&!o?`${m.filter(i=>RM.ans[i]).length}/${m.length} in`:x.s;return `<div class="tp tm ${rv?RM.tg[t]?'on':'':w.length?'on':''} ${o&&RM.ph==='ask'&&m.every(i=>RM.out[i])?'off':''}" style="--tc:${TMC[t]}">${w.length?avs(w.map(i=>RM.pl[i].av)):''}<span>${esc(x.n)}</span><b>${b}</b></div>`}).join('');
 const on=i=>RM.ph==='ask'?!!RM.ans[i]:RM.ph==='type'||RM.ph==='dym'?RM.who===i:RM.won&&RM.won[i];
 if(RM.ph==='ask'&&!isB(k)&&l.length>6)return `<span class="got">${Object.keys(RM.ans).length} of ${l.length} locked in</span>`;
 if(RM.ph==='rev'&&l.length>6){const w=l.filter(on);return `<span class="got">${w.length?w.slice(0,4).map(i=>esc(pn(i))+' +'+RM.won[i]).join(', ')+(w.length>4?` and ${w.length-4} more`:''):'Nobody got it'}</span>`}
 if(l.length>6)return '';
 return l.map(i=>`<div class="tp ${on(i)?'on':''} ${RM.out&&RM.out[i]&&RM.ph==='ask'?'off':''}">${avSvg(RM.pl[i].av)}<span>${esc(pn(i))}</span><b>${RM.ph==='ask'&&!isB(k)?(RM.ans[i]?'In':'…'):RM.ph==='rev'&&RM.won[i]?'+'+RM.won[i]+(RM.dbl&&RM.dbl[i]?' ×2':''):RM.pl[i].s}</b></div>`).join('')};
const rBar=()=>{const e=document.getElementById('rpl');if(e){const h=e.offsetHeight;e.innerHTML=rPills();if(e.offsetHeight!==h)fitTv()}const s=document.getElementById('rin');if(s&&RM.ans&&RM.ans.me)s.hidden=false};
const joinUrl=()=>(canLink()?location.origin+location.pathname:'https://'+WEB)+'#join-'+RM.code;
function qrSvg(t){const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+3} ${y+3}h1v1h-1z`;return `<svg class="qr" viewBox="0 0 ${n+6} ${n+6}" role="img" aria-label="QR code to join" shape-rendering="crispEdges"><path d="M0 0h${n+6}v${n+6}H0z" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
function rDraw(){
 if(isP()&&RM.ph!=='lobby')return pgHost();
 if(!isP())fxSee(rState(),RM.me?'me':''); const r=RM,{k,it}=cq(),qk=r.n+(r.ph==='rev'?'r':'q');keep();SFX.music(fxSong(k==='tune'&&['ask','type','dym'].includes(r.ph)?'':k==='fire'&&r.ph==='ask'?'race':{lobby:'lobby',stand:'lobby',pick:'lobby',dbl:'lobby',awd:'lobby',bet:'think',ask:'think',type:'think',dym:'think'}[r.ph]||''));const nx=(t)=>`<button class="pri" data-r="go">${t}</button>`;
 if(r.ph==='lobby'){const T=isP()?null:r.tm,n=pid().length,nw=r.nw;r.nw='';const who=i=>`<span role="button" tabindex="0" data-w="${i}" data-r="${T?'swap':i==='me'?'wave':'kickq'}" data-id="${i}" class="${nw===i?'new':''} ${live(i)?'':'gone'}">${avSvg(r.pl[i].av)}${esc(pn(i))}</span>`;return frame(`<b>${r.fresh?'Join in on your phone':esc(PI(r.game).name)}</b><span class="sp"></span><span id="rst">${rStat()}</span>`,`<div class="lob">${qrSvg(joinUrl())}<div><p class="tvs">Point your camera at the square, or go to <b>${WEB.replace(/\/$/,'').replace('/','/<wbr>')}</b>, tap Join and type</p><div class="code" aria-label="Room code">${r.code}</div>${T?`<div class="tml">${T.map((x,t)=>`<div style="--tc:${TMC[t]}"><b>${esc(x.n)}</b><div class="who2">${mem(t).map(who).join('')||'<em>Nobody yet</em>'}</div></div>`).join('')}</div><p class="tvs sml">Tap a name to swap teams</p>`:`<div class="who2">${n?pid().map(who).join(''):'<em>Waiting for the first player</em>'}</div>`}${r.me?'':'<p class="tvs sml">This screen is host only. Players join on their own phones.</p>'}</div></div>`,`${r.fresh?`<button class="pri" data-r="chg">Choose a game</button>`:lobStart()}<button class="ghost" data-r="share">Send the link</button>${r.fresh?'':'<button class="gold" data-r="chg">Change game</button>'}${r.game==='p_cards'?`<button class="ghost" data-r="nlm">Cards and rules: ${nlRude()?'18+':'family'}</button>`:''}${r.game==='p_fib'?'<button class="ghost" data-r="ffm">Family facts</button>':''}${r.game==='room'&&!r.fresh?`<button class="ghost" data-r="ropt">${optLab()}</button>`:''}`,'','lobby')}
 if(r.ph==='how'){const op=fxOp();if(!op)SFX.play(r.hw?'rd_'+cq().a:'title');return frame('<span class="sp"></span>',op?fxOpen(rState()):r.hw?actHtml(rState().ac):introHtml(k,KIND[k].name,RRULE[k]),op?'<button class="ghost" data-r="shx">Skip the intro</button>':'<span class="got">Phones at the ready</span>','',(op?'op':'how')+r.n)}
 if(r.ph==='stand'){const l=lead();frame(`<b>The scores so far</b><span class="sp"></span>`,fxStand((r.items[r.i+1]||{}).a,barRows(l)),nx(r.items[r.i+1]&&r.items[r.i+1].a?'Next: '+ACTS[r.items[r.i+1].a][0]:'Carry on'),'','st'+r.n);runBars(l);pid().forEach(i=>r.pl[i].ps=r.pl[i].s);if(r.tm)r.tm.forEach(x=>x.ps=x.s);return}
 if(r.ph==='end'){const l=lead();frame('<b>Final scores</b><span class="sp"></span>',podium(l,(r.tm?starOf(pid().map(i=>({n:pn(i),s:r.pl[i].s,av:r.pl[i].av}))):'')+nightHtml(nightTop())),nx('Play again')+`<button class="ghost" data-r="relob">${r.tm?'Change teams':'Back to the lobby'}</button><button class="ghost" data-r="chg">Another game</button>`+nxHtml(nxCount(),r.nv&&r.nv.me,true),'win','end'+r.n);finale(l.some(x=>x.s>0),cq().a?3600:2050);return}
 if(shOn({ph:r.ph,k:shK(k)}))return shDraw();const qa=cq(),D=r.ph==='rev'&&shD();
 const top=`<b>${esc(qa.fin||qa.a==='p'?ACTS[qa.a][0]:KIND[k].name)}</b><span>${r.i+1} of ${r.items.length}</span><span class="sp"></span>${r.ph==='rev'?'':'<div class="clock" id="clk"></div>'}`;
 if(r.ph==='rev')return frame(top,D?revOf(k,D):KIND[k].rev(it),`<div id="rpl" class="rpl">${rPills()}</div>${r.said&&isB(k)?`<button class="ghost" data-r="count">Count “${esc(r.said.g)}”</button>`:''}${nx(r.i>=r.items.length-1?qa.a?'The awards':'Final scores':'Next')}`,'rv',qk);
 const me=r.me&&r.pl.me,mine=r.ph!=='ask'&&r.who==='me',main=k==='tiles'?`${mine?(r.ph==='dym'?dymHtml(pn('me'),r.dy.a):typer(pn('me'),'What is it?')):''}${picHtml(it)}`:(mine?(r.ph==='dym'?dymHtml(pn('me'),r.dy.a):typer(pn('me'),'What is it?')):'')+roomAsk(k,it).replace('Stand: fact','Fact').replace('Sit: fib','Fib');
 const msg=r.ph!=='ask'&&!mine?`<b class="msg think">${esc(pn(r.who))} ${r.ph==='dym'?'is checking the spelling…':'is typing…'}</b>`:r.ph==='ask'&&r.said?`<b class="msg bad">${esc(pn(r.said.id))}: “${esc(r.said.g)}” is wrong!</b>`:'';
 const nw=frame(msg?top.replace(/^.*?<\/span>/,()=>msg):top,main,`<div id="rpl" class="rpl">${rPills()}</div>${r.ph==='ask'&&r.said?'<button class="ghost" data-r="count">Count it</button>':''}${r.ph==='ask'&&isB(k)?`${me&&!r.out.me?'<button class="buz" data-r="buzz">Buzz!</button>':''}`:''}${r.ph==='ask'&&!isB(k)&&me?'<span class="got" id="rin" hidden>You\'re locked in</span>':''}${r.ph==='ask'&&k==='tune'?'<button class="gold" data-r="tune">Play again</button>':''}${r.ph==='ask'?`<button class="ghost" data-r="skip">${isB(k)?'Give up':'Reveal'}</button>`:''}`,'rm',qk);if(nw&&!isB(k))cq().a?deal(60,60):deal();
 if(!isB(k)){stage.querySelectorAll('.opt').forEach((e,i)=>{e.dataset.ropt=i;if(me)e.setAttribute('role','button')});rBar()}
 rTick();
}
// ---------- the player's phone ----------
let PJ=null;
const mid=()=>{let i=ls.get('pid','');if(!/^[a-z0-9]{8,24}$/.test(i)){i=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>(b%36).toString(36)).join('');ls.set('pid',i)}return i};
function joinView(code=''){
 const lj=ls.get('lastj',null);if(code&&lj&&lj.code===code&&Date.now()-lj.at<108e5&&ls.get('me','')&&canLink()){back.hidden=false;stopTick();tvStop();TV=null;route.set('join-'+code);app.innerHTML='';return join(code,ls.get('me',''))}
 const qr=code.length===5;
 back.hidden=false;document.getElementById('install').hidden=true;stopTick();tvStop();stage.innerHTML='';TV=null;route.set(code?'join-'+code:'join');
 app.innerHTML=`<div class="big">Join the game</div>${canLink()?'':noWeb()}<form data-join>${qr?`<p class="rmc">Room <b>${esc(code)}</b></p>`:''}<label class="fld" for="jc" ${qr?'hidden':''}>Room code<input id="jc" class="jc" maxlength="5" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" value="${esc(code)}" placeholder="ABCDE"></label><label class="fld" for="jn">Your name<input id="jn" maxlength="14" autocomplete="off" value="${esc(ls.get('me',''))}" placeholder="Your name"></label><p class="note jerr" id="jerr" role="alert"></p>${charPick()}<div class="stick"><button class="pri start" type="submit" ${canLink()?'':'disabled'}>Join the game</button></div></form>`;
 window.scrollTo(0,0);
}
async function join(code,nm){
 SFX.ready();sess(SFX.mode>0);SFX.play('open');wake(true);const J=PJ={code,nm,id:mid(),st:null,key:'',heard:0,since:Date.now(),t0:0};
 stage.innerHTML='<div class="stage pj"></div>';J.ck=setInterval(pClock,100);pDraw();modal.innerHTML='';
 const hi=()=>J.net&&J.net.send({t:'hi',id:J.id,nm:J.nm,av:myAv(),bz:myBz(),kd:ls.get('kid',0)});
 try{const L=await link(code,'p',m=>PJ===J&&pMsg(m),()=>{if(PJ===J){hi();pDraw()}});if(PJ!==J){L.close();return}J.net=L}catch(e){J.err=true;pDraw()}
 hi();
 J.hb=setInterval(()=>{if(PJ!==J)return;J.b=(J.b||0)+1;if(J.b%(J.st?4:2)===0)hi();if(J.pend)J.net&&J.net.send(J.pend);if(J.nv&&J.st&&J.st.ph==='end'&&J.b%3===0)J.net&&J.net.send({t:'nv',id:J.id,v:J.nv});if(Date.now()-(J.heard||J.since)>9000||J.zz)pDraw()},1000);
}
function leave(){if(!PJ)return;const j=PJ;PJ=null;pauseBar('');if(j.net&&!j.over)j.net.send({t:'gone',id:j.id});clearInterval(j.hb);clearInterval(j.ck);j.net&&setTimeout(()=>j.net.close(),300);wake(false)}
function pMsg(m){
 const J=PJ;if(m.t==='ink'||m.t==='inkb')return pjInk(J,m);if(m.t==='zz'){J.zz=Date.now();return}if(m.t==='out'){if(m.k!==J.id)return;ls.set('lastj',null);clearInterval(J.hb);J.net&&J.net.close();J.over=J.kick=true;J.pend=null;J.key='';pDraw();return}if(m.t==='bye'){ls.set('lastj',null);J.over=true;J.pend=null;J.key='';pDraw();return}
 if(m.t!=='s'||!m.pl||typeof m.pl!=='object')return;const o=J.st;J.st=m;J.heard=Date.now();J.zz=0;if(J.kick)return;J.over=false;if(m.pl.me)J.hn=m.pl.me[0];if(m.ph!=='end')J.nv='';if(m.wv&&J.wv&&m.wv[1]!==J.wv[1])setTimeout(()=>hop(String(m.wv[0]).replace(/[^a-z0-9]/g,'')),30);if(m.ph==='lobby')J.wv=m.wv||[0,0];J.end=Date.now()+(+m.l||0);
 if(o&&(o.ph!==m.ph))J.key='';if(!o||o.n!==m.n||o.go!==m.go){J.t0=Date.now();if(!o||o.n!==m.n)J.pick=null;J.pend=null;J.buzzed=false}if(m.ph==='ask'&&m.k==='o'&&J.pick==null&&(m.in||[]).includes(J.id))J.pick=-1;
 if(J.pend){const p=J.pend.t;if(p==='ans'&&(m.in||[]).includes(J.id)||p==='buzz'&&m.ph!=='ask'||p==='guess'&&m.ph!=='type'||p==='dym'&&m.ph!=='dym'||p==='act'&&(m.n!==J.pend.n||m.pv&&m.pv[J.id]&&m.pv[J.id].s===J.pend.n+':'+J.pend.s)||p==='setg'&&m.n!==J.pend.n||p==='next'&&m.ph!==J.pend.ph||p==='team'&&(m.ph!=='lobby'||m.pl[J.id]&&+m.pl[J.id][3]===J.pend.v)||SHM[p]&&shHeard(J,m))J.pend=null}
 if(J.q&&J.q.length){J.q=J.q.filter(o=>o.n===m.n);if(!J.pend&&J.q.length){J.pend=J.q.shift();J.net.send(J.pend)}}
 fxSee(m.pg||!m.pl[J.id]?null:m,J.id);pDraw();if(m.ph==='end'&&!m.pg)nxPaint();
}
const pClock=()=>{if(PJ&&PJ.ctx&&PJ.ctx.m)return pgClock(PJ.ctx);const J=PJ,c=document.getElementById('clk');if(!J||!J.st||!c)return;const l=Math.max(0,J.end-Date.now()),s=String(Math.ceil(l/1000));fxTick(l);c.style.setProperty('--p',Math.min(1,l/(+J.st.tt||1)));if(c.textContent!==s){c.textContent=s;c.classList.toggle('low',s<=5)}if(l<700&&(J.st.who===J.id||J.st.k==='n'))rush()};
// no telly: this phone shows everything itself
const pRows=m=>Array.isArray(m.tm)?m.tm.map((x,t)=>{const l=Object.values(m.pl).filter(y=>(+y[3]||0)===t);return {id:'t'+t,n:x[0],s:+x[1]||0,c:tmStyle(t),av:avs(l.map(y=>y[2])),k:l.length}}).filter(x=>x.k):Object.entries(m.pl).map(([i,x])=>({id:i,n:x[0],s:+x[1]||0,av:avSvg(x[2])}));
const tmGot=(m,my)=>{const t=+my[3]||0,g=m.tm&&m.tg&&+m.tg[t];return g?`, ${esc((m.tm[t]||[''])[0])} ${sgn(g)}`:''};
function pFull(J,m,next){
 const k=KIND[m.kd]?m.kd:'mc',my=m.pl[J.id],pt=+my[1]||0,main=(h,c='')=>`<div class="tvmain ${c}" id="tvm">${h}</div>`,strip=(t,c='')=>`<p class="pstrip ${c}">${t}</p>`,nm=i=>esc((m.pl[i]||['Someone'])[0]);
 const vk=m.n+(m.ph==='rev'?'r':'q'),st=J.vk===vk?'still':'';J.vk=vk;
 const d=m.d||{};let it=d;if(k==='tiles'){const x=PL[d.pi];if(!x)return main('<div class="tvq">Look at the host\'s phone for this one</div>');if(!J.pic||J.pic.pi!==d.pi)J.pic={pi:d.pi,a:x[0].split('/')[0],bg:x[1],svg:x[2],an:(d.o||[]).length};it=J.pic;it.o=(d.o||[]).map(Number)}
 if(m.ph==='how')return main(m.ov?fxOpen(m):m.ac?actHtml(m.ac):introHtml(k,KIND[k].name,RRULE[k]));if(shOn(m))return shPhone(J,m,main,strip,next);
 const list=()=>pRows(m).map(x=>({...x,o:(J.pv||{})[x.id]||0}));
 if(m.ph==='stand'){J.fx=()=>{runBars(J.bl);J.pv=Object.fromEntries(J.bl.map(x=>[x.id,x.s]))};J.bl=list();return strip('The scores so far')+main(fxStand(m.nx2,barRows(J.bl)))+strip(m.nx2?'Next: '+esc(ACTS[m.nx2][0]):'The host taps Carry on')}
 if(m.ph==='end'){J.bl=list();const mr=J.bl.find(x=>x.id===(m.tm?'t'+(+my[3]||0):J.id))||{s:0},w=mr.s>0&&J.bl.every(x=>x.s<=mr.s);J.fx=()=>{J.pv={};setTimeout(()=>{if(PJ===J&&J.st.ph==='end'&&J.bl.some(x=>x.s>0)){burst();if(w)SFX.play('win');for(let i=0;i<5;i++)setTimeout(()=>PJ===J&&J.st.ph==='end'&&FX.firework(1),500+i*520)}},CALM.matches?0:m.at?3600:2050)};return main(podium(J.bl,(m.tm?starOf(Object.values(m.pl).map(x=>({n:x[0],s:+x[1]||0,av:x[2]}))):'')+nightHtml(m.nt2)))+nxHtml(m.nx,J.nv,m.cap===J.id)}
 if(m.ph==='rev'){const w=m.w&&+m.w[J.id];if(m.fin||m.fs||m.y&&shRes(m,J.id)||w&&(m.sk||{})[J.id])return main(revOf(k,it),st)+strip(shRes(m,J.id)+tmGot(m,my),'res '+(w>0?'good':w<0||(m.y||[]).includes(J.id)?'bad':''));return main(revOf(k,it),st)+strip(w?`+${w} points${tmGot(m,my)}`:tmGot(m,my)?tmGot(m,my).slice(2):m.k==='b'?(Object.keys(m.w||{})[0]?`${nm(Object.keys(m.w)[0])} got it!`:'Nobody got it'):'Not this time','res '+(w||tmGot(m,my)?'good':'bad'))}
 if(m.k==='o'){const p=J.pick,dbd=(m.y||[]).includes(J.id),run=(m.fin?0:J.sk)||0;return `<p class="tvk pk">${esc(m.d&&m.d.topic||KIND[k].name)}</p><p class="pq big">${esc(m.q||'')}</p><div class="popts ${p!=null?'still':''} n${(m.op||[]).length}">${(m.op||[]).map((t,i)=>`<button data-r="pans" data-v="${i}" ${p!=null?'disabled':''} class="${p===i?'mine':p!=null?'nope':''}" style="--c:${TC[i%4]};--t:${i===2?'#2a1a00':'#fff'}"><i>${i+1}</i><span>${esc(t)}</span></button>`).join('')}</div>${strip(m.fin?(p!=null?'Locked in. No going back!':fxRide(m,J.id)):p!=null?'Locked in':dbd?'Your double is on!':run>2?`${run} in a row! Keep it going`:'Faster answers score more',dbd?'dbs':'')}`}
 const own=m.who===J.id,out=(m.out||[]).includes(J.id),pic=roomAsk(k,k==='slow'?{...it,n:+it.n||1,c:it.c||[]}:it);
 if(own)return `<div class="pown">${m.ph==='dym'?dymHtml(J.nm,m.dy||''):typer(J.nm,'What is it?')}</div>`+main(pic,st);
 const t=m.who?`${nm(m.who)} ${m.ph==='dym'?'is checking the spelling…':'is typing…'}`:m.sd?`${esc(m.sd[0])}: “${esc(m.sd[1])}” is wrong!`:{tiles:'What\'s the phrase?',slow:'Buzz as soon as you know',tune:'Listen to the host\'s phone'}[k]||'What do the emojis say?';
 return strip(t,m.sd&&!m.who?'bad':'')+`<div class="pgo">${main(pic,st)}<button class="bigbuz" data-r="pbuzz" ${J.buzzed||m.who||out?'disabled':''}>${out?'Out':J.buzzed?'Buzzed!':'Buzz!'}</button></div>`;
}
const pSend=o=>{const J=PJ;J.pend={...o,id:J.id,n:J.st.n};if(o.t==='next')setTimeout((p=>()=>{if(PJ===J&&J.pend===p){J.pend=null;J.key='';pDraw()}})(J.pend),6000);J.net.send(J.pend)};
function pDraw(){
 const J=PJ,el=stage.querySelector('.pj');if(!J)return;const m=J.st,lost=!J.over&&(Date.now()-(J.heard||J.since)>9000||!!J.zz&&Date.now()-J.zz>1500),mePl=m&&m.pl[J.id];
 const keepIt=lost&&J.heard&&m&&mePl&&m.ph!=='lobby',up=J.net&&J.net.up();if(keepIt){pauseBar(up?`Paused. ${J.hn?esc(J.hn)+'\'s':'The host\'s'} phone is asleep.`:'Reconnecting… you keep your score.','',up&&m.pl.me?m.pl.me[2]:null);if(el&&(J.ctx&&J.ctx.m||J.key))return}else pauseBar('');
 if(m&&m.pg&&PG[m.pg]&&mePl&&!lost&&!J.over&&!J.err){J.ctx=J.ctx||{h:{}};J.ctx.end=J.end;J.key='';pgPaint(stage,J.ctx,m,J.id);pjInkSync(J,m);return}if(!el){stage.innerHTML='<div class="stage pj"></div>';return pDraw()}if(el.classList.contains('pg')){J.ctx=null;stage.innerHTML='<div class="stage pj"></div>';J.key='';return pDraw()}
 const key=[J.over,J.err,lost,lost&&up,m&&m.ph,m&&m.n,m&&m.go,m&&m.who,m&&m.cap===J.id,J.pick,J.buzzed,!!mePl,m&&m.ph==='lobby'&&Object.values(m.pl).join()+m.gi,m&&m.dy,(m&&m.out||[]).includes(J.id),mePl&&mePl.slice(1).join(),m&&m.sd,m&&m.nt&&m.ph==='stand'&&m.n,m&&mePl&&shKey(J,m)].join();if(key===J.key)return;J.key=key;
 const full=m&&(m.nt||shOn(m))&&mePl&&!J.err&&!J.over&&!lost&&m.ph!=='lobby',late=(full||m&&m.fin)&&m.ph==='rev'&&m.k==='o'&&!CALM.matches&&(J.dn!==m.n||fxHold(m,J.id))?+(m.w||{})[J.id]||0:0;
 const top=`<div class="tvtop"><b ${m&&m.tm&&mePl?`style="${tmStyle(+mePl[3]||0)}"`:''}>${avSvg(mePl?mePl[2]:myAv())}${esc(J.nm)}</b><span class="sp"></span>${full&&['ask','type','dym','pick','dbl','bet'].includes(m.ph)?'<div class="clock" id="clk"></div>':''}${mePl&&m.ph!=='lobby'?`<span class="pscore"><span id="pts">${(+mePl[1]||0)-late}</span> points</span>`:''}<button class="ghost" data-r="leave">Leave</button></div>`;
 const say=(a,b='',c='')=>`<div class="pmid ${c}"><div class="crown2">${a}</div><p>${b}</p></div>`;let h='';
 const next=m&&m.cap===J.id?t=>`<button class="pri pnext" data-r="pnext">${t}</button>`:()=>'';
 if(J.err)h=say('Can\'t connect','This browser can\'t link up. Try Safari or Chrome.');
 else if(J.over)h=say(J.kick?'You\'ve left the room':'Room closed',J.kick?'The host took this phone out. Scan the code to come back.':'Thanks for playing.');
 else if(lost)h=J.heard&&J.net&&J.net.up()?say('Hold on…',`${J.hn?esc(J.hn)+'\'s':'The host\'s'} phone has gone to sleep. Ask them to open the game.`):say(J.heard?'Reconnecting…':'Can\'t find that room',J.heard?'Checking your internet. You keep your score.':up?`Is the code ${esc(J.code)} right, and is the host's phone open? Still trying…`:'This Wi-Fi may be blocking the link. Try switching to mobile data. Still trying…');
 else if(!m||!mePl)h=say('Joining…',`Room ${esc(J.code)}`);
 else if(m.ph==='lobby')h=say(`<button class="wv" data-r="wave" aria-label="Say hello" data-w="${J.id}">${avSvg(mePl[2],'huge')}</button>You\'re in!`,m.fr&&m.cap!==J.id?'The host is choosing a game.':m.gn?`${esc(m.gn)}. ${m.cap===J.id?'You\'re the captain: start when everyone has joined.':'Starting soon.'}`:m.cap===J.id?'You\'re the captain. Start when everyone has joined.':m.nt?'We start soon.':'Watch the telly. We start soon.','good')+`<div class="who2 lobw">${Object.entries(m.pl).filter(([i])=>i!==J.id).map(([i,x])=>`<span data-w="${i.replace(/[^a-z0-9]/g,'')}">${avSvg(x[2])}${esc(x[0])}</span>`).join('')}</div>${m.gn&&PG[m.gi]&&!m.tm?`<p class="pq rl9">${esc(PG[m.gi].rule)}</p>`:`<p class="pq rl9">${m.md==='mix'&&!m.fr?`Tonight: ${Object.values(ACTS).map(a=>esc(a[0])).join(', ')}.`:'Tap your character to say hello.'}</p>`}${m.md&&!m.fr&&!['pics','emoji','slow','tune'].includes(m.md)?`<button class="ghost kid" data-r="kid" aria-pressed="${!!+mePl[4]}">${+mePl[4]?'Head start is on':'Young player? Get a head start'}</button>`:''}`+(m.tm?`<div class="ptm"><p>Pick your team</p><div>${m.tm.map((x,t)=>`<button data-r="pteam" data-v="${t}" aria-pressed="${(+mePl[3]||0)===t}" style="${tmStyle(t)}">${esc(x[0])}</button>`).join('')}</div></div>`:'')+(m.cap===J.id?'<button class="gold pnext" data-r="chg">Change game</button>':'')+(m.cap===J.id&&PG[m.gi]&&PG[m.gi].min>Object.keys(m.pl).length?`<button class="pri pnext" disabled>Needs ${PG[m.gi].min-Object.keys(m.pl).length} more</button>`:next(`Start with ${Object.keys(m.pl).length}`))+`<p class="pq mute">${sndBtn()}<span>Sound on this phone</span></p>`;
 else if(full)h=pFull(J,m,next);
 else if(m.ph==='how')h=m.ov?say(avSvg(mePl[2],'huge')+'You\'re in the show!','Watch the telly.'):m.ac?say(bbl(m.ac[0],'hgb')+esc(ACTS[m.ac[0]][0]),esc(ACTS[m.ac[0]][1])):say('Get ready','Watch the telly.');
 else if(m.ph==='stand')h=say(`${+mePl[1]||0} points`,'Scores are on the telly.')+next('Carry on');
 else if(m.ph==='end'){const R=pRows(m),q=R.find(x=>x.id===(m.tm?'t'+(+mePl[3]||0):J.id))||{s:0,n:''},r=1+R.filter(x=>x.s>q.s).length;h=say(avSvg(mePl[2],'huge')+(m.tm?`${esc(q.n)}: ${r===1?'winners!':`${r}${['th','st','nd','rd'][r]||'th'} place`}`:'')+(m.tm?'':r===1?'You won!':`You came ${r}${['th','st','nd','rd'][r%100>10&&r%100<14?0:r%10]||'th'}`),m.tm?`You scored ${+mePl[1]||0} points`:`${+mePl[1]||0} points`,r===1?'good':'')+nightHtml(m.nt2)+nxHtml(m.nx,J.nv,m.cap===J.id)+next('Play again')}
 else if(m.ph==='rev'&&fxHold(m,J.id))h=say('Watch the telly','Your bet is about to be opened…');
 else if(m.ph==='rev'){const w=m.w&&+m.w[J.id];h=say(w?sgn(w):'Not this time',`${m.fs?ones(m.fs[J.id])+' right':(m.y||[]).includes(J.id)&&w?'Doubled! ':''}${m.fs?'':`The answer: ${esc(m.a||'')}`}${m.tm&&tmGot(m,mePl)?`<br>${tmGot(m,mePl).slice(2)}`:''}`,w>0?'good':'bad')+next(m.i>=m.of?'On we go':'Next')}
 else if(m.k==='o'){h=J.pick!=null?say('Locked in',esc((m.op||[])[J.pick]||'')):`<p class="pq">${esc(m.q||'')}</p><div class="popts n${(m.op||[]).length}">${(m.op||[]).map((t,i)=>`<button data-r="pans" data-v="${i}" style="--c:${TC[i%4]};--t:${i===2?'#2a1a00':'#fff'}"><i>${i+1}</i><span>${esc(t)}</span></button>`).join('')}</div>`}
 else if(m.who===J.id&&m.ph==='dym')h=dymHtml(J.nm,m.dy||'');
 else if(m.who===J.id)h=typer(J.nm,'What is it?')+'<p class="pq">Be quick, the clock is running.</p>';
 else if(m.who)h=say(`${esc((m.pl[m.who]||['Someone'])[0])} buzzed`,'Fingers crossed they get it wrong.');
 else if((m.out||[]).includes(J.id))h=say(m.tm?'Your team sits out':'You sit out','Back in soon.','bad');
 else h=`<p class="pq">${esc(m.q||'')}. Look at the telly.</p><button class="bigbuz" data-r="pbuzz" ${J.buzzed?'disabled':''}>${J.buzzed?'Buzzed!':'Buzz!'}</button>`;
 const thx=mePl&&!J.over&&!J.err&&!lost?fxTh(m,J.id):'';el.className='stage pj'+(!full&&thx?' th-'+thx:'')+(full?` tv nt th-${thx||(m.ph==='stand'||m.ph==='end'?'blue':m.fin?'red':KC[m.kd]||'blue')}${m.ph==='rev'?' rv':m.ph==='end'?' win':''}`:'');
 if(full){if(!el.querySelector('.tvbg'))el.innerHTML=TVBG;el.querySelectorAll(':scope>:not(.tvbg)').forEach(x=>x.remove());el.insertAdjacentHTML('beforeend',top+h);fxPaint(el,m,J.id);fitTv();pClock();const f=J.fx;J.fx=null;if(f)f()}else el.innerHTML=top+h;if(m&&m.who===J.id&&m.ph==='type')tyFocus();
 if(m&&m.ph==='rev'&&!lost&&J.dn!==m.n){J.dn=m.n;J.sk=+(m.sk||{})[J.id]||0;setTimeout(()=>{if(PJ!==J||J.st.n!==m.n)return;if(m.fin&&!full)fxRe();const p=document.getElementById('pts');if(late&&p)count(p,+p.textContent,+mePl[1]||0);if(m.w&&m.w[J.id]>0){bell(true);burst()}else SFX.play('back')},(full||m.fin)&&m.k==='o'&&!CALM.matches?fxLate(m,J.id):0)}
}
const dy=v=>{if(!v)kb.focus({preventScroll:true});if(PJ){pSend({t:'dym',go:PJ.st.go,v});stage.querySelector('.pj').innerHTML='<div class="pmid"><div class="crown2">One second…</div></div>'}else if(RM)rDym(v);else if(TV){const it=item();it.dy=null;if(v)tilesWin(it,it.b);else tvR()}};
// opening the keyboard is only allowed inside a tap, so the buzz tap focuses a stand-in field first
const kb=document.createElement('input');kb.className='kb';kb.setAttribute('aria-hidden','true');kb.tabIndex=-1;document.body.appendChild(kb);
document.addEventListener('click',e=>{
 const o=e.target.closest('[data-ropt]');if(o&&RM&&RM.me){if(Date.now()-RM.t0<350)return;if(RM.nt&&RM.ph==='ask'&&!RM.ans.me){stage.querySelectorAll('.opt').forEach(x=>x.classList.toggle('nope',x!==o));o.classList.add('mine')}rAns('me',+o.dataset.ropt,Date.now()-RM.t0);return}
 const b=e.target.closest('[data-r]');if(!b||b.disabled)return;const re=()=>{if(RM&&modal.innerHTML)return roomOpt();const y=scrollY;CUR==='host'?hostView():roomSetup();window.scrollTo(0,y)};
 if(b.matches('.chip')){if(b.dataset.r!=='bz')SFX.play('tap')}else if(!['pans','fa','pbuzz','buzz','av','bz','phx','wave'].includes(b.dataset.r))SFX.play('pop');
 ({open(){if((noTv()||RG==='room'&&ls.get('mePlay',false))&&!needName())return;roomOpen();setTimeout(nlAsk,300)},resume:()=>roomOpen(oldRoom()),me1(){ls.set('mePlay',true);re()},me0(){ls.set('mePlay',false);re()},tv1(){ls.set('notv',false);ls.set('mePlay',false);re()},tvm(){ls.set('notv',false);ls.set('mePlay',true);re()},tv0(){ls.set('notv',true);re()},
  share(){if(!RM)return;const url=joinUrl();if(navigator.share)navigator.share({title:'Game night',text:`Join our game. Room ${RM.code}`,url}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>toast('Link copied'),()=>toast('Use the code instead'))},mode(){RMO.v='';ls.set('rmode',b.dataset.v);re()},rln(){ls.set('len_room',+b.dataset.v);re()},ropt(){roomOpt()},rox(){roomOptDone()},ffm(){famModal()},
  phx(){const v=b.dataset.v;SFX.play('open');RMO.v='';CUR=v;stopTick();back.hidden=false;route.set((G(v)||{h:v.slice(2)}).h);roomSetup(v);setTimeout(enter,0)},solo(){const s=[...app.querySelectorAll('button.start')].find(x=>x.dataset.act||x.dataset.tvgo);if(s)s.click()},
  rejoin(){const l=lastJ();if(l)joinView(l.code)},wave(){if(RM){if(RM.pl.me&&RM.ph==='lobby')wave('me')}else if(PJ&&PJ.net){SFX.play('bz'+myBz());hop(PJ.id);PJ.net.send({t:'wave',id:PJ.id})}},
  nv(){const v=b.dataset.v;if(PJ){PJ.nv=v;PJ.net&&PJ.net.send({t:'nv',id:PJ.id,v});PJ.ctx&&PJ.st.pg?pgRe():nxPaint()}else if(RM){RM.nv.me=v;isP()?rDraw():nxPaint();rCast()}},
  crown(){const R=RM;modal.innerHTML='';if(!R||!R.ng||wiping)return;wipe(()=>{if(RM!==R)return;tuneStop();R.sus=false;R.game='p_crown';R.ph='end';R.n++;R.g={};R.items=[{}];R.i=0;R.won={};pid().forEach(i=>R.pl[i].s=(R.night[i]||{p:0}).p);stage.innerHTML='';rDraw();rCast()})},
  solo2(){if(RM){RM.solo=1;pauseBar('');RM.frz=0}},
  gox(){modal.innerHTML='';rGo()},bpic(){const x=pctx(),m=x&&x.m;if(m&&m.hits){const nm=i=>i==='santa'?'Santa':(m.pl[i]||['Someone'])[0];bestPic([...m.hits.map(h=>[h[0],h[1],h[2],nm(h[2])]),...(m.aw||[]).slice(-3).filter(a=>NLAW[a[0]]).map(a=>[NLAW[a[0]][0]+': ____',[nm(a[1])],0,NLAW[a[0]][1](+a[2]||0,a[3]?nm(a[3]):'The judge')])])}},say(){const x=pctx(),v=x&&x.m&&x.m.v;if(v){const t=v.l!=null&&v.o&&v.o[v.l];v.bk?t?say(t[0],[v.bk]):say(`The answer: ${v.bk}`,[]):say(v.q,t||[])}},nlc(){const x=pctx();x.cr=[x.m.n,+b.dataset.v];pgRe()},
  kickq(){const i=b.dataset.id;if(!RM||!RM.pl[i])return;if(RM.ph==='lobby'&&!modal.innerHTML&&RM.tm)return;askM(`Remove ${pn(i)}?`,'They can scan the code to come back.',`<button class="ghost" data-r="kick" data-id="${i}">Remove</button>`,'Keep them')},kick(){modal.innerHTML='';kick(b.dataset.id)},
  ttv(){const R=RM;modal.innerHTML='';R.nt=!R.nt;ls.set('notv',R.nt);if(R.nt&&!R.me){R.me=true;R.pl.me={n:(ls.get('me','')||'Host').slice(0,14),s:0,t:Date.now(),av:myAv(),bz:myBz(),tm:smallT()}}else if(!R.nt&&isP()&&R.me){R.me=false;delete R.pl.me}toast(R.nt?'Every phone shows everything now':isP()?'This screen is the telly now. Join on another phone to play.':'Mirror this phone to the telly');stage.innerHTML='';rDraw();rCast()},
  go:()=>rGo(),tune(){if(RM&&cq().k==='tune'&&RM.ph==='ask')rTune()},skip(){if(RM&&RM.ph==='ask'&&Date.now()-RM.t0>600)rRev()},buzz(){if(!RM)return;kb.focus({preventScroll:true});rBuzz('me',Date.now()-RM.t0);b.disabled=true},
  count(){if(RM&&RM.said&&(RM.ph==='ask'||RM.ph==='rev'&&isB(cq().k))){const s=RM.said;if(RM.pl[s.id])rWin(s.id,s.w)}},
  av(){ls.set('av',+b.dataset.v);SFX.play('pop');b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))},
  bz(){ls.set('bz',+b.dataset.v);SFX.play('bz'+b.dataset.v);b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))},
  tm0(){ls.set('rteam',false);re()},tm1(){ls.set('rteam',true);re()},tmp(){ls.set('rtm',b.dataset.v.split('|'));re()},tma(){ls.set('rtm',[...rTeams(),'']);re()},tmx(){ls.set('rtm',rTeams().filter((_,i)=>i!==+b.dataset.v));re()},
  swap(){const p=RM&&RM.ph==='lobby'&&RM.tm&&RM.pl[b.dataset.id];if(p){p.tm=(p.tm+1)%RM.tm.length;rDraw();rCast()}},
  tvx(){},plen(){ls.set('plen',+b.dataset.v);re()},ph(){const [g,md]=ONPH[b.dataset.v];RMO.v=md||'';CUR=g;stopTick();route.set((G(g)||{h:g.slice(2)}).h);roomSetup(g)},
  chr(){const x=pctx();if(!x||!x.m||x.m.ph!=='race')return;x.cz=(x.cz||0)+1;SFX.play('tap');if(navigator.vibrate)navigator.vibrate(12);if(b.animate&&!CALM.matches){b.animate([{transform:'scale(.93)'},{transform:'none'}],{duration:140});const r=document.querySelector('.lane.mine2 .run');if(r)r.animate([{transform:'translateY(-5px) rotate(-6deg)'},{transform:'none'}],{duration:150})}b.textContent=['Tap to cheer!','Go on!','Faster!','Come on!','Louder!'][Math.floor(x.cz/7)%5]},act(){const x=pctx();if(b.dataset.a==='start'&&x&&x.m&&x.m.pg==='p_fh'&&ls.get('tilt',true))tiltAsk();const live3=['pass','who','hit','foul','start','told','spin','x','cell','card','swap','flip','judge','unb','undo','back','ha','coal','poke','voice','veto','bin','stuck','votes','last'].includes(b.dataset.a);if(!x||x.pick!=null&&!live3)return;if(['card','unb','flip','swap','bin'].includes(b.dataset.a)){const k=b.dataset.a+b.dataset.v;if(x.lt&&(x.lt[0]===k||x.lt[0].startsWith('bin'))&&Date.now()-x.lt[1]<500)return;x.lt=[k,Date.now()];if(b.dataset.a==='card')b.classList.add('mine')}if(!live3){x.pick=b.dataset.v;SFX.play('lock')}else SFX.play(b.dataset.a==='pass'?'whoosh':'tap');pgSend(b.dataset.a,b.dataset.v);if(!live3)pgRe()},
  col(){const x=pctx();x.col=+b.dataset.v;pgRe()},inkx(){inkAdd(0)},pdy(){const x=pctx(),t=x.er.slice(1);x.er='';pgSend('type',t);pgRe()},pdn(){const x=pctx();kb.focus({preventScroll:true});x.er='';pgRe();tyFocus()},
  menu(){if(RM)roomMenu()},blank(){const x=pctx();if(!x)return;x.blank=x.blank===x.m.n?0:x.m.n;pgRe();const i=document.getElementById('tyi');if(i){i.focus();i.scrollIntoView({block:'center'})}},
  nlp(){S.pko=!S.pko;nlRe()},
  nlb(){ls.set('nlbl',+b.dataset.v);nlRe()},nlen(){ls.set('nlen',+b.dataset.v);nlRe()},nlsp(){ls.set('nlsp',b.dataset.v==='1');nlRe()},binm(){const x=pctx();if(!x||!x.m)return;x.bn=x.bn===x.m.n?0:x.m.n;pgRe()},
  nld(){const v=b.dataset.v,l=nlDk(),n=l.includes(v)?l.filter(k=>k!==v):[...l,v];if(!n.length){toast('Keep at least one pack');return}ls.set('nldk',n.length===nlKeys().length?0:n);nlRe()},nla(){ls.set('nldk',b.dataset.v==='all'?0:shuf(nlKeys()).slice(0,6));nlRe()},
  nlr(){if(b.dataset.v==='1'&&!nlRude()&&!ls.get('nlok',0)){const back=modal.innerHTML?1:0;modal.innerHTML=`<div class="modal"><div role="dialog" aria-label="Filthy deck"><h3 style="margin-top:0">Filthy deck, 18+ only</h3><p>Swearing, sex jokes and bodily functions on nearly every card. Not one for the kids' phones.</p><div class="row"><button class="pri" data-r="nly" data-v="${back}">We're all 18+, deal them</button><button class="ghost" data-r="nln" data-v="${back}">Keep it clean</button></div></div></div>`;return}ls.set('nlrude',b.dataset.v==='1');nlRe()},
  nly(){ls.set('nlok',1);ls.set('nlrude',true);if(b.dataset.v==='2'){modal.innerHTML='';return}+b.dataset.v?nlModal():(modal.innerHTML='',re())},nln(){if(b.dataset.v==='2'){ls.set('nlrude',false);modal.innerHTML='';if(RM)rDraw();return}+b.dataset.v?nlModal():modal.innerHTML=''},nlm(){nlModal()},nlx(){modal.innerHTML='';rDraw()},hostp(){hostView()},openh(){if(noTv()&&!needName())return;RG='room';roomOpen().then(()=>{});if(RM)RM.fresh=true;rDraw()},chg(){if(RM||PJ)modal.innerHTML=`<div class="modal"><div role="dialog" aria-label="Pick a game"><h3 style="margin-top:0">Pick a game</h3><p>Everyone stays in the room.</p>${gList()}<div class="row"><button class="ghost" data-r="chx">Cancel</button></div></div></div>`},chx(){modal.innerHTML=''},
  surp(){const n=RM?liveIds().length:Object.keys((PJ&&PJ.st||{}).pl||{}).length,l=[...modal.querySelectorAll('[data-r=setg]')].filter(x=>!x.classList.contains('few')&&minOf(x.dataset.v)<=n);if(!l.length)return;const nw=l.filter(x=>!(RM&&RM.pld||{})[x.dataset.v]);const o=nw.length?nw:l;o[Math.floor(Math.random()*o.length)].click()},setg(){const v=b.dataset.v;if(PJ){modal.innerHTML='';pSend({t:'setg',v});return}if(!RM||wiping)return;if(v!=='room'&&RM.me&&!RM.nt){modal.innerHTML=`<div class="modal"><div role="dialog" aria-label="Secret screens"><h3 style="margin-top:0">This one has secret screens</h3><p>If this phone is mirrored to the telly, everyone would see yours.</p><div class="row"><button class="pri" data-r="setn" data-v="${v}">Play without the telly</button><button class="ghost" data-r="sett" data-v="${v}">Keep the telly, I'll join on another phone</button></div></div></div>`;return}setGame(v)},
  setn(){RM.nt=true;setGame(b.dataset.v)},sett(){delete RM.pl.me;RM.me=false;setGame(b.dataset.v)},
  relob(){if(RM&&RM.ph==='end'){RM.ph='lobby';RM.n++;RM.i=-1;rDraw();rCast()}},
  pteam(){pSend({t:'team',v:+b.dataset.v})},
  joinv:()=>joinView(),dyes(){dy(true)},dno(){dy(false)},leave(){if(PJ&&PJ.st&&!PJ.over&&!PJ.err)return askM('Leave the game?','You can come back from the front page and keep your score.','<button class="ghost" data-r="leave2">Leave</button>'+sndBtn(),'Stay');leave();stage.innerHTML='';home()},leave2(){modal.innerHTML='';leave();stage.innerHTML='';home()},
  pnext(){const J=PJ;b.disabled=true;pSend({t:'next',ph:J.st.ph})},pans(){const J=PJ;if(Date.now()-J.t0<350)return;J.pick=+b.dataset.v;SFX.play('lock');pSend({t:'ans',v:J.pick,ms:Date.now()-J.t0});pDraw()},
  pbuzz(){const J=PJ;J.buzzed=true;SFX.play('bz'+myBz());kb.focus({preventScroll:true});pSend({t:'buzz',go:J.st.go,ms:Date.now()-J.t0});pDraw()}
 })[b.dataset.r]?.();
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.matches('[data-join]')){const c=document.getElementById('jc').value.toUpperCase().replace(/[^A-Z]/g,''),n=document.getElementById('jn').value.trim(),er=document.getElementById('jerr');const bad=(t,k)=>{er.textContent=t;const i=document.getElementById(k);i.focus();i.scrollIntoView({block:'center'});SFX.play('near');if(!CALM.matches)i.animate([0,-8,8,-6,6,0].map(x=>({transform:`translateX(${x}px)`})),{duration:380})};if(c.length!==5)return bad('The code is five letters.','jc');if(!n)return bad('Type your name first.','jn');ls.set('me',n);ls.set('lastj',{code:c,at:Date.now()});route.set('join-'+c);join(c,n);return}
 if(e.target.matches('[data-five]')){const v=[...e.target.querySelectorAll('input')].map(i=>i.value.trim());if(!v.some(Boolean))return;SFX.play('lock');document.activeElement&&document.activeElement.blur();pgSend('five',v);e.target.innerHTML='<p class="tvs">Handed in! Waiting for the others.</p>';return}
 if(e.target.matches('[data-act2]')){const f=document.getElementById('tyi'),v=f.value.trim();if(!v)return;const x=pctx();SFX.play('lock');if(x&&['p_lot','p_sketch'].includes(x.m.pg))f.value='';if(x&&x.m.pg==='p_cards')x.blank=0;pgSend('type',v);return}
 if(e.target.matches('[data-typer]')){const v=document.getElementById('tyi').value.trim();if(!v)return;
  if(PJ&&PJ.st){pSend({t:'guess',go:PJ.st.go,v});stage.querySelector('.pj').innerHTML='<div class="pmid"><div class="crown2">Checking…</div></div>';return}
  if(RM)return rJudge(v);if(TV&&rd().k==='tiles')tilesGuess(item(),v)}
});
document.addEventListener('input',e=>{if(e.target.dataset.rtm){const l=rTeams();l[+e.target.dataset.rtm]=e.target.value;ls.set('rtm',l)}if(e.target.id==='mename')ls.set('me',e.target.value.trim().slice(0,14));if(e.target.id==='jc')e.target.value=e.target.value.toUpperCase()});
if(/^localhost$/.test(location.hostname)){window.__rm=()=>RM;window.__ans=()=>RM&&cq().it.a}

// a phone call or a locked screen shouldn't eat the clock
let hidAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hidAt=Date.now();if(RM&&RM.net)RM.net.send({t:'zz'});return}if(!hidAt)return;const h0=hidAt,d=Date.now()-hidAt,part=t=>Math.max(0,Math.min(d,Date.now()-Math.max(h0,t||0)));hidAt=0;clkEnd+=d;if(RM&&RM.end){const e=part(isP()?RM.at:RM.t0);RM.end+=e;if(RM.t0)RM.t0+=e}if(RM){RM.back=Date.now();if(RM.g&&RM.g.bang){RM.g.bang+=d;RM.g.at+=d}pid().forEach(i=>{if(i!=='me'&&RM.pl[i].seen)RM.pl[i].seen=Math.min(RM.back,RM.pl[i].seen+d)});rCast()}if(RM||TV||PJ)wake(true)});
