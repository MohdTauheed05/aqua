(function(){
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/"/g,"&quot;").replace(/</g,"&lt;");
let CFG=AQ_CONFIG,P=[],Q=[],act={},filt="All",CART={lines:[],total:0,hours:0},PK={date:"",slot:""},GEO=null,shown=0;
const me=(()=>{try{return JSON.parse(localStorage.getItem("aq_me"))||{}}catch(e){return{}}})();
const dd=n=>Math.ceil(n/24)+(n<=24?" day":" days");
function draw(){
 const x=$("xp").checked,G={};P.forEach((p,i)=>(G[p[0]]=G[p[0]]||[]).push(i));
 $("chips").innerHTML=["All",...new Set(P.map(p=>p[1]))].map(f=>`<button class="chip" data-f="${esc(f)}" aria-pressed="${f===filt}">${f}</button>`).join("");
 let h='<div class="lh"><span>Item</span><span>Service</span><span>Qty</span></div>',k=0;
 for(const n in G){const ix=G[n];if(filt!=="All"&&!ix.some(i=>P[i][1]===filt))continue;
  if(filt!=="All")act[n]=ix.find(i=>P[i][1]===filt);const a=act[n]??(act[n]=ix[0]);
  h+=`<div class="px-row" style="--d:${k++*35}ms" data-g="${esc(n)}"><div class="px-n"><b>${n}</b><small>${dd(x?P[a][5]:P[a][4])}</small></div><select aria-label="Service for ${esc(n)}">${ix.map(i=>`<option value="${i}"${i===a?" selected":""}>${P[i][1]} · AED ${x?P[i][3]:P[i][2]}</option>`).join("")}</select><div class="qty"><button data-d="-1" aria-label="Fewer ${esc(n)}">−</button><span>${Q[a]}</span><button data-d="1" aria-label="More ${esc(n)}">+</button></div></div>`}
 $("list").innerHTML=h;calc()}
function tw(to){const f=shown,t0=performance.now();shown=to;(function s(t){const p=Math.min((t-t0)/450,1);$("tot").textContent="AED "+Math.round(f+(to-f)*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(s)})(t0)}
function calc(){const x=$("xp").checked;let t=0,h=0,L=[];
 P.forEach((p,i)=>{if(Q[i]){const u=x?p[3]:p[2];t+=u*Q[i];h=Math.max(h,x?p[5]:p[4]);L.push({item:p[0],svc:p[1],qty:Q[i],unit:u,i})}});
 CART={lines:L,total:t,hours:h,express:x,tbc:$("tbc").checked};tw(t);
 $("sel").innerHTML=L.map(l=>`<li><span>${l.qty} × ${l.item} <em>${l.svc}</em></span><b>AED ${l.qty*l.unit}</b></li>`).join("")||"<li>Nothing selected yet</li>";
 $("eta").textContent=h?"Estimated turnaround: about "+dd(h)+" after collection":(CART.tbc?"We’ll count your items at collection.":"");
 $("recap").innerHTML=L.length?L.map(l=>`${l.qty} × ${l.item} (${l.svc}) <b>AED ${l.qty*l.unit}</b>`).join("<br>")+`<br><b>Estimate: AED ${t}</b>${x?" · Express":""}`:"No items picked: we’ll count your clothes at collection. <a href=\"#pricing\">Add items</a>"}
$("chips").onclick=e=>{const b=e.target.closest(".chip");if(b){filt=b.dataset.f;draw()}};
$("list").onchange=e=>{const r=e.target.closest(".px-row");if(!r)return;const a=act[r.dataset.g]=+e.target.value;r.querySelector(".qty span").textContent=Q[a];r.querySelector("small").textContent=dd($("xp").checked?P[a][5]:P[a][4])};
$("list").onclick=e=>{const b=e.target.closest("[data-d]"),r=e.target.closest(".px-row");if(!b)return;const a=act[r.dataset.g];Q[a]=Math.max(0,Math.min(99,Q[a]+ +b.dataset.d));const s=r.querySelector(".qty span");s.textContent=Q[a];s.classList.remove("bump");void s.offsetWidth;s.classList.add("bump");calc()};
$("xp").onchange=draw;$("tbc").onchange=calc;
window.pickSvc=(f,n)=>{filt=f;if(n==="Express Laundry")$("xp").checked=true;draw();$("pricing").scrollIntoView()};
/* ---- booking ---- */
function days(){const d=new Date();if(d.getHours()>=18)d.setDate(d.getDate()+1);const t=new Date();return[...Array(7)].map((_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);const v=x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0");return[v,x.toDateString()===t.toDateString()?"Today":x.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})]})}
function chips(){const D=days();if(!PK.date)PK.date=D[0][0];
 $("days").innerHTML=D.map(d=>`<button type="button" class="chip" data-k="date" data-v="${d[0]}" aria-pressed="${PK.date===d[0]}">${d[1]}</button>`).join("");
 $("slots").innerHTML=CFG.slots.map(s=>`<button type="button" class="chip" data-k="slot" data-v="${esc(s)}" aria-pressed="${PK.slot===s}">${s}</button>`).join("")}
$("bf").addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b){PK[b.dataset.k]=b.dataset.v;chips()}});
/* ---- location: keep "pickup area" and "current location" in agreement ---- */
let PINAREA="",geoBusy=false,LCX=null;
const norm=s=>" "+String(s||"").toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\b(al|el|the)\b/g," ").replace(/\s+/g," ").trim()+" ";
const otherArea=()=>(CFG.areas||[]).find(x=>/^other/i.test(x))||"";
async function rev(lat,lng){const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);
 try{const r=await fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=en&lat="+lat+"&lon="+lng,{signal:c.signal});return r.ok?await r.json():null}catch(x){return null}finally{clearTimeout(t)}}
function parseGeo(j){if(!j||!j.address)return null;const a=j.address,
 district=a.suburb||a.neighbourhood||a.quarter||a.city_district||a.district||a.village||"",
 city=a.city||a.town||a.municipality||"",
 emirate=(a.state||a.state_district||"").replace(/ Emirate$/i,""),
 street=[a.house_number,a.road||a.pedestrian||a.footway].filter(Boolean).join(" ")||a.building||a.amenity||a.shop||a.office||"",
 place=[district,city||emirate].filter((v,i,r)=>v&&r.indexOf(v)===i);
 return{text:[street,...place].filter(Boolean).join(", "),hay:norm([district,city,emirate,a.county,a.road].filter(Boolean).join(" "))}}
function matchArea(g){if(!g)return"";let best="";
 for(const o of CFG.areas||[]){if(/^other/i.test(o))continue;const p=o.split(",").map(norm),n=p[0],c=p[1];
  if(n.trim()&&g.hay.includes(n)&&(!c||g.hay.includes(c))){best=o;break}}return best}
function closeLC(){$("lc").classList.remove("on");LCX=null}
function ask(o){$("lc_p").textContent=o.text;
 $("lc_ai").textContent=o.a.icon;$("lc_at").textContent=o.a.title;$("lc_as").textContent=o.a.sub;
 $("lc_bi").textContent=o.b.icon;$("lc_bt").textContent=o.b.title;$("lc_bs").textContent=o.b.sub;
 $("lc_a").onclick=()=>{closeLC();o.a.fn()};$("lc_b").onclick=()=>{closeLC();o.b.fn()};
 LCX=()=>{closeLC();o.cancel&&o.cancel()};$("lc_x").onclick=LCX;
 $("lc").classList.add("on");$("lc_a").focus()}
$("lc").addEventListener("click",e=>{if(e.target.id==="lc"&&LCX)LCX()});
addEventListener("keydown",e=>{if(e.key==="Escape"&&LCX)LCX()});
function unpin(msgText){GEO=null;PINAREA="";$("geo").classList.remove("on");$("geoNote").textContent=msgText||""}
function usePin(g,m,sel){const n=$("geoNote");$("geo").classList.add("on");
 if(g){const ar=m||otherArea();if(ar&&[...$("f_area").options].some(o=>o.value===ar))$("f_area").value=ar;
  if(g.text)$("f_addr").value=g.text;n.textContent="📍 Location pinned: "+g.text}
 else n.textContent="📍 Location pinned. Our driver will see it.";
 PINAREA=$("f_area").value}
$("geo").onclick=async()=>{if(geoBusy)return;const n=$("geoNote");
 if(!navigator.geolocation){n.textContent="Location isn’t available on this device.";return}
 geoBusy=true;n.textContent="Finding you…";
 navigator.geolocation.getCurrentPosition(async p=>{
  const pin={lat:+p.coords.latitude.toFixed(6),lng:+p.coords.longitude.toFixed(6)};
  n.textContent="Reading your address…";
  const g=parseGeo(await rev(pin.lat,pin.lng)),m=matchArea(g),sel=$("f_area").value;geoBusy=false;
  GEO=pin;
  if(g&&m&&m===sel){usePin(g,m,sel);return}
  ask({text:g?"You selected “"+sel+"”, but your current location looks like “"+g.text+"”. Pick the one our driver should use. We’ll update both fields to match.":"You selected “"+sel+"”. We found your GPS location but couldn’t read its address. Which should our driver use?",
   a:{icon:"📍",title:"Use my current location",sub:g?g.text:"Exact map pin from your phone",fn:()=>usePin(g,m,sel)},
   b:{icon:"🏘️",title:"Use the selected area",sub:sel,fn:()=>unpin("Using the selected area: "+sel+". Please add your street / building.")},
   cancel:()=>unpin("")})},
  ()=>{geoBusy=false;n.textContent="Couldn’t get your location. Please type your address instead."},{enableHighAccuracy:true,timeout:9000})};
$("f_area").addEventListener("change",()=>{if(!GEO||!PINAREA||$("f_area").value===PINAREA)return;const sel=$("f_area").value,old=PINAREA;
 ask({text:"You changed the area, but a map location is already pinned. Which should our driver use?",
  a:{icon:"📍",title:"Keep my pinned location",sub:old,fn:()=>{$("f_area").value=old}},
  b:{icon:"🏘️",title:"Use the selected area",sub:sel,fn:()=>unpin("Using the selected area: "+sel+". Please add your street / building.")},
  cancel:()=>{$("f_area").value=old}})});
const rid=()=>{const c="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",a=crypto.getRandomValues(new Uint8Array(6));return[...a].map(x=>c[x%c.length]).join("")};
function msg(d){return`*New pickup request ${d.id}*\nName: ${d.name}\nPhone: ${d.phone}\nPickup: ${d.date}, ${d.slot}\nLocation: ${d.area}, ${d.addr}${d.unit?", "+d.unit:""}${d.map?"\nMap: "+d.map:""}\n`+(d.lines.length?"Items:\n"+d.lines.map(l=>`- ${l.qty} × ${l.item} (${l.svc}) = AED ${l.qty*l.unit}`).join("\n")+`\nEstimate: AED ${d.estimate}${d.express?" (Express)":""}`:"Items: to be counted at collection")+(d.notes?"\nNotes: "+d.notes:"")}
function build(){const v=k=>$(k).value.trim(),e=[];
 const d={name:v("f_name"),phone:v("f_phone"),area:$("f_area").value,addr:v("f_addr"),unit:v("f_unit"),date:PK.date,slot:PK.slot,notes:v("f_notes"),map:GEO?`https://www.google.com/maps?q=${GEO.lat},${GEO.lng}`:"",lines:CART.lines.map(({item,svc,qty,unit})=>({item,svc,qty,unit})),express:CART.express,tbc:CART.tbc||!CART.lines.length,estimate:CART.total};
 if(!d.name)e.push("your name");if(d.phone.replace(/\D/g,"").length<7)e.push("a valid phone number");if(!d.addr)e.push("street / building");if(!d.slot)e.push("a time slot");return{d,e}}
let busy=false,SENT=null,PEND=null;
const fp=d=>JSON.stringify([d.name,d.phone,d.area,d.addr,d.unit,d.date,d.slot,d.notes,d.map,d.lines,d.express,d.tbc,d.estimate]);
const lock=on=>{busy=on;$("sub").disabled=on;$("waBtn").disabled=on};
async function place(wa){if(busy)return;busy=true;
 const{d,e}=build(),m=$("msg");m.className="";
 if(e.length){busy=false;m.className="err";m.textContent="Please add: "+e.join(", ");return}
 lock(true);const f=fp(d);d.source=wa?"whatsapp":"web";
 const dup=!!SENT&&SENT.fp===f;
 d.id=dup?SENT.id:PEND&&PEND.fp===f?PEND.id:"AQ-"+rid();PEND={fp:f,id:d.id};
 if(wa&&CFG.whatsapp)window.open("https://wa.me/"+AQ.wa(CFG.whatsapp)+"?text="+encodeURIComponent(msg(d)),"_blank");
 if(dup){m.textContent="This request is already placed. Change the details if you want to send another one.";done(d);lock(false);return}
 m.textContent="Sending your request…";
 try{const id=await AQ.create(d);if(typeof id==="string"&&id)d.id=id;SENT={fp:f,id:d.id};PEND=null;
  try{localStorage.setItem("aq_me",JSON.stringify({n:d.name,p:d.phone,a:d.area,s:d.addr,u:d.unit}))}catch(x){}
  m.textContent="";done(d)}
 catch(x){m.className="err";m.textContent="We couldn’t send that. Please try again"+(CFG.whatsapp?" or use WhatsApp.":".")}
 lock(false)}
$("bf").onsubmit=e=>{e.preventDefault();place(false)};$("waBtn").onclick=()=>place(true);
$("bf").addEventListener("input",()=>{if(!busy&&$("msg").textContent.startsWith("This request"))$("msg").textContent=""});
function done(d){$("ok_id").textContent=d.id;$("ok_when").textContent=d.date+", "+d.slot;
 const w=$("ok_wa");if(CFG.whatsapp){w.hidden=false;w.href="https://wa.me/"+AQ.wa(CFG.whatsapp)+"?text="+encodeURIComponent(msg(d))}else w.hidden=true;
 $("t_id").value=d.id;$("t_ph").value=d.phone;
 const B=$("okb");B.innerHTML="";for(let i=0;i<22;i++){const b=document.createElement("i"),z=6+Math.random()*16;b.style.cssText=`width:${z}px;height:${z}px;left:${Math.random()*100}%;animation-delay:${Math.random()*.6}s;animation-duration:${1.4+Math.random()*1.4}s`;B.appendChild(b)}
 $("ok").classList.add("on")}
$("ok_x").onclick=()=>$("ok").classList.remove("on");
$("ok_t").onclick=()=>{$("ok").classList.remove("on");$("track").scrollIntoView();$("tq").requestSubmit()};
/* ---- tracking lookup ---- */
$("tq").onsubmit=async e=>{e.preventDefault();$("tm").textContent="Looking up your order…";
 try{const r=await AQ.track($("t_id").value.trim().toUpperCase(),$("t_ph").value.trim()),k=ST.indexOf(r.status);if(k<0)throw 0;LIVE=r.id;c=k;tl();$("tm").textContent+=" · pickup "+r.date+", "+r.slot}
 catch(x){$("tm").textContent="We couldn’t find that order. Check the order number and phone."}};
/* ---- apply settings ---- */
function brand(s){const n=(s.name||"Aquaform").trim();document.querySelectorAll("[data-brand]").forEach(e=>e.textContent=n);
 const t=(s.tagline||"").trim(),hd=$("h1");
 if(t&&hd.textContent.trim().replace(/\s+/g," ")!==t){hd.textContent="";const red=matchMedia("(prefers-reduced-motion: reduce)").matches;t.split(" ").forEach((w,i)=>{const o=document.createElement("span"),x=document.createElement("span");o.className=red?"":"h1w";x.textContent=w;if(!red)x.style.animationDelay=(.1+i*.07)+"s";o.appendChild(x);hd.appendChild(o);hd.appendChild(document.createTextNode(" "))})}
 if(s.intro)$("intro").textContent=s.intro;document.title=n+" · "+(t||"Laundry & Dry Cleaning")}
function apply(s,keep){CFG=s;brand(s);if(!keep||JSON.stringify(s.prices)!==JSON.stringify(P)){P=s.prices;Q=P.map(()=>0);act={}}
 $("f_area").innerHTML=s.areas.map(a=>`<option${a===me.a?" selected":""}>${a}</option>`).join("");
 if(!s.slots.includes(PK.slot))PK.slot=s.slots[0]||"";
 const n=AQ.wa(s.whatsapp);$("fab").hidden=!n;$("waBtn").hidden=!n;$("fwa").hidden=!n;
 if(n){const u="https://wa.me/"+n+"?text="+encodeURIComponent("Hello "+(s.name||"Aquaform")+", I’d like to schedule a pickup.");$("fab").href=u;$("fwa").href=u}
 chips();draw()}
$("f_name").value=me.n||"";$("f_phone").value=me.p||"";$("f_addr").value=me.s||"";$("f_unit").value=me.u||"";
apply(AQ_CONFIG);AQ.settings().then(s=>apply(s,true));
/* ---- extra motion ---- */
const mq=$("mq");mq.innerHTML=mq.innerHTML+mq.innerHTML;
const pg=$("prog");addEventListener("scroll",()=>{pg.style.transform=`scaleX(${scrollY/(document.documentElement.scrollHeight-innerHeight||1)})`},{passive:true});
document.addEventListener("pointermove",e=>{const g=e.target.closest&&e.target.closest(".glass");if(g){const r=g.getBoundingClientRect();g.style.setProperty("--mx",e.clientX-r.left+"px");g.style.setProperty("--my",e.clientY-r.top+"px")}},{passive:true});
})();
