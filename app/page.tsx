import type { Metadata } from 'next';
import { ArrowUpRight, Check, ChevronRight, FileText } from 'lucide-react';
import SiteHeader from './site-header';
import PixelTransition from './pixel-transition';
import LearningEvidence from './learning-evidence';
import StudyVoices from './study-voices';
import HomeFaq from './home-faq';
import './landing.css';

const title = 'Altklausuren fürs Gymnasium in Bayern | Altklausuro';
const description = 'Alte Schulaufgaben suchen, Aufgabentypen üben und eigene Klausuren teilen. Für Bayerns Gymnasien, kostenlos mit Credits und Upload ohne Anmeldung.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'de_DE', url: '/', siteName: 'Altklausuro', title, description },
  twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
};

function ShareButton() {
  return <a className="landing-share" href="/archiv?upload=1">Klausur teilen <ArrowUpRight size={17} aria-hidden="true" /></a>;
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="fresh-home landing">
        <section className="landing-hero">
          <div className="landing-shell landing-hero-grid">
            <div className="landing-hero-copy">
              <h1>Mit Altklausuren <span>gezielt üben.</span></h1>
              <p>Altklausuro ist das Klausurarchiv für Bayerns Gymnasien. Finde Schulaufgaben zu deinem Thema, erkenne typische Aufgabentypen und teste, was du schon kannst.</p>
              <div className="landing-actions">
                <ShareButton />
                <a className="landing-text-link" href="/archiv">Im Archiv suchen <ChevronRight size={16} aria-hidden="true" /></a>
              </div>
              <p className="landing-reassurance"><Check size={16} aria-hidden="true" /> Kostenlos. Upload ohne Konto, Veröffentlichung nach Prüfung.</p>
            </div>
            <figure className="landing-preview">
              <div className="landing-preview-top">
                <span><FileText size={17} aria-hidden="true" /> Blick ins Archiv</span>
                <span className="landing-sample-label">Muster</span>
              </div>
              <div className="landing-preview-body">
                <img src="/muster/01.svg" alt="Erste Seite der Musterklausur mit Platzhaltertext" width={595} height={842} decoding="async" />
                <div>
                  <span className="landing-doc-meta">Deutsch · 10. Klasse</span>
                  <h2>Musterklausur</h2>
                  <p>So werden Fach, Klasse und PDF im Archiv angezeigt.</p>
                  <a className="landing-text-link" href="/muster/01.pdf">Muster-PDF öffnen <ArrowUpRight size={15} aria-hidden="true" /></a>
                </div>
              </div>
              <figcaption>Das Archiv startet mit einem Muster. Jede freigegebene Schulaufgabe erweitert die Auswahl.</figcaption>
            </figure>
          </div>
        </section>

        <LearningEvidence />
        <StudyVoices />

        <section className="landing-how landing-shell" aria-labelledby="how-heading" id="so-gehts">
          <h2 id="how-heading">So findest du Aufgaben zum Üben</h2>
          <ol>
            <li><h3>Passende Klausur suchen</h3><p>Filtere nach Thema, Fach, Klasse und Halbjahr. Mit deinem kostenlosen Konto bekommst du 3 Start-Credits.</p></li>
            <li><h3>Selbst lösen und speichern</h3><p>Ein neues Dokument kostet 1 Credit. Speichere passende Klausuren und öffne freigeschaltete Dokumente jederzeit kostenlos erneut.</p></li>
            <li><h3>Eine Klausur weitergeben</h3><p>Teile eine zurückgegebene Klausur mit Erlaubnis. Für einen freigegebenen Upload erhältst du nach Zuordnung zu deinem Konto 5 Credits.</p></li>
          </ol>
          <a className="landing-text-link" href="/archiv">Im Archiv suchen <ChevronRight size={16} aria-hidden="true" /></a>
        </section>

        <HomeFaq />

        <section className="green-cta landing-end" aria-labelledby="share-heading">
          <PixelTransition direction="to-green" />
          <h2 id="share-heading">Deine alte Klausur kann der nächsten Klasse helfen.</h2>
          <p>Teile eine bereits geschriebene Schulaufgabe mit Erlaubnis und ohne Namen oder Noten. Nach Freigabe und Zuordnung bekommst du 5 Credits für weitere Dokumente.</p>
          <ShareButton />
          <a className="landing-rules" href="/uploadregeln">Was darf ich teilen?</a>
        </section>
      </main>
    </>
  );
}
