import type {SupabaseClient} from '@supabase/supabase-js';
const key='kp-guest-upload-tokens';
const memory=new Set<string>();
let running:Promise<number>|null=null;
function tokens():string[]{try{const v=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(v))for(const t of v)if(typeof t==='string'&&/^[a-f0-9-]{72}$/.test(t))memory.add(t)}catch{}return [...memory].slice(-20)}
export function rememberGuestUpload(token:string):boolean{
 tokens();memory.add(token);try{localStorage.setItem(key,JSON.stringify([...memory].slice(-20)));return true}catch{return false}
}
export function claimGuestUploads(db:SupabaseClient):Promise<number>{
 if(running)return running;
 running=(async()=>{let claimed=0;for(const token of tokens()){
  const result=await db.rpc('claim_guest_upload',{claim_token:token});
  if(result.error)continue;
  if(result.data)claimed++;
  memory.delete(token);
  try{localStorage.setItem(key,JSON.stringify([...memory]))}catch{}
 }return claimed})().finally(()=>{running=null});
 return running;
}
