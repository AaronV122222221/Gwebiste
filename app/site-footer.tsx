import './document-pages.css';

export default function SiteFooter(){return <div className="site-footer-wrap"><footer className="site-footer"><div className="footer-brand"><a className="wordmark" href="/">Altklausuro</a><p>Altklausuren für Bayerns Gymnasien.</p></div><nav aria-label="Footer"><a href="/impressum">Impressum</a><a href="/agb">AGB</a><a href="/datenschutz">Datenschutz</a><a href="/uploadregeln">Uploadregeln</a><a href="/archiv?legal=report">Inhalt melden</a></nav><small>© {new Date().getFullYear()} Altklausuro</small></footer></div>}
