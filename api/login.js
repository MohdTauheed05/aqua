const {cfgOk,mint,safeEq}=require("./_lib");
module.exports=async(req,res)=>{
 if(!cfgOk())return res.status(503).json({error:"not_configured"});
 if(req.method!=="POST")return res.status(405).json({error:"method"});
 const pw=(req.body||{}).password||"";
 if(!safeEq(pw,process.env.ADMIN_PASSWORD)){await new Promise(r=>setTimeout(r,800));return res.status(401).json({error:"Wrong password"})}
 res.json({token:mint()});
};
