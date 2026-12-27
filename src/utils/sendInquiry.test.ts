import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWeb3FormsPayload,
  resolveWeb3FormsKey,
  sendInquiry,
} from './sendInquiry';

test('resolveWeb3FormsKey falls back to configured key and supports env override', () => {
  assert.equal(resolveWeb3FormsKey(undefined), '5d1a0397-9b06-461a-86d5-13b281e392eb');
  assert.equal(resolveWeb3FormsKey('   '), '5d1a0397-9b06-461a-86d5-13b281e392eb');
  assert.equal(resolveWeb3FormsKey('custom-override-key'), 'custom-override-key');
});

test('buildWeb3FormsPayload formats inquiry fields cleanly', () => {
  const payload = buildWeb3FormsPayload(
    {
      name: '  Rohan Kulkarni ',
      email: ' rohan@company.in ',
      phone: '',
      service: 'erp',
      message: '  Need custom ERP for 3 branches. ',
    },
    'Software and ERP',
    '5d1a0397-9b06-461a-86d5-13b281e392eb'
  );

  assert.equal(payload.access_key, '5d1a0397-9b06-461a-86d5-13b281e392eb');
  assert.equal(payload.subject, 'New inquiry from Rohan Kulkarni - Software and ERP');
  assert.equal(payload.name, 'Rohan Kulkarni');
  assert.equal(payload.email, 'rohan@company.in');
  assert.equal(payload.replyto, 'rohan@company.in');
  assert.equal(payload.phone, 'Not provided');
  assert.equal(payload.service, 'Software and ERP');
  assert.equal(payload.message, 'Need custom ERP for 3 branches.');
});

test('sendInquiry posts the configured Web3Forms access key and returns ok on success', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; body: string }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, body: String(init?.body ?? '') });
    if (url.includes('web3forms.com')) {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(null, { status: 201 });
  }) as typeof fetch;

  try {
    const result = await sendInquiry(
      {
        name: 'Ananya Deshmukh',
        email: 'ananya@example.in',
        phone: '+91 96083 39846',
        service: 'web-ui',
        message: 'Looking for a new studio website and UI refresh.',
      },
      'Websites and UI Design'
    );

    assert.equal(result.ok, true);
    const web3Call = calls.find((c) => c.url.includes('api.web3forms.com/submit'));
    assert.ok(web3Call, 'should submit to Web3Forms API');
    const parsed = JSON.parse(web3Call.body) as Record<string, string>;
    assert.equal(parsed.access_key, '5d1a0397-9b06-461a-86d5-13b281e392eb');
    assert.equal(parsed.email, 'ananya@example.in');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
