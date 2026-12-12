'use client';

import {useEffect, useState} from 'react';
import {supabase as db} from '../../../lib/supabase';
import SiteHeader from '../../site-header';
import './moderation.css';
import Inquiries,{replyTo} from './inquiries';
import ModerationUsers from './users';
import UploadHistory from './upload-history';
import PermissionLog, {type PermissionRecord} from './permissions';

type Submission = {
  id: string;
  title: string;
  subject: string;
  grade: number;
  created_at?: string;
  rights_note?: string;
  content?: string;
  file_path?: string;
};

type Report = {document_id:string;reply_to?:string;sender?:string;confirmed?:boolean;id: string; title: string; reason: string};

export default function ModerationPage() {
  const [access, setAccess] = useState<'loading'|'guest'|'denied'|'ready'|'error'>('loading');
  const [admin, setAdmin] = useState(false);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [reportsUnavailable, setReportsUnavailable] = useState(false);
  const [selected, setSelected] = useState<Submission | null>(null);
  const [unlimitedPermission, setUnlimitedPermission] = useState(false);
  const [permission, setPermission] = useState<PermissionRecord | null>(null);
  const [proofUrl, setProofUrl] = useState('');
  const [logVersion, setLogVersion] = useState(0);
  const [fileUrl, setFileUrl] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const client = db;
    if (!client) {
      setAccess('error');
      return;
    }
    let active = true;
    async function load() {
      if (!client) return;
      const {data: {user}} = await client.auth.getUser();
      if (!active) return;
      if (!user) {
        setAccess('guest');
        return;
      }
      const profile = await client.from('profiles').select('is_admin,is_moderator').eq('id', user.id).single();
      if (!active) return;
      if (profile.error || (!profile.data?.is_admin && !profile.data?.is_moderator)) {
        setAccess(profile.error ? 'error' : 'denied');
        return;
      }
      const [queue, flagged] = await Promise.all([
        client.rpc('pending_submissions'),
        profile.data?.is_admin ? client.rpc('list_reports') : Promise.resolve({data: [], error: null}),
      ]);
      if (!active) return;
      if (queue.error) {
        setAccess('error');
        return;
      }
      setSubmissions(queue.data ?? []);
      setReports(flagged.data ?? []);
      setReportsUnavailable(Boolean(flagged.error));
      setAdmin(profile.data?.is_admin === true);
      setAccess('ready');
    }
    void load().catch(() => { if (active) setAccess('error'); });
    const {data: {subscription}} = client.auth.onAuthStateChange(event => {
      if (event === 'SIGNED_OUT' && active) {
        active = false;
        setAccess('guest');
        setAdmin(false);
        setSubmissions([]);
        setReports([]);
        setSelected(null);
        setPermission(null);
        setProofUrl('');
        setFileUrl('');
      }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  async function review(submission: Submission) {
    if (!db || access !== 'ready' || busy) return;
    setSelected(submission);
    setFileUrl('');
    setProofUrl('');
    setPermission(null);
    setNotice('');
    setBusy(true);
    try {
      const result = await db.rpc('upload_permission_log', {page_offset: 0, for_document: submission.id});
      if (result.error) throw result.error;
      const record = result.data?.[0] as PermissionRecord | undefined;
      setPermission(record ?? null);
      setUnlimitedPermission(record?.valid_through === 'infinity');
      const urls = await Promise.all([
        submission.file_path ? db.storage.from('exams').createSignedUrl(submission.file_path, 120) : null,
        record ? db.storage.from('upload-permissions').createSignedUrl(record.proof_path, 120) : null,
      ]);
      setFileUrl(urls[0]?.data?.signedUrl ?? '');
      setProofUrl(urls[1]?.data?.signedUrl ?? '');
      if (urls.some(url => url?.error)) setNotice('Eine Datei konnte nicht geöffnet werden. Wähle Ansehen erneut.');
    } catch {
      setNotice('Die Einreichung konnte nicht geladen werden. Bitte versuche es erneut.');
    } finally {
      setBusy(false);
    }
  }

  async function decide(id: string, approve: boolean, fields?: FormData) {
    if (!db || access !== 'ready' || busy) return;
    if (approve && (!fields || selected?.id !== id || !permission || !proofUrl || !fileUrl)) return;
    if (approve && !window.confirm('Stimmen Beleg und Blatt überein? Prüfe alle Seiten, Metadaten, Fremdmaterial, anonyme Veröffentlichung, Titel und Thema. Keine vertrauliche oder noch ausstehende Prüfung freigeben.')) return;
    const explanation=approve?null:reasonForRestriction();
    if(!approve&&!explanation)return;
    setBusy(true);
    setNotice('');
    try {
      const {error} = approve && fields
        ? await db.rpc('approve_licensed_upload', {
          doc_id:id, verified_grantor:fields.get('grantor'), verified_role:permission?.grantor_role ?? null,
          verified_until:unlimitedPermission ? 'infinity' : fields.get('valid_through'),
        })
        : await db.rpc('restrict_archive_document', {doc_id:id, explanation});
      if (error) throw error;
      setSubmissions(rows => rows.filter(row => row.id !== id));
      setLogVersion(version => version + 1);
      if (selected?.id === id) {
        setSelected(null);
        setFileUrl('');
      }
      setNotice(approve ? 'Klausur freigegeben.' : 'Klausur abgelehnt.');
    } catch (error) {
      setNotice(typeof error === 'object' && error && 'message' in error ? String(error.message) : 'Die Entscheidung konnte nicht gespeichert werden.');
    } finally {
      setBusy(false);
    }
  }

  function reasonForRestriction(){
    const value=window.prompt('Für das hochladende Konto sichtbar. Nenne betroffene Stelle, konkrete Tatsachen und verletzte Regel (AGB oder Gesetz). Keine Daten der meldenden Person. 15 bis 1200 Zeichen.')?.trim();
    if(value&&(value.length<15||value.length>1200)){setNotice('Bitte 15 bis 1200 Zeichen als Grund angeben.');return null}
    return value;
  }
  async function resolveReport(report: Report, withdraw: boolean) {
    const id=report.id;
    const explanation=withdraw?reasonForRestriction():null;
    if(withdraw&&!explanation)return;
    if(report.reply_to&&!window.confirm('Bitte die meldende Person über Eingang, Entscheidung, Begründung, erneute Prüfung per E-Mail und Rechtsweg informieren. Ist die Antwort vorbereitet?'))return;
    if (!db || access !== 'ready' || busy) return;
    setBusy(true);
    setNotice('');
    try {
      const {error} = withdraw?await db.rpc('restrict_archive_document',{doc_id:report.document_id,notice_id:id,explanation}):await db.rpc('resolve_report',{report_id:id,withdraw:false});
      if (error) throw error;
      setReports(rows => rows.filter(row => row.id !== id));
      setNotice(withdraw ? 'Dokument gesperrt.' : 'Meldung abgeschlossen.');
    } catch {
      setNotice('Die Meldung konnte nicht bearbeitet werden. Bitte versuche es erneut.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <SiteHeader/>
    <main className="moderation-page">
      <a href="/konto">Zurück zum Konto</a>
      <h1>Moderation</h1>
      {access === 'loading' && <p role="status">Die Moderation wird geladen.</p>}
      {access === 'guest' && <p><a href="/anmelden">Melde dich mit deinem Admin-Konto an.</a></p>}
      {access === 'denied' && <p>Diese Seite ist nur für Admins und Moderatoren zugänglich.</p>}
      {access === 'error' && <p role="alert">Die Moderation konnte nicht geladen werden. <button onClick={() => window.location.reload()}>Erneut versuchen</button></p>}
      {access === 'ready' && <>
        {notice && <p className="account-notice" role="status">{notice}</p>}
        <h2>Uploads zur Prüfung ({submissions.length})</h2>
        {submissions.length === 0 ? <p>Keine Einreichungen zur Prüfung.</p> :
          <div className="moderation-table-scroll">
            <table>
              <thead><tr><th scope="col">Dokument</th><th scope="col">Fach / Klasse</th><th scope="col">Eingereicht</th><th scope="col">Aktionen</th></tr></thead>
              <tbody>{submissions.map(row => <tr key={row.id}>
                <th scope="row">{row.title}</th>
                <td>{row.subject} · {row.grade >= 12 ? 'Q' + row.grade : row.grade + '. Klasse'}</td>
                <td>{row.created_at ? new Date(row.created_at).toLocaleDateString('de-DE') : '–'}</td>
                <td><div className="moderation-actions">
                  <button className="secondary" disabled={busy} onClick={() => review(row)}>Ansehen</button>
                  
                  <button className="secondary" disabled={busy} onClick={() => decide(row.id, false)}>Ablehnen</button>
                </div></td>
              </tr>)}</tbody>
            </table>
          </div>}
        {selected && <section className="moderation-preview" aria-label="Dokumentvorschau">
          <h2 tabIndex={-1} ref={element => { element?.focus(); }}>{selected.title}</h2>
          {!permission && !busy && <p>Für diesen Upload liegt kein Freigabebeleg vor.</p>}
          {proofUrl && <p><a className="secondary" href={proofUrl} target="_blank" rel="noopener noreferrer">Unterschriebene Freigabe ansehen</a></p>}
          {permission && <form className="account-form" key={selected.id} onSubmit={event => {
            event.preventDefault();
            void decide(selected.id, true, new FormData(event.currentTarget));
          }}>
            <label>Name laut Freigabe<input name="grantor" required minLength={2} maxLength={120} defaultValue={permission.grantor ?? ''}/></label>
            <label className="checkbox"><input type="checkbox" checked={unlimitedPermission} onChange={event => setUnlimitedPermission(event.currentTarget.checked)}/> Der unterschriebene Beleg gilt unbefristet.</label>
            {!unlimitedPermission && <label>Freigabe gültig bis<input type="date" name="valid_through" required defaultValue={permission.valid_through === 'infinity' ? '' : permission.valid_through ?? ''}/></label>}
            <button className="primary" disabled={busy || !proofUrl || !fileUrl}>Nach Prüfung annehmen</button>
          </form>}
          <button className="secondary" disabled={busy} onClick={() => {setSelected(null);setFileUrl('');}}>Vorschau schließen</button>
          {selected.rights_note && <p><strong>Rechtehinweis</strong> {selected.rights_note}</p>}
          {selected.content && <pre className="document-text">{selected.content}</pre>}
          {busy && selected.file_path && !fileUrl && <p role="status">Dateivorschau wird geladen.</p>}
          {fileUrl && <><p><a href={fileUrl} target="_blank" rel="noreferrer">Datei in neuem Tab öffnen</a></p><iframe title={'Vorschau: ' + selected.title} src={fileUrl} sandbox=""/></>}
        </section>}
        {admin&&<Inquiries/>}
        {admin && <details className="moderation-reports">
          <summary>Inhaltsmeldungen{reportsUnavailable ? '' : ' (' + reports.length + ')'}</summary>
        {reportsUnavailable ? <p>Die Inhaltsmeldungen konnten nicht geladen werden.</p> : reports.length === 0 ? <p>Keine offenen Meldungen.</p> :
          <div className="moderation-table-scroll"><table>
            <thead><tr><th scope="col">Dokument</th><th scope="col">Grund</th><th scope="col">Aktionen</th></tr></thead>
            <tbody>{reports.map(report => <tr key={report.id}>
              <th scope="row"><a href={'/archiv/'+report.document_id} target="_blank" rel="noreferrer">{report.title}</a><br/><small>{report.id}</small></th><td style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{report.reason}<br/>{report.confirmed&&<small>Richtigkeit bestätigt</small>}<br/>{report.sender} {report.reply_to&&<a href={replyTo(report.reply_to,'Altklausuro · Meldung '+report.id)}>Antwort an {report.reply_to}</a>}</td>
              <td><div className="moderation-actions">
                <button className="secondary" disabled={busy} onClick={() => resolveReport(report, false)}>Erledigt</button>
                <button className="secondary" disabled={busy} onClick={() => resolveReport(report, true)}>Dokument sperren</button>
              </div></td>
            </tr>)}</tbody>
          </table></div>}
        </details>}
        {admin && <UploadHistory version={logVersion}/>}
        <PermissionLog version={logVersion}/>
        {admin && <ModerationUsers/>}
      </>}
    </main>
  </>;
}
