import { notFound } from 'next/navigation';
import { plusTestConfig } from '../../lib/plus-stripe.mjs';
import TestCheckout from './test-checkout';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

export default function PlusTestPage() {
  if (!plusTestConfig()) notFound();

  return (
    <main className="legal-page">
      <h1>Altklausuro Plus testen</h1>
      <p>30 Tage unbegrenzt Klausuren ansehen. Der Checkout nimmt nur Testzahlungen an.</p>
      <TestCheckout />
    </main>
  );
}
