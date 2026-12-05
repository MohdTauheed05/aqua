const {cfgOk,sb,authed}=require("./_lib");
const s=(v,n)=>String(v??"").slice(0,n);
module.exports=async(req,res)=>{
 if(!cfgOk())return res.status(503).json({error:"not_configured"});
 try{
  if(req.method==="GET"){const r=await sb("settings?key=eq.main&select=value");res.setHeader("Cache-Control","no-store");return res.json((r&&r[0]&&r[0].value)||{})}
  if(req.method==="POST"){
   if(!authed(req))return res.status(401).json({error:"auth"});
   const b=req.body||{},v={};
   v.name=s(b.name,80);v.whatsapp=s(b.whatsapp,20).replace(/\D/g,"");
   v.areas=(b.areas||[]).slice(0,60).map(x=>s(x,80)).filter(Boolean);
   v.slots=(b.slots||[]).slice(0,12).map(x=>s(x,30)).filter(Boolean);
   v.prices=(b.prices||[]).slice(0,200).map(p=>[s(p[0],60),s(p[1],40),+p[2]||0,+p[3]||0,+p[4]||24,+p[5]||24]).filter(p=>p[0]&&p[1]);
   await sb("settings",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({key:"main",value:v})});
   return res.json({ok:true});
  }
  res.status(405).json({error:"method"});
 }catch(e){res.status(500).json({error:"server"})}
};
