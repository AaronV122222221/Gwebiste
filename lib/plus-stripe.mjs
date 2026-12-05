import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyStripeSignature(body, header, secret, now = Date.now()) {
  const fields = header.split(',').map(field => field.trim().split('='));
  const timestamp = fields.find(([key]) => key === 't')?.[1];
  if (!timestamp || !/^\d+$/.test(timestamp) || Math.abs(now / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest();
  return fields.some(([key, value]) => key === 'v1' && /^[a-f0-9]{64}$/.test(value ?? '') &&
    timingSafeEqual(expected, Buffer.from(value, 'hex')));
}

export function plusTestConfig(env = process.env) {
  const { PLUS_TEST_ENABLED, PLUS_TEST_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_URL,
    VERCEL_ENV, STRIPE_TEST_SECRET_KEY: key,
    STRIPE_TEST_PLUS_PRICE_ID: price, STRIPE_TEST_WEBHOOK_SECRET: secret } = env;
  if (PLUS_TEST_ENABLED !== 'true' || VERCEL_ENV === 'production' ||
      !PLUS_TEST_SUPABASE_URL || PLUS_TEST_SUPABASE_URL !== NEXT_PUBLIC_SUPABASE_URL ||
      !key?.startsWith('sk_test_') || !price?.startsWith('price_') || !secret?.startsWith('whsec_')) return null;
  return { key, price, secret };
}
