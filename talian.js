/* Talian kelas: mesej disulitkan (AES-GCM) melalui tiga geganti MQTT awam. Kunci hanya ada dalam pautan kelas, bukan dalam kod ini. */
window.Talian=(()=>{
 const BR=window.BROKER||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
 const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const cap=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].slice(0,6).map(b=>b.toString(16).padStart(2,'0')).join('');
 async function buka({bilik,kunci,topik,terima,sambung}){
  const k=await crypto.subtle.importKey('raw',b64(kunci),'AES-GCM',false,['encrypt','decrypt']),akar='misistafai/'+bilik+'/',akhir={};
  const kl=BR.map(u=>{const c=mqtt.connect(u,{clean:true,reconnectPeriod:4000,connectTimeout:9000,keepalive:40,clientId:'msa_'+Math.random().toString(16).slice(2,14)});
   c.on('connect',()=>{c.subscribe(topik.map(t=>akar+t),{qos:1});for(const t in akhir)c.publish(akar+t,akhir[t],{qos:1,retain:true});sambung?.(true)});
   c.on('close',()=>sambung?.(kl.some(x=>x.connected)));c.on('error',()=>{});
   c.on('message',async(t,m)=>{if(m.length<29||m.length>6000)return;try{const d=await crypto.subtle.decrypt({name:'AES-GCM',iv:m.slice(0,12)},k,m.slice(12));terima(t.slice(akar.length),JSON.parse(new TextDecoder().decode(d)))}catch{}});return c});
  return{ada:()=>kl.some(c=>c.connected),
   async hantar(t,o){const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(o)))),m=new Uint8Array(12+d.length);m.set(iv);m.set(d,12);const p=mqtt.Buffer?mqtt.Buffer.from(m):m;akhir[t]=p;kl.forEach(c=>c.connected&&c.publish(akar+t,p,{qos:1,retain:true}))},
   buang(t){delete akhir[t];kl.forEach(c=>c.connected&&c.publish(akar+t,'',{qos:1,retain:true}))}}}
 return{buka,cap}})();
