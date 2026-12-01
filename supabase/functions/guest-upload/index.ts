import {createClient} from 'npm:@supabase/supabase-js@2.119.2';
const allowed=new Set(['https://midavate.com','https://www.midavate.com','http://localhost:3000']);
const hex=(bytes:ArrayBuffer)=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const hash=async(value:string)=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)));
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get('origin')||'';
 const headers:Record<string,string>={'Content-Type':'application/json','Access-Control-Allow-Origin':allowed.has(origin)?origin:'https://midavate.com','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, GET, OPTIONS','Vary':'Origin'};
 const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers});
 if(origin&&!allowed.has(origin))return reply({error:'Diese Website ist nicht freigegeben.'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method==='GET')return reply({ok:true,guest_uploads:true});
 if(req.method!=='POST')return reply({error:'Methode nicht erlaubt.'},405);
 let path='';let admin:ReturnType<typeof createClient>|null=null;
 try{
  const publicKeys=Object.values(JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS')||'{}'));
  const legacy=Deno.env.get('SUPABASE_ANON_KEY');if(legacy)publicKeys.push(legacy);
  if(!publicKeys.includes(req.headers.get('apikey')||''))return reply({error:'Ungültiger API-Zugriff.'},401);
  const keys=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')||'{}');
  const secret=keys.default||Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const url=Deno.env.get('SUPABASE_URL');
  if(!secret||!url)return reply({error:'Upload gerade nicht erreichbar.'},503);
  admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const contentType=req.headers.get('content-type')||'';
  if(!contentType.startsWith('multipart/form-data'))return reply({error:'Bitte das Uploadformular verwenden.'},400);
  const limit=11*1024*1024;
  if(Number(req.headers.get('content-length')||0)>limit)return reply({error:'Maximal 10 MB pro Datei.'},413);
  const reader=req.body?.getReader();if(!reader)return reply({error:'Formular fehlt.'},400);
  const chunks:Uint8Array[]=[];let total=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>limit){await reader.cancel();return reply({error:'Maximal 10 MB pro Datei.'},413)}chunks.push(value)}}finally{reader.releaseLock()}
  const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength}
  const form=await new Response(bytes,{headers:{'Content-Type':contentType}}).formData();
  const field=(name:string)=>{const v=form.get(name);return typeof v==='string'?v.trim():''};
  const title=field('title'),subject=field('subject'),topic=field('topic'),rights=field('rights'),content=field('content');
  const grade=Number(field('grade')),semester=Number(field('semester')),material=field('material_type');
  const token=field('claim_token');
  if(!/^[a-f0-9-]{72}$/.test(token)||!title||title.length>140||!subject||subject.length>80||!topic||topic.length>140||rights.length<20||rights.length>4000||content.length>50000||!Number.isInteger(grade)||grade<5||grade>13||![1,2].includes(semester)||!['Schulaufgabe','Kurzarbeit','Ex'].includes(material)||field('consent')!=='on'){
   return reply({error:'Bitte alle Felder und die Bestätigung prüfen.'},400);
  }
  const candidate=form.get('file'),file=candidate instanceof File&&candidate.size>0?candidate:null;
  if(!file&&!content)return reply({error:'Bitte PDF, TXT oder Aufgabentext hinzufügen.'},400);
  let ext='';let mime='';
  if(file){
   if(file.size>10*1024*1024)return reply({error:'Maximal 10 MB pro Datei.'},413);
   if(/\.pdf$/i.test(file.name)){ext='pdf';mime='application/pdf';if(new TextDecoder().decode(await file.slice(0,5).arrayBuffer())!=='%PDF-')return reply({error:'Die Datei ist keine gültige PDF.'},400)}
   else if(/\.txt$/i.test(file.name)){ext='txt';mime='text/plain';new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())}
   else return reply({error:'Nur PDF oder TXT erlaubt.'},400);
  }
  const ip=(req.headers.get('cf-connecting-ip')||req.headers.get('x-real-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown').trim();
  const day=new Date().toISOString().slice(0,10);
  const scope=await hash(secret+':guest-quota:'+day+':'+ip);
  const quota=await admin.rpc('consume_guest_upload_quota',{ip_hash:scope});
  if(quota.error)throw quota.error;
  if(!quota.data)return reply({error:'Das Gast-Uploadlimit ist erreicht. Bitte melde dich an oder versuche es morgen erneut.'},429);
  const id=crypto.randomUUID();
  if(file){path='guest/'+id+'.'+ext;const result=await admin.storage.from('exams').upload(path,file,{contentType:mime,upsert:false});if(result.error)throw result.error}
  const result=await admin.rpc('insert_guest_document',{payload:{id,title,grade,semester,subject,topic,has_solution:field('solution')==='on',format:ext==='pdf'?'PDF':'Text',content:content||null,file_path:path||null,rights_note:rights,material_type:material},claim_hash:await hash(token)});
  if(result.error)throw result.error;
  return reply({id,submitted:true},201);
 }catch{
  if(path&&admin)await admin.storage.from('exams').remove([path]);
  return reply({error:'Die Einreichung konnte nicht gespeichert werden. Bitte prüfe die Datei und versuche es erneut.'},500);
 }
});
