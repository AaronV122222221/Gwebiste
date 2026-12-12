'use client';
import {useState,useEffect} from 'react';
import {supabase as db} from '../../../lib/supabase';

type Inquiry={id:string;email:string;message:string;date:string};
export function replyTo(email:string,subject:string){
 return 'mailto:'+encodeURIComponent(email).replace('%40','@')+'?subject='+encodeURIComponent(subject);
}
export default function Inquiries(){
 const [rows,setRows]=useState<Inquiry[]>([]),[error,setError]=useState(false);
 useEffect(()=>{void db?.rpc('open_site_inquiries').then(r=>{setError(Boolean(r.error));setRows(r.data||[])})},[]);
 async function close(id:string){
  if(!db||!window.confirm('Ist die Anfrage beantwortet? Text und Adresse werden aus dem Formularpostfach entfernt.'))return;
  const result=await db.rpc('close_site_inquiry',{ticket:id});
  if(result.error)setError(true);else setRows(current=>current.filter(item=>item.id!==id));
 }
 return <details className="moderation-reports"><summary>Kontaktanfragen ({rows.length})</summary>
 {error&&<p role="alert">Anfragen konnten nicht verarbeitet werden. Bitte neu laden.</p>}
 {rows.map(item=><article key={item.id}>
 <p>{new Date(item.date).toLocaleString('de-DE')} · {item.id}</p>
 <p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{item.message}</p>
 <p><a href={replyTo(item.email,'Altklausuro · Anfrage '+item.id)}>Antwort an {item.email}</a></p>
 <button className="secondary" onClick={()=>void close(item.id)}>Nach Antwort abschließen</button>
 </article>)}</details>
}
