import { ArrowUpRight, ArrowRight, Search } from 'lucide-react';
import type { Metadata } from 'next';
import SiteHeader from './site-header';
import HowItWorks from './how-it-works';
import PixelTransition from './pixel-transition';
import HomeFaq from './home-faq';
import './home-copy.css';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const subjects = ['Mathematik', 'Deutsch', 'Englisch', 'Biologie'];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="fresh-home">
        <section className="discovery-hero">
          <PixelTransition />
          <div className="hero-inner">
            <h1>Übe für deine<br /> <span>nächste Klausur.</span></h1>
            <p className="hero-value">Das Archiv für Bayerns Gymnasien ist im Aufbau. Starte mit einer Deutschübung für die 10. Klasse. Aufgaben und Lösung sind ohne Anmeldung verfügbar.</p>
            <form className="discovery-search" action="/archiv" role="search">
              <Search size={23} aria-hidden="true" />
              <input name="q" aria-label="Klausuren nach Fach, Jahrgang oder Thema durchsuchen" placeholder="Suche nach Fach, Jahrgang oder Thema …" />
              <button type="submit" aria-label="Passende Klausuren finden"><ArrowRight size={22} aria-hidden="true" /></button>
            </form>
            <div className="subject-shortcuts">
              {subjects.map((subject) => (
                <a href={'/archiv?fach=' + encodeURIComponent(subject)} key={subject}>{subject}<ArrowUpRight size={13} aria-hidden="true" /></a>
              ))}
              <a className="all-subjects" href="/archiv">Alle Fächer<ArrowRight size={14} aria-hidden="true" /></a>
            </div>
            <div className="hero-share">
              <a className="primary hero-share-cta" href="/muster/01.pdf">Kostenloses Muster öffnen<ArrowUpRight size={17} aria-hidden="true" /></a>
            </div>
          </div>
        </section>

        <HowItWorks />
        <HomeFaq />

        <section className="green-cta" id="klausur-teilen" aria-labelledby="share-heading">
          <PixelTransition direction="to-green" />
          <h2 id="share-heading">Erst Freigabe holen, dann hochladen.</h2>
          <p>Entferne persönliche Daten. Lass die fertige Fassung von der Person freigeben, die alle nötigen Rechte hat. Lade Blatt und Freigabe getrennt hoch.</p>
          <a className="primary submit-cta" href="/freigabeformular.pdf" target="_blank" rel="noopener noreferrer"><span>Freigabeformular öffnen</span><ArrowUpRight size={18} aria-hidden="true" /></a>
          <small className="cta-reassurance"><strong>iPad-Tipp:</strong> Speichere das Formular als PDF oder mach einen Screenshot vom ganzen Blatt. Lass deine Lehrkraft mit dem Apple Pencil unterschreiben und lade die unterschriebene PDF oder das Bild hoch.</small>
          <small className="cta-reassurance"><a href="/archiv?upload=1" style={{color:"inherit",textDecoration:"underline"}}>Freigabe schon da? Klausur hochladen</a></small>
        </section>
      </main>
    </>
  );
}
