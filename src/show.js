// ---------- the big mix as a show: five rounds, picks and doubles, quick fire, a final bet, awards ----------
// Items carry a: the round they belong to. Extra phases: pick, dbl (play your double), bet, awd (awards). Extra kinds in a room: near, fire.
const ACTS={w:['Warm-up','Everyone answers. Faster answers score more.'],p:['Underdog\'s Choice','The lowest scores pick the topics. Everyone has one double to play.'],b:['On the Buzzer','Buzz, then type it. Get it wrong and someone else can steal it.'],f:['Quick Fire','Answer as many as you can before time runs out. 5 points each.'],z:['The Final Bet','One last question. Bet your points before you see it.']},ACTO=Object.keys(ACTS);
Object.assign(KI,{a_w:'quiz',a_p:'likely',a_b:'buzz',a_f:'five',a_z:'wheel',fire:'five'});KC.fire='red';KIND.fire={name:'Quick Fire'};
RRULE.near='Every answer is a number. Type your guess: closest wins 15 points.';
const FQ=20,topN=k=>(TOPICS.find(x=>x[0]===k)||['','Anything'])[1],sgn=n=>(n<0?'−':'+')+Math.abs(n);
const usedQ=()=>new Set(RM.items.map(x=>x.it&&x.it.id));
// questions sit easy to hard in each topic, so lo and hi choose the difficulty
const mcOf=(k,lo,hi,used=usedQ())=>{const a=MC[k],l=a.slice(Math.floor(a.length*lo),Math.ceil(a.length*hi)).filter(q=>!used.has(q));const q=draw(l.length?l:a)[0];used.add(q);return mk({q,k})};
function showItems(l){
 const u=new Set(),T=topics(),mc=(lo,hi)=>({k:'mc',it:mcOf(shuf(T)[0],lo,hi,u)}),P={};['fact','before','near','emoji','tiles','slow','tune'].forEach(k=>P[k]=KIND[k].make({fact:2,before:2,near:1,emoji:3,tiles:2,slow:2,tune:2}[k]));
 const seq=(a,s)=>s.split(' ').map(k=>({...(k==='mc'?mc(0,.45):{k,it:P[k].shift()}),a})).filter(x=>x.it);
 const pool=T.length>2?T:[...new Set([...T,...shuf(['wild','film','grub','music','general'])])],pq=[];while(pq.length<(l?18:9))pq.push(...shuf(pool));
 const picks=Array.from({length:l?6:3},(_,j)=>{const t=T.length>2?[]:[T[j%T.length]];while(t.length<3){const i=pq.findIndex(k=>!t.includes(k));t.push(i<0?pool.find(k=>!t.includes(k)):pq.splice(i,1)[0])}return {k:'mc',a:'p',pk:shuf(t)}});
 return [...seq('w',l?'mc fact mc before mc fact before near':'mc fact mc before near'),...picks,...seq('b',l?'emoji tiles slow emoji tune tiles emoji slow tune':'emoji tiles slow tune'),{k:'fire',a:'f',it:{s:l?60:45}},{k:'mc',a:'z',fin:1,it:mcOf(shuf(T)[0],.4,.8,u)}];
}
const shNew=()=>({db:{},pk:{},st:{}}),shS=id=>{const s=RM.sh=RM.sh||shNew();return s.st[id]=s.st[id]||{r:0,w:0,k:0,K:0}};
const actNo=()=>[...new Set(RM.items.map(x=>x.a))],shBrk=()=>{const a=cq().a,b=RM.items[RM.i+1];return a?b&&a!==b.a:(RM.i+1)%7===0};
// what comes after the title card: a pick, a bet, or straight to the question
function shOpen(){const q=cq();if(q.pk&&!q.it)return shPick();if(q.fin&&!RM.bet)return shPh('bet',30,()=>{RM.bet={}});if(q.k==='fire')fireNew(q.it);rOpen()}
function shPh(ph,s,f){RM.ph=ph;RM.go++;RM.t0=Date.now();RM.tot=s*1000;RM.end=RM.t0+RM.tot;if(f)f();SFX.play('open');rDraw();rCast()}
// lowest score picks; nobody picks twice until everyone has had a go
function shPick(){const c=RM.sh.pk,T=RM.tm,tc=t=>mem(t).reduce((a,i)=>a+(c[i]||0),0),l=shuf(liveIds()).sort((a,b)=>{const x=RM.pl[a],y=RM.pl[b],p=x.tm||0,q=y.tm||0;return (T&&p!==q?tc(p)-tc(q)||T[p].s-T[q].s:0)||(c[a]||0)-(c[b]||0)||x.s-y.s});
 shPh('pick',16,()=>{RM.pkr=l[0]||'me'});if(RM.pl[RM.pkr])slam(`${pn(RM.pkr)} picks`,avSvg(RM.pl[RM.pkr].av))}
function shPicked(v){const q=cq();if(RM.ph!=='pick'||!q.pk[v])return;RM.sh.pk[RM.pkr]=(RM.sh.pk[RM.pkr]||0)+1;q.it=mcOf(q.pk[v],.12,.7);S.seen[q.it.id]=1;const any=liveIds().some(i=>!RM.sh.db[i]);shPh('dbl',any?12:3,()=>{RM.dbl={};RM.no={}})}
const shWait=(f,t=750)=>setTimeout(((n,ph)=>()=>RM&&RM.n===n&&RM.ph===ph&&!RM.frz&&f())(RM.n,RM.ph),t);
const dblOpen=i=>!RM.sh.db[i]&&!RM.dbl[i]&&!RM.no[i];
const betBase=i=>Math.max(20,RM.tm?RM.tm[RM.pl[i].tm||0].s:RM.pl[i].s),BETS=[['Nothing',0],['A quarter',.25],['Half',.5],['Everything',1]];
// taps that arrive from a phone, or from the host playing along
const SHM={
 pk(id,v){if(RM.ph==='pick'&&id===RM.pkr)shPicked(+v)},
 db(id,v){if(RM.ph!=='dbl'||!dblOpen(id))return;if(+v){RM.dbl[id]=1;SFX.play('bz'+bzOk(RM.pl[id].bz))}else{RM.no[id]=1;SFX.play('lock')}rDraw();rCast();if(!liveIds().some(dblOpen))shWait(rOpen,+v?1700:900)},
 bt(id,v){v=+v;if(RM.ph!=='bet'||RM.bet[id]!=null||!BETS[v])return;RM.bet[id]=v;SFX.play('seal');rDraw();rCast();if(liveIds().every(i=>RM.bet[i]!=null))shWait(rOpen,2000)},
 num(id,v,t){v=numOf(v);if(RM.ph!=='ask'||cq().k!=='near'||RM.ans[id]||!Number.isFinite(v)||Math.abs(v)>1e12)return;RM.ans[id]={v,ms:ms(t)};SFX.play('lock');id==='me'?rDraw():rBar();rCast();if(liveIds().every(i=>RM.ans[i]))shWait(rRev)},
 fa(id,v){if(RM.ph!=='ask'||cq().k!=='fire'||!Array.isArray(v))return;const l=fList(id),h=fOff(id);let s=RM.fs[id]||'';const k=s.length;for(let j=k;j<Math.min(v.length,FQ);j++){const ok=l[(h+j)%l.length].ok===+v[j];s+=ok?1:0;if(id==='me')SFX.play(ok?'score':'wrong',j);else if(ok)SFX.play('click')}if(s.length===k)return;RM.fs[id]=s;rBar();fRace(RM.fs);shCast();if(id==='me'){fSync(RM.ctx,rState(1),'me');rDraw()}if(liveIds().every(i=>(RM.fs[i]||'').length>=FQ))shWait(rRev)},
 kid(id,v){if(RM.ph!=='lobby')return;RM.pl[id].kd=+v?1:0;SFX.play('pop');rCast()}
};
// a double tap must not land on the next screen's buttons
const shDo=(t,v)=>{const T0=PJ?PJ.t0:RM&&RM.t0;if(t!=='num'&&t!=='fa'&&Date.now()-T0<350)return;fxTap(t,v);if(PJ){const m=PJ.st;PJ.sel=m.n+m.ph+m.k;pSend({t,v,ms:Date.now()-PJ.t0});pDraw()}else if(RM&&RM.me)SHM[t]('me',v,Date.now()-RM.t0)};
// has the host heard it? if so the phone stops repeating itself
const shHeard=(J,m)=>{const p=J.pend,i=J.id;return p.t==='pk'?m.ph!=='pick':p.t==='db'?m.ph!=='dbl'||!(m.dd||[]).includes(i):p.t==='bt'||p.t==='num'?m.ph!==(p.t==='bt'?'bet':'ask')||(m.in||[]).includes(i):p.t==='fa'?m.ph!=='ask'||((m.fs||{})[i]||'').length>=p.v.length:p.t==='kid'?m.ph!=='lobby'||+(m.pl[i]||[])[4]===p.v:false};
// ---- quick fire: everyone races through their own order, so nobody can copy the sofa ----
function fireNew(it){const T=topics(),gen=(ks,hi)=>{const l=[];shuf(ks).forEach(k=>l.push(...draw(MC[k].slice(0,Math.ceil(MC[k].length*hi)).filter(x=>{const [q,...o]=x.split('~');return q.length<64&&o.every(y=>y.length<21)})).slice(0,Math.ceil(FQ/ks.length)+3).map(q=>({q,k}))));const u=usedQ();return shuf(l.filter(x=>!u.has(x.q))).sort((a,b)=>(S.seen[a.q]||0)-(S.seen[b.q]||0)).slice(0,FQ).map(x=>{S.seen[x.q]=1;const m=mk(x);return {q:m.q,o:m.opts,ok:m.ok}})};
 it.l=gen(T,.6);/* one topic on its own runs short: add its harder questions before repeating any */if(it.l.length<FQ){const u=new Set(it.l.map(x=>x.q));it.l.push(...gen(T,1).filter(x=>!u.has(x.q)).slice(0,FQ-it.l.length))}while(it.l.length<FQ)it.l.push(...it.l.slice(0,FQ-it.l.length));it.kl=pid().some(i=>RM.pl[i].kd)?gen(['kidz'],1):0;RM.left=it.s*1000;RM.fs={};RM.fqt=0;setTimeout((n=>()=>{if(RM&&RM.n===n){RM.fqt=0;rCast()}})(RM.n),700)}
const fList=id=>RM.pl[id].kd&&cq().it.kl||cq().it.l,fOff=id=>[...id].reduce((a,c)=>a+c.charCodeAt(0),0)%FQ,ones=s=>(String(s||'').match(/1/g)||[]).length;
let shCt=0;const shCast=()=>{if(shCt)return;shCt=setTimeout(()=>{shCt=0;rCast()},Math.max(20,260-(Date.now()-RM.last)))};
// one player's place in the race: what they've answered, what came back, whether they're frozen
function fSync(x,m,id){
 if(m.fq)x.fq={n:m.n,a:m.fq,k:m.fk};const F=x.fq&&x.fq.n===m.n?x.fq:0,rs=((m.fs||{})[id]||'');if(!F)return null;let f=x.f;if(!f||f.n!==m.n)f=x.f={n:m.n,a:[...rs].map(()=>0),c:rs.length,z:0};
 if(rs.length>f.c){const nw=rs.slice(f.c);f.c=rs.length;if(nw.includes('0')){f.z=Date.now()+2000;if(PJ)SFX.play('wrong');jolt();setTimeout(()=>{if(x.f===f&&Date.now()>=f.z-60){f.z=0;const v=f.qd;f.qd=null;if(v!=null)fTap(v);else PJ?pDraw():RM&&RM.ph==='ask'&&rDraw()}},2020)}else{if(PJ)SFX.play('score',f.c);rise(document.getElementById('frt'),'+5')}}
 while(f.a.length<rs.length)f.a.push(0);f.ok=ones(rs);f.l=+(m.pl[id]||[])[4]&&F.k||F.a;const e=document.getElementById('frt');if(e)e.textContent=f.ok+' right';fRace(m.fs||{},m,id);return f}
const fRace=(fs,m,id)=>{document.querySelectorAll('[data-fr]').forEach(e=>{const n=ones(fs[e.dataset.fr]);e.lastElementChild.style.width=8+Math.min(1,n/14)*58+'%';e.lastElementChild.textContent=n});const s=document.getElementById('flv');if(s&&m)s.textContent=fLead(m,id);fxRace(fs,id||'me')};
const fLead=(m,id)=>{const l=Object.keys(m.fs||{}).map(i=>[i,ones(m.fs[i])]).sort((a,b)=>b[1]-a[1]);if(!l.length||!l[0][1])return 'Go, go, go!';const t=l.filter(x=>x[1]===l[0][1]);return t.some(x=>x[0]===id)?t.length>1?'Neck and neck at the front!':'You\'re in the lead!':`${(m.pl[t[0][0]]||['Someone'])[0]} leads with ${l[0][1]}`};
function fTap(v){const x=PJ||RM&&RM.ctx,m=PJ?PJ.st:RM&&rState(1),id=PJ?PJ.id:'me',f=x&&x.f;if(!f||f.n!==m.n||m.ph!=='ask'||f.a.length>=FQ||PJ&&PJ.end<Date.now()||Date.now()-(f.at||0)<300)return;if(f.z>Date.now()){f.qd=v;SFX.play('tap');return PJ?pDraw():rDraw()}f.at=Date.now();f.a.push(v);if(PJ){SFX.play('tap');shDo('fa',f.a.slice())}else SHM.fa('me',f.a.slice())}
// ---- what goes out to the phones ----
function shState(o,full){
 const r=RM,q=cq(),it=q.it||{};if(!q.a||r.ph==='lobby')return;o.at=q.a;if(r.ph==='end')return;const L=actNo();if(fxOp())o.ov=1;
 if(r.ph==='how')o.ac=r.hw?[q.a,L.indexOf(q.a)+1,L.length]:0;if(r.ph==='stand'){const b=r.items[r.i+1];o.nx2=b?b.a:'z'}
 if(['pick','dbl','bet'].includes(r.ph)||r.ph==='ask'&&(q.k==='near'||q.k==='fire')){o.l=Math.max(0,r.end-Date.now());o.tt=r.tot;o.kd=q.k}
 if(q.pk){const l=r.items.filter(x=>x.pk);o.pn=[l.indexOf(q)+1,l.length];o.p=r.pkr}
 if(r.ph==='pick')o.tp=q.pk;if(r.ph==='dbl'){o.tp=it.topic;o.dd=pid().filter(dblOpen);o.du=Object.keys(r.sh.db)}
 if(r.dbl&&(r.ph==='dbl'||r.ph==='ask'||r.ph==='rev'))o.y=Object.keys(r.dbl);
 if(q.fin){o.fin=1;if(r.ph==='bet'){o.tp=it.topic;o.in=Object.keys(r.bet);if(liveIds().every(i=>r.bet[i]!=null))o.nb=1}}
 if(r.ph==='ask'&&q.k==='near')o.q=it.q;
 if(q.k==='fire'&&(r.ph==='ask'||r.ph==='rev')){o.fs=r.fs||{};if(full&&it.l){o.fq=it.l.map(x=>({q:x.q,o:x.o}));if(it.kl)o.fk=it.kl.map(x=>({q:x.q,o:x.o}))}}
 if(r.ph==='rev'){const d=shD();if(d&&r.nt)o.d=d;if(d&&d.ids){o.ft=d.ids;delete d.ids}if(!isB(q.k)&&!shK(q.k)&&!q.fin){o.wh={};for(const i in r.ans)if(r.pl[i])o.wh[i]=r.ans[i].v}const s={};if(!isB(q.k)&&!shK(q.k))pid().forEach(i=>{const k=(r.sh.st[i]||{}).k;if(k>2)s[i]=k});o.sk=s}
 if(r.ph==='awd'){o.aw=r.aw;if(r.awx===r.n)o.ax=1}
}
const shK=k=>k==='near'?'n':k==='fire'?'f':'';
const shOn=m=>['pick','dbl','bet','awd'].includes(m.ph)||m.ph==='ask'&&(m.k==='n'||m.k==='f');
// ---- one set of screens for the telly, the host's phone and everyone else's ----
const oBtn=(r,v,t,c,cls='')=>r?`<button class="opt ${cls}" data-r="sh" data-t="${r}" data-v="${v}" style="--c:${TC[c]};--t:${c===2?'#2a1a00':'#fff'}"><span>${t}</span></button>`:`<div class="opt ${cls}" style="--c:${TC[c]};--t:${c===2?'#2a1a00':'#fff'}"><span>${t}</span></div>`;
const andL=l=>l.join(', ').replace(/, ([^,]*)$/,' and $1');
function shHtml(m,id,x){
 const nm=i=>esc((m.pl[i]||['Someone'])[0]),av=i=>avSvg((m.pl[i]||[])[2]),me=id&&m.pl[id],sent=PJ&&PJ.sel===m.n+m.ph+m.k;
 if(m.ph==='pick')return fxPick(m,id,sent);
 if(m.ph==='dbl')return fxDbl(m,id,sent);
 if(m.ph==='bet')return fxBet(m,id,sent,x);
 if(m.ph==='awd')return fxAwards(m,id);
 if(m.k==='n'){const inn=me&&((m.in||[]).includes(id)||sent);return {s:inn?'Locked in':me?'Closest number wins':'Type your guess on your phone',o:me&&!inn?`<form class="typer" data-numf autocomplete="off"><label for="tyi">Your guess<span class="lq">: ${esc(m.q)}</span></label><div><input id="tyi" maxlength="14" inputmode="decimal" autocomplete="off" enterkeyhint="send" placeholder="A number"><button class="okb" type="submit">Send</button></div></form>`:'',h:`<div class="tvq">${esc(m.q)}</div>`}}
 // quick fire
 if(!me)return {s:'Keep going until the clock stops!',h:`<div class="bars">${Object.keys(m.pl).slice(0,10).map((i,k)=>`<div class="br fr" data-fr="${i}"><span>${av(i)}${nm(i)}</span><div style="width:8%;background:${TC[k%4]};color:${k%4===2?'#2a1a00':'#fff'}">0</div></div>`).join('')}</div>`};
 const f=fSync(x,m,id);if(!f)return {s:'Here they come…',h:'<div class="tvq">Ready?</div>'};
 if(f.a.length>=FQ)return {s:'',fl:1,h:'<div class="tva">All done!</div><p class="tvs">Every single one. Show-off.</p>'};
 return fxFire(m,id,x,f);
}
// rows that drop in one at a time: [face, big text, small text, value, player]
const shRows=(l,c='')=>`<div class="shr ${c} ${l.length>3?'many':''}">${l.map((x,i)=>`<div style="--i:${i}" class="${/^[−✗]/.test(x[3])?'neg':x[3]?'pos':''}">${avSvg(x[0])}<span><b>${esc(x[1])}</b><small>${esc(x[2])}</small></span>${x[3]?`<i>${esc(x[3])}</i>`:''}</div>`).join('')}</div>`;
// the answer screens for near, quick fire and the final, built on the host
function shD(){
 const r=RM,q=cq(),it=q.it;if(!q.a)return 0;const row=(i,a,b)=>[r.pl[i].av||0,a,b,r.won[i]?sgn(r.won[i]):''];
 if(q.k==='near'){const n=numOf(it.a),l=Object.keys(r.ans).filter(i=>r.pl[i]).sort((a,b)=>Math.abs(r.ans[a].v-n)-Math.abs(r.ans[b].v-n));return {sh:'near',q:it.q,a:it.a,r:(l.length>7?[...l.slice(0,5),l[l.length-1]]:l).map(i=>row(i,r.ans[i].v.toLocaleString('en-GB',{useGrouping:!(r.ans[i].v>1000&&r.ans[i].v<2100),maximumFractionDigits:3}),pn(i)+(r.ans[i].v===n?', spot on!':'')))}}
 if(q.k==='fire')return {sh:'fire',h:r.hard||0,r:pid().filter(i=>r.fs&&r.fs[i]).sort((a,b)=>ones(r.fs[b])-ones(r.fs[a])).slice(0,8).map(i=>row(i,pn(i),`${ones(r.fs[i])} right, ${r.fs[i].length-ones(r.fs[i])} wrong`))};
 if(q.fin&&r.bet){const w=i=>(r.bet[i]||0),l=pid().filter(i=>r.bet[i]!=null||r.ans[i]);l.sort((a,b)=>r.tm?w(a)-w(b):Math.abs(r.won[a]||0)-Math.abs(r.won[b]||0)).splice(0,l.length-8);return {sh:'fin',q:it.q,a:it.opts[it.ok],ids:l,...(r.tm?{tm:r.tm.map((x,t)=>[x.n,x.s-(r.tg[t]||0),x.s,t]).filter(x=>mem(x[3]).length)}:{}),r:l.map(i=>{const ok=r.ans[i]&&r.ans[i].v===it.ok;return [r.pl[i].av||0,pn(i),w(i)?w(i)===3?'Bet everything':'Bet '+BETS[w(i)][0].toLowerCase():'Bet nothing',r.tm?w(i)?ok?'✓':'✗':'–':r.won[i]?sgn(r.won[i]):'0',r.tm?null:r.pl[i].s-(r.won[i]||0),r.tm?null:r.pl[i].s,w(i)?ok?1:0:2]})}}
 return 0;
}
const revOf=(k,d)=>!d.sh?KIND[k].rev(d):d.sh==='near'?`<div class="tvq sm">${esc(d.q)}</div><div class="tva num">${esc(d.a)}</div>${d.r.length?shRows(d.r):'<p class="tvs">Nobody had a guess!</p>'}`:d.sh==='fire'?`<div class="tvq">Time's up!</div>${d.r.length?shRows(d.r):''}${d.h?`<p class="tvs">Trickiest one: ${esc(d.h[0])} <b>${esc(d.h[1])}</b></p>`:''}`:fxFin(d);
// the result line on a player's own phone
const shRes=(m,id)=>{const w=+(m.w||{})[id]||0,y=(m.y||[]).includes(id),k=(m.sk||{})[id],f=m.fs?ones(m.fs[id]):0;if(m.fin)return w?`${sgn(w)} points`:'No change';if(m.fs)return w?`+${w} points, ${f} right`:'None that time!';return w?`+${w} points${y?', doubled!':k?`, ${k} in a row!`:''}`:y?'Your double is gone!':''};
// ---- scoring for the new kinds; everything else stays in rRev ----
function shScore(){
 const r=RM,q=cq(),{k,it}=q;if(!r.sh)r.sh=shNew();
 if(k==='near'){const n=numOf(it.a),l=Object.keys(r.ans).filter(i=>r.pl[i]).map(i=>[i,Math.abs(r.ans[i].v-n)]).sort((a,b)=>a[1]-b[1]),d=[...new Set(l.map(x=>x[1]))];l.forEach(([i,x])=>{const p=(x===d[0]?15:x===d[1]?8:0)+(x===0?5:0);if(p){r.won[i]=p;r.pl[i].s+=p}if(x===d[0])shS(i).c=r.ans[i].v===n?2:1});payTeams(k);return true}
 if(k==='fire'){const miss={};for(const i in r.fs){if(!r.pl[i])continue;const n=ones(r.fs[i]),l=fList(i),h=fOff(i);if(n){r.won[i]=n*5;r.pl[i].s+=n*5}shS(i).q=n;[...r.fs[i]].forEach((c,j)=>{if(c==='0'){const x=l[(h+j)%l.length],e=miss[x.q]=miss[x.q]||[0,x];e[0]++}})}const t=Object.values(miss).sort((a,b)=>b[0]-a[0])[0];r.hard=t&&t[0]>1?[t[1].q,t[1].o[t[1].ok]]:0;payTeams(k);return true}
 if(q.fin){const b=r.bet=r.bet||{},sg=i=>r.ans[i]&&r.ans[i].v===it.ok?1:-1,fr=i=>BETS[b[i]||0][1];r.tg={};
  if(r.tm)r.tm.forEach((x,t)=>{const l=mem(t).filter(i=>b[i]!=null);if(!l.length)return;const g=Math.max(-x.s,Math.round(l.reduce((a,i)=>a+sg(i)*fr(i),0)/l.length*Math.max(20,x.s)));if(g){r.tg[t]=g;x.s+=g}});
  pid().forEach(i=>{if(b[i]==null)return;const p=r.pl[i],g=Math.max(-p.s,sg(i)*Math.round(fr(i)*Math.max(20,p.s))),amt=Math.round(fr(i)*(r.tm?20:Math.max(20,p.s)));shS(i).b=r.tm?fr(i)*100:amt;shS(i).bw=sg(i);if(g){r.won[i]=g;p.s+=g}});shCount();return true}
 return false;
}
// who's on a run, who's quick, who keeps getting it wrong: only things that really happened
function shCount(){const r=RM,{k,it}=cq(),ok=okOf(k,it);for(const i in r.ans){if(!r.pl[i])continue;const s=shS(i);if(r.ans[i].v===ok){s.r++;s.k++;s.K=Math.max(s.K,s.k);if(r.t0&&r.ans[i].ms>250)s.f=Math.min(s.f||1e9,r.ans[i].ms)}else{s.w++;s.k=0}}pid().forEach(i=>{if(!r.ans[i]&&r.sh.st[i])shS(i).k=0});
 }
function shAwards(){
 const r=RM,st=(r.sh||{}).st||{},P=pid().filter(i=>st[i]),A=[],n={},best=(t,f,d,min=1)=>{const l=P.map(i=>[i,f(st[i])||0]).filter(x=>x[1]>=min).sort((a,b)=>b[1]-a[1]);if(!l.length)return;const w=l.filter(x=>x[1]===l[0][1]).sort((a,b)=>(n[a[0]]||0)-(n[b[0]]||0))[0][0];n[w]=(n[w]||0)+1;A.push([r.pl[w].av||0,t,`${pn(w)}: ${d(st[w])}`,'',w])};
 best('Fastest finger',s=>s.f?1e6-s.f:0,s=>`right in ${(s.f/1000).toFixed(1)} seconds`);best('Quick Fire champion',s=>s.q,s=>`${s.q} right`,2);best('Longest streak',s=>s.K,s=>`${s.K} right in a row`,3);best('Buzzer boss',s=>s.z,s=>`won ${s.z} buzzer question${s.z>1?'s':''}`);best('Biggest gamble',s=>s.b,s=>(r.tm?s.b>99?'bet the lot':'bet '+(s.b>49?'half':'a quarter'):`bet ${s.b} points`)+(s.bw>0?' and won':' and lost'));best('Wrong but cheerful',s=>s.w+(s.x||0),s=>`${s.w+(s.x||0)} wrong answers, still smiling`,2);best('Best guesser',s=>s.c,s=>s.c>1?'spot on with a number':'closest with a number');
 // nobody goes home empty-handed if there's room for them; otherwise keep the ones that spread the prizes about
 let gs=0;const max=Math.max(4,Math.min(6,P.length));while(A.length>max){let j=-1;for(let i=A.length-1;i>=0;i--)if(n[A[i][4]]>1){j=i;break}if(j<0)j=A.length-1;n[A[j][4]]--;A.splice(j,1)}
 if(pid().length<=6)for(const i of P)if(!n[i]){const T=['Good sport','Never gave up','Life and soul','Heart of gold','Merry to the end','Party stalwart'][gs++%6];if(A.length>=6){const j=A.map(a=>n[a[4]]>1).lastIndexOf(true);if(j<0)break;n[A[j][4]]--;A.splice(j,1)}n[i]=1;const s=st[i];A.push([r.pl[i].av||0,T,`${pn(i)}: ${s.r?`${s.r} right answer${s.r>1?'s':''}`:'played to the very end'}`,'',i])}
 return A;
}
// host: draw one of the show's own screens
function shDraw(){
 const r=RM,m=rState(1),id=r.me&&r.pl.me?'me':null,o=shHtml(m,id,r.ctx),aw=r.ph==='awd',nm=r.ph==='ask'?KIND[cq().k].name:aw?'The Big Mix':ACTS[cq().a][0];if(id&&r.nt===false&&r.ph==='bet'&&r.bet.me!=null)o.s='';
 frame(`<b>${esc(nm)}</b>${m.pn&&r.ph!=='awd'?`<span>${m.pn[0]} of ${m.pn[1]}</span>`:''}<span class="sp"></span>${aw?'':'<div class="clock" id="clk"></div>'}`,(o.o||'')+o.h+(o.s?`<p class="tvs shs"${o.fl?' id="flv"':''}>${o.s}</p>`:''),`<div id="rpl" class="rpl">${rPills()}</div>${aw?fxAwOn(m)?'<button class="ghost" data-r="shx">Show them all</button>':'<button class="pri" data-r="go">And the winner is…</button>':`<button class="ghost" data-r="shx">${r.ph==='ask'?'End it now':'Skip'}</button>`}`,'rm sh-'+r.ph,r.n+r.ph+(aw&&!fxAwOn(m)?'x':''));
 if(aw)hold1(900);rTick();
}
// phone: the same screens
const shPhone=(J,m,main,strip,next)=>{const o=shHtml(m,J.id,J),k=m.n+m.ph+m.k+(m.ph==='awd'&&!fxAwOn(m)?'x':''),st=J.vs===k?'still':'';J.vs=k;return (o.s?strip(o.s).replace('<p ',o.fl?'<p id="flv" ':'<p '):'')+(o.o?`<div class="pown">${o.o}</div>`:'')+main(o.h,st)+(m.ph==='awd'&&!fxAwOn(m)?next('And the winner is…'):'')};
const shKey=(J,m)=>{if(m.k==='f'&&m.ph==='ask'){const f=fSync(J,m,J.id);return f?f.a.length+'/'+(f.z>Date.now())+f.qd:'w'}return m.ov?'ov':shOn(m)?[J.sel===m.n+m.ph+m.k,m.p,m.y,(m.dd||[]).join(),(m.in||[]).join()].join('|').slice(0,m.k==='n'&&m.ph==='ask'?4:999):''};
// everyone still here has had their go: phones that drop out shouldn't hold the room up
const rIn=()=>{const r=RM,{k}=cq(),l=liveIds(),p=r.ph;if(!l.length)return false;if(p==='type'||p==='dym')return !r.pl[r.who]||!live(r.who);if(p==='pick')return !r.pl[r.pkr]||!live(r.pkr);if(p==='dbl')return !l.some(dblOpen);if(p==='bet')return l.every(i=>r.bet[i]!=null);return p==='ask'&&l.every(i=>isB(k)?r.out[i]:k==='fire'?(r.fs[i]||'').length>=FQ:r.ans[i])};
// time nearly up: hand in whatever has been typed
const rush=()=>{const i=document.getElementById('tyi'),f=i&&i.value.trim()&&i.closest('[data-numf],[data-typer]:not([data-act2])');if(!f||f.dataset.z)return false;f.dataset.z=1;f.requestSubmit();return true};
const shSkip=()=>{if(!RM)return;if(RM.ph==='how'&&RM.op){RM.end=Date.now()+5200;return rTick()}if(RM.ph==='awd'){RM.awx=RM.n;rDraw();return rCast()}if(RM.ph==='pick')return shPicked(Math.floor(Math.random()*3));if(RM.ph==='dbl'||RM.ph==='bet')return rOpen();if(RM.ph==='ask')rRev()};
const kidRow=()=>RM&&RM.game==='room'&&pid().length?`<h3>Head start for young ones</h3><div class="chips">${pid().map(i=>`<button class="chip" data-r="kidt" data-id="${i}" aria-pressed="${!!RM.pl[i].kd}">${esc(pn(i))}</button>`).join('')}</div><p class="note">Full speed points on every right answer, and kids' questions in Quick Fire.</p>`:'';
document.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b||b.disabled)return;const r=b.dataset.r;
 if(r==='sh')shDo(b.dataset.t,+b.dataset.v);else if(r==='fa')fTap(+b.dataset.v);else if(r==='shx'){if(RM&&Date.now()-RM.t0>600)shSkip()}
 else if(r==='kid'&&PJ){const v=+(PJ.st.pl[PJ.id]||[])[4]?0:1;ls.set('kid',v);pSend({t:'kid',v})}
 else if(r==='kidt'&&RM){const p=RM.pl[b.dataset.id];if(p){p.kd=p.kd?0:1;b.setAttribute('aria-pressed',!!p.kd);rCast()}}});
document.addEventListener('submit',e=>{if(!e.target.matches('[data-numf]'))return;e.preventDefault();const v=numOf(document.getElementById('tyi').value);if(!Number.isFinite(v))return toast('Type a number');document.activeElement&&document.activeElement.blur();shDo('num',v)});
const actHtml=a=>fxCard(a);
// the row of players under the host's screen while people pick, bet or race
const shPills=l=>{const r=RM,f=r.ph==='ask',b=i=>f?ones(r.fs[i]):r.ph==='bet'?r.bet[i]!=null?'In':'…':r.ph==='dbl'?r.dbl[i]?'×2':dblOpen(i)?'…':'':r.pl[i].s,on=i=>r.ph==='pick'?i===r.pkr:r.ph==='bet'?r.bet[i]!=null:r.ph==='dbl'?r.dbl[i]:0;
 if(f)return '';if(l.length>6)return r.ph==='bet'&&r.me&&r.bet.me==null?`<span class="got">${Object.keys(r.bet).length} of ${l.length} bets placed</span>`:'';
 return l.map(i=>`<div class="tp ${on(i)?'on':''}">${avSvg(r.pl[i].av)}<span>${esc(pn(i))}</span><b>${b(i)}</b></div>`).join('')};
