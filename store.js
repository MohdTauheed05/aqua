/* Shared data layer: talks to /api (Supabase) when configured, otherwise falls back to this browser's storage. */
(function(){
const D=window.AQ_CONFIG,L=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},S=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const flat=r=>({...r.data,id:r.id,created_at:r.created_at,status:r.status});
const AQ=window.AQ={mode:"local",token:sessionStorage.getItem("aq_t")||"",
STAGES:["Pickup Requested","Pickup Confirmed","Clothes Collected","Received at Facility","Sorting & Inspection","Washing","Drying","Ironing","Quality Check","Ready for Delivery","Out for Delivery","Delivered"],
wa(p){p=String(p||"").replace(/\D/g,"").replace(/^00/,"");return p.startsWith("0")?"971"+p.slice(1):p},
async api(path,method="GET",body){const r=await fetch("/api/"+path,{method,headers:{"content-type":"application/json",...(AQ.token&&AQ.token!=="local"?{authorization:"Bearer "+AQ.token}:{})},body:body?JSON.stringify(body):undefined});let j={};try{j=await r.json()}catch(e){}if(!r.ok){const e=new Error(j.error||"http "+r.status);e.code=j.error;e.status=r.status;throw e}return j},
async settings(){try{const s=await AQ.api("settings");AQ.mode="live";return{...D,...s}}catch(e){AQ.mode="local";return{...D,...(L("aq_settings")||{})}}},
async saveSettings(s){if(AQ.mode==="live")await AQ.api("settings","POST",s);else S("aq_settings",s)},
async login(pw){if(AQ.mode==="live"){const r=await AQ.api("login","POST",{password:pw});AQ.token=r.token}else{if(pw!==(L("aq_pw")||"admin123")){const e=new Error("Wrong password");throw e}AQ.token="local"}sessionStorage.setItem("aq_t",AQ.token)},
logout(){AQ.token="";sessionStorage.removeItem("aq_t")},
async orders(){if(AQ.mode==="live")return(await AQ.api("orders")).orders.map(flat);return L("aq_orders")||[]},
async create(o){if(AQ.mode==="live"){try{await AQ.api("orders","POST",o);return}catch(e){if(e.status&&e.status<500&&e.status!==404)throw e}}
 const a=L("aq_orders")||[];a.unshift({...o,created_at:new Date().toISOString(),status:AQ.STAGES[0]});S("aq_orders",a)},
async update(id,patch){if(AQ.mode==="live")return AQ.api("orders?id="+encodeURIComponent(id),"PATCH",patch);const a=L("aq_orders")||[];const o=a.find(x=>x.id===id);if(o)Object.assign(o,patch);S("aq_orders",a)},
async remove(id){if(AQ.mode==="live")return AQ.api("orders?id="+encodeURIComponent(id),"DELETE");S("aq_orders",(L("aq_orders")||[]).filter(x=>x.id!==id))},
async track(id,phone){if(AQ.mode==="live")return(await AQ.api("orders?id="+encodeURIComponent(id)+"&phone="+encodeURIComponent(phone))).order;
 const o=(L("aq_orders")||[]).find(x=>x.id===id&&String(x.phone).replace(/\D/g,"").slice(-7)===String(phone).replace(/\D/g,"").slice(-7));if(!o)throw new Error("nf");return{id:o.id,status:o.status,date:o.date,slot:o.slot}}
};})();
