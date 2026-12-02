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
      <header className="exam-proof-intro">
        <h2 id="learning-heading">Erkenne das Muster.<br /><span>Finde den Lösungsweg.</span></h2>
        <p>Mit Altklausuren übst du auf Klausurniveau. Du erkennst wiederkehrende Aufgabentypen, findest schneller den passenden Ansatz und merkst beim Korrigieren, welche Fehler du noch gezielt üben solltest.</p>
      </header>

      <div className="exam-proof-comparison">
        <figure className="exam-proof-meme">
          <div className="exam-proof-meme-image">
            <img src="https://i.imgflip.com/32alok.jpg" width={620} height={413} loading="lazy" decoding="async" referrerPolicy="no-referrer" alt="Meme über steigende Schwierigkeit: Im Unterricht rechnest du 2 + 2. In der Klausur sollst du aus einer Aufgabe über Äpfel und einen Zug die Masse der Sonne berechnen." />
          </div>
          <figcaption><a href="https://imgflip.com/i/32alok">Original-Meme auf Imgflip <ArrowUpRight size={13} aria-hidden="true" /></a></figcaption>
        </figure>

        <div className="exam-proof-example">
          <p className="exam-proof-label">Beispielaufgabe · Mathematik</p>
          <h3>Nach dem Üben auf Klausurniveau</h3>
          <p>Ein Rechteck hat 48&nbsp;m² Fläche. Es ist 2&nbsp;m länger als breit. Berechne die Seitenlängen.</p>
          <div className="exam-proof-work">
            <p>Breite <var>x</var>, Länge <var>x</var> + 2</p>
            <p><mark><var>x</var>(<var>x</var> + 2) = 48</mark></p>
            <p>(<var>x</var> − 6)(<var>x</var> + 8) = 0</p>
            <p className="exam-proof-check"><var>x</var> = 6, da die Breite positiv sein muss. Also 6&nbsp;m × 8&nbsp;m = 48&nbsp;m².</p>
          </div>
          <p className="exam-proof-score"><strong>3/3 Beispielpunkte</strong> <span>Ansatz, Rechenweg, Ergebnis</span></p>
        </div>
      </div>

      <section className="exam-proof-voices" aria-labelledby="exam-proof-voices">
        <h3 id="exam-proof-voices">Lerntipps aus vier Videos</h3>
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
        <p><strong>61 % gegenüber 38 %</strong> richtige Antworten im späteren Mathetest nach gemischtem Üben bzw. Üben in Themenblöcken. Untersucht wurden 54 siebte Klassen. <a href="https://doi.org/10.1037/edu0000367">Studie lesen</a></p>
        <a className="exam-proof-cta" href="/archiv?fach=Mathematik">Mathe-Altklausuren finden</a>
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
  .exam-proof-intro { margin: 0 auto clamp(28px, 5vw, 56px); text-align: center; }
  .exam-proof-intro h2 {
    font-family: var(--font-display), Manrope, system-ui, sans-serif;
    font-size: clamp(37px, 6vw, 76px);
    font-weight: 580;
    letter-spacing: -.06em;
    line-height: 1.01;
  }
  .exam-proof-intro h2 span { color: var(--proof-green); }
  .exam-proof-intro p { width: min(100%, 56ch); margin: 17px auto 0; font-size: clamp(1rem, 1.5vw, 1.125rem); }
  .exam-proof-comparison {
    display: grid;
    grid-template-columns: minmax(0, 1.13fr) minmax(0, 1fr);
    gap: clamp(18px, 3vw, 34px);
    align-items: start;
  }
  .exam-proof-meme-image { aspect-ratio: 620 / 413; overflow: hidden; border-radius: 17px; background: #e8eee9; }
  .exam-proof-meme img { display: block; width: 100%; height: auto; }
  .exam-proof-meme figcaption { margin-top: 9px; font-size: .8125rem; color: var(--proof-muted); }
  .exam-proof-meme figcaption a { display: inline-flex; min-height: 28px; align-items: center; gap: 5px; }
  .exam-proof a:hover { text-decoration: underline; text-underline-offset: .22em; }
  .exam-proof-example {
    padding: clamp(19px, 3.25vw, 38px);
    border: 1px solid var(--proof-line);
    border-radius: 17px;
    background: #f5faf6;
  }
  .exam-proof .exam-proof-label { font-size: .875rem; color: var(--proof-green); font-weight: 650; }
  .exam-proof-example h3 { margin: 8px 0 12px; font-size: clamp(1.25rem, 2.35vw, 1.9rem); letter-spacing: -.045em; line-height: 1.12; }
  .exam-proof-work { margin-top: 19px; padding-top: 14px; border-top: 1px solid var(--proof-line); }
  .exam-proof-work p { color: var(--proof-ink); }
  .exam-proof-work p + p { margin-top: 3px; }
  .exam-proof-work .exam-proof-check { margin-top: 7px; }
  .exam-proof-work mark {
    color: inherit;
    padding: 1px 5px;
    border-radius: 3px;
    background: linear-gradient(#d7ebdc,#d7ebdc) left / 100% 100% no-repeat;
  }
  .exam-proof .exam-proof-score {
    display: flex;
    gap: 3px 11px;
    flex-wrap: wrap;
    align-items: baseline;
    margin-top: 15px;
    font-size: .875rem;
  }
  .exam-proof-score strong { color: var(--proof-green); }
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
  .exam-proof-bottom { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 13px 22px; border-top: 1px solid var(--proof-line); margin-top: 20px; padding-top: 17px; }
  .exam-proof-bottom p { max-width: 64ch; font-size: .875rem; }
  .exam-proof-bottom p a { color: var(--proof-green); text-decoration: underline; text-underline-offset: .22em; white-space: nowrap; }
  .exam-proof .exam-proof-cta { display: inline-flex; align-items: center; min-height: 44px; padding: 9px 16px; border-radius: 99px; background: var(--proof-green); color: white; font-size: .875rem; font-weight: 650; }
  @media (max-width: 760px) {
    .exam-proof { width: calc(100% - 36px); }
    .exam-proof-intro { text-align: left; }
    .exam-proof-intro p { margin-inline: 0; }
    .exam-proof-comparison { grid-template-columns: minmax(0, 1fr); }
  }
  @media (max-width: 520px) {
    .exam-proof-quotes { grid-template-columns: minmax(0, 1fr); }
  }
  @media (prefers-reduced-motion: no-preference) {
    @supports (animation-timeline: view()) {
      .exam-proof-work mark {
        animation: exam-proof-highlight linear both;
        animation-timeline: view();
        animation-range: entry 0% cover 28%;
      }
    }
  }
  @keyframes exam-proof-highlight { from { background-size: 0% 100%; } to { background-size: 100% 100%; } }
`;
