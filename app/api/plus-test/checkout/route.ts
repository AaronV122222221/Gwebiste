import { createClient } from '@supabase/supabase-js';
import { plusTestConfig } from '../../../../lib/plus-stripe.mjs';

export async function POST(request: Request) {
  const config = plusTestConfig();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!config || !url || !key) return new Response(null, { status: 404 });

  const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return Response.json({ error: 'Bitte melde dich an.' }, { status: 401 });
  const { data: { user }, error } = await createClient(url, key).auth.getUser(token);
  if (error || !user) return Response.json({ error: 'Bitte melde dich an.' }, { status: 401 });

  const origin = new URL(request.url).origin;
  const params = new URLSearchParams({
    mode: 'payment',
    'payment_method_types[0]': 'card',
    'line_items[0][price]': config.price,
    'line_items[0][quantity]': '1',
    client_reference_id: user.id,
    'metadata[product]': 'altklausuro_plus_test',
    success_url: `${origin}/plus-test?status=return`,
    cancel_url: `${origin}/plus-test`,
  });
  const stripe = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  });
  if (!stripe.ok) return Response.json({ error: 'Test-Checkout konnte nicht gestartet werden.' }, { status: 502 });
  const session = await stripe.json();
  if (session.livemode !== false || !session.url) return new Response(null, { status: 502 });
  return Response.json({ url: session.url });
}
