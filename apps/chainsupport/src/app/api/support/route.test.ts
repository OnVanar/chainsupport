import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

function request(message: string) {
  return new Request('http://localhost/api/support', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ holdingLocation: 'self-custody', topic: 'migration-status', message }),
  });
}

describe('POST /api/support', () => {
  afterEach(() => {
    delete process.env.SUPPORT_WEBHOOK_URL;
    delete process.env.SUPPORT_WEBHOOK_TOKEN;
    vi.restoreAllMocks();
  });

  it('fails closed when wallet secrets are labelled', async () => {
    const response = await POST(request('My seed phrase: abandon ability able about above absent absorb abstract absurd abuse access accident'));
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ error: 'wallet_secret_detected' });
  });

  it('prepares a local case when no delivery webhook is configured', async () => {
    const response = await POST(request('Please confirm the current official migration status.'));
    expect(response.status).toBe(202);
    expect(await response.json()).toMatchObject({ delivered: false, holdingLocation: 'self-custody' });
  });

  it('delivers a case through a configured HTTPS webhook', async () => {
    process.env.SUPPORT_WEBHOOK_URL = 'https://support.example.com/cases';
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }));
    const response = await POST(request('Please confirm the current official migration status.'));
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ delivered: true });
  });
});
