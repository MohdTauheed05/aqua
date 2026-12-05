/* Shared data layer: talks to /api (Supabase) when configured, otherwise falls back to this browser's storage. */
(function(){
const D=window.AQ_CONFIG,L=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},S=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const flat=r=>({...r.data,id:r.id,created_at:r.created_at,status:r.status});
const AQ=window.AQ={mode:"local",token:sessionStorage.getItem("aq_t")||"",
STAGES:["Pickup Requested","Pickup Confirmed","Clothes Collected","Received at Facility","Sorting & Inspection","Washing","Drying","Ironing","Quality Check","Ready for Delivery","Out for Delivery","Delivered"],
wa(p){p=String(p||"").replace(/\D/g,"").replace(/^00/,"");return p.startsWith("0")?"971"+p.slice(1):p},
async rpc(fn,args){const r=await fetch(D.supabaseUrl+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:D.supabaseKey,"content-type":"application/json"},body:JSON.stringify(args||{})});let j=null;try{j=await r.json()}catch(e){}if(!r.ok){const m=(j&&j.message)||"http "+r.status,e=new Error(m);e.code=m;e.status=m==="auth"?401:m==="locked"?429:r.status;throw e}return j},
async settings(){try{const s=await AQ.rpc("aq_get_settings");AQ.mode="live";return{...D,...(s||{})}}catch(e){AQ.mode="local";return{...D,...(L("aq_settings")||{})}}},
async saveSettings(s){if(AQ.mode==="live")await AQ.rpc("aq_admin_save_settings",{pw:AQ.token,s});else S("aq_settings",s)},
async login(pw){if(AQ.mode==="live"){try{await AQ.rpc("aq_admin_login",{pw})}catch(x){throw new Error(x.code==="locked"?"Too many attempts. Please wait 10 minutes.":x.code==="auth"?"Wrong password":x.message)}AQ.token=pw}else{if(pw!==(L("aq_pw")||"admin123")){const e=new Error("Wrong password");throw e}AQ.token="local"}sessionStorage.setItem("aq_t",AQ.token)},
logout(){AQ.token="";sessionStorage.removeItem("aq_t")},
async orders(){if(AQ.mode==="live")return((await AQ.rpc("aq_admin_orders",{pw:AQ.token}))||[]).map(flat);return L("aq_orders")||[]},
async create(o){if(AQ.mode==="live"){try{await AQ.rpc("aq_create_order",{o});return}catch(e){if(e.status&&e.status<500&&e.status!==404)throw e}}
 const a=L("aq_orders")||[];a.unshift({...o,created_at:new Date().toISOString(),status:AQ.STAGES[0]});S("aq_orders",a)},
async update(id,patch){if(AQ.mode==="live")return AQ.rpc("aq_admin_update",{pw:AQ.token,p_id:id,p_status:patch.status??null,p_note:"adminNote" in patch?patch.adminNote:null});const a=L("aq_orders")||[];const o=a.find(x=>x.id===id);if(o)Object.assign(o,patch);S("aq_orders",a)},
async remove(id){if(AQ.mode==="live")return AQ.rpc("aq_admin_delete",{pw:AQ.token,p_id:id});S("aq_orders",(L("aq_orders")||[]).filter(x=>x.id!==id))},
async track(id,phone){if(AQ.mode==="live")return AQ.rpc("aq_track",{p_id:id,p_phone:phone});
 const o=(L("aq_orders")||[]).find(x=>x.id===id&&String(x.phone).replace(/\D/g,"").slice(-7)===String(phone).replace(/\D/g,"").slice(-7));if(!o)throw new Error("nf");return{id:o.id,status:o.status,date:o.date,slot:o.slot}}
};})();
