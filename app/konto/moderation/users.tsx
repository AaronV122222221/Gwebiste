import { useState } from 'react';
import { supabase as db } from '../../../lib/supabase';

type Account = {
  id: string;
  email: string | null;
  is_admin: boolean;
  is_moderator: boolean;
};

export default function ModerationUsers() {
  const [rows, setRows] = useState<Account[] | null>(null);
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function load(pageOffset: number) {
    if (!db || busy) return;
    setBusy(true);
    setMessage('');
    try {
      const result = await db.rpc('moderation_users', {page_offset: pageOffset});
      if (result.error) throw result.error;
      setRows(result.data);
      setOffset(pageOffset);
    } catch {
      setMessage('Nutzer konnten nicht geladen werden.');
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(account: Account) {
    if (!db || busy) return;
    const enabled = !account.is_moderator;
    setBusy(true);
    setMessage('');
    try {
      const result = await db.rpc('set_upload_moderator', {account_id: account.id, enabled});
      if (result.error) throw result.error;
      setRows(current => current?.map(row => row.id === account.id ? {...row, is_moderator: enabled} : row) ?? null);
      setMessage(enabled ? 'Moderatorrechte vergeben.' : 'Moderatorrechte entzogen.');
    } catch {
      setMessage('Die Rolle konnte nicht geändert werden.');
    } finally {
      setBusy(false);
    }
  }

  return <details className="moderation-reports" onToggle={event => {
    if (event.currentTarget.open && rows === null) void load(0);
  }}>
    <summary>Nutzer verwalten</summary>
    {message && <p role="status">{message}</p>}
    {rows === null && <button className="secondary" disabled={busy} onClick={() => load(0)}>{busy ? 'Lädt …' : 'Nutzer laden'}</button>}
    {rows?.length === 0 && <p>Keine Konten auf dieser Seite.</p>}
    {Boolean(rows?.length) && <div className="moderation-table-scroll"><table>
      <thead><tr><th scope="col">Konto</th><th scope="col">Rolle</th><th scope="col">Aktion</th></tr></thead>
      <tbody>{rows?.slice(0, 50).map(account => <tr key={account.id}>
        <th scope="row">{account.email ?? account.id}</th>
        <td>{account.is_admin ? 'Admin' : account.is_moderator ? 'Moderator' : 'Nutzer'}</td>
        <td>{!account.is_admin && <button className="secondary" disabled={busy} onClick={() => changeRole(account)}>
          {account.is_moderator ? 'Moderatorrechte entziehen' : 'Zum Moderator machen'}
        </button>}</td>
      </tr>)}</tbody>
    </table></div>}
    {(offset > 0 || (rows?.length ?? 0) > 50) && <p className="moderation-actions">
      <button className="secondary" disabled={busy || offset === 0} onClick={() => load(offset - 50)}>Zurück</button>
      <button className="secondary" disabled={busy || (rows?.length ?? 0) <= 50} onClick={() => load(offset + 50)}>Weiter</button>
    </p>}
  </details>;
}
