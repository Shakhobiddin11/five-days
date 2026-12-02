import type { PublicEvidence } from '../evidence/public';

// Written by `npm run evidence` (predev/prebuild) and gitignored. A glob keeps
// typecheck and unit tests working before the file exists; the screen then
// shows "нет данных" instead of failing.
const generated = import.meta.glob<PublicEvidence>(
  './generated/evidence.json',
  { eager: true, import: 'default' },
);

export const EVIDENCE: PublicEvidence | null =
  generated['./generated/evidence.json'] ?? null;
