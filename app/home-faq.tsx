const questions = [
  ['Kann ich ohne Upload starten?', 'Ja. Du kannst im Archiv suchen und das Muster ohne Konto öffnen. Mit einem kostenlosen Konto bekommst du 3 Start-Credits. Für jedes neue Dokument brauchst du 1 Credit. Bereits freigeschaltete Klausuren kannst du kostenlos erneut öffnen.'],
  ['Kostet Altklausuro Geld?', 'Die aktuelle Version ist kostenlos. Du brauchst kein Abo und keine Zahlungsdaten. Jeder freigegebene Upload bringt dir nach Zuordnung zu deinem Konto 5 weitere Credits.'],
  ['Welche Klausuren darf ich teilen?', 'Bereits geschriebene Aufgaben, für die du alle erforderlichen Veröffentlichungsrechte hast. Entferne Namen, Noten und sonstige persönliche Angaben. Die Moderation prüft deinen Upload vor der Veröffentlichung.'],
  ['Warum finde ich noch wenig Material?', 'Das Archiv wird gerade aufgebaut. Wenn du nichts Passendes findest, erweitere deine Filter. Falls du eine passende Klausur mit Erlaubnis teilen darfst, kannst du sie auch ohne Konto hochladen.'],
];

export default function HomeFaq() {
  return (
    <section className="landing-faq landing-shell" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Häufige Fragen</h2>
      <div className="landing-faq-questions">
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}<span aria-hidden="true">+</span></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      <a className="landing-text-link" href="/uploadregeln">Uploadregeln lesen <span aria-hidden="true">↗</span></a>
    </section>
  );
}
