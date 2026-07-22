import 'server-only';

export function getPaystackSecretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) {
    throw new Error('PAYSTACK_SECRET_KEY is not configured');
  }
  return key;
}

export function getPaystackPublicKey(): string {
  return (
    process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ||
    process.env.PAYSTACK_PUBLIC_KEY ||
    ''
  );
}

function getBaseUrl(): string {
  return (
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    'http://localhost:3000'
  );
}

export interface PaystackInitInput {
  email: string;
  amountKobo: number;
  reference: string;
  callbackPath: string;
  metadata: Record<string, unknown>;
}

export interface PaystackInitResult {
  authorizationUrl: string;
  reference: string;
}

export interface PaystackVerifyResult {
  status: boolean;
  data?: {
    status: string;
    reference?: string;
    amount?: number;
    paid_at?: string;
    metadata?: Record<string, unknown>;
  };
  message?: string;
}

export async function initializePaystackTransaction(
  input: PaystackInitInput
): Promise<PaystackInitResult> {
  const response = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getPaystackSecretKey()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: input.email,
      amount: Math.round(input.amountKobo),
      reference: input.reference,
      callback_url: `${getBaseUrl()}${input.callbackPath}`,
      metadata: input.metadata,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.status) {
    throw new Error(data?.message || 'Payment initialization failed');
  }

  const authorizationUrl = data?.data?.authorization_url;
  if (!authorizationUrl) {
    throw new Error('Paystack did not return an authorization URL');
  }
  return { authorizationUrl, reference: input.reference };
}

export async function verifyPaystackTransaction(
  reference: string
): Promise<PaystackVerifyResult> {
  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${getPaystackSecretKey()}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    }
  );

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || 'Payment verification failed');
  }
  return data as PaystackVerifyResult;
}

export function verifyPaystackSignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;
  const crypto = require('crypto') as typeof import('crypto');
  const hash = crypto
    .createHmac('sha512', getPaystackSecretKey())
    .update(rawBody)
    .digest('hex');
  return hash === signature;
}

export function nairaToKobo(naira: number): number {
  return Math.round(naira * 100);
}
