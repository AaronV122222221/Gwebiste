'use client';
import {useState} from 'react';
import {supabase as db} from '../../lib/supabase';

export default function Inquiry(){
 const [busy,setBusy]=useState(false),[result,setResult]=useState(''),[error,setError]=useState('');
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(!db||busy)return;
  const data=new FormData(event.currentTarget);
  setError('');setBusy(true);
  try{
   const r=await db.rpc('send_site_inquiry',{reply_address:data.get('address'),body:data.get('message')});
   if(r.error||!r.data)throw Error();
   setResult(String(r.data));
  }catch{setError('Die Nachricht konnte nicht gesendet werden. Bitte nutze die E-Mail-Adresse oben.')}
  finally{setBusy(false)}
 }
 return <details className="inquiry"><summary>Kontaktformular öffnen</summary>
 {result?<p role="status">Nachricht eingegangen. Deine Vorgangsnummer ist {result}. Wir antworten per E-Mail.</p>:
 <form className="account-form" onSubmit={submit}>
 <label>Deine E-Mail für die Antwort<input name="address" type="email" autoComplete="email" maxLength={254} required/></label>
 <label>Nachricht<textarea name="message" rows={4} minLength={5} maxLength={1500} required/></label>
 <small>Bitte keine vertraulichen Angaben. <a href="/datenschutz#meldungen">Datenschutz</a></small>
 {error&&<p role="alert">{error}</p>}
 <button type="submit" className="primary" disabled={!db||busy}>{busy?'Wird gesendet …':'Nachricht senden'}</button>
 </form>}</details>
}
