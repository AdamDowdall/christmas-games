// ---------- The Naughty List: how a night of it runs. Cards live in cards.js and cards2.js ----------
// length: 0 quick, 1 full, 2 first to 50 points, 3 until somebody says stop
const NLGOAL=50,NLLEN=['Quick, about 8 cards','Full, about 16 cards',`First to ${NLGOAL} points`,'Until we stop'];
const nlLen=()=>{const v=+ls.get('nlen',0);return NLLEN[v]?v:0},nlWild=()=>ls.get('nlsp',true),nlM=()=>RM.g&&RM.g.m!=null?RM.g.m:nlLen();
// surprise rounds: name, what to do, icon, colour of the room
const NLSP={own:['Write your own','No cards this time. Make up your own answer.','five','orange'],back:['Back to front','Here\'s the answer. Play the funniest question.','before','blue'],vote:['Everyone votes','No judge. Everybody plays, then everybody votes.','likely','green'],dip:['Lucky dip','No choosing! Santa plays one of your cards for you. Double points.','joke','gold'],final:['The last card','Everybody plays, everybody votes. Double points.','night','gold'],duel:['Showdown','','night','pink']};
const nlAll=s=>s==='vote'||s==='final',nlDbl=s=>s==='dip'||s==='final';
// ways to read the cards out, for a judge who fancies it
const NLV=['a satnav that\'s given up on you','the King\'s Speech','a wildlife documentary','a football commentator in extra time','the shipping forecast','a posh auctioneer','a ghost story by candlelight','a train announcement','a breathless newsreader','a film trailer','a politician saying sorry','a weather forecast','a robot finding out about feelings','a pirate','an opera singer','a horse racing commentator','a yoga teacher','a sergeant major','a quiz show host','a vicar who\'s had three sherries','a museum audio guide','a till that wants you to scan your loyalty card','someone whispering in a library','a very bad magician'];
const nlRules=()=>`<h3>How long?</h3><div class="chips">${NLLEN.map((n,i)=>`<button class="chip" data-r="nlen" data-v="${i}" aria-pressed="${nlLen()===i}">${n}</button>`).join('')}</div>${nlLen()>1?'<p class="note">Stop any time: the scores screen has a button for one last card.</p>':''}
 <h3>Surprise rounds</h3><div class="chips">${['Off','On'].map((n,i)=>`<button class="chip" data-r="nlsp" data-v="${i}" aria-pressed="${+nlWild()===i}">${n}</button>`).join('')}</div><p class="note">Every third card has a twist: write your own, play it backwards, everyone votes, or let Santa choose. Then a double-points last card.</p>`;
let nlBag=[],nlPrev='';
const nlTwist=()=>{const no=nlBl()?'':'own';nlBag=nlBag.filter(x=>x!==no);if(!nlBag.length){nlBag=shuf(['own','back','vote','dip'].filter(x=>x!==no));if(nlBag[nlBag.length-1]===nlPrev)nlBag.reverse()}return nlPrev=nlBag.pop()};
// n cards starting at number i0. Every third one is a surprise, and a fixed length ends on the big one
const nlMake=(n,i0,fin)=>{const l=nlQ(n).map(q=>({q}));if(!nlWild())return l;for(let k=0;k<l.length;k++)if((i0+k)%3===2&&!(fin&&k===n-1))l[fin&&k===n-2&&k>2?k-1:k].sp=nlTwist();if(fin&&l.length)l[l.length-1].sp='final';
 l.forEach(x=>{if(x.sp==='own'||x.sp==='final'){const y=nlGaps(x.q)>1&&l.find(z=>!z.sp&&nlGaps(z.q)===1);if(y)[x.q,y.q]=[y.q,x.q]}});return l};
const nlOne=()=>some(nlSet('rq','q',NL_Q),1)[0];
let nlRud=null;const nlIsRude=t=>(nlRud=nlRud||new Set([...Object.values(NLD).flatMap(d=>d[1].ra),...NL_A.adult])).has(t);
// what the finished sentence looks like. In a back to front round the card played is the question
const nlShow=(v,t)=>v.bk?t&&t[0]?nlFill(t[0],[v.bk]):`The answer: <u class="gin">${esc(v.bk)}</u>`:nlFill(v.q,t||[]);
// ---- awards, worked out from what really happened ----
const tms=n=>n===1?'once':n===2?'twice':n+' times';
const NLAW={qk:['Quick on the draw',n=>`First to play ${tms(n)}`],sl:['Slowest thumbs',n=>`Kept everyone waiting ${tms(n)}`],zz:['Asleep at the table',n=>`Santa had to play for them ${tms(n)}`],gv:['Easily amused',n=>`Laughed ${tms(n)}`],pet:['Judge\'s pet',(n,x)=>`${x} picked them ${tms(n)}. Suspicious.`],co:['Lump of coal',n=>`Played the worst card ${tms(n)}`],rb:['Robbed',n=>`Got more laughs than the winner ${tms(n)}`],sv:['Santa\'s victim',n=>`Crowned a random card ${tms(n)}`],ig:['Most ignored',n=>`${n} cards played, not one win`],ow:['Best material',n=>`Won ${tms(n)} with a card they wrote`],ru:['Filthiest mind',n=>`Played ${n} filthy cards`],la:['Crowd favourite',n=>`${n} laughs`]};
function nlAwards(){const st=RM.g.st||{},ids=pid().filter(i=>st[i]),L=[],bk=[],has=new Set(),ex={la:'xl',ru:'xr',ow:'xo',co:'xc'};
 for(const [k,mn] of [['la',2],['ru',3],['sv',1],['co',1],['ow',1],['ig',3],['pet',2],['rb',1],['gv',3],['zz',1],['sl',2],['qk',2]]){
  const sc=i=>{const s=st[i];return k==='ig'?s.w?0:s.pl||0:k==='pet'?Math.max(0,...Object.values(s.by||{})):s[k]||0},mx=Math.max(0,...ids.map(sc));if(mx<mn)continue;const l=ids.filter(i=>sc(i)===mx),i=l.find(i=>!has.has(i))||l[0],s=st[i],a=[k,i,mx,k==='pet'?Object.keys(s.by).find(j=>s.by[j]===mx):0,...(s[ex[k]]||[])];
  if(has.has(i))bk.push(a);else{has.add(i);L.push(a)}}
 const o=Object.keys(NLAW);return [...L,...(L.length<3?bk.slice(0,3-L.length):[])].slice(0,5).sort((a,b)=>o.indexOf(a[0])-o.indexOf(b[0]))}
const nlAwT=(m,a)=>NLAW[a[0]]?[NLAW[a[0]][0],NLAW[a[0]][1](+a[2]||0,a[3]?nmO(m,a[3]):'The judge')]:['Award',''];
// a line of gossip for the scores screen
const nlNews=()=>{const g=RM.g,st=g.st||{},l=[],s=pid().map(i=>[i,RM.pl[i].s]).sort((a,b)=>b[1]-a[1]),t=s.filter(x=>x[1]===s[0][1]);
 if(nlM()===2&&s[0][1])l.push(`${pn(s[0][0])} needs ${NLGOAL-s[0][1]} more to win`);if(g.sk&&g.sk[1]>1)l.push(`${pn(g.sk[0])} has won ${g.sk[1]} in a row`);const d=pid().find(i=>st[i]&&!st[i].w&&st[i].la>3);if(d)l.push(`${pn(d)}: ${st[d].la} laughs, no wins. Cruel.`);if(g.sg)l.push(g.sg>1?`Santa has won ${g.sg} with random cards`:'Even Santa\'s random card has a win');if(t.length>1&&s[0][1])l.push('Neck and neck at the top');return l.length?l[Math.floor(RM.i/4)%l.length]:'The scores so far'};
const nlBump=(id,k,n=1)=>{const s=RM.g.st[id]=RM.g.st[id]||{pl:0,w:0,la:0};s[k]=(s[k]||0)+n;return s};
const nlPlays=id=>{const g=RM.g;return g.d?g.d.includes(id):nlAll(pit().sp)||id!==g.j};
const nlVotes=id=>{const g=RM.g,x=g.d&&pid().filter(i=>!g.d.includes(i)&&live(i));return (x&&x.length?x.includes(id):g.d||nlAll(pit().sp)||id!==g.j)&&g.o.some(o=>o.id!==id)};
PG.p_cards={min:3,len:[8,16],st:4,items:n=>nlQ(n).map(q=>({q})),
 mk:p=>{const m=nlLen();return m>1?nlMake(12,0):nlMake(evenOut([8,16][m],p),0,1)},of:()=>nlM()>1?0:RM.items.length,
 rule:'Take turns to judge. Everyone else fills the gap with their funniest card. The judge flips them over and picks the winner.',
 deck(){const g=RM.g,u=new Set([...Object.values(g.h||{}).flat(),...(g.z||[])]),n=pid().length*9,all=()=>nlSet('ra','a',NL_A,nlKeys());let l=draw(nlSet('ra','a',NL_A).filter(c=>!u.has(c)));if(l.length<n)l=shuf([...l,...draw(all().filter(c=>!u.has(c)&&!l.includes(c))).slice(0,n-l.length)]);return (l.length?l:draw(all())).reverse()},
 rb(g,i){if(!['own','back'].includes(pit().sp))g.b[i]=Math.max(0,(g.b[i]||0)-(g.p[i]||[]).filter(c=>!(g.h[i]||[]).includes(c)).length);delete g.p[i]},
 begin(){const o=RM.g,R=RM,m=nlM(),sp=pit().sp;if(o.p&&o.w==null)Object.keys(o.p).forEach(i=>PG.p_cards.rb(o,i));if(m>1&&R.items.length<R.i+4)R.items.push(...nlMake(12,R.items.length));
  const d=sp==='duel'?(o.nd||[]).filter(i=>R.pl[i]):null,w=d&&liveIds().filter(i=>!d.includes(i));
  R.g={m,z:o.z||[],h:o.h||{},k:o.k||(w=>w.length>40?shuf([...PG.p_cards.deck(),...w]):[...PG.p_cards.deck(),...shuf(w)])(nlOwn()),p:{},f:[],ha:{},j:d?(w.length?w:liveIds())[0]:turnOf(),d,b:o.b||{},s:o.s||{},dr:o.dr||{},hits:o.hits||[],st:o.st||{},sg:o.sg||0,sk:o.sk||0,az:{},bn:{},pn:[]};
  if(d)d.forEach(i=>R.g.b[i]=Math.min(R.g.b[i]||0,Math.max(0,nlBl()-1)));sp?pgPh('twist',4.8,[]):PG.p_cards.open()},
 open(){const P=PG.p_cards,g=RM.g,it=pit(),nd=nlGaps(it.q);P.deal();if(it.sp==='back'){if(!it.a)it.a=g.k.pop()||P.deck()[0];it.q='';g.hq={};pid().forEach(P.dealQ)}
  if(it.sp==='dip'){pid().filter(nlPlays).forEach(i=>{if(live(i))g.p[i]=shuf(g.h[i]).slice(0,nd)});return P.table()}
  pgPh('pick',100,pid().filter(nlPlays))},
 deal(){const g=RM.g,used=new Set([...Object.values(g.h).flat(),...Object.values(g.p).flat()]);l=pid();l.forEach(i=>g.h[i]=g.h[i]||[]);let k=0;for(let n=0;n<8;n++)l.forEach(i=>{const h=g.h[i];while(h.length<=n&&k++<4000){if(!g.k.length)g.k=PG.p_cards.deck();const c=g.k.pop();if(!used.has(c)){h.push(c);used.add(c)}}})},
 dealQ(i){const g=RM.g;if(!g.kq||g.kq.length<6){const no=new Set([...RM.items.map(x=>x.q),...Object.values(g.hq).flat()]),n=(pid().length+1)*5+6,fr=l=>draw(l).filter(q=>!no.has(q));let l=fr(nlSet('rq','q',NL_Q));if(l.length<n)l=shuf([...l,...fr(nlSet('rq','q',NL_Q,nlKeys())).filter(q=>!l.includes(q)).slice(0,n-l.length)]);g.kq=l.reverse()}g.hq[i]=[];while(g.hq[i].length<5&&g.kq.length)g.hq[i].push(g.kq.pop())},
 act(id,a,v){const g=RM.g,it=pit(),sp=it.sp,nd=sp==='back'?1:nlGaps(it.q||''),mine=(g.p||{})[id]||[],P=PG.p_cards;
  if(RM.ph==='stand')return a==='last'&&(id==='me'||id===cap())?(P.last(),'x'):'x';
  if(a==='voice'&&id===g.j&&(RM.ph==='pick'||RM.ph==='judge')){let k;do k=Math.floor(Math.random()*NLV.length);while(k===g.vo);g.vo=k;return 'x'}
  if(RM.ph==='pick'){
   // hurry up: once each per card, when at least half the table is in
   if(a==='poke'){if(g.pn.includes(id)||RM.need.includes(id)&&!RM.got[id]||Object.keys(RM.got).length*2<RM.need.length)return 'x';g.pn.push(id);g.pk=[id,(g.pk?g.pk[1]:0)+1];SFX.play('bz2');return 'x'}
   // a dud card can go back once, before anybody has played on it
   if(a==='veto'){if(id!==g.j||g.vt||sp||Object.values(g.p).some(l=>l.length))return 'x';g.vt=1;it.q=nlOne()||it.q;pgPh('pick',100,pid().filter(nlPlays));return 'x'}
   if(!nlPlays(id))return 'You are the judge';
   // cards can change right up until the last person is in. A blank that gets taken back isn't used up
   const h=(sp==='back'?g.hq:g.h)[id]||[],free=sp==='own',put=l=>{if(!free)g.b[id]=Math.max(0,(g.b[id]||0)-mine.filter(c=>!h.includes(c)&&!l.includes(c)).length);g.p[id]=l;delete g.az[id];if(l.length>=nd){g.li=id;g.fi=g.fi||id;const w=RM.need.filter(i=>i!==id&&RM.pl[i]&&live(i)&&!RM.got[i]),T=free?35e3:25e3;if(w.length===1&&RM.need.length>2&&RM.end-Date.now()>T)RM.end=Date.now()+T;return ''}delete RM.got[id];return 'x'},add=c=>put(mine.includes(c)?mine.filter(x=>x!==c):nd===1?[c]:mine.length>=nd?[...mine.slice(0,-1),c]:[...mine,c]);
   if(a==='card'){const c=h[+v];return c==null||free?'x':add(c)}
   if(a==='unb')return mine.includes(String(v))&&(free||!h.includes(String(v)))?add(String(v)):'x';
   if(sp==='back')return 'x';
   if(a==='type'){const t=tidy(v,80);if(!t)return 'Write something first';if(mine.includes(t))return 'x';if(free)return put([t]);if(h.includes(t))return 'You already hold that card';if((g.b[id]||0)-mine.filter(c=>!h.includes(c)).length*(nd===1?1:0)>=nlBl())return 'No blanks left';g.b[id]=(g.b[id]||0)+1;return add(t)}
   if(a==='stuck'&&free){const r=put([shuf(h)[0]]);g.stk={...g.stk,[id]:1};return r}
   // a new hand is free once, free again after a long dry spell, and otherwise costs 3 points
   if(a==='swap'){const w=P.sw(id);if(!w||mine.length||free)return 'x';if(w===3)RM.pl[id].s-=3;else if(w===2)g.dr[id]=0;else g.s[id]=1;g.h[id]=[];P.deal();return 'x'}
   // waiting for the slow ones? throw a card away
   if(a==='bin'){const c=h[+v];if(c==null||free||g.bn[id]||!RM.got[id]||mine.includes(c))return 'x';g.bn[id]=1;h.splice(+v,1);P.deal();return 'x'}return 'x'}
  if((RM.ph==='judge'||RM.ph==='crowd')&&a==='ha'){const o=g.o[+v];if(!o||o.id===id||!g.f.includes(+v))return 'x';const l=g.ha[+v]=g.ha[+v]||[];if(l.filter(x=>x===id).length<3){l.push(id);nlBump(id,'gv');g.hl=[id,(g.hl?g.hl[1]:0)+1];SFX.play('bz1')}return 'x'}
  if(RM.ph==='crowd'&&a==='judge'){v=+v;if(!g.o[v]||g.o[v].id===id||!RM.need.includes(id))return 'x';g.v[id]=v;return}
  if(RM.ph==='judge'&&id===g.j){v=+v;if(a==='votes')return (g.d||nlAll(sp))&&g.f.length===g.o.length?(P.crowd(),'x'):'x';if(!g.o[v])return 'x';if(a==='flip'){if(!g.f.includes(v)){g.f.push(v);g.fa=Date.now();SFX.play('open')}return 'x'}if(a==='judge'&&!g.d&&!nlAll(sp)&&g.f.length===g.o.length&&Date.now()-(g.fa||0)>700){P.pickW(v);return 'x'}}
  if(RM.ph==='show'&&a==='coal'&&id===g.j&&g.jd&&g.co==null){const o=g.o[+v];if(!o||o.id===g.w)return 'x';g.co=+v;SFX.play('aww');if(o.id!=='santa')nlBump(o.id,'co').xc=P.qt(o);return 'x'}
  return 'x'},
 sw(id){const g=RM.g;return !g.s[id]?1:(g.dr[id]||0)>3?2:RM.pl[id].s>=3?3:0},
 qt(o){const it=pit();return it.sp==='back'?[o.t[0],[it.a]]:[it.q,o.t]},
 pickW(v,jd=true){const g=RM.g,o=g.o[v],P=PG.p_cards,sp=pit().sp;if(!o||g.w!=null)return;g.w=o.id;g.jd=jd;g.o.forEach(x=>x.t.forEach(t=>{S.seen[t]=1;(g.z=g.z||[]).push(t)}));const hc=i=>(g.ha[i]||[]).length;g.hits.push([...P.qt(o),o.id,hc(v)]);won(o.id,nlDbl(sp)?20:10);
  // the card that got the most laughs earns a little extra, even if the judge had no taste
  const mx=Math.max(0,...g.o.map((_,i)=>hc(i))),cf=g.o.findIndex((x,i)=>i!==v&&x.id!=='santa'&&hc(i)===mx);if(mx>1&&new Set(g.ha[cf]).size>1&&hc(v)<mx&&cf>=0){g.cf=g.o[cf].id;won(g.cf,3);nlBump(g.cf,'rb');g.hits.push([...P.qt(g.o[cf]),g.cf,mx])}
  // remember who did what, for the awards
  g.o.forEach((x,i)=>{if(x.id==='santa')return;const s=nlBump(x.id,'pl'),n=hc(i),wr=sp!=='back'&&!g.az[x.id]&&x.t.some(t=>!(g.h[x.id]||[]).includes(t));x.wr=wr?1:0;s.la+=n;if(n>(s.xl?s.xl[2]:0))s.xl=[...P.qt(x),n];if(sp!=='back'&&sp!=='dip'&&x.t.some(t=>!wr&&nlIsRude(t))){s.ru=(s.ru||0)+1;if(i===v||!s.xr)s.xr=P.qt(x)}
   if(i!==v){g.dr[x.id]=(g.dr[x.id]||0)+1;return}g.dr[x.id]=0;s.w++;if(jd){s.by=s.by||{};s.by[g.j]=(s.by[g.j]||0)+1}if(wr){s.ow=(s.ow||0)+1;s.xo=P.qt(x);if(sp!=='own'&&g.b[x.id]){g.b[x.id]--;g.bb=1}}});
  if(o.id==='santa'){g.sg++;if(jd)nlBump(g.j,'sv')}else g.sk=g.sk&&g.sk[0]===o.id?[o.id,g.sk[1]+1]:[o.id,1];
  for(const i in g.p)g.h[i]=(g.h[i]||[]).filter(c=>!g.p[i].includes(c));setTimeout((n=>()=>RM&&RM.n===n&&pgPh('show'))(RM.n),350)},
 // a round everybody votes on, or the judge has gone or can't decide
 crowd(){const g=RM.g;if(g.w!=null)return;g.o.forEach((_,i)=>g.f.includes(i)||g.f.push(i));g.v={};const l=pid().filter(nlVotes);if(!l.length)return PG.p_cards.pickW(0,false);pgPh('crowd',35,l)},
 // cards down: shuffle them and hand over to whoever is reading
 table(){const g=RM.g,nd=pit().sp==='back'?1:nlGaps(pit().q);Object.keys(g.p).filter(i=>g.p[i].length<nd).forEach(i=>PG.p_cards.rb(g,i));g.o=Object.keys(g.p).filter(i=>g.p[i].length>=nd&&RM.pl[i]).map(id=>({id,t:g.p[id]}));if(!g.o.length)return pgPh('show');if(g.d&&g.o.length<2)return PG.p_cards.pickW(0,false);
  // small game: Santa slips a random card in to give the judge more to choose from
  if(pid().length<5&&!g.d&&pit().sp!=='final'){const t=[];let k=0;const u=new Set([...Object.values(g.h).flat(),...g.o.flatMap(x=>x.t)]);if(pit().sp==='back'){g.hq.santa||PG.p_cards.dealQ('santa');t.push(g.hq.santa[0])}else while(t.length<nd&&k++<200){if(!g.k.length)g.k=PG.p_cards.deck();const c=g.k.pop();if(!u.has(c)){t.push(c);u.add(c)}}if(t.length===nd)g.o.push({id:'santa',t})}
  g.o=shuf(g.o);g.ha={};g.v={};pgPh('judge',0,[g.j])},
 time(){const g=RM.g,P=PG.p_cards,sp=pit().sp;if(RM.ph==='twist')return P.open();
  if(RM.ph==='awards'){if(g.ak<g.aw.length-1){g.ak++;return pgPh('awards')}return pgEnd()}
  if(RM.ph==='pick'){const nd=sp==='back'?1:nlGaps(pit().q),n=Object.values(g.p).filter(l=>l.length>=nd).length;if(n>2){if(g.li&&RM.pl[g.li])nlBump(g.li,'sl');if(g.fi&&RM.pl[g.fi])nlBump(g.fi,'qk')}
   // out of time: Santa plays one of your cards for you, so nobody misses a go
   RM.need.forEach(i=>{const l=g.p[i]||[];if(!RM.pl[i]||!live(i)||l.length>=nd)return;const h=shuf((sp==='back'?g.hq:g.h)[i]||[]).filter(c=>!l.includes(c));g.p[i]=[...l,...h].slice(0,nd);g.az[i]=1;nlBump(i,'zz')});return P.table()}
  if(RM.ph==='judge')return P.crowd();
  if(RM.ph==='crowd'){const c=g.o.map((_,i)=>Object.values(g.v).filter(x=>x===i).length),h=c.map((x,i)=>x*999+(g.ha[i]||[]).length),mx=Math.max(...h),mv=Math.max(...c),l=h.map((x,i)=>x===mx?i:-1).filter(i=>i>=0);if(mv&&c.filter(x=>x===mv).length>1)g.ti=l.length>1?2:1;P.pickW(shuf(l)[0],false)}},
 // ---- how the game ends ----
 done(){const R=RM;return nlM()===2&&pid().some(i=>R.pl[i].s>=NLGOAL)||R.i>=R.items.length-1},
 tie(){if(!nlWild()||pit().sp==='duel')return 0;const l=liveIds(),mx=Math.max(...pid().map(i=>RM.pl[i].s)),t=l.filter(i=>RM.pl[i].s===mx);return mx>0&&t.length>1&&t.length<4&&l.length>2?t:0},
 over(){const R=RM,P=PG.p_cards;if(!P.done())return false;const t=P.tie();if(!t)return true;R.items=[...R.items.slice(0,R.i+1),{q:nlOne(),sp:'duel'}];R.g.nd=t;return false},
 lst(){const P=PG.p_cards;return P.done()?P.tie()?'It\'s a tie! Settle it':'On to the awards':(RM.items[RM.i+1]||{}).sp==='final'?'The last card':'Next'},
 last(){const R=RM;R.g.m=0;R.items=[...R.items.slice(0,R.i+1),{q:nlOne(),...(nlWild()?{sp:'final'}:{})}];setTimeout(()=>RM===R&&R.ph==='stand'&&pgGo(),0)},
 news:nlNews,standF:()=>'<button class="ghost" data-r="act" data-a="last" data-v="1">One last card</button>',
 aw(){const g=RM.g;g.aw=nlAwards();g.ak=0;if(!g.aw.length)return false;pgPh('awards');return true},
 view(){const g=RM.g,it=pit(),ph=RM.ph,s=ph==='show',b={sp:it.sp||0,j:g.j,d:g.d||0};if(ph==='awards')return {aw:g.aw[g.ak],k:g.ak,of:g.aw.length};if(ph==='twist')return {...b,q:''};
  const vt=i=>Object.keys(g.v||{}).filter(k=>g.v[k]===i),row=(x,i)=>[x.id,x.t,(g.ha[i]||[]).length,vt(i),i];
  return {...b,q:it.q,bk:it.sp==='back'?it.a:0,vo:g.vo==null?-1:g.vo,pk:ph==='pick'?g.pk||0:0,vt:g.vt||0,ny:ph==='pick'?+!Object.values(g.p).some(l=>l.length):0,o:ph==='judge'||ph==='crowd'?g.o.map((x,i)=>g.f.includes(i)?x.t:0):0,l:ph==='judge'?g.f[g.f.length-1]:null,hl:s||ph==='pick'?0:g.hl||0,
   ...(s&&g.o&&g.w!=null?{w:row(g.o.find(x=>x.id===g.w),g.o.findIndex(x=>x.id===g.w)),r:g.o.map(row).filter(x=>x[0]!==g.w),cf:g.cf||0,wr:(g.o.find(x=>x.id===g.w)||{}).wr||0,bb:g.bb||0,az:g.az[g.w]||0,sg:g.sg,sk:g.sk&&g.sk[0]===g.w?g.sk[1]:0,ti:g.ti||0,co:g.co==null?-1:g.co,jd:g.jd?1:0}:{w:0,r:0})}},
 priv(id){const g=RM.g,ph=RM.ph,P=PG.p_cards,sp=pit().sp;if(!RM.pl[id])return {};
  if(ph==='pick'&&nlPlays(id)){if(!g.h[id]||sp==='back'&&!g.hq[id]){P.deal();if(sp==='back')P.dealQ(id);if(!RM.need.includes(id))RM.need.push(id)}
   return {h:sp==='back'?g.hq[id]:sp==='own'?0:g.h[id],sel:g.p[id]||[],b:sp==='back'?0:Math.max(0,nlBl()-(g.b[id]||0)),sw:sp==='back'?0:P.sw(id),bd:g.bn[id]||sp==='back'?1:0,pd:g.pn.includes(id)?1:0}}
  if(ph==='pick')return {pd:g.pn.includes(id)?1:0};
  if(ph==='judge'||ph==='crowd'){const hd={};for(const k in g.ha){const n=g.ha[k].filter(x=>x===id).length;if(n)hd[k]=n}const i=g.o.findIndex(x=>x.id===id);return {no:i,hd,my:i>=0&&(sp==='dip'||g.az[id])?g.o[i].t:0}}return {}},
 html(m,id,c,p){const o=PG.p_cards.html0(m,id,c,p),x=m.v&&NLSP[m.v.sp];if(x)o.th=x[3];if(m.ph==='awards')o.th='gold';return o},
 html0(m,id,c,p){const v=m.v,j=id&&id===v.j,x=NLSP[v.sp],al=nlAll(v.sp),pls=id&&(v.d?v.d.includes(id):al||!j),names=l=>l.map(i=>nmO(m,i)).join(' and ').replace(/ and (?=.* and )/g,', '),
   vc=NLV[v.vo],vb=j?`<button class="ghost" data-r="act" data-a="voice" data-v="1">${vc?'Another voice':'Give me a voice'}</button>`:'',sayb=window.speechSynthesis?'<button class="ghost" data-r="say">Read it for me</button>':'',
   pokeb=id&&!p.pd&&(m.in||[]).length<(m.rq||[]).length&&(m.in||[]).length*2>=(m.rq||[]).length?'<button class="ghost" data-r="act" data-a="poke" data-v="1">Hurry them up</button>':'';
  if(m.ph==='twist')return {b:`<div class="intro"><div class="iico">${ICON[x[2]]}</div><div class="iname" aria-label="${x[0]}">${letters(x[0])}</div><p class="irule">${v.d?`It's a tie! ${names(v.d)} play one more card. Everyone else votes.`:x[1]}</p></div>`};
  if(m.ph==='awards'){const a=v.aw,t=nlAwT(m,a);return {b:`<p class="tvk">${!v.k?'And now, the awards':v.k<v.of-1?'And next':'And finally'}</p><div class="tva">${t[0]}</div><div class="who3 lt2">${avO(m,a[1])}<b>${nmO(m,a[1])}</b></div><p class="tvs lt2">${t[1]}</p>${a[4]?`<div class="qc lt2">${nlFill(String(a[4]),a[5]||[])}</div>`:''}`,s:id===a[1]?'This one\'s yours!':`Award ${v.k+1} of ${v.of}`}}
  const nd=v.bk?1:nlGaps(v.q),two=nd>1?'<i class="pk2">Pick 2</i>':'',jn=nmO(m,v.j);
  if(m.ph==='pick'){if(!pls)return {b:`<div class="qc big3">${two}${nlShow(v)}</div><div class="fdn">${(m.in||[]).map((_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>${vc&&!v.d?`<p class="tvs">${j?'Read':jn+' will read'} them out like ${vc}</p>`:''}`,f:j&&!v.d?(v.ny&&!v.vt&&!v.sp?'<button class="ghost" data-r="act" data-a="veto" data-v="1">Different card</button>':'')+sayb+vb+pokeb:pokeb,s:v.d?`${names(v.d)} are fighting it out. You vote next.`:j?'You\'re the judge. Read it out loud!':al?'Everybody plays, everybody votes':`${jn} is the judge`};
   const sel=p.sel||[],dn=(m.in||[]).includes(id),bin=dn&&c.bn===m.n&&!p.bd,who=v.d?'Winner takes it.':al?'':`${jn} is judging.`;
   if(v.sp==='own')return {b:`<div class="qc">${nlShow(v,sel)}</div>`+(dn?`<div class="xtra">${`<button class="ghost" data-r="act" data-a="unb" data-v="${esc(sel[0]||'')}">Change it</button>`}${pokeb}</div>`:`<div class="xtra"><button class="ghost" data-r="act" data-a="stuck" data-v="1">I'm stuck, play me a card</button></div>`),i:dn?'':askBox('Fill the gap','Be brave',0,80),s:`${who} Write anything you like.`,scr:1};
   return {b:`<div class="qc">${two}${nlShow(v,sel)}</div>`+(bin?'<p class="tvs sml"><b>Tap the card you never want to see again.</b></p>':'')+(p.h?`<div class="plist hand">${v.bk?'':sel.filter(t=>!p.h.includes(t)).map(t=>`<button class="mine" data-r="act" data-a="unb" data-v="${esc(t)}">${nd>1?`<i class="num">${sel.indexOf(t)+1}</i>`:''}${esc(t)}<small>Your blank. Tap to take it back.</small></button>`).join('')}${p.b>0?`<button class="blk ${dn?'nope':''}" ${dn?'disabled':''} data-r="blank"><b>Blank card</b><small>Write your own. ${p.b} left. Win with it and you get it back.</small></button>`:''}${p.h.map((t,i)=>{const k=sel.indexOf(t);return `<button data-r="act" data-a="${bin?'bin':'card'}" data-v="${i}" ${bin&&k>=0?'disabled':''} class="${k>=0?'mine':dn&&!bin?'nope':''}">${k>=0&&nd>1?`<i class="num">${k+1}</i>`:''}${v.bk?`<span>${nlFill(t,[v.bk])}</span>`:esc(t)}</button>`}).join('')}</div>`+(dn?`${bin?'':'<p class="tvs sml">Changed your mind? Tap another card.</p>'}<div class="xtra">${pokeb}${p.bd?'':`<button class="ghost" data-r="binm">${bin?'Keep them all':'Bin a card I hate'}</button>`}</div>`:`<div class="xtra">${p.sw&&!sel.length?`<button class="ghost" data-r="act" data-a="swap" data-v="1">${['','Swap my hand (once)','Rotten luck! Free new hand','New hand for 3 points'][p.sw]}</button>`:''}</div>`):ptext('You\'re in from the next card.','sm2')),i:c.blank===m.n&&!dn?askBox('Your card','Be brave',0,80):'',s:`${who} ${v.bk?'Pick the funniest question.':nd>1?'Pick two, in order.':'Play your funniest card.'}`,scr:1}}
  if(m.ph==='judge'||m.ph==='crowd'){const cw=m.ph==='crowd',vr=v.d||al,all=v.o.every(Boolean),pk=cw?id&&(m.rq||[]).includes(id):j,ch=c.cr&&c.cr[0]===m.n&&all&&(cw||!vr)?c.cr[1]:null,dn=cw&&(m.in||[]).includes(id),lt=v.l!=null&&v.o[v.l]?v.l:null,sh=ch!=null?ch:lt,hn=(p.hd||{})[lt]||0;
   return {b:`<div class="qc">${nlShow(v,sh!=null&&v.o[sh]?v.o[sh]:[])}</div><div class="plist hand">${v.o.map((t,i)=>{const h=t?v.bk?`<span>${nlFill(t[0],[v.bk])}</span>`:`<span>${t.map(esc).join(' <em>+</em> ')}</span>`:'<span class="bk">?</span>',k=t?(ch===i?'mine':lt===i&&!all?'flp':cw&&p.no===i?'nope':''):'dn2';return pk&&!dn&&(!t||all&&(cw||!vr))&&!(cw&&p.no===i)?`<button ${t?`data-r="nlc" data-v="${i}"`:`data-r="act" data-a="flip" data-v="${i}"`} class="${k}" ${t?'':`aria-label="Turn over card ${i+1}"`}>${h}</button>`:`<div class="${k}">${h}</div>`}).join('')}</div>${p.my?`<p class="tvs sml">Santa played this for you: <b>${v.bk?nlFill(p.my[0],[v.bk]):p.my.map(esc).join(' + ')}</b></p>`:''}`,
    f:(pk&&all&&!dn&&(cw||!vr)?`<button class="gold big5" ${ch==null?'disabled':''} data-r="act" data-a="judge" data-v="${ch}">${cw?'Vote for this one':'Crown this one'}</button>`:'')+(j&&!cw&&vr&&all?'<button class="gold big5" data-r="act" data-a="votes" data-v="1">Start the vote</button>':'')+(j&&!cw&&lt==null?vb:'')+(j&&ch==null&&lt!=null?sayb:'')+(!j&&id&&lt!=null&&!cw&&p.no!==lt&&hn<3?`<button class="okb big5" data-r="act" data-a="ha" data-v="${lt}">${['Ha!','Ha ha!','Ha ha ha!'][hn]}</button>`:''),
    s:cw?dn?wait2(m):!pk?id||!al?'Everyone else is choosing':'Everybody is voting':v.d?'Who deserves it? Vote!':vr?'Vote for the funniest. Not your own!':'The judge is out. Pick the best one!':j?all?vr?'That\'s the lot. Time to vote':ch==null?'Tap your favourite':'Tap again to change your mind':vc?`Flip them and read like ${vc}`:'Tap a card to flip it, then read it out':all?vr?'Get ready to vote':`${jn} is choosing the winner`:vc?`${jn} is reading like ${vc}`:`${jn} is ${vr?'reading them out':'turning them over'}`,scr:1}}
  // the result: the winning card first, then who played it, then everybody else's
  if(!v.w)return {b:`<div class="qc">${nlShow(v,[])}</div>`+ptext('Nobody played a card!','sm2'),scr:1};
  const w=v.w[0],sa=w==='santa',ln=[],cj=j&&v.jd&&v.co<0;if(sa)ln.push(v.sg>1?`That's ${+v.sg} wins for Santa. No points for anyone!`:'Beaten by a random card! No points for anyone.');if(v.az)ln.push(`${nmO(m,w)} wasn't even looking`);if(v.wr)ln.push(`${nmO(m,w)} wrote that one${v.bb?' and gets the blank back':''}`);if(v.ti)ln.push(v.ti===1?'It was a tie. The laughs settled it.':'It was a tie. Santa tossed a coin.');if(v.sk>1)ln.push(`That's ${+v.sk} in a row`);if(v.cf)ln.push(`Crowd favourite: ${nmO(m,v.cf)} +3`);
  const mi=(v.r||[]).find(q=>q[0]===id),lh=n=>n?`${+n} laugh${n>1?'s':''}`:'';
  return {b:`<div class="qc big3">${nlShow(v,v.w[1])}</div><div class="who3 lt2">${avO(m,w)}<b>${sa?'Santa wins it!':nmO(m,w)+(v.sp==='duel'?' wins the showdown!':' wins it!')}</b></div>${v.w[3].length?`<p class="tvs lt2">${v.w[3].length} vote${v.w[3].length>1?'s':''} ${faces(m,v.w[3])}</p>`:''}${ln.slice(0,2).map(t=>`<p class="tvs lt2">${t}</p>`).join('')}${v.r.length?`<div class="rl small">${v.r.map((q,i)=>`<div style="--i:${i+6}${cj?';cursor:pointer" role="button" tabindex="0" data-r="act" data-a="coal" data-v="'+q[4]:''}" class="${v.co===q[4]?'coal':''}"><b>${v.bk?nlFill(q[1][0],[v.bk]):esc(q[1].join(' + '))}</b><small>${v.co===q[4]?'Lump of coal: ':''}${nmO(m,q[0])}${q[2]?', '+lh(q[2]):''}</small>${faces(m,q[3])}</div>`).join('')}</div>`:''}`,scr:1,
   js:j&&v.jd?cj?'Tap the worst one to give it a lump of coal':'Harsh but fair':mi&&v.co===mi[4]?`${jn} gave you a lump of coal`:''}},
 // hurry-ups land on the phones that are still thinking
 fx(x,m,id){const k=m.v&&m.v.pk;if(!k){x.pk=0;return}if(x.pk!=null&&x.pk!==k[1]&&(m.rq||[]).includes(id)&&!(m.in||[]).includes(id)){slam('Hurry up',avSvg((m.pl[k[0]]||[])[2]));SFX.play('bz2');if(navigator.vibrate)navigator.vibrate([80,60,80])}x.pk=k[1]},
 fin(){return shuf(RM.g.hits||[]).sort((a,b)=>(b[3]||0)-(a[3]||0)).slice(0,3)},
 more(m){return (Array.isArray(m.aw)&&m.aw.length?`<div class="best"><h4>Tonight's awards</h4><div class="rl small">${m.aw.map((a,i)=>{const t=nlAwT(m,a);return `<div style="--i:${i}">${avO(m,a[1])}<b>${t[0]}: ${nmO(m,a[1])}</b><small>${t[1]}</small></div>`}).join('')}</div></div>`:'')+(m.hits&&m.hits.length?`<div class="best"><h4>Tonight's finest work</h4>${m.hits.map(([q,t,i])=>`<div class="qc">${nlFill(q,t)}<small>${nmO(m,i)}</small></div>`).join('')}</div>`:'')}};
