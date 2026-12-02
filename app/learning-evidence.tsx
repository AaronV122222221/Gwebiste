import { ArrowUpRight } from 'lucide-react';

const videos = [
  { name: 'Daniel Jung', topic: 'Mustererkennung', id: '9Ryu3ykAIVw', seconds: 64, time: '1:04', quote: 'Es geht darum, Muster zu erkennen.' },
  { name: 'Ali Abdaal', topic: 'Altklausuren', id: 'wJ-suqzHP20', seconds: 407, time: '6:47', quote: 'Ich würde mich auf Übungsblätter und Altklausuren konzentrieren.' },
  { name: 'UnJaded Jade', topic: 'Fehleranalyse', id: 'LxkjjU42h8s', seconds: 72, time: '1:12', quote: 'Entscheidend ist, wie du die Aufgaben auswertest, nachdem du sie bearbeitet hast.' },
  { name: 'Matthew Smith', topic: 'Prüfungsbedingungen', id: 'v8EbhJSSwdQ', seconds: 700, time: '11:40', quote: 'Du musst sie unter Prüfungsbedingungen mit Zeitlimit bearbeiten.' },
];

export default function LearningEvidence() {
  return (
    <section className="exam-proof" aria-labelledby="learning-heading">
      <div className="exam-proof-lead">
        <header className="exam-proof-intro">
          <h2 id="learning-heading">In der Klausur zählt <span>der richtige Ansatz.</span></h2>
          <p>Viele kennen das Problem. Du machst sämtliche Hausaufgaben und Buchübungen und stehst in der Klausur trotzdem vor Aufgaben, die du so noch nie gesehen hast. Die Folge sind Zeitnot oder ein Blackout.</p>
          <p>Genau hier hilft <strong>Pattern Recognition (Mustererkennung)</strong>. Wenn du einen Aufgabentyp bereits kennst, kannst du den passenden Lösungsweg in der Prüfung schneller abrufen. Schulbücher und Hausaufgaben bilden das Prüfungsniveau oft nur teilweise ab. Genau dann fehlt dir diese Erfahrung.</p>
          <p>Altklausuren schließen diese Lücke. Deshalb empfehlen Lernexperten sie als wirksame Vorbereitung auf gute Noten. Auch Studien zu Übungstests zeigen Vorteile für die Prüfungsleistung.</p>
          <a className="exam-proof-cta" href="/archiv">Passende Altklausuren finden</a>
        </header>
        <figure className="exam-proof-meme">
          <img src="https://i.imgflip.com/32alok.jpg" width={620} height={413} loading="lazy" decoding="async" referrerPolicy="no-referrer" alt="Meme über Unterricht, Hausaufgaben und Klausur: Im Unterricht ist 2 plus 2 gefragt. In der Klausur soll man aus einer Aufgabe über Äpfel und einen Zug die Masse der Sonne berechnen." />
          <figcaption><span>„Der Test wird nicht so schwer.“</span> <a href="https://imgflip.com/i/32alok">Meme auf Imgflip <ArrowUpRight size={13} aria-hidden="true" /></a></figcaption>
        </figure>
      </div>

      <section className="exam-proof-voices" aria-labelledby="exam-proof-voices">
        <h3 id="exam-proof-voices">Was Lern-YouTuber zur Prüfungsvorbereitung sagen</h3>
        <div className="exam-proof-quotes">
          {videos.map(({ name, topic, id, seconds, time, quote }) => (
            <figure className="exam-proof-quote" key={id}>
              <blockquote>„{quote}“</blockquote>
              <figcaption>
                <a href={`https://www.youtube.com/watch?v=${id}&t=${seconds}s`}>
                  <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} width={480} height={360} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                  <span><strong>{name}</strong><small>{topic} · {time}</small></span>
                  <ArrowUpRight className="exam-proof-out" size={16} aria-hidden="true" />
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="exam-proof-note">Englische Aussagen sind ins Deutsche übersetzt.</p>
      </section>

      <div className="exam-proof-bottom">
        <p><strong>Probeklausuren und bessere Noten.</strong> In US-Ingenieurkursen hing die Teilnahme an Probeklausuren mit besseren Prüfungs- und Kursnoten zusammen. Die Studie zeigt einen Zusammenhang. <a href="https://openprairie.sdstate.edu/asee_nmws_2020_pubs/18/">Studie lesen</a></p>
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
    --proof-line: #dce7df;
    color: var(--proof-ink);
    width: min(1120px, calc(100% - 64px));
    margin: 0 auto;
    padding: clamp(68px, 9vw, 128px) 0 clamp(36px, 6vw, 72px);
  }
  .exam-proof :is(h2,h3,p,blockquote,figure) { margin: 0; }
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
  .exam-proof-voices { margin-top: clamp(38px, 6vw, 75px); }
  .exam-proof-voices h3 { font-size: clamp(1.3rem, 2.15vw, 1.7rem); letter-spacing: -.04em; }
  .exam-proof-quotes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 34px; margin-top: 12px; }
  .exam-proof-quote { display: flex; flex-direction: column; justify-content: space-between; gap: 15px; border-top: 1px solid var(--proof-line); padding: 19px 0; }
  .exam-proof-quote blockquote { max-width: 39ch; font-size: clamp(1rem, 1.7vw, 1.225rem); font-weight: 500; line-height: 1.42; letter-spacing: -.018em; }
  .exam-proof-quote a { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; }
  .exam-proof-quote img { display: block; width: 71px; height: 40px; border-radius: 5px; object-fit: cover; background: #e8eee9; }
  .exam-proof-quote strong, .exam-proof-quote small { display: block; }
  .exam-proof-quote strong { color: var(--proof-ink); font-size: .875rem; }
  .exam-proof-quote small, .exam-proof .exam-proof-note { color: var(--proof-muted); font-size: .8125rem; }
  .exam-proof-out { color: var(--proof-green); flex-shrink: 0; }
  .exam-proof-bottom { border-top: 1px solid var(--proof-line); margin-top: 20px; padding-top: 17px; }
  .exam-proof-bottom p { max-width: 64ch; font-size: .875rem; }
  .exam-proof-bottom p a { color: var(--proof-green); text-decoration: underline; text-underline-offset: .22em; white-space: nowrap; }
  .exam-proof .exam-proof-cta { display: inline-flex; align-items: center; min-height: 44px; margin-top: 20px; padding: 9px 16px; border-radius: 99px; background: var(--proof-green); color: white; font-size: .875rem; font-weight: 650; }
  @media (max-width: 760px) {
    .exam-proof { width: calc(100% - 36px); }
    .exam-proof-lead { grid-template-columns: minmax(0, 1fr); }
    .exam-proof-meme { justify-self: start; }
  }
  @media (max-width: 520px) {
    .exam-proof-quotes { grid-template-columns: minmax(0, 1fr); }
  }

`;
