import {useEffect, useState} from 'react';
import {supabase as db} from '../../../lib/supabase';

type Upload = {
  id: string;
  title: string;
  upload_status: string;
  uploaded_at: string;
  uploader_name: string | null;
  uploader_email: string | null;
  document_path: string | null;
  proof_path: string | null;
  has_text: boolean;
};

const pageSize = 50;
const statusLabels: Record<string, string> = {pending:'Offen', approved:'Angenommen', rejected:'Abgelehnt / gesperrt'};

async function loadPage(cursor: Upload | null): Promise<Upload[]> {
  if (!db) throw Error('Verbindung fehlt.');
  const result = await db.rpc('admin_upload_history', {
    before_time: cursor?.uploaded_at ?? null, before_id: cursor?.id ?? null,
  });
  if (result.error) throw result.error;
  return result.data;
}

function csvCell(value: string | null) {
  const text = value ?? '';
  const safe = /^[\s\uFEFF]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export default function UploadHistory({version}: {version: number}) {
  const [expanded, setExpanded] = useState(false);
  const [rows, setRows] = useState<Upload[]>([]);
  const [cursors, setCursors] = useState<(Upload | null)[]>([null]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<{title: string; url?: string; text?: string} | null>(null);
  const cursor = cursors[cursors.length - 1];

  useEffect(() => {
    if (!expanded) return;
    let active = true;
    setLoading(true);
    setError('');
    void loadPage(cursor).then(result => {
      if (active) setRows(result);
    }).catch(() => {
      if (active) {setRows([]); setError('Die Upload-Historie konnte nicht geladen werden.');}
    }).finally(() => {if (active) setLoading(false);});
    return () => {active = false;};
  }, [expanded, cursor, version]);

  async function showFile(row: Upload, proof: boolean) {
    if (!db || opening) return;
    setOpening(true);
    setError('');
    setPreview(null);
    const title = proof ? 'Freigabe für ' + row.title : row.title;
    try {
      const path = proof ? row.proof_path : row.document_path;
      if (path) {
        const result = await db.storage.from(proof ? 'upload-permissions' : 'exams').createSignedUrl(path, 120);
        if (result.error) throw result.error;
        setPreview({title, url: result.data.signedUrl});
      } else if (!proof && row.has_text) {
        const result = await db.rpc('admin_upload_text', {upload_id: row.id});
        if (result.error) throw result.error;
        setPreview({title, text: result.data});
      }
    } catch {
      setError('Die Datei konnte nicht geöffnet werden.');
    } finally {setOpening(false);}
  }

  async function exportCsv() {
    if (exporting) return;
    setExporting(true);
    setError('');
    const lines = [['Nutzername','E-Mail','Upload-Datum (UTC)','Titel','Status','Dokument-ID','Dokument-Dateipfad','Freigabe-Dateipfad'].map(csvCell).join(',')];
    try {
      let after: Upload | null = null;
      for (;;) {
        const batch = await loadPage(after);
        for (const row of batch.slice(0, pageSize)) {
          lines.push([row.uploader_name, row.uploader_email, new Date(row.uploaded_at).toISOString(), row.title,
            statusLabels[row.upload_status] ?? row.upload_status, row.id, row.document_path, row.proof_path].map(csvCell).join(','));
        }
        if (batch.length <= pageSize) break;
        after = batch[pageSize - 1];
      }
      const url = URL.createObjectURL(new Blob(['\uFEFF', lines.join('\r\n')], {type:'text/csv;charset=utf-8'}));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'altklausuro-uploads.csv';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError('Der CSV-Export ist fehlgeschlagen. Bitte versuche es erneut.');
    } finally {setExporting(false);}
  }

  return <details className="moderation-reports upload-history" onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary>Alle Uploads</summary>
    <div className="upload-history-toolbar">
    <button className="secondary" disabled={exporting || loading} onClick={() => void exportCsv()}>{exporting ? 'Export läuft …' : 'CSV exportieren'}</button>
    </div>
    {error && <p role="alert">{error}</p>}
    {loading ? <p role="status">Uploads werden geladen.</p> : rows.length ? <div className="moderation-table-scroll"><table>
      <thead><tr><th scope="col">Dokument</th><th scope="col">Nutzername</th><th scope="col">E-Mail</th><th scope="col">Upload-Datum</th><th scope="col">Status</th><th scope="col">Freigabe</th></tr></thead>
      <tbody>{rows.slice(0,pageSize).map(row => <tr key={row.id}>
        <th scope="row">{row.title}{(row.document_path || row.has_text) && <><br/><button className="secondary" disabled={opening} onClick={() => void showFile(row,false)}>Ansehen</button></>}</th>
        <td>{row.uploader_name ?? '–'}</td>
        <td>{row.uploader_email ?? '–'}</td>
        <td>{new Date(row.uploaded_at).toLocaleString('de-DE',{timeZone:'Europe/Berlin'})}</td>
        <td>{statusLabels[row.upload_status] ?? row.upload_status}</td>
        <td>{row.proof_path ? <button className="secondary" disabled={opening} onClick={() => void showFile(row,true)}>Beleg öffnen</button> : 'Kein Beleg'}</td>
      </tr>)}</tbody>
    </table></div> : !error && <p>Keine Uploads vorhanden.</p>}
    {!loading && (cursors.length > 1 || rows.length > pageSize) && <p className="moderation-actions">
      <button className="secondary" disabled={cursors.length === 1} onClick={() => setCursors(current => current.slice(0,-1))}>Zurück</button>
      <button className="secondary" disabled={rows.length <= pageSize} onClick={() => setCursors(current => [...current, rows[pageSize - 1]])}>Weiter</button>
    </p>}
    {preview && <section className="moderation-preview" aria-live="polite">
      <h3>{preview.title}</h3>
      {preview.url && <a className="secondary" href={preview.url} target="_blank" rel="noopener noreferrer">Datei im neuen Tab öffnen</a>}
      {preview.text && <pre className="document-text">{preview.text}</pre>}
      <button className="secondary" onClick={() => setPreview(null)}>Schließen</button>
    </section>}
  </details>;
}
