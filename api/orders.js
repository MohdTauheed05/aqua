const crypto=require("crypto");
const {cfgOk,sb,authed}=require("./_lib");
const s=(v,n)=>String(v??"").slice(0,n);
module.exports=async(req,res)=>{
 if(!cfgOk())return res.status(503).json({error:"not_configured"});
 res.setHeader("Cache-Control","no-store");
 try{
  const q=req.query||{};
  if(req.method==="POST"){
   const b=req.body||{};
   const lines=(Array.isArray(b.lines)?b.lines:[]).slice(0,40).map(l=>({item:s(l.item,60),svc:s(l.svc,40),qty:Math.min(99,Math.max(0,+l.qty|0)),unit:Math.max(0,+l.unit||0)}));
   const d={name:s(b.name,80),phone:s(b.phone,30),area:s(b.area,80),addr:s(b.addr,200),unit:s(b.unit,60),date:s(b.date,12),slot:s(b.slot,30),notes:s(b.notes,500),
    map:/^https:\/\/www\.google\.com\/maps\?q=[-\d.,]+$/.test(b.map||"")?b.map:"",lines,express:!!b.express,tbc:!!b.tbc,estimate:Math.max(0,+b.estimate||0),source:b.source==="whatsapp"?"whatsapp":"web"};
   if(!d.name||d.phone.replace(/\D/g,"").length<7||!d.addr)return res.status(400).json({error:"invalid"});
   const id=/^AQ-[A-Z0-9]{6}$/.test(b.id||"")?b.id:"AQ-"+crypto.randomBytes(4).toString("hex").slice(0,6).toUpperCase();
   await sb("orders",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({id,data:d})});
   return res.json({ok:true,id});
  }
  if(req.method==="GET"&&q.id){ /* public tracking: needs order no. + phone */
   const r=await sb("orders?id=eq."+encodeURIComponent(q.id)+"&select=id,status,data");
   const o=r&&r[0],last=x=>String(x||"").replace(/\D/g,"").slice(-7);
   if(!o||last(o.data.phone)!==last(q.phone)||last(q.phone).length<7)return res.status(404).json({error:"not_found"});
   return res.json({order:{id:o.id,status:o.status,date:o.data.date,slot:o.data.slot}});
  }
  if(!authed(req))return res.status(401).json({error:"auth"});
  if(req.method==="GET"){return res.json({orders:await sb("orders?select=*&order=created_at.desc&limit=1000")})}
  if(!q.id)return res.status(400).json({error:"id"});
  const id=encodeURIComponent(q.id);
  if(req.method==="PATCH"){
   const r=await sb("orders?id=eq."+id+"&select=data,status"),o=r&&r[0];if(!o)return res.status(404).json({error:"not_found"});
   const b=req.body||{},body={};
   if(b.status)body.status=s(b.status,40);
   if("adminNote" in b)body.data={...o.data,adminNote:s(b.adminNote,1000)};
   await sb("orders?id=eq."+id,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify(body)});
   return res.json({ok:true});
  }
  if(req.method==="DELETE"){await sb("orders?id=eq."+id,{method:"DELETE",headers:{Prefer:"return=minimal"}});return res.json({ok:true})}
  res.status(405).json({error:"method"});
 }catch(e){res.status(500).json({error:"server"})}
};
