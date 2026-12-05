const crypto=require("crypto");
const U=()=>process.env.SUPABASE_URL,K=()=>process.env.SUPABASE_SERVICE_KEY;
exports.cfgOk=()=>!!(U()&&K()&&process.env.ADMIN_PASSWORD);
exports.sb=async(path,opt={})=>{const r=await fetch(U().replace(/\/$/,"")+"/rest/v1/"+path,{...opt,headers:{apikey:K(),authorization:"Bearer "+K(),"content-type":"application/json",...(opt.headers||{})}});const t=await r.text();if(!r.ok)throw new Error(t||r.status);return t?JSON.parse(t):null};
const sec=()=>process.env.SESSION_SECRET||process.env.ADMIN_PASSWORD;
const sign=p=>crypto.createHmac("sha256",sec()).update(p).digest("hex");
exports.mint=()=>{const e=Date.now()+12*3600e3;return e+"."+sign(""+e)};
exports.authed=req=>{const t=(req.headers.authorization||"").slice(7),[e,s]=t.split(".");if(!e||!s||+e<Date.now())return false;const a=Buffer.from(sign(e)),b=Buffer.from(s);return a.length===b.length&&crypto.timingSafeEqual(a,b)};
exports.safeEq=(a,b)=>crypto.timingSafeEqual(crypto.createHash("sha256").update(""+a).digest(),crypto.createHash("sha256").update(""+b).digest());
