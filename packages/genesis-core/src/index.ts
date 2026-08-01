export type FactStatus = 'verified' | 'pending_verification';

export type GenesisFact = {
  id: string;
  label: string;
  value: string | null;
  status: FactStatus;
  updatedAt: string;
  sources: readonly string[];
};

export const genesisFacts = [
  {
    id: 'official-site',
    label: 'Official Vanar site',
    value: 'https://onvanar.com/',
    status: 'verified',
    updatedAt: '2026-08-01T00:00:00Z',
    sources: ['https://onvanar.com/'],
  },
  {
    id: 'announcement-archive',
    label: 'Official announcement archive',
    value: 'https://t.me/s/vanarchain',
    status: 'verified',
    updatedAt: '2026-08-01T00:00:00Z',
    sources: ['https://t.me/s/vanarchain'],
  },
  {
    id: 'migration-portal',
    label: 'Migration portal',
    value: null,
    status: 'pending_verification',
    updatedAt: '2026-08-01T00:00:00Z',
    sources: [],
  },
  {
    id: 'base-contract',
    label: 'Base contract address',
    value: null,
    status: 'pending_verification',
    updatedAt: '2026-08-01T00:00:00Z',
    sources: [],
  },
  {
    id: 'tokenomics',
    label: 'Migration tokenomics',
    value: null,
    status: 'pending_verification',
    updatedAt: '2026-08-01T00:00:00Z',
    sources: [],
  },
  {
    id: 'vote-parameters',
    label: 'Community vote parameters',
    value: null,
    status: 'pending_verification',
    updatedAt: '2026-08-01T00:00:00Z',
    sources: [],
  },
] as const satisfies readonly GenesisFact[];

export function verifiedFact(id: string): GenesisFact | undefined {
  return genesisFacts.find((fact) => fact.id === id && fact.status === 'verified');
}

export function isVerifiedExternalUrl(value: string): boolean {
  return genesisFacts.some(
    (fact) =>
      fact.status === 'verified' &&
      fact.value === value &&
      fact.sources.some((source) => source === value),
  );
}

export const safetyRules = [
  'Never share a seed phrase, private key, wallet export, or one-time code.',
  'Treat direct messages and unpublished migration links as unsafe.',
  'Verify every actionable link against the official source ledger.',
  'If a fact is pending, wait for a verified announcement.',
] as const;
