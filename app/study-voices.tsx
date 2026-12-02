const voices = [
  {
    initials: 'JB',
    name: 'Jade Bowler',
    identity: 'UnJaded Jade',
    quote: "it's how you ANALYSE how you did and learn from it!",
    tip: 'Geh nach der Probeklausur deine Fehler durch. Schreib bei jeder Lücke auf, welcher Schritt dir gefehlt hat.',
    href: 'https://www.youtube.com/watch?v=LxkjjU42h8s',
    label: 'Video über Altklausuren',
  },
  {
    initials: 'AA',
    name: 'Ali Abdaal',
    identity: 'Study-Creator',
    quote: 'testing yourself at every stage of the revision process',
    tip: 'Beantworte Fragen aus dem Kopf und schlage danach nach, was du vergessen hast. Das geht schon bei der ersten Wiederholung.',
    href: 'https://aliabdaal.com/studying/how-to-study-active-recall-the-high-utility-technique-you-should-be-using/',
    label: 'Artikel über Active Recall',
  },
];

export default function StudyVoices() {
  return (
    <section className="study-voices" aria-labelledby="voices-heading">
      <div className="landing-shell">
        <h2 id="voices-heading">So üben Study-Creator</h2>
        <p className="study-voices-intro">Zwei öffentliche Lerntipps aus Videos und Artikeln. Die Zitate beziehen sich auf die Lernmethode.</p>
        <div className="study-voices-grid">
          {voices.map((voice) => (
            <figure className="study-voice" key={voice.name}>
              <figcaption>
                <span className="study-portrait" aria-hidden="true">{voice.initials}</span>
                <div><strong>{voice.name}</strong><span>{voice.identity}</span></div>
              </figcaption>
              <blockquote cite={voice.href} lang="en">“{voice.quote}”</blockquote>
              <p>{voice.tip}</p>
              <a href={voice.href} className="landing-text-link">{voice.label} <span aria-hidden="true">↗</span></a>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
