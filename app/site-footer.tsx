import './document-pages.css';

export default function SiteFooter(){return <div className="site-footer-wrap"><footer className="site-footer"><div className="footer-brand"><a className="wordmark" href="/">Altklausuro</a><p>Deine Klausur. Die nächste Übung für andere.</p></div><nav aria-label="Footer"><a href="/datenschutz">Datenschutz</a><a href="/uploadregeln">Uploadregeln</a><a href="/archiv?legal=report">Inhalt melden</a></nav><small>© {new Date().getFullYear()} Altklausuro</small></footer></div>}
