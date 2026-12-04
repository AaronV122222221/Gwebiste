import {createClient} from 'npm:@supabase/supabase-js@2.119.2';
const allowedOrigins = new Set(['https://midavate.com', 'https://altklausuro.de']);
const corsHeaders = {'Vary':'Origin','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
Deno.serve(async(req:Request)=>{
 const origin = req.headers.get('Origin');
 const cors = origin && allowedOrigins.has(origin)
  ? {...corsHeaders, 'Access-Control-Allow-Origin': origin}
  : corsHeaders;
 const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json'}});
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='POST')return reply({error:'Methode nicht erlaubt.'},405);
 const token=req.headers.get('Authorization')?.replace(/^Bearer\s+/i,'');
 if(!token)return reply({error:'Bitte anmelden.'},401);
 const keys=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')||'{}');
 const admin=createClient(Deno.env.get('SUPABASE_URL')!,keys.default||Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error}=await admin.auth.getUser(token);
 if(error||!user)return reply({error:'Bitte erneut anmelden.'},401);
 let body;try{body=await req.json()}catch{return reply({error:'Ungültige Anfrage.'},400)}
 if(!user.email||body.confirmation!==user.email)return reply({error:'Bestätigung stimmt nicht überein.'},400);
 try{
  // Claimed guest files retain their private guest path and also belong to this user.
  for(let offset=0;;offset+=100){
   const docs=await admin.from('documents').select('id,file_path').eq('owner_id',user.id).like('file_path','guest/%').order('id').range(offset,offset+99);
   if(docs.error)throw docs.error;
   const paths=(docs.data||[]).map(d=>d.file_path).filter((p):p is string=>typeof p==='string'&&/^guest\/[a-f0-9-]{36}\.(pdf|txt)$/.test(p));
   if(paths.length){const removed=await admin.storage.from('exams').remove(paths);if(removed.error)throw removed.error}
   if((docs.data?.length||0)<100)break;
  }
  for(const bucket of ['avatars','exams','upload-permissions']){
   for(;;){const list=await admin.storage.from(bucket).list(user.id,{limit:100});if(list.error)throw list.error;if(!list.data?.length)break;const paths=list.data.map(f=>user.id+'/'+f.name);const removed=await admin.storage.from(bucket).remove(paths);if(removed.error)throw removed.error}
  }
  const signed=await admin.auth.admin.signOut(token,'global');if(signed.error)throw signed.error;
  const removed=await admin.auth.admin.deleteUser(user.id);if(removed.error)throw removed.error;
  return reply({success:true});
 }catch{return reply({error:'Löschen konnte nicht abgeschlossen werden. Bitte erneut versuchen oder den Betreiber kontaktieren.'},500)}
});
