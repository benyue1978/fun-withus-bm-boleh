import { createHash } from 'node:crypto';
import { Buffer } from 'node:buffer';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const originalSha256 = '2590e3d1ba65cb454bc43729a11cafcb822e74b1f1939368938cae9a2d40cbcc';
const currentSha256 = '72bd1e5189ef05115890e9659bfbe44466a3c534435b9ef510ced9250bad2b1b';
const overlay = { path: 'content/overrides/lang-fix-01.json',
  sha256: 'a9cade40fdc1e89641a09ae6c38b731fa2c5048b86ae9da3dcaaf94ed8678017' };

/** A single reviewed transition. The original ledger continues to pin the
 * original bytes, and the current configuration and overlay have independent pins. */
export function verifyRel05ConfigTransition(original, current, overlayBytes, ledgerPin) {
  if (ledgerPin?.path !== 'content/local-assembled-candidate.json' || ledgerPin.sha256 !== originalSha256
    || hash(original) !== originalSha256 || hash(current) !== currentSha256 || hash(overlayBytes) !== overlay.sha256)
    throw new Error('REL-05 config transition pin mismatch');
  const before = JSON.parse(original), after = JSON.parse(current);
  if (JSON.stringify(after) !== JSON.stringify({ ...before, langFix: overlay }))
    throw new Error('REL-05 config transition changed baseline fields');
  return before;
}

/** Reconstruct the pinned historical player from the single reviewed call-site
 * change. Any additional edit needs its own reviewed transition. */
export function verifyRel05PlayerTransition(current, ledgerPin) {
  const oldHash = 'f041ee429c8f9cd4d169680d61016ce672dee9b387b465d740f3c4b3b0b9bec4';
  const newHash = '21cf061af5d66470bd6f36cefd22e0d0eeeee0f09f09555f266dbe853faff87b';
  const before = 'const progress = await store.load(context.ref);';
  const after = 'const progress = await store.load(context.ref, puzzle.steps.map(s => s.id));';
  if (ledgerPin?.path !== 'src/components/JourneyEditionPlayer.tsx' || ledgerPin.sha256 !== oldHash
    || hash(current) !== newHash) throw new Error('REL-05 player transition pin mismatch');
  const text = current.toString('utf8');
  if (text.split(after).length !== 2 || hash(Buffer.from(text.replace(after, before))) !== oldHash)
    throw new Error('REL-05 player historical pin mismatch');
}
