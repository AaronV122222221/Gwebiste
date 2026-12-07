import { ArrowUpRight } from 'lucide-react';

export default function LearningEvidence() {
  return (
    <section className="exam-proof" aria-labelledby="learning-heading">
      <div className="exam-proof-lead">
        <header className="exam-proof-intro">
          <h2 id="learning-heading">In der Klausur zählt <span>der richtige Ansatz.</span></h2>
          <p>Viele kennen das Problem. Du machst sämtliche Hausaufgaben und Buchübungen und stehst in der Klausur trotzdem vor Aufgaben, die du so noch nie gesehen hast. Die Folge sind Zeitnot oder ein Blackout.</p>
          <p>Genau hier hilft <strong>Pattern Recognition (Mustererkennung)</strong>. Wenn du einen Aufgabentyp bereits kennst, kannst du den passenden Lösungsweg in der Prüfung schneller abrufen. Schulbücher und Hausaufgaben bilden das Prüfungsniveau oft nur teilweise ab. Genau dann fehlt dir diese Erfahrung.</p>
          <p>Altklausuren schließen diese Lücke. Deshalb empfehlen Lernexperten sie als wirksame Vorbereitung auf gute Noten.</p>
          <a className="exam-proof-cta" href="/archiv">Passende Altklausuren finden</a>
        </header>
        <figure className="exam-proof-meme">
          <img src="https://i.imgflip.com/32alok.jpg" width={620} height={413} loading="lazy" decoding="async" referrerPolicy="no-referrer" alt="Meme über Unterricht, Hausaufgaben und Klausur: Im Unterricht ist 2 plus 2 gefragt. In der Klausur soll man aus einer Aufgabe über Äpfel und einen Zug die Masse der Sonne berechnen." />
          <figcaption><span>„Der Test wird nicht so schwer.“</span> <a href="https://imgflip.com/i/32alok">Meme auf Imgflip <ArrowUpRight size={13} aria-hidden="true" /></a></figcaption>
        </figure>
      </div>

      <style>{styles}</style>
    </section>
  );
}

const styles = `
  .exam-proof {
    --proof-ink: #162b22;
    --proof-green: #176444;
    --proof-muted: #455e51;
    color: var(--proof-ink);
    width: min(1120px, calc(100% - 64px));
    margin: 0 auto;
    padding: clamp(68px, 9vw, 128px) 0 clamp(36px, 6vw, 72px);
  }
  .exam-proof :is(h2,p,figure) { margin: 0; }
  .exam-proof p { color: var(--proof-muted); line-height: 1.6; }
  .exam-proof a:focus-visible { outline: 2px solid var(--proof-green); outline-offset: 4px; }
  .exam-proof-lead {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, .85fr);
    gap: clamp(24px, 6vw, 88px);
    align-items: center;
  }
  .exam-proof-intro h2 {
    margin: 0;
    font-family: var(--font-display), Manrope, system-ui, sans-serif;
    font-size: clamp(37px, 5.2vw, 68px);
    font-weight: 580;
    letter-spacing: -.06em;
    line-height: 1.04;
    text-wrap: balance;
  }
  .exam-proof-intro h2 span { color: var(--proof-green); }
  .exam-proof-intro p { max-width: 46ch; margin-top: 16px; font-size: clamp(1rem, 1.5vw, 1.125rem); }
  .exam-proof-meme { width: min(100%, 420px); justify-self: center; }
  .exam-proof-meme img { display: block; width: 100%; height: auto; border-radius: 12px; }
  .exam-proof-meme figcaption { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 12px; margin-top: 8px; font-size: .8125rem; color: var(--proof-muted); }
  .exam-proof-meme figcaption a { display: inline-flex; min-height: 28px; align-items: center; gap: 5px; }
  .exam-proof a:hover { text-decoration: underline; text-underline-offset: .22em; }
  .exam-proof .exam-proof-cta { display: inline-flex; align-items: center; min-height: 44px; margin-top: 20px; padding: 9px 16px; border-radius: 99px; background: var(--proof-green); color: white; font-size: .875rem; font-weight: 650; }
  @media (max-width: 760px) {
    .exam-proof { width: calc(100% - 36px); }
    .exam-proof-lead { grid-template-columns: minmax(0, 1fr); }
    .exam-proof-meme { justify-self: start; }
  }

`;
