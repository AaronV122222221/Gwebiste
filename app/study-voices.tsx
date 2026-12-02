const voices = [
  {
    initials: 'JB',
    name: 'Jade Bowler (UnJaded Jade)',
    quote: "it's how you ANALYSE how you did and learn from it!",
    tip: 'Geh nach der Probeklausur deine Fehler durch und übe den Schritt, an dem du hängen geblieben bist.',
    href: 'https://www.youtube.com/watch?v=LxkjjU42h8s',
  },
  {
    initials: 'AA',
    name: 'Ali Abdaal',
    quote: 'testing yourself at every stage of the revision process',
    tip: 'Beantworte Fragen aus dem Kopf und schlage danach nach, was dir gefehlt hat.',
    href: 'https://aliabdaal.com/studying/how-to-study-active-recall-the-high-utility-technique-you-should-be-using/',
  },
];

export default function StudyVoices() {
  return (
    <div className="study-tips">
      <h3>Lerntipps von Study-Creatorn</h3>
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
