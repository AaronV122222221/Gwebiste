import Inquiry from './inquiry';
import SiteHeader from '../site-header';
import {Provider} from '../provider';

export const metadata={title:'Impressum und Kontakt | Altklausuro', alternates:{canonical:'/impressum'}};
export default function Impressum(){
 return <><SiteHeader/><main className="legal-page">
 <h1>Impressum</h1>
 <section><h2>Anbieter von Altklausuro</h2><Provider/></section>
 <section><h2>Kontakt für Nutzer und Behörden</h2>
 <p>Die oben genannte E-Mail-Adresse ist die Kontaktstelle für Nutzer und Behörden nach Art. 11 und 12 des Digital Services Act. Anfragen sind auf Deutsch und Englisch möglich.</p>
 <Inquiry/>
 <p>Ein Dokument verletzt deine Rechte oder enthält persönliche Daten? Du kannst es <a href="/archiv?legal=report">ohne Anmeldung melden</a>. Für andere Inhalte schick uns den Link und eine kurze Beschreibung per E-Mail.</p>
 <p><a href="/datenschutz">Datenschutz und Auskunft</a> · <a href="/agb">Nutzungsbedingungen</a></p>
 </section></main></>
}
