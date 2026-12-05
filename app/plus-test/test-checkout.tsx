'use client';

import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function TestCheckout() {
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function startCheckout() {
    setBusy(true);
    setNotice('');
    try {
      const session = (await supabase?.auth.getSession())?.data.session;
      if (!session) {
        setNotice('Melde dich zuerst mit deinem Testkonto an und öffne diese Seite erneut.');
        return;
      }
      const response = await fetch('/api/plus-test/checkout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!response.ok) throw new Error();
      const { url } = await response.json();
      window.location.assign(url);
    } catch {
      setNotice('Der Test-Checkout ist gerade nicht erreichbar.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" disabled={busy} onClick={startCheckout}>Stripe-Testcheckout öffnen</button>
      {notice && <p role="status">{notice}</p>}
    </>
  );
}
