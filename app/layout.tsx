import type { Metadata } from 'next';
import './globals.css';
import './editorial.css';
export const metadata: Metadata = { title: 'KlausurPool - Gemeinsam besser vorbereitet.', description: 'Das Schulaufgabenarchiv f�r Bayerns Gymnasien. Finde Aufgaben nach Fach, Jahrgangsstufe, Halbjahr und Thema.' };
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="de"><body>{children}</body></html>}
