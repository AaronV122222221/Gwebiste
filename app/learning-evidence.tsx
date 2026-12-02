import StudyVoices from './study-voices';

export default function LearningEvidence() {
  return (
    <section className="practice-proof" aria-labelledby="learning-heading">
      <header className="practice-intro">
        <h2 id="learning-heading">Warum Altklausuren beim Üben helfen</h2>
        <p>In der Klausur steht selten dabei, welche Methode du brauchst. Mit alten Aufgaben übst du genau diese Entscheidung: Was ist gefragt und welcher Lösungsweg passt?</p>
      </header>

      <figure className="practice-meme">
        <div><span>Im Unterricht</span><strong>1 + 1 = ?</strong></div>
        <div><span>Gefühlt in der Klausur</span><strong>„Leite das Ergebnis her und begründe es.“</strong></div>
        <figcaption>Überspitzt dargestellt. In der Klausur musst du den ersten Schritt oft selbst finden.</figcaption>
      </figure>

      <div className="practice-demo">
        <h3>Gleicher Stoff, andere Verpackung</h3>
        <p><strong>Klausuraufgabe:</strong> Ein Rechteck hat eine Fläche von 12 cm². Eine Seite ist 1 cm länger als die andere. Wie lang sind die Seiten?</p>
        <div className="practice-comparison">
          <div>
            <h4>Vorher · Nur die Formel geübt</h4>
            <p>„<var>A</var> = Länge × Breite kenne ich. Aber wie rechne ich ohne Seitenlängen?“</p>
            <p>Der Zusammenhang zwischen den Seiten fehlt noch in der Rechnung.</p>
          </div>
          <div>
            <h4>Nachher · Den Aufgabentyp geübt</h4>
            <p>„Ich nenne die kürzere Seite <var>x</var>. Die längere Seite ist dann <var>x</var> + 1.“</p>
            <details>
              <summary>Lösungsweg aufklappen</summary>
              <ol>
                <li>Gleichung aufstellen: <var>x</var>(<var>x</var> + 1) = 12.</li>
                <li>Umformen: (<var>x</var> − 3)(<var>x</var> + 4) = 0. Die Lösungen sind 3 und −4.</li>
                <li>Eine Seitenlänge ist positiv. Die Seiten sind 3 cm und 4 cm. Probe: 3 × 4 = 12.</li>
              </ol>
            </details>
          </div>
        </div>
        <p className="practice-note">Fiktives Lernbeispiel. Die drei Lösungsschritte zeigen, worauf es ankommt: Gleichung aufstellen, lösen und das Ergebnis im Kontext prüfen.</p>
        <details className="practice-transfer">
          <summary>Jetzt selbst probieren: 20 cm² Fläche und 1 cm Seitenunterschied</summary>
          <p>Ansatz: <var>x</var>(<var>x</var> + 1) = 20. Die Seiten sind 4 cm und 5 cm. Prüfe, ob deine Rechnung beide Angaben erfüllt.</p>
        </details>
      </div>

      <div className="practice-research" aria-labelledby="practice-research-heading">
        <h3 id="practice-research-heading">Was die Lernforschung zeigt</h3>
        <p><strong>61 % gegenüber 38 %</strong> der Testpunkte erreichten zwei Gruppen in einer Studie mit 54 siebten Klassen. Die erste Gruppe hatte Mathe-Aufgabentypen häufiger gemischt geübt, die zweite überwiegend in Blöcken. Der unangekündigte Test fand rund einen Monat nach der Übungsphase statt. <a href="https://doi.org/10.1037/edu0000367">Rohrer und Kollegen (2020)</a></p>
        <p>Eine Übersicht über <strong>50 Unterrichtsexperimente</strong> fand Vorteile, wenn Lernende Wissen aktiv abriefen. Probier deshalb erst, die Aufgabe ohne Vorlage zu lösen, und prüfe dann deine Antwort. <a href="https://doi.org/10.1007/s10648-021-09595-9">Agarwal, Nunes und Blunt (2021)</a></p>
        <p className="practice-note">Die Studien untersuchten Lernmethoden im Unterricht.</p>
      </div>

      <StudyVoices />
      <a className="text-link" href="/archiv">Passende Altklausuren suchen <span aria-hidden="true">↗</span></a>
    </section>
  );
}
