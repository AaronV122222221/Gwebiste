export default function LearningEvidence() {
  return (
    <section className="landing-evidence landing-shell" aria-labelledby="evidence-heading">
      <div>
        <h2 id="evidence-heading">Weißt du, wie du die Aufgabe angehen würdest?</h2>
        <p>Beim Lesen wirkt der Stoff oft vertraut. Erst beim Lösen merkst du, welche Schritte du selbst kannst und wo du noch üben solltest.</p>
        <div className="landing-example">
          <p><strong>Zum Beispiel in Geschichte:</strong> „Beschreibe“ fragt danach, was passiert. Bei „Erkläre“ arbeitest du heraus, warum es passiert.</p>
          <p>Löse eine alte Aufgabe ohne Lernzettel, prüfe deine Antwort und probiere denselben Aufgabentyp mit einem anderen Thema.</p>
        </div>
      </div>
      <aside className="landing-research" aria-labelledby="research-heading">
        <h3 id="research-heading">Was Übungstests bringen</h3>
        <p><strong className="landing-stat">50 Experimente</strong> Eine Übersicht mit 5.374 Teilnehmenden fand Vorteile des aktiven Abrufens in verschiedenen Fächern und Bildungsstufen.</p>
        <a href="https://doi.org/10.1007/s10648-021-09595-9">Agarwal, Nunes &amp; Blunt, 2021 <span aria-hidden="true">↗</span></a>
        <p>Auch im naturwissenschaftlichen Unterricht der 8. Klasse schnitten Schüler bei abgefragten Inhalten besser ab, wenn sie diese zuvor in kurzen Quizzen geübt hatten.</p>
        <a href="https://pdf.poojaagarwal.com/McDaniel_Agarwal_etal_2011_JEP.pdf">McDaniel und Kollegen, 2011 <span aria-hidden="true">↗</span></a>
        <p className="landing-research-note">Die Studien untersuchten Lernmethoden im Unterricht.</p>
      </aside>
    </section>
  );
}
