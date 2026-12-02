const tips = [
  {
    name: 'UnJaded Jade',
    text: 'Geh nach der Probeklausur deine Fehler durch.',
    href: 'https://www.youtube.com/watch?v=LxkjjU42h8s',
  },
  {
    name: 'Ali Abdaal',
    text: 'Ruf die Antwort aus dem Kopf ab, bevor du nachschaust.',
    href: 'https://aliabdaal.com/studying/how-to-study-active-recall-the-high-utility-technique-you-should-be-using/',
  },
];

export default function StudyVoices() {
  return (
    <div className="practice-tips">
      <h3>So üben Study-Creator</h3>
      <ul>
        {tips.map((tip) => (
          <li key={tip.name}>
            <a href={tip.href}>{tip.name} <span aria-hidden="true">↗</span></a>
            <span>{tip.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
