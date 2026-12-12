'use client';
import {useEffect,useState} from 'react';
import {supabase as db} from '../../lib/supabase';
import {uploadProblem} from '../../lib/upload-checks.mjs';
import {contact} from '../provider';
import SiteHeader from '../site-header';
import AuthPanel from '../auth-panel';
import {LegalContent} from '../legal-content';
import {claimGuestUploads} from '../../lib/guest-uploads';
// @ts-ignore shared pure module
import {safeAuthPath} from '../../lib/auth-path.mjs';
import {BookOpen,Search,Upload,FileText,Check,ShieldCheck,Layers,SlidersHorizontal,X,Plus,LogOut,Bookmark,CheckCircle2,CalendarDays,ArrowUpRight,Heart,Star} from 'lucide-react';
// @ts-ignore shared pure module
import {subjects,filterDocuments,sortDocuments} from '../../lib/catalog.mjs';


type Doc={like_count?:number;is_sample?:boolean;sample_url?:string;id:string;title:string;subject:string;grade:number;semester:number;topic:string;has_solution:boolean;format:string;material_type?:string;created_at?:string;text?:string;status?:string;file_path?:string;content?:string;rights_note?:string;owner_id?:string};
function samplePdfPath(document?: Doc | null) {
 const path = document?.is_sample && document.sample_url?.match(/^https:\/\/(?:midavate\.com|altklausuro\.de)(\/muster\/[a-zA-Z0-9_-]+\.pdf)$/)?.[1];
 return path || '';
}

export default function Archive({savedOnly=false, documentId}:{savedOnly?:boolean;documentId?:string}){
 const [catalogState,setCatalogState]=useState<'loading'|'ready'|'error'>('loading');
 const [receipt,setReceipt]=useState('');
 const [reportId,setReportId]=useState('');
 const [reportInput,setReportInput]=useState<string|null>(null);
 const [reportStatus,setReportStatus]=useState('');
 const [feedback,setFeedback]=useState<{liked:boolean;rating:number;likes:number;count:number;average:number|null}>({liked:false,rating:0,likes:0,count:0,average:null}),[hoverRating,setHoverRating]=useState(0);
 const [previewUrl,setPreviewUrl]=useState(''),[materialType,setMaterialType]=useState(''),[sort,setSort]=useState('newest'),[docs,setDocs]=useState<Doc[]>([]),[query,setQuery]=useState(''),[grade,setGrade]=useState(''),[semester,setSemester]=useState(''),[subject,setSubject]=useState(''),[solutions,setSolutions]=useState(false),[modal,setModal]=useState(''),[active,setActive]=useState<Doc|null>(null),[user,setUser]=useState<any>(null),[credits,setCredits]=useState(0),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[mine,setMine]=useState<Doc[]>([]),[saved,setSaved]=useState<string[]>([]),[onlySaved,setOnlySaved]=useState(savedOnly),[signup,setSignup]=useState(false),[unlocks,setUnlocks]=useState<string[]>([]);
 async function refresh(){if(!db){setCatalogState('error');return;} const [catalog,likeTotals]=await Promise.all([db.rpc('list_catalog'),db.rpc('catalog_likes')]);const {data,error}=catalog;if(error){setCatalogState('error');setNotice('Archiv konnte nicht geladen werden: '+error.message);}else{setCatalogState('ready');const counts=new Map<string,number>((likeTotals.data||[]).map((v:any):[string,number]=>[v.document_id,Number(v.like_count)]));setDocs((data||[]).map((d:Doc)=>({...d,like_count:counts.get(d.id)||0})));if(likeTotals.error)setNotice('Like-Zahlen konnten gerade nicht geladen werden.');}const {data:{user:u}}=await db.auth.getUser();setUser(u);if(u){await claimGuestUploads(db);const {data:knownUnlocks}=await db.from('unlocks').select('document_id').eq('user_id',u.id);setUnlocks((knownUnlocks||[]).map((v:any)=>v.document_id));const target=sessionStorage.getItem('kp-auth-return');if(target){sessionStorage.removeItem('kp-auth-return');window.location.replace(safeAuthPath(target));return;}const {data:cloudSaved,error:savedError}=await db.from('saved_documents').select('document_id').eq('user_id',u.id);if(!savedError)setSaved((cloudSaved||[]).map((s:any)=>s.document_id));const {data:p}=await db.from('profiles').select('credits').eq('id',u.id).single();setCredits(p?.credits||0);const {data:m}=await db.rpc('my_submissions');setMine(m||[]);}else{setUnlocks([]);setCredits(0);setMine([]);}}
 useEffect(()=>{const requested=new URLSearchParams(window.location.search);if(requested.has('q'))setQuery(requested.get('q')||'');if(requested.has('fach'))setSubject(requested.get('fach')||'');if(requested.has('upload'))setModal('upload');else if(requested.has('manage')){window.location.replace('/konto/moderation');return;}else if(requested.has('login'))setModal('auth');else if(requested.has('legal')){const legal=requested.get('legal');if(legal==='privacy')window.location.replace('/datenschutz');else if(legal==='rights')window.location.replace('/uploadregeln');else if(legal==='report'){setReportId(requested.get('document')||'');setModal('report');}}refresh();const sub=db?.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY'){sessionStorage.setItem('kp-password-recovery','true');window.location.replace('/konto');return;}setTimeout(refresh,0)});try{setSaved(JSON.parse(localStorage.getItem('kp-saved')||'[]'))}catch{}return()=>sub?.data.subscription.unsubscribe()},[]);
 useEffect(()=>{if(notice){const t=setTimeout(()=>setNotice(''),6500);return()=>clearTimeout(t)}},[notice]);
 useEffect(()=>{if(!modal)return;const before=document.activeElement as HTMLElement|null;const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'){setModal('');return;}if(e.key!=='Tab')return;const dialog=document.querySelector('[role="dialog"]');const all=dialog?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled)');if(!all?.length)return;const first=all[0],last=all[all.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}};const old=document.body.style.overflow;document.body.style.overflow='hidden';document.addEventListener('keydown',onKey);return()=>{document.body.style.overflow=old;document.removeEventListener('keydown',onKey);before?.focus()}},[modal]);
 const filtered=sortDocuments(filterDocuments(onlySaved?docs.filter(d=>saved.includes(d.id)):docs,{query,grade,semester,subject,materialType,solutions}),sort);
 async function bookmark(id:string){const before=saved;const next=saved.includes(id)?saved.filter(s=>s!==id):[...saved,id];setSaved(next);if(db&&user){const result=saved.includes(id)?await db.from('saved_documents').delete().eq('user_id',user.id).eq('document_id',id):await db.from('saved_documents').insert({user_id:user.id,document_id:id});if(result.error){setSaved(before);setNotice('Speichern fehlgeschlagen. Bitte erneut versuchen.');}}else{try{localStorage.setItem('kp-saved',JSON.stringify(next))}catch{setNotice('Merkliste konnte nicht gespeichert werden.')}}}
 async function loadFeedback(d:Doc){if(!db||!user)return;setHoverRating(0);const [mine,summary]=await Promise.all([db.from('document_feedback').select('liked,rating').eq('user_id',user.id).eq('document_id',d.id).maybeSingle(),db.rpc('feedback_summary',{doc_id:d.id})]);const totals=summary.data?.[0];setFeedback({liked:!!mine.data?.liked,rating:mine.data?.rating||0,likes:Number(totals?.likes||0),count:Number(totals?.rating_count||0),average:totals?.rating_average==null?null:Number(totals.rating_average)});}
 async function saveFeedback(liked:boolean,rating:number){if(!db||!user||!active){if(documentId)window.location.assign('/anmelden?next='+encodeURIComponent('/archiv/'+documentId));else setModal('auth');return;}const before=feedback;setFeedback({...feedback,liked,rating,likes:feedback.likes+(liked===feedback.liked?0:liked?1:-1)});const {error}=await db.from('document_feedback').upsert({user_id:user.id,document_id:active.id,liked,rating:rating||null,updated_at:new Date().toISOString()},{onConflict:'user_id,document_id'});if(error){setFeedback(before);setNotice('Bewertung konnte nicht gespeichert werden: '+error.message);return;}await loadFeedback(active);await refresh();}
 async function open(d:Doc){setBusy(true);try{const sampleUrl=samplePdfPath(d);if(sampleUrl){setActive(d);setPreviewUrl(sampleUrl);setFeedback({liked:false,rating:0,likes:0,count:0,average:null});await loadFeedback(d);return;}if(!db){setNotice('Archiv derzeit nicht verfügbar.');return;}if(!user){window.location.assign('/anmelden?next='+encodeURIComponent('/archiv/'+d.id));return;}const {data,error}=await db.rpc('unlock_document',{doc_id:d.id});if(error)throw error;setActive({...d,text:data.content,file_path:data.file_path});setPreviewUrl('');if(data.file_path){const signed=await db.storage.from('exams').createSignedUrl(data.file_path,60);if(signed.error){setNotice('PDF konnte nicht geladen werden. Öffne die Datei erneut.');}else{setPreviewUrl(signed.data.signedUrl)}}setFeedback({liked:false,rating:0,likes:0,count:0,average:null});await loadFeedback(d);await refresh();window.dispatchEvent(new Event('profile-updated'));}catch(e:any){setNotice(e.message)}finally{setBusy(false)}}
 async function googleLogin(){if(!db)return;setBusy(true);const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin+'/archiv'}});if(error){setNotice(error.message);setBusy(false)}}
 async function auth(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!db){setNotice('Anmeldung wird nach Verbindung mit Supabase verfügbar. Bitte später erneut versuchen.');return;}setBusy(true);const f=new FormData(e.currentTarget);const args={email:String(f.get('email')),password:String(f.get('password'))};const {error}=signup?await db.auth.signUp({...args,options:{emailRedirectTo:window.location.origin+'/archiv'}}):await db.auth.signInWithPassword(args);setBusy(false);if(error)setNotice(error.message);else{setModal(!signup&&new URLSearchParams(window.location.search).has('upload')?'upload':'');setNotice(signup?'Konto angelegt. Bestätige gegebenenfalls die E-Mail zur Anmeldung.':'Du bist angemeldet.');refresh();}}
 async function upload(e:React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  if (!db || !user || busy) return;
  const form = new FormData(e.currentTarget);
  const pdf = form.get('file');
  const proof = form.get('proof');
  const extensions: Record<string,string> = {'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
  const proofExtension = proof instanceof File ? extensions[proof.type] : undefined;
  if (!(pdf instanceof File) || pdf.type !== 'application/pdf' || !pdf.size || pdf.size > 10485760) {
   setNotice('Wähle die bereinigte Klausur als PDF mit maximal 10 MB.');return;
  }
  if (!(proof instanceof File) || !proofExtension || !proof.size || proof.size > 10485760) {
   setNotice('Wähle die unterschriebene Freigabe als PDF, JPG, PNG oder WebP mit maximal 10 MB.');return;
  }
  setBusy(true);
  setNotice('');
  const id = crypto.randomUUID();
  const base = user.id + '/' + id;
  const pdfPath = base + '.pdf';
  const proofPath = base + '.' + proofExtension;
  try {
   const problem=await uploadProblem(pdf,proof);
   if(problem){setBusy(false);setNotice(problem);return;}
   const uploaded = await db.storage.from('exams').upload(pdfPath,pdf,{contentType:'application/pdf',upsert:false});
   if (uploaded.error) throw uploaded.error;
   const uploadedProof = await db.storage.from('upload-permissions').upload(proofPath,proof,{contentType:proof.type,upsert:false});
   if (uploadedProof.error) throw uploadedProof.error;
   const result = await db.rpc('submit_licensed_upload',{
    upload_id:id,upload_title:form.get('title'),upload_grade:Number(form.get('grade')),
    upload_semester:Number(form.get('semester')),upload_subject:form.get('subject'),upload_topic:form.get('topic'),
    upload_material_type:form.get('material_type'),upload_has_solution:form.has('solution'),
    permission_path:proofPath,permission_grantor:null,permission_grantor_role:null,
    permission_until:null,permission_confirmed:form.has('consent')
   });
   if (result.error) throw result.error;
  } catch (error) {
   await Promise.allSettled([db.storage.from('exams').remove([pdfPath]),db.storage.from('upload-permissions').remove([proofPath])]);
   setNotice(typeof error === 'object' && error && 'message' in error ? String(error.message) : 'Upload fehlgeschlagen.');
   setBusy(false);
   return;
  }
  setModal('');
  setNotice('Eingereicht. Nach Freigabe erhältst du 5 Credits.');
  setBusy(false);
  void refresh().catch(() => {});
 }
 async function fileOpen(d:Doc){const sampleUrl=samplePdfPath(d);if(sampleUrl){window.open(sampleUrl,'_blank','noopener,noreferrer');return;}if(!db||!d.file_path)return;const {data,error}=await db.storage.from('exams').createSignedUrl(d.file_path,60);if(error)setNotice(error.message);else window.open(data.signedUrl,'_blank','noopener,noreferrer');}
 async function report(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  if(!db||!selectedReport||busy)return;
  setBusy(true);
  setReportStatus('');
  try{
   const form=new FormData(e.currentTarget);
   const {data,error}=await db.rpc('submit_archive_notice',{
    doc_id:selectedReport.id,message:String(form.get('message')||'').trim(),
    sender_name:form.get('sender'),reply_address:form.get('email'),confirmed:form.has('correct')
   });
   if(error){setReportStatus(error.message);return;}
   setReceipt(String(data));
  }catch{setReportStatus('Meldung konnte nicht gesendet werden. Bitte erneut versuchen.');}
  finally{setBusy(false);}
 }
 async function loginLink(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(!db){setNotice('Supabase noch nicht verbunden.');return;}setBusy(true);const form=new FormData(e.currentTarget);const {error}=await db.auth.signInWithOtp({email:String(form.get('email')),options:{shouldCreateUser:false,emailRedirectTo:window.location.origin+'/archiv'}});setBusy(false);setNotice(error?error.message:'Falls ein Konto existiert, erhältst du einen Anmeldelink per E-Mail.');}
 const detail=docs.find(d=>d.id===documentId);
 const selectedReport=docs.find(d=>d.id===reportId);
 const reportSearch=reportInput??selectedReport?.title??'';
 const reportMatches=reportSearch.trim()?docs.filter(d=>d.title.toLocaleLowerCase('de').includes(reportSearch.trim().toLocaleLowerCase('de'))||reportSearch.trim().split(/[?#]/)[0].endsWith('/archiv/'+d.id)).slice(0,8):[];
 const documentHref=(d:Doc)=>'/archiv/'+encodeURIComponent(d.id);
 const reportHref=(d:Doc)=>'/archiv?legal=report&document='+encodeURIComponent(d.id);
 const samplePdf=samplePdfPath(detail);
 const openedDetail=active&&active.id===documentId?active:null;
 const detailPdf=samplePdf||(openedDetail?previewUrl:'');
 return <><SiteHeader/>
 {documentId&&<main className="archive-document">
  <a className="archive-document-back" href="/archiv">Zurück zum Archiv</a>
  {!detail?<p role="status">{catalogState==='loading'?'Dokument wird geladen …':catalogState==='error'?'Das Dokument konnte gerade nicht geladen werden.':'Dieses Dokument ist nicht verfügbar.'}</p>:<>
   <section className="archive-document-preview" aria-label="Dokumentvorschau">
    {detailPdf?<iframe title={'PDF-Vorschau: '+detail.title} src={detailPdf+'#toolbar=0'}/>
    :openedDetail?.text?<pre className="document-text">{openedDetail.text}</pre>
    :<div className="archive-document-locked"><FileText size={34} aria-hidden="true"/><h2>Dokument ansehen</h2>
      {openedDetail?.file_path?<button type="button" className="primary" onClick={()=>fileOpen(openedDetail)}>PDF öffnen</button>
       :!user?<><p>Für echte Altklausuren brauchst du ein Konto. Du startest mit 3 Credits.</p><a className="primary" href={'/anmelden?next='+encodeURIComponent(documentHref(detail))}>Anmelden</a></>
       :<button type="button" className="primary" disabled={busy} onClick={()=>open(detail)}>{busy?'Wird geöffnet …':unlocks.includes(detail.id)||mine.some(m=>m.id===detail.id)?'Dokument öffnen':'Ansehen · 1 Credit'}</button>}</div>}
   </section>
   <div className="archive-document-details">
    <div><p className="archive-document-kicker">{detail.is_sample?'Kostenloses Muster':detail.material_type||'Schulaufgabe'}</p><h1>{detail.title}</h1>{detail.topic&&<p>{detail.topic}</p>}
     {detail.is_sample&&<p className="sample-note">Beispieldokument zur Vorschau. Kostenlos ohne Credits.</p>}
     {detailPdf&&<a className="secondary small" href={detailPdf} target="_blank" rel="noopener noreferrer">PDF in neuem Tab öffnen</a>}
     <a className="archive-report-link" href={reportHref(detail)}>Inhalt melden</a>
    </div>
    <dl><div><dt>Fach</dt><dd>{detail.subject}</dd></div><div><dt>Jahrgang</dt><dd>{detail.grade>=12?'Q'+detail.grade:detail.grade+'. Klasse'}</dd></div><div><dt>Halbjahr</dt><dd>{detail.semester}.</dd></div><div><dt>Format</dt><dd>{detail.format}</dd></div><div><dt>Musterlösung</dt><dd>{detail.has_solution?'Enthalten':'Keine angegeben'}</dd></div>{detail.created_at&&<div><dt>Hochgeladen</dt><dd>{new Date(detail.created_at).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'})}</dd></div>}</dl>
   </div>
   {openedDetail&&<div className="feedback-panel"><button className="document-save" aria-pressed={saved.includes(openedDetail.id)} onClick={()=>bookmark(openedDetail.id)}><Bookmark size={19}/>{saved.includes(openedDetail.id)?'Gespeichert':'Speichern'}</button><button className={'heart-action'+(feedback.liked?' liked':'')} aria-pressed={feedback.liked} onClick={()=>saveFeedback(!feedback.liked,feedback.rating)}><Heart size={20}/><span>Gefällt mir</span><b>{feedback.likes}</b></button><div className="rating-action"><span>Bewerten</span><div className="rating-stars" role="group" aria-label="Klausur bewerten" onMouseLeave={()=>setHoverRating(0)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setHoverRating(0)}}>{[1,2,3,4,5].map(n=><button type="button" key={n} data-rating={n} aria-label={n+' von 5 Sternen'} aria-pressed={feedback.rating===n} onMouseEnter={()=>setHoverRating(n)} onFocus={()=>setHoverRating(n)} onClick={()=>saveFeedback(feedback.liked,n)} className={n<=(hoverRating||feedback.rating)?'selected':''}><Star size={21}/></button>)}</div><small>{feedback.count?feedback.average+' / 5 aus '+feedback.count+' Bewertungen':'Noch keine Bewertung'}</small></div></div>}
   {!openedDetail&&<button type="button" className="secondary small" aria-pressed={saved.includes(detail.id)} onClick={()=>bookmark(detail.id)}><Bookmark size={16}/>{saved.includes(detail.id)?'Gespeichert':'Merken'}</button>}
   {detail.is_sample&&!openedDetail&&user&&<button type="button" className="secondary small" disabled={busy} onClick={()=>open(detail)}>Bewertung anzeigen</button>}
  </>}
 </main>}
 {!documentId&&<main className="archive-page">
 <section id="archiv" className="archive"><div className="section-head"><h2>{savedOnly?'Gespeichert':'Archiv'}</h2><span>{filtered.length} {filtered.length===1?'Dokument':'Dokumente'}</span></div>
 
 <div className="archive-layout"><aside className="filter-sidebar"><div className="sidebar-head"><b>Filter</b><button onClick={()=>{setQuery('');setGrade('');setSemester('');setSubject('');setMaterialType('');setSolutions(false);setOnlySaved(savedOnly)}}>Zurücksetzen</button></div><div className="sidebar-group"><span className="sidebar-label">MATERIALART</span><div className="filter-options">{[['','Alle Arten'],['Kurzarbeit','Kurzarbeit'],['Ex','Ex / Stegreifaufgabe'],['Schulaufgabe','Klausur / Schulaufgabe']].map(([value,label])=><button type="button" className={materialType===value?'filter-option selected':'filter-option'} aria-pressed={materialType===value} onClick={()=>setMaterialType(value)} key={value}>{label}</button>)}</div></div><div className="sidebar-group"><span className="sidebar-label">JAHRGANGSSTUFE</span><div className="filter-options">{[['','Alle Jahrgangsstufen'],...Array.from({length:9},(_,i)=>{const n=i+5;return [String(n),n>=12?'Q'+n:n+'. Klasse']})].map(([value,label])=><button type="button" className={grade===value?'filter-option selected':'filter-option'} aria-pressed={grade===value} onClick={()=>setGrade(value)} key={value}>{label}</button>)}</div></div><div className="sidebar-group"><span className="sidebar-label">FACH</span><div className="filter-options">{[['','Alle Fächer'],...subjects.map((s:string)=>[s,s])].map(([value,label])=><button type="button" className={subject===value?'filter-option selected':'filter-option'} aria-pressed={subject===value} onClick={()=>setSubject(value)} key={value}>{label}</button>)}</div></div><div className="sidebar-group"><span className="sidebar-label">HALBJAHR</span><div className="filter-options">{[['','Beide Halbjahre'],['1','1. Halbjahr'],['2','2. Halbjahr']].map(([value,label])=><button type="button" className={semester===value?'filter-option selected':'filter-option'} aria-pressed={semester===value} onClick={()=>setSemester(value)} key={value}>{label}</button>)}</div></div><div className="sidebar-group"><button type="button" className={solutions?'filter-option selected':'filter-option'} aria-pressed={solutions} onClick={()=>setSolutions(!solutions)}>Mit Lösung</button></div></aside>
 <div className="archive-main"><div className="archive-search"><Search size={20}/><input aria-label="Klausuren durchsuchen" placeholder="Thema, Fach oder Stichwort suchen..." value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button aria-label="Suche löschen" onClick={()=>setQuery('')}><X size={17}/></button>}</div><div className="results-top"><b>{filtered.length} {filtered.length===1?'Dokument':'Dokumente'} gefunden</b><div className="result-actions"><div className="sort-options" role="group" aria-label="Sortierung"><button type="button" className={sort==='newest'?'selected':''} aria-pressed={sort==='newest'} onClick={()=>setSort('newest')}>Neueste zuerst</button><button type="button" className={sort==='likes'?'selected':''} aria-pressed={sort==='likes'} onClick={()=>setSort('likes')}>Meiste Likes</button></div><button hidden={savedOnly} className={onlySaved?'saved active':'saved'} onClick={()=>setOnlySaved(!onlySaved)}><Bookmark size={16}/> Merkliste ({saved.length})</button></div></div>
 <div className="cards">{filtered.map((d:Doc)=><article className="card" key={d.id}><a className="preview-pane archive-card-preview" href={documentHref(d)} aria-label={d.title+' ansehen'}>{d.is_sample?<img className="sample-thumbnail" src="/muster/01.svg" alt="Erste Seite der Musterklausur" loading="lazy"/>:<><FileText size={31}/><span className="preview-caption">{d.format==='PDF'?'PDF-Vorschau nach Freischaltung':'Text nach Freischaltung'}</span></>}</a><div className="card-content"><div className="card-kicker">{d.is_sample?'Muster · kostenlos':d.material_type||'Schulaufgabe'} <span>·</span> {d.subject}</div><h3><a href={documentHref(d)}>{d.title}</a></h3><p>{d.topic}</p><div className="tags"><span>{d.grade>=12?'Q'+d.grade:d.grade+'. Klasse'}</span><span>{d.semester}. Halbjahr</span><span>{d.format}</span>{d.has_solution&&<span>Mit Lösung</span>}</div><div className="card-meta"><span className="card-likes"><Heart size={14}/>{d.like_count||0} Likes</span><CalendarDays size={14}/> Hochgeladen {d.created_at?new Date(d.created_at).toLocaleDateString('de-DE'):'–'}</div><div className="card-actions"><a className="primary" href={documentHref(d)}>{d.is_sample?'Muster ansehen':unlocks.includes(d.id)||mine.some(m=>m.id===d.id)?'Erneut öffnen':'Ansehen · 1 Credit'} <ArrowUpRight size={15}/></a><button aria-label={saved.includes(d.id)?'Aus Merkliste entfernen':'Merken'} className={saved.includes(d.id)?'bookmark marked':'bookmark'} onClick={()=>bookmark(d.id)}><Bookmark size={18}/></button></div><a className="archive-report-link" href={reportHref(d)}>Inhalt melden</a></div></article>)}</div>{catalogState==='loading'&&<p role="status">Das Archiv wird geladen …</p>}{catalogState==='error'&&<p role="alert">Das Archiv ist gerade nicht erreichbar. <a href="/muster/01.pdf">Kostenloses Muster öffnen</a></p>}{catalogState==='ready'&&!filtered.length&&<div className="empty"><Search size={32}/><h3>{savedOnly?'Noch nichts gespeichert':'Noch keine Klausuren'}</h3><p>{savedOnly?'Speichere passende Klausuren über das Lesezeichen im Archiv. So baust du dir deine eigene Übungssammlung auf.':'Erweitere deine Filter oder teile mit Erlaubnis die erste passende Klausur. Das Archiv wächst mit jedem freigegebenen Beitrag.'}</p>{!savedOnly&&<a className="secondary small" href="/muster/01.pdf">Deutsch-Muster mit Lösung öffnen</a>}</div>}</div></div>
 </section></main>}
 
 {notice&&<div className="toast" role="status">{notice}<button aria-label="Hinweis schließen" onClick={()=>setNotice('')}><X size={16}/></button></div>}
 {modal&&<div className="modal-backdrop" onClick={()=>{setModal('');setActive(null)}}><section className="modal" role="dialog" aria-modal="true" aria-label="Altklausuro Dialog" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape')setModal('')}}><button autoFocus className="close" aria-label="Dialog schließen" onClick={()=>setModal('')}><X/></button>
{modal==='auth'&&<AuthPanel returnTo={new URLSearchParams(window.location.search).has('upload')?'/archiv?upload=1':'/archiv'}/>}
 {modal==='upload'&&<>
  <h2>Klausur hochladen</h2>
  <p>Bearbeite nur eine erlaubte Kopie. Lade die anonymisierte PDF und die unterschriebene Freigabe getrennt hoch. Nach der Prüfung und Freigabe erhältst du 5 Credits.</p>
  <p><a className="text-link" href="/freigabeformular.pdf" target="_blank" rel="noreferrer">Freigabeformular öffnen</a> · <a className="text-link" href="/uploadregeln" target="_blank" rel="noreferrer">Uploadregeln</a></p>
  {!user ? <><p>Melde dich an, um eine Klausur einzureichen.</p><a className="primary" href="/anmelden?next=%2Farchiv%3Fupload%3D1">Anmelden oder Konto erstellen</a></> : <>
   <form onSubmit={upload}>
    <small>Titel und Thema werden öffentlich sichtbar. Lass Namen und Schulangaben weg.</small>
    <label>Titel<input required maxLength={140} name="title" placeholder="z. B. Integralrechnung – Flächen berechnen"/></label><div className="form-grid"><label>Jahrgangsstufe<select name="grade">{Array.from({length:9},(_,i)=>i+5).map(n=><option key={n} value={n}>{n>=12?'Q'+n:n+'. Klasse'}</option>)}</select></label><label>Halbjahr<select name="semester"><option value="1">1. Halbjahr</option><option value="2">2. Halbjahr</option></select></label></div><label>Materialart<select name="material_type"><option value="Schulaufgabe">Klausur / Schulaufgabe</option><option value="Kurzarbeit">Kurzarbeit</option><option value="Ex">Ex / Stegreifaufgabe</option></select></label><label>Fach<select name="subject">{subjects.map((s:string)=><option key={s}>{s}</option>)}</select></label><label>Thema<input name="topic" required maxLength={140}/></label>
    <label className="file-drop"><Upload/> 1. Bereinigtes Aufgabenblatt · PDF, maximal 10 MB<input required name="file" type="file" accept=".pdf,application/pdf"/></label>
    <label className="file-drop"><Upload/> 2. Unterschriebene Freigabe · PDF oder Bild, maximal 10 MB<input required name="proof" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp"/></label>
    <label className="checkbox"><input type="checkbox" name="solution"/> Lösung enthalten</label>
    <p>Nur das Blatt erscheint im Archiv. Entferne persönliche Daten auch aus Kommentaren und PDF-Eigenschaften. <a href="/datenschutz#freigabe" target="_blank" rel="noreferrer">Datenschutz</a> · <a href="/agb" target="_blank" rel="noreferrer">AGB</a></p>
    <label className="checkbox"><input required type="checkbox" name="consent"/> Auf dem Aufgabenblatt stehen keine Namen, Noten, Unterschriften oder sonstigen personenbezogenen Daten. Die unterschriebene Freigabe deckt diese Fassung mit allen enthaltenen Materialien ab.</label>
    {notice&&<p role="alert">{notice}</p>}<button className="primary" disabled={busy||!db}>{busy?'Wird eingereicht …':'Klausur zur Prüfung einreichen'}</button>
   </form>
  </>}
 </>}
 {modal==='account'&&<><h2>Dein Altklausuro</h2><p>{credits} Credits · {user?.email}</p><h3>Deine Einreichungen</h3>{!mine.length&&<p>Noch keine Uploads. Dein erster Beitrag zählt.</p>}{mine.map(d=><div className="review" key={d.id}><b>{d.title}</b><span>{d.status==='pending'?'In Prüfung':d.status==='approved'?'Freigegeben':'Abgelehnt'}</span></div>)}<button className="secondary" onClick={async()=>{await db?.auth.signOut();setModal('');refresh()}}><LogOut size={16}/> Abmelden</button></>}
 {['privacy','rights'].includes(modal)&&<LegalContent kind={modal==='privacy'?'privacy':'rights'}/>}
 {modal==='report'&&receipt&&<div role="status"><h2>Meldung eingegangen</h2><p>Vorgangsnummer<br/>{receipt}</p><p>Wir prüfen deine Meldung. Wenn du eine E-Mail angegeben hast, erhältst du dort unsere Entscheidung.</p><button className="primary" onClick={()=>setModal('')}>Schließen</button></div>}
 {modal==='report'&&!receipt&&<><h2>Inhalt melden</h2><p>Nenne die Stelle und den Grund. Kein Konto nötig.</p>
  <form className="notice-form" onSubmit={report}>
   <label>Titel oder Dokumentlink<input type="search" value={reportSearch} placeholder="Titel suchen oder Link einfügen" required maxLength={240} onChange={e=>{setReportInput(e.target.value);setReportId('');setReportStatus('')}}/></label>
   {selectedReport?<p className="archive-report-selection"><a className="text-link" href={documentHref(selectedReport)} target="_blank" rel="noreferrer">Ausgewähltes Dokument öffnen</a></p>:reportSearch.trim()&&<div className="archive-report-matches" aria-label="Passende Dokumente">
    {reportMatches.length?reportMatches.map(d=><button type="button" key={d.id} onClick={()=>{setReportId(d.id);setReportInput(d.title);setReportStatus('')}}>{d.title}<small>{d.subject} · {d.grade}. Jahrgangsstufe</small></button>):<p role="status">{catalogState==='loading'?'Dokumente werden geladen …':catalogState==='error'?'Dokumente konnten gerade nicht geladen werden.':'Kein passendes Dokument gefunden.'}</p>}
   </div>}
   <label>Was sollen wir prüfen?<textarea name="message" placeholder="Seite, Stelle und Grund (mindestens 10 Zeichen)" required minLength={10} maxLength={2000} rows={3}/></label>
   <small>Für Rechtsmeldungen bitte Name und E-Mail angeben, außer bei gesetzlicher Ausnahme. Ohne E-Mail ist keine Antwort möglich.</small>
   <div className="form-grid"><label>Name oder Organisation<input name="sender" maxLength={120} autoComplete="name"/></label><label>E-Mail<input type="email" name="email" maxLength={254} autoComplete="email"/></label></div>
   <label className="checkbox"><input type="checkbox" required name="correct"/><span>Meine Angaben sind nach bestem Wissen richtig und vollständig. <a href="/datenschutz#meldungen" target="_blank" rel="noreferrer">Datenschutz</a></span></label>
   {reportStatus&&<p role="alert">{reportStatus}</p>}
   <button className="primary" disabled={busy||!db||!selectedReport}>{busy?'Wird gesendet …':'Meldung absenden'}</button>
  </form><p>Kein Treffer? Sende den genauen Link und Grund an <a href={'mailto:'+contact}>{contact}</a>. </p></>}
 </section></div>}</>;
}

