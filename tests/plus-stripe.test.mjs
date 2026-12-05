import { createHmac } from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import { plusTestConfig, verifyStripeSignature } from '../lib/plus-stripe.mjs';

test('checkout is disabled by default, in production and with live credentials', () => {
  const env = {
    PLUS_TEST_ENABLED: 'true',
    PLUS_TEST_SUPABASE_URL: 'https://test.example',
    NEXT_PUBLIC_SUPABASE_URL: 'https://test.example',
    STRIPE_TEST_SECRET_KEY: 'sk_test_example',
    STRIPE_TEST_PLUS_PRICE_ID: 'price_example',
    STRIPE_TEST_WEBHOOK_SECRET: 'whsec_example',
  };
  assert.ok(plusTestConfig(env));
  assert.equal(plusTestConfig({}), null);
  assert.equal(plusTestConfig({ ...env, VERCEL_ENV: 'production' }), null);
  assert.equal(plusTestConfig({ ...env, STRIPE_TEST_SECRET_KEY: 'sk_live_example' }), null);
  assert.equal(plusTestConfig({ ...env, NEXT_PUBLIC_SUPABASE_URL: 'https://live.example' }), null);
});

test('webhook accepts authentic fresh payloads and rejects changed or stale ones', () => {
  const timestamp = 1796460000;
  const body = '{"livemode":false}';
  const secret = 'whsec_example';
  const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
  const header = `t=${timestamp},v1=${signature}`;
  assert.ok(verifyStripeSignature(body, header, secret, timestamp * 1000));
  assert.equal(verifyStripeSignature('{}', header, secret, timestamp * 1000), false);
  assert.equal(verifyStripeSignature(body, header, secret, (timestamp + 301) * 1000), false);
});
