// ---------- linking phones: tiny MQTT client over two free public relays, everything encrypted with the room code ----------
const RELAYS=window.__relays||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const te=new TextEncoder(),td=new TextDecoder();
function mqtt(url,topic,onMsg,onState){
 let ws=null,ping=0,dead=false,wait=1000,buf=new Uint8Array(0),guard=0;
 const str=s=>{const b=te.encode(s);return [b.length>>8,b.length&255,...b]};
 const pkt=(h,body)=>{const l=[];let n=body.length;do{let b=n%128;n=Math.floor(n/128);l.push(n?b|128:b)}while(n);const o=new Uint8Array(1+l.length+body.length);o[0]=h;o.set(l,1);o.set(body,1+l.length);return o};
 const me={ok:false,pub(t,b){if(!me.ok)return;const h=str(t),o=new Uint8Array(h.length+b.length);o.set(h);o.set(b,h.length);try{ws.send(pkt(0x30,o))}catch(e){}},
  close(){dead=true;clearInterval(ping);clearTimeout(guard);try{ws&&ws.close()}catch(e){}},kick(){if(dead)return;if(!ws||ws.readyState>1){wait=1000;return open()}if(me.ok)probe()}};
 // phones that sleep or swap from Wi-Fi to 4G leave dead connections behind that still look open: ask, and reopen if nothing comes back
 let last=0;const drop=()=>{const o=ws;ws=null;clearInterval(ping);try{o&&o.close()}catch(e){}set(false);if(!dead){wait=1000;open()}},probe=()=>{const s=ws,t=Date.now();try{s.send(new Uint8Array([0xC0,0]))}catch(e){}setTimeout(()=>{if(s===ws&&me.ok&&last<t)drop()},3000)};
 const set=v=>{if(me.ok!==v){me.ok=v;onState()}};
 function open(){
  if(dead)return;clearTimeout(guard);let s;try{s=ws=new WebSocket(url,'mqtt')}catch(e){return}
  s.binaryType='arraybuffer';buf=new Uint8Array(0);guard=setTimeout(()=>{if(!me.ok&&s===ws)s.close()},8000);
  s.onopen=()=>s.send(pkt(0x10,[...str('MQTT'),4,2,0,60,...str('xg'+Math.random().toString(36).slice(2,14))]));
  s.onmessage=e=>{if(s!==ws)return;last=Date.now();const d=new Uint8Array(e.data),j=new Uint8Array(buf.length+d.length);j.set(buf);j.set(d,buf.length);buf=j;
   for(;;){let i=1,n=0,m=1,b;if(buf.length<2)return;do{if(i>=buf.length)return;b=buf[i++];n+=(b&127)*m;m*=128}while(b&128&&i<5);if(n>65536){s.close();return}if(buf.length<i+n)return;
    const ty=buf[0]>>4,p=buf.slice(i,i+n);buf=buf.slice(i+n);
    if(ty===2){if(p[1]!==0){s.close();return}s.send(pkt(0x82,[0,1,...str(topic),0]))}
    if(ty===9){wait=1000;clearInterval(ping);ping=setInterval(probe,8000);set(true)}
    if(ty===3){const tl=p[0]<<8|p[1];onMsg(p.slice(2+tl))}}};
  s.onclose=()=>{if(s!==ws)return;clearInterval(ping);set(false);if(!dead)setTimeout(()=>{if(s===ws)open()},wait=Math.min(8000,wait*1.6))};
  s.onerror=()=>{try{s.close()}catch(e){}};
 }
 open();return me;
}
// side 'h' = the shared screen, 'p' = a player's phone
async function link(code,side,onMsg,onState){
 const raw=await crypto.subtle.importKey('raw',te.encode('xmas-games:'+code),'PBKDF2',false,['deriveBits']);
 const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('party-room'),iterations:100000},raw,384));
 const key=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),room='xgames/'+[...bits.slice(32)].map(b=>b.toString(16).padStart(2,'0')).join('');
 const seen=new Set(),other=side==='h'?'p':'h',me=Math.random();let cs=[],nz=0,z0=[];
 const got=async b=>{let o;try{o=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))));if(!o||typeof o!=='object'||o.f!==other||seen.has(o.i))return;seen.add(o.i);if(seen.size>400)seen.delete(seen.values().next().value);}catch(e){return}/* one relay can be slower than the other: never let an old screen replace a newer one */if(o.z){if(o.z[0]===z0[0]&&o.z[1]<z0[1]){if(o.d&&o.d.t==='s')return}else z0=o.z}onMsg(o.d||{})};
 const L={up:()=>cs.some(c=>c.ok),async send(d){const z=[me,++nz],iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(JSON.stringify({f:side,i:Math.random().toString(36).slice(2),z,d})))),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);cs.forEach(x=>x.pub(`${room}/${side}`,o))},
  close(){cs.forEach(c=>c.close());cs=[];removeEventListener('online',kick);document.removeEventListener('visibilitychange',kick)}};
 const kick=()=>{if(!document.hidden)cs.forEach(c=>c.kick())};addEventListener('online',kick);document.addEventListener('visibilitychange',kick);
 cs=RELAYS.map(u=>mqtt(u,`${room}/${other}`,got,()=>onState(L.up())));return L;
}
