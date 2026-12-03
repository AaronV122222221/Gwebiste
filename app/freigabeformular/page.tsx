import './print.css';

export const metadata = {title: 'Freigabe einer Schulaufgabe | Altklausuro'};

export default function PermissionForm() {
  return <main className="legal-page permission-form">
    <p className="permission-print-help">Dieses Formular über das Druckmenü deines Browsers ausdrucken.</p>
    <h1>Freigabe einer Schulaufgabe für Altklausuro</h1>
    <p>Schule: __________________________________________________</p>
    <p>Fach, Klasse und Datum der Schulaufgabe: __________________________</p>
    <p>Seitenzahl des beigefügten Aufgabenblatts: __________________________</p>
    <p>Ich bestätige, dass ich das beigefügte Aufgabenblatt in genau dieser Fassung für die folgende Nutzung freigeben darf. Soweit weitere Personen Rechte daran haben, liegen die nötigen Zustimmungen vor. Die Fassung enthält kein geschütztes Fremdmaterial, für das die Online-Freigabe fehlt.</p>
    <p>Ich erlaube der einreichenden Person, das Aufgabenblatt zu fotografieren oder zu scannen und zusammen mit diesem Formular an Altklausuro zu senden.</p>
    <p>Ich räume Aaron Siebold für Altklausuro das einfache Recht ein, diese Fassung zu speichern, dafür technisch zu vervielfältigen und auf midavate.com als Übungsmaterial für registrierte Nutzer anzuzeigen. Die Freischaltung über Credits ist eingeschlossen.</p>
    <p>Freigabe gültig bis einschließlich: __________________________________</p>
    <p>Urheberangabe im Archiv (gewünschte Angabe): _______________________</p>
    <p>Name und Funktion der freigebenden Person: _________________________</p>
    <p>Dienstliche E-Mail für Rückfragen: __________________________________</p>
    <p>Datum und Unterschrift: __________________________________________</p>
    <p className="permission-form-contact">Verantwortlich: Aaron Siebold, In der Au 3, Hechendorf · <a href="mailto:aaronlieven.siebold@gmail.com">aaronlieven.siebold@gmail.com</a><br/>
    Datenschutz und Aufbewahrung des Freigabebelegs: <a href="https://midavate.com/datenschutz">midavate.com/datenschutz</a></p>
  </main>;
}
