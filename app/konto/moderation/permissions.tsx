import { useEffect, useState } from 'react';
import { supabase as db } from '../../../lib/supabase';

export type PermissionRecord = {
  document_id: string;
  title: string;
  document_status: string;
  submitted_by: string;
  document_path: string;
  proof_path: string;
  grantor: string | null;
  grantor_role: string | null;
  valid_through: string | null;
  usage_scope: string;
  submitted_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  decision: string | null;
};

const dateTime = (value: string) => new Date(value).toLocaleString('de-DE', {timeZone: 'Europe/Berlin'});

export default function PermissionLog({version}: {version: number}) {
  const [open, setOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const [rows, setRows] = useState<PermissionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [proof, setProof] = useState<{id: string; url: string} | null>(null);
  const [proofLoading, setProofLoading] = useState(false);

  useEffect(() => {
    if (!open || !db) return;
    let active = true;
    setLoading(true);
    setError('');
    setProof(null);
    void db.rpc('upload_permission_log', {page_offset: offset}).then(result => {
      if (!active) return;
      setRows(result.error ? [] : result.data ?? []);
      if (result.error) setError('Das Freigabeprotokoll konnte nicht geladen werden.');
      setLoading(false);
    });
    return () => {active = false;};
  }, [open, offset, version]);

  async function link(record: PermissionRecord) {
    if (!db || proofLoading) return;
    setError('');
    setProof(null);
    setProofLoading(true);
    try {
      const result = await db.storage.from('upload-permissions').createSignedUrl(record.proof_path, 120);
      if (result.error) throw result.error;
      setProof({id: record.document_id, url: result.data.signedUrl});
    } catch {
      setError('Der Freigabebeleg konnte nicht geöffnet werden.');
    } finally {
      setProofLoading(false);
    }
  }

  return <details className="moderation-reports" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Freigabeprotokoll</summary>
    {error && <p role="alert">{error}</p>}
    {loading && <p role="status">Freigaben werden geladen.</p>}
    {!loading && !error && rows.length === 0 && <p>Keine Freigaben auf dieser Seite.</p>}
    {!loading && rows.length > 0 && <div className="moderation-table-scroll"><table>
      <thead><tr><th scope="col">Dokument und Upload</th><th scope="col">Freigabe</th><th scope="col">Prüfung</th><th scope="col">Beleg</th></tr></thead>
      <tbody>{rows.slice(0,25).map(row => <tr key={row.document_id}>
        <th scope="row">{row.title}<br/><small>{dateTime(row.submitted_at)}</small>
          <details><summary>Dokument- und Konto-ID</summary>
            <small>Dateiversion: {row.document_path}<br/>Konto: {row.submitted_by}</small>
          </details>
        </th>
        <td>{row.valid_through ? <>{row.grantor}{row.grantor_role && ' · ' + row.grantor_role}<br/>{row.usage_scope}<br/>{row.valid_through === 'infinity' ? 'Unbefristet' : 'Gültig bis ' + row.valid_through}</> : 'Angaben noch nicht geprüft'}</td>
        <td>{row.decision === 'approved' ? (row.document_status === 'approved' ? 'Angenommen' : 'Gesperrt') : row.decision === 'rejected' ? 'Abgelehnt' : 'Offen'}
          {row.reviewed_at && <><br/>{dateTime(row.reviewed_at)}<br/><small>Prüfer: {row.reviewed_by}</small></>}
        </td>
        <td><button className="secondary" onClick={() => void link(row)} disabled={proofLoading}>Link erstellen</button>
          {proof?.id === row.document_id && <p><a href={proof.url} target="_blank" rel="noopener noreferrer">Freigabe öffnen</a></p>}
        </td>
      </tr>)}</tbody>
    </table></div>}
    {(offset > 0 || rows.length > 25) && <p className="moderation-actions">
      <button className="secondary" disabled={loading || offset === 0} onClick={() => setOffset(offset - 25)}>Zurück</button>
      <button className="secondary" disabled={loading || rows.length <= 25} onClick={() => setOffset(offset + 25)}>Weiter</button>
    </p>}
  </details>;
}
