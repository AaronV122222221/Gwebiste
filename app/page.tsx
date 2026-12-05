import { ArrowUpRight, ArrowRight, Search } from 'lucide-react';
import type { Metadata } from 'next';
import SiteHeader from './site-header';
import HowItWorks from './how-it-works';
import PixelTransition from './pixel-transition';
import LearningEvidence from './learning-evidence';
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
            <h1>Lern, was wirklich<br /> <span>abgefragt wird.</span></h1>
            <p className="hero-value">Finde echte Altklausuren aus bayerischen Gymnasien, passend zu deinem Fach und Jahrgang. Entdecke typische Aufgabentypen und konzentriere deine Lernzeit auf das, was in Schulaufgaben gefragt ist.</p>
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
              <a className="primary hero-share-cta" href="#klausur-teilen">Altklausur teilen<ArrowUpRight size={17} aria-hidden="true" /></a>
            </div>
          </div>
        </section>

        <LearningEvidence />
        <HowItWorks />
        <HomeFaq />

        <section className="green-cta" id="klausur-teilen" aria-labelledby="share-heading">
          <PixelTransition direction="to-green" />
          <h2 id="share-heading">Erst Freigabe holen, dann hochladen.</h2>
          <p>Lass das Formular von deiner Lehrkraft unterschreiben, wenn sie das Blatt freigeben darf. Lade danach das bereinigte Aufgabenblatt und die unterschriebene Freigabe zusammen hoch.</p>
          <a className="primary submit-cta" href="/freigabeformular.pdf" target="_blank" rel="noopener noreferrer"><span>Freigabeformular öffnen</span><ArrowUpRight size={18} aria-hidden="true" /></a>
          <small className="cta-reassurance"><strong>iPad-Tipp:</strong> Speichere das Formular als PDF oder mach einen Screenshot vom ganzen Blatt. Lass deine Lehrkraft mit dem Apple Pencil unterschreiben und lade die unterschriebene PDF oder das Bild hoch.</small>
          <small className="cta-reassurance"><a href="/archiv?upload=1" style={{color:"inherit",textDecoration:"underline"}}>Freigabe schon da? Klausur hochladen</a></small>
        </section>
      </main>
    </>
  );
}

(node:15244) [UNDICI-EHPA] Warning: EnvHttpProxyAgent is experimental, expect them to change at any time.
(Use `node --trace-warnings ...` to show where the warning was created)
