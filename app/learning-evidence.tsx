import StudyVoices from './study-voices';

export default function LearningEvidence() {
  return (
    <section className="practice-proof" aria-labelledby="learning-heading">
      <div className="practice-spread">
        <figure className="practice-photo">
          <img
            src="https://images.unsplash.com/photo-1509228627152-72ae9ae6848d?fit=crop&amp;w=960&amp;h=720&amp;fm=webp&amp;q=76"
            alt="Stift auf einem Blatt mit handschriftlichen Gleichungen"
            width={960}
            height={720}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
          <figcaption><a href="https://unsplash.com/photos/black-retractable-pen-on-white-printer-paper-_zsL306fDck">Foto: Antoine Dautry / Unsplash</a></figcaption>
        </figure>

        <div className="practice-copy">
          <h2 id="learning-heading">Finde den richtigen Ansatz.</h2>
          <p>Mit Altklausuren übst du, aus der Aufgabenstellung den passenden Ansatz abzuleiten.</p>

          <dl className="practice-comparison">
            <div>
              <dt>Im Unterricht</dt>
              <dd>3 cm × 4 cm = 12 cm²</dd>
            </div>
            <div>
              <dt>In der Klausur <span>· Beispiel</span></dt>
              <dd>Das Rechteck hat 12 cm² Fläche. Eine Seite ist 1 cm länger. Wie lang sind beide Seiten?</dd>
            </div>
          </dl>

          <details className="practice-solution">
            <summary>Ansatz ansehen</summary>
            <p>Setze die kürzere Seite als <var>x</var> an: <var>x</var>(<var>x</var> + 1) = 12. Die Seiten sind 3 cm und 4 cm.</p>
          </details>
        </div>
      </div>

      <div className="practice-sources">
        <div className="practice-research">
          <h3>Was beim Üben hilft</h3>
          <p><strong className="practice-stat">61 % vs. 38 %</strong><br />Durchschnittlicher Anteil richtiger Antworten nach gemischtem Üben bzw. Üben in Blöcken. <a href="https://doi.org/10.1037/edu0000367">Studie lesen</a></p>
        </div>
        <StudyVoices />
      </div>
    </section>
  );
}
