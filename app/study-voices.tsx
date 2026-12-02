const voices = [
  {
    initials: 'JB',
    name: 'Jade Bowler (UnJaded Jade)',
    quote: "it's how you ANALYSE how you did and learn from it!",
    tip: 'Jade empfiehlt in ihrem Video, alte Prüfungen auszuwerten. Geh deine Fehler durch und markiere, ob dir Wissen fehlte, du die Aufgabe falsch gelesen hast oder der Ansatz nicht gepasst hat.',
    href: 'https://www.youtube.com/watch?v=LxkjjU42h8s',
  },
  {
    initials: 'AA',
    name: 'Ali Abdaal',
    quote: 'testing yourself at every stage of the revision process',
    tip: 'Ali beschreibt aktives Abrufen als Selbsttest während des Lernens. Beantworte eine Frage aus dem Kopf und schlage danach nach, was dir gefehlt hat.',
    href: 'https://aliabdaal.com/studying/how-to-study-active-recall-the-high-utility-technique-you-should-be-using/',
  },
];

export default function StudyVoices() {
  return (
    <div className="study-tips">
      <h3>Wie Study-Creator beim Üben vorgehen</h3><p className="practice-note">Öffentliche Lerntipps von Jade Bowler und Ali Abdaal.</p>
      {voices.map((voice) => (
        <figure key={voice.name}>
          <figcaption><span className="study-initials" aria-hidden="true">{voice.initials}</span><a href={voice.href}>{voice.name} <span aria-hidden="true">↗</span></a></figcaption>
          <blockquote lang="en" cite={voice.href}>„{voice.quote}“</blockquote>
          <p>{voice.tip}</p>
        </figure>
      ))}
    </div>
  );
}
