import SiteFooter from './site-footer';
import type { Metadata } from 'next';
import {Geist,Bricolage_Grotesque} from 'next/font/google';
const geist=Geist({subsets:['latin'],variable:'--font-site',display:'swap'});
const display=Bricolage_Grotesque({subsets:['latin'],variable:'--font-display',display:'swap'});
import './globals.css';
import './editorial.css';
import './fresh.css';
import './account.css';
export const metadata: Metadata = { title: 'Altklausuro – Gemeinsam besser vorbereitet.', description: 'Das Schulaufgabenarchiv für Bayerns Gymnasien. Finde Aufgaben nach Fach, Jahrgangsstufe, Halbjahr und Thema.' };
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="de"><body className={geist.variable+' '+display.variable}>{children}<SiteFooter/></body></html>}
