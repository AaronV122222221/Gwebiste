import SiteHeader from '../../site-header';

const countries = [
  [
    "Baden-Württemberg",
    "baden-wuerttemberg"
  ],
  [
    "Bayern",
    "bayern"
  ],
  [
    "Berlin",
    "berlin"
  ],
  [
    "Brandenburg",
    ""
  ],
  [
    "Bremen",
    "bremen"
  ],
  [
    "Hamburg",
    "hamburg"
  ],
  [
    "Hessen",
    "hessen"
  ],
  [
    "Mecklenburg-Vorpommern",
    "mecklenburg-vorpommern"
  ],
  [
    "Niedersachsen",
    "niedersachsen"
  ],
  [
    "Nordrhein-Westfalen",
    "nrw"
  ],
  [
    "Rheinland-Pfalz",
    "rheinland-pfalz"
  ],
  [
    "Saarland",
    "saarland"
  ],
  [
    "Sachsen",
    "sachsen"
  ],
  [
    "Sachsen-Anhalt",
    "sachsen-anhalt"
  ],
  [
    "Schleswig-Holstein",
    "schleswig-holstein"
  ],
  [
    "Thüringen",
    "privatkopie"
  ]
];
const source = 'https://fragdenstaat.de/kampagnen/verschlusssache-pruefung/';

const officialSources: Record<string, string> = {
  'schleswig-holstein': 'https://www.schleswig-holstein.de/DE/landesregierung/themen/bildung-hochschulen/zentrale-abschluesse/allg-zentralabitur/Zentralabitur_Pruefungsaufgangen?nn=0a1f2038-c406-4431-b461-f47d36684568',
};

export const metadata = { title: 'Abiturprüfungen nach Bundesland | Altklausuro' };

export default function AbiturSources() {
  return (
    <>
      <SiteHeader />
      <main className="legal-page">
        <a href="/archiv">Zurück zum Archiv</a>
        <h1>Abiturprüfungen nach Bundesland</h1>
        <p>Wähle dein Bundesland. Auf FragDenStaat und den dort verlinkten Landesportalen findest du verfügbare Abituraufgaben nach Fach und Jahr. Bei manchen Bundesländern führt der Link zu Hinweisen, wie du die Prüfungen einsehen oder anfragen kannst.</p>
        <ul style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 220px),1fr))',gap:'12px 24px',paddingInlineStart:20}}>
          {countries.map(([name, slug]) => (
            <li key={name}><a style={{textDecoration:'underline',textUnderlineOffset:3}} href={officialSources[slug] ?? (slug ? source + 'app/' + slug + '/' + (slug === 'privatkopie' ? '' : '?type=abitur') : source + 'prufungen-anfragen/')}>{name}</a></li>
          ))}
        </ul>
      </main>
    </>
  );
}
