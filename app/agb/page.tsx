import type { Metadata } from 'next';
import SiteHeader from '../site-header';

export const metadata: Metadata = {
  title: 'Allgemeine Geschäftsbedingungen | Altklausuro',
  alternates: { canonical: '/agb' },
};

const contact = 'aaronlieven.siebold@gmail.com';

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="legal-page">
        <h1>Allgemeine Geschäftsbedingungen</h1>
        <p className="legal-lead">Nutzungsbedingungen für Altklausuro. Stand 12. Dezember 2026.</p>

        <section>
          <h2>1. Angebot und Kontakt</h2>
          <p>Altklausuro ist ein Online-Archiv zur Vorbereitung auf Schulaufgaben und andere Leistungsnachweise an bayerischen Gymnasien. Du kannst im Archiv suchen, Beispiele ansehen und mit einem Konto freigegebene Aufgabenblätter öffnen oder eigene Beiträge einreichen. Titel, Fach und Thema sind nach der Freigabe öffentlich sichtbar.</p>
          <p>Anbieter ist <a href="/impressum">Aaron Siebold</a>. Du erreichst ihn unter <a href={`mailto:${contact}`}>{contact}</a>. Dieselbe Adresse kannst du für Fragen zu diesen Bedingungen oder zu einer Moderationsentscheidung nutzen. Informationen zur Verarbeitung personenbezogener Daten findest du in den <a href="/datenschutz">Datenschutzhinweisen</a>.</p>
        </section>

        <section>
          <h2>2. Konto und Registrierung</h2>
          <p>Für ein Konto musst du mindestens 16 Jahre alt sein. Wenn du minderjährig bist, brauchst du die Zustimmung deiner gesetzlichen Vertretung, soweit für den Vertragsschluss gesetzlich erforderlich. Verwende eine E-Mail-Adresse, auf die du Zugriff hast, und halte deine Zugangsdaten geheim.</p>
          <p>Bei der Registrierung stimmst du diesen Bedingungen zu. Der Nutzungsvertrag kommt mit der Freischaltung deines Kontos zustande. Das Konto ist kostenlos.</p>
        </section>

        <section>
          <h2>3. Credits und Dokumentzugriff</h2>
          <p>Ein neues Konto erhält 3 Credits. Für ein Aufgabenblatt, das die Moderation zur Veröffentlichung freigibt, erhält dein Konto 5 Credits. Die erste Freischaltung eines regulären Dokuments kostet 1 Credit. Freigeschaltete Dokumente kannst du erneut öffnen, solange sie im Archiv verfügbar sind. Muster und deine eigenen freigegebenen Uploads kosten keine Credits.</p>
          <p>Credits sind kontogebunden und dienen ausschließlich zum Freischalten von Dokumenten. Du kannst sie weder kaufen noch übertragen oder auszahlen lassen. Bei einer fehlerhaften Abbuchung kannst du dich an den Betreiber wenden.</p>
        </section>

        <section>
          <h2>4. Aufgabenblätter einreichen</h2>
          <p>Reiche nur eine erlaubte, anonymisierte Kopie einer abgeschlossenen Prüfung zusammen mit der <a href="/freigabeformular">unterschriebenen Freigabe</a> einer berechtigten Person ein. Die Freigabe muss genau die eingereichte Fassung und alle darin enthaltenen fremden Aufgaben, Texte, Bilder und Lösungen abdecken. Für eigene Bestandteile musst du selbst zur Freigabe berechtigt sein. Entferne Namen, Noten, Unterschriften und sonstige personenbezogene Angaben aus dem Aufgabenblatt. Anonymisierte eigene Notizen und Lösungswege dürfen auf dem Blatt bleiben. Weitere Hinweise findest du in den <a href="/uploadregeln">Uploadregeln</a>.</p>
          <p>Die Moderation prüft den Upload vor der Veröffentlichung und kann ihn bei fehlender oder unklarer Freigabe, personenbezogenen Angaben, Rechtsverletzungen oder fehlendem Bezug zum Archiv ablehnen. Der unterschriebene Freigabebeleg dient der Prüfung und dem Nachweis der Nutzungsrechte. Er wird unabhängig vom Aufgabenblatt aufbewahrt und bleibt außerhalb des Archivs.</p>
        </section>

        <section>
          <h2>5. Rechte an den Aufgabenblättern</h2>
          <p>Altklausuro speichert und vervielfältigt das Aufgabenblatt im Rahmen der eingereichten Freigabe und macht es nach der Moderation registrierten Nutzern auf altklausuro.de zum Üben zugänglich. Die Rechte der Urheber bleiben bei ihnen. Soweit die eingereichte Fassung eigene geschützte Teile von dir enthält und du darüber verfügen darfst, erlaubst du Altklausuro mit dem Einreichen auch deren Speicherung, Vervielfältigung und Anzeige im selben Umfang.</p>
          <p>Du darfst die Archivdokumente für deine eigene Prüfungsvorbereitung verwenden und im Rahmen der jeweiligen Freigabe herunterladen und ausdrucken. Für eine Weitergabe, Veröffentlichung oder einen Verkauf brauchst du eine gesetzliche Erlaubnis oder die Zustimmung der jeweiligen Rechteinhaber. Gesetzlich erlaubte Nutzungen und ausdrücklich ausgewiesene Lizenzen bleiben gültig.</p>
        </section>

        <section>
          <h2>6. Faire Nutzung und Moderation</h2>
          <p>Unzulässig sind rechtswidrige Beiträge, das Umgehen von Zugangsbeschränkungen, die Manipulation von Credits oder Bewertungen und das massenhafte automatisierte Abrufen zugangsbeschränkter Archivdokumente.</p>
          <p>Menschen prüfen Einreichungen und Meldungen anhand der Uploadregeln. Wir verwenden dafür keine automatisierten Inhaltsentscheidungen. Die Reihenfolge im Archiv bestimmst du mit deinen Filtern und der Sortierung nach Datum oder Likes. Bei konkreten Anhaltspunkten für einen Verstoß kann der Betreiber die Anzeige eines Inhalts vorübergehend einschränken und ihn bei einem bestätigten Verstoß entfernen. Bei erheblichen oder wiederholten Verstößen oder bei einer akuten Gefahr für den Dienst kann der Kontozugang im erforderlichen Umfang gesperrt werden. Betroffene erhalten, soweit gesetzlich vorgesehen, eine Begründung und Hinweise auf mögliche Rechtsbehelfe. Den Grund einer Ablehnung oder Sperrung findest du unter Konto → Uploads. Du kannst kostenlos per E-Mail mit Dokumentlink und Begründung um erneute Prüfung bitten. Der Rechtsweg bleibt offen.</p>
        </section>

        <section>
          <h2>7. Inhalte melden</h2>
          <p>Nutze <a href="/archiv?legal=report">Inhalt melden</a> oder sende deine Meldung an <a href={`mailto:${contact}`}>{contact}</a>. Gib den genauen Link zum Dokument an, erkläre, warum du den Inhalt für rechtswidrig hältst, und bestätige, dass deine Angaben nach bestem Wissen richtig und vollständig sind. Nenne deinen Namen und deine E-Mail-Adresse, soweit das Gesetz für die betreffende Meldung keine Ausnahme vorsieht.</p>
          <p>Das Formular bestätigt den Eingang direkt mit einer Vorgangsnummer. Bei angegebener E-Mail-Adresse informieren wir dich über die Entscheidung und deine Möglichkeiten, sie überprüfen zu lassen. Auch eine Meldung ohne Kontaktdaten prüfen wir.</p>
        </section>

        <section>
          <h2>8. Konto beenden und gesetzliche Rechte</h2>
          <p>Du kannst dein Konto jederzeit unter <a href="/konto">Konto → Sicherheit</a> löschen. Damit endet die Kontonutzung und der Zugang zu deinen Credits und Freischaltungen. Informationen zum Umgang mit Daten nach der Löschung stehen in den Datenschutzhinweisen.</p>
          <p>Welche Aufgaben in deiner nächsten Prüfung vorkommen, entscheidet deine Schule. Die Archivmaterialien dienen der Vorbereitung. Für Haftung, Mängel und sonstige Verbraucherrechte gelten die gesetzlichen Vorschriften.</p>
        </section>
      </main>
    </>
  );
}
