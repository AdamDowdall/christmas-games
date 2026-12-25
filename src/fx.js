// ---------- effects: one canvas for snow-free particles, plus small motion helpers ----------
const CALM=matchMedia('(prefers-reduced-motion: reduce)');
const FX=(()=>{
 const c=document.createElement('canvas');c.className='fxc';c.setAttribute('aria-hidden','true');document.body.appendChild(c);const x=c.getContext('2d');
 let P=[],raf=0,last=0,W=0,H=0,D=1;const COL=['#ff5a5f','#ffd257','#fff8ee','#4fe08a','#62c8ff','#ff8ad0'];
 const size=()=>{D=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;c.width=W*D;c.height=H*D};addEventListener('resize',()=>{if(P.length)size()});
 const add=p=>{if(P.length<520)P.push({r:Math.random()*6.28,vr:(Math.random()-.5)*14,a:1,g:900,k:1.6,...p});if(!raf){size();last=0;raf=requestAnimationFrame(step)}};
 const step=t=>{const dt=Math.min(.034,last?(t-last)/1000:.016);last=t;x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);
  P=P.filter(p=>{p.t=(p.t||0)+dt;if(p.t<0)return true;const f=Math.exp(-p.k*dt);p.vx*=f;p.vy=p.vy*f+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;const q=p.t/p.life;if(q>=1||p.y>H+40)return false;x.globalAlpha=q>.7?(1-q)/.3:1;x.fillStyle=p.c;
   if(p.s==='dot'){x.beginPath();x.arc(p.x,p.y,p.z*(p.sh?1-q:1),0,6.3);x.fill()}
   else if(p.s==='star'){x.save();x.translate(p.x,p.y);x.rotate(p.r);x.beginPath();for(let i=0;i<10;i++){const a=i*.628,R=i%2?p.z*.45:p.z;x.lineTo(Math.cos(a)*R,Math.sin(a)*R)}x.fill();x.restore()}
   else{x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.t*9+p.r));x.fillRect(-p.z/2,-p.z*.3,p.z,p.z*.6);x.restore()}return true});
  x.globalAlpha=1;if(P.length)raf=requestAnimationFrame(step);else{raf=0;x.clearRect(0,0,W,H)}};
 const R=(a,b)=>a+Math.random()*(b-a),one=()=>COL[Math.floor(Math.random()*COL.length)];
 return {
  confetti(n=90){if(CALM.matches)return;for(const s of [0,1])for(let i=0;i<n/2;i++)add({x:s?innerWidth+10:-10,y:innerHeight*.72,vx:(s?-1:1)*R(250,1150)*Math.min(1.3,innerWidth/700+.35),vy:-R(500,1250),c:one(),z:R(8,15),life:R(1.6,3),s:Math.random()<.2?'dot':Math.random()<.2?'star':'',sh:false,g:850})},
  pop(px,py,n=16,cs){if(CALM.matches)return;for(let i=0;i<n;i++){const a=R(0,6.28),v=R(90,420);add({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:cs||one(),z:R(3,8),life:R(.35,.8),s:Math.random()<.4?'star':'dot',sh:true,g:300,k:3})}},
  firework(q){if(CALM.matches)return;const px=R(.12,.88)*innerWidth,py=R(.12,.45)*innerHeight,co=one(),n=54;for(let i=0;i<n;i++){const a=i/n*6.28,v=(i%2?300:190)*R(.9,1.1);add({t:-.5,x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:i%5?co:'#fff',z:R(3,5),life:R(.8,1.3),s:'dot',sh:true,g:160,k:1.9})}if(!q)SFX.play('firework')},
  at(e,n){const r=e.getBoundingClientRect();this.pop(r.left+r.width/2,r.top+r.height/2,n)}
 };
})();
const burst=()=>FX.confetti(110);
// floating "+10" that rises from an element
const rise=(e,t)=>{if(!e||CALM.matches)return;const r=e.getBoundingClientRect(),d=document.createElement('div');d.className='rise';d.textContent=t;d.style.left=r.left+r.width/2+'px';d.style.top=r.top+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1100)};
const count=(e,from,to,ms=700)=>{if(CALM.matches||from===to){e.textContent=to;return}const s=performance.now();const f=t=>{if(!e.isConnected)return;const q=Math.min(1,(t-s)/ms);e.textContent=Math.round(from+(to-from)*(1-(1-q)**3));if(q<1)requestAnimationFrame(f)};e.textContent=from;requestAnimationFrame(f)};
// candy-stripe curtain: closes, swaps the screen, opens. Blocks taps while it moves.
let wiping=false;
const wipe=cb=>{if(CALM.matches){cb();return}if(wiping)return;wiping=true;const w=document.createElement('div');w.className='wipe';w.innerHTML='<i></i><i></i>';document.body.appendChild(w);SFX.play('whoosh');setTimeout(()=>{try{cb()}finally{wiping=false;w.classList.add('out');setTimeout(()=>w.remove(),420)}},340)};
const jolt=()=>{const m=document.getElementById('tvm');if(m&&!CALM.matches)m.animate([{transform:'none'},{transform:'translateX(-14px)'},{transform:'translateX(12px)'},{transform:'translateX(-7px)'},{transform:'none'}],{duration:380})};
