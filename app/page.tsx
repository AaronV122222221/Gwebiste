import { ArrowUpRight, ArrowRight, Search } from 'lucide-react';
import SiteHeader from './site-header';
import HowItWorks from './how-it-works';
import PixelTransition from './pixel-transition';
import LearningEvidence from './learning-evidence';
import HomeFaq from './home-faq';
import './home-copy.css';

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
              <a className="primary hero-share-cta" href="/archiv?upload=1">Jetzt Altklausur hochladen<ArrowUpRight size={17} aria-hidden="true" /></a>
              <span>Upload ohne Konto · 5 Credits nach Freigabe und Zuordnung</span>
            </div>
            <p className="archive-start-note">Das Archiv wird aufgebaut. <a href="/muster/01.pdf">Kostenloses Muster ansehen</a></p>
          </div>
        </section>

        <LearningEvidence />
        <HowItWorks />
        <HomeFaq />

        <section className="green-cta">
          <PixelTransition direction="to-green" />
          <div className="cta-mini-mark" aria-hidden="true"><span>1</span><ArrowRight size={24} /><span>5</span></div>
          <h2>Deine alte Klausur.<br />Eine Übung für die nächste Klasse.</h2>
          <p>Teile eine zurückgegebene Klausur mit Erlaubnis. Andere können damit üben. Nach Freigabe und Zuordnung zu deinem Konto bekommst du 5 Credits.</p>
          <a className="primary submit-cta" href="/archiv?upload=1"><span>Jetzt Altklausur hochladen</span><ArrowUpRight size={18} aria-hidden="true" /></a>
          <small className="cta-reassurance">Upload ohne Anmeldung. Entferne vorher Namen, Noten und persönliche Angaben.</small>
        </section>
      </main>
    </>
  );
}
