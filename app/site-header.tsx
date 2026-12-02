'use client';
import {useEffect,useState} from 'react';
import {UserRound,ArrowUpRight} from 'lucide-react';
import {supabase as db} from '../lib/supabase';
export default function SiteHeader(){
 const [signedIn,setSignedIn]=useState(false),[avatar,setAvatar]=useState(''),[credits,setCredits]=useState<number|'∞'|null>(null);
 useEffect(()=>{let alive=true;async function refresh(){if(!db)return;const {data:{user}}=await db.auth.getUser();if(!alive)return;setSignedIn(!!user);if(!user){setAvatar('');setCredits(null);return;}const {data}=await db.from('profiles').select('credits,is_admin,is_moderator,avatar_path').eq('id',user.id).single();if(!alive)return;setCredits(data?.is_admin||data?.is_moderator?'∞':data?.credits??0);setAvatar('');if(data?.avatar_path){const r=await db.storage.from('avatars').createSignedUrl(data.avatar_path,600);if(alive)setAvatar(r.data?.signedUrl||'');}}refresh();const sub=db?.auth.onAuthStateChange(()=>{setTimeout(refresh,0)});window.addEventListener('profile-updated',refresh);return()=>{alive=false;sub?.data.subscription.unsubscribe();window.removeEventListener('profile-updated',refresh)}},[]);
 return <header className="header clean-header"><a className="wordmark" href="/">Altklausuro</a><nav aria-label="Hauptnavigation"><a href="/">Home</a><a href="/archiv">Archiv</a><a href="/gespeichert">Gespeicherte Klausuren</a></nav><div className="header-actions">{!signedIn&&<a className="header-signin" href="/anmelden">Anmelden</a>}{credits!==null&&<span className="credits">{credits} Credits</span>}<a className="primary small" href="/archiv?upload=1">Jetzt Altklausur hochladen <ArrowUpRight size={15}/></a><a className="account-link" href="/konto" aria-label="Mein Konto">{avatar?<img src={avatar} alt=""/>:<UserRound size={21}/>}</a></div></header>;
}
