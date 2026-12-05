import { createClient } from '@supabase/supabase-js';
import { plusTestConfig, verifyStripeSignature } from '../../../../lib/plus-stripe.mjs';

export async function POST(request: Request) {
  const config = plusTestConfig();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !url || !serviceKey) return new Response(null, { status: 404 });

  const body = await request.text();
  if (!verifyStripeSignature(body, request.headers.get('stripe-signature') ?? '', config.secret)) {
    return new Response(null, { status: 400 });
  }
  const event = JSON.parse(body);
  const session = event.data?.object;
  if (event.livemode !== false || event.type !== 'checkout.session.completed' ||
      session?.livemode !== false || session.mode !== 'payment' || session.payment_status !== 'paid' ||
      session.metadata?.product !== 'altklausuro_plus_test') return new Response(null, { status: 204 });

  const expiry = new Date((event.created + 30 * 86400) * 1000).toISOString();
  const db = createClient(url, serviceKey);
  const { error } = await db.from('plus_test_passes').upsert({
    checkout_session_id: session.id,
    user_id: session.client_reference_id,
    expires_at: expiry,
  }, { onConflict: 'checkout_session_id', ignoreDuplicates: true });
  return new Response(null, { status: error ? 503 : 204 });
}
