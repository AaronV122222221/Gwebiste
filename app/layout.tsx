import type { Metadata } from 'next';
import {Roboto} from 'next/font/google';
const roboto=Roboto({subsets:['latin'],weight:['400','500','600','700','800'],variable:'--font-roboto',display:'swap'});
import './globals.css';
import './editorial.css';
import './fresh.css';
import './account.css';
export const metadata: Metadata = { title: 'KlausurPool – Gemeinsam besser vorbereitet.', description: 'Das Schulaufgabenarchiv für Bayerns Gymnasien. Finde Aufgaben nach Fach, Jahrgangsstufe, Halbjahr und Thema.' };
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="de"><body className={roboto.variable}>{children}</body></html>}
