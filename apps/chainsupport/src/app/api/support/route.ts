import { NextResponse } from 'next/server';
import { z } from 'zod';

const requestSchema = z.object({
  holdingLocation: z.enum(['self-custody', 'exchange', 'unknown']),
  topic: z.enum(['migration-status', 'exchange-status', 'wallet-safety', 'other']),
  message: z.string().trim().min(10).max(2000),
});

const secretPattern = /\b(?:seed|recovery|mnemonic|private|secret)\s*(?:phrase|words?|key)?\s*[:=-]\s*\S+/i;

function caseId(): string {
  return `CS-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
}

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_support_case' }, { status: 422 });
  }
  if (secretPattern.test(parsed.data.message)) {
    return NextResponse.json(
      { error: 'wallet_secret_detected', message: 'Remove wallet secrets before continuing.' },
      { status: 422 },
    );
  }

  const payload = { caseId: caseId(), ...parsed.data, createdAt: new Date().toISOString() };
  const webhookUrl = process.env.SUPPORT_WEBHOOK_URL;
  if (!webhookUrl) {
    return NextResponse.json({ delivered: false, ...payload }, { status: 202 });
  }
  if (!webhookUrl.startsWith('https://')) {
    return NextResponse.json({ error: 'support_webhook_misconfigured' }, { status: 503 });
  }

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(process.env.SUPPORT_WEBHOOK_TOKEN
        ? { authorization: `Bearer ${process.env.SUPPORT_WEBHOOK_TOKEN}` }
        : {}),
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);

  if (!response?.ok) {
    return NextResponse.json({ error: 'support_delivery_failed', delivered: false, ...payload }, { status: 502 });
  }
  return NextResponse.json({ delivered: true, ...payload }, { status: 201 });
}
