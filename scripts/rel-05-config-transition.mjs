import { createHash } from 'node:crypto';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');

// REL-05 remains a historical decision. These exact current files supersede
// its working-tree paths for verification only; they confer no new approval.
const pins = Object.freeze({
  'content/local-assembled-candidate.json': {
    historical: '2590e3d1ba65cb454bc43729a11cafcb822e74b1f1939368938cae9a2d40cbcc',
    current: 'b6d9ee58d5c4379cd1432af39cd3e03ace616a0829cd18102f8da5fbdb5f8a5a',
  },
  'src/components/JourneyEditionPlayer.tsx': {
    historical: 'f041ee429c8f9cd4d169680d61016ce672dee9b387b465d740f3c4b3b0b9bec4',
    current: 'aa2c2644aab9baefce411ba80f5b525ead8673eb287756d0e53f16932a58e39e',
  },
  'src/components/LessonWarmup.tsx': {
    historical: '101a93d462c1280bfabea74bbc67e4d33940b4dacade1e36b36064d30b7911ed',
    current: 'cf6896e120be1ea70a2f18c94064b3b08545a0fc7c5c6bfefe95ed170c4d37c6',
  },
  'src/components/LessonProductivePractice.tsx': {
    historical: '2d5406a63cfe4bf627bb355b75ce0d9cc60b3716f9d734f2bcb905f00033a843',
    current: '1927c4f3b965c694fbe6ddb421f0b78e9c1cf39d4fc2b3a5d2696803e0d9de4f',
  },
  'docs/planning/public-launch.md': {
    historical: 'ea5784157cc1cb63d00a16cc18441702b534fcf650914f879ce7376461857144',
    current: '546294ff07f380459763fca9e47d90621b1daad8eb822a74035c76248e07c2e7',
  },
  'docs/planning/launch-readiness.md': {
    historical: 'abe82e39500e20d89e415a47cf50f11b65cb23b8773ecc01e38b54a25f7e751d',
    current: '49c1274e60c486dc9bbea23bddaf5ecda6aa0d48b034da41eb8a3e6e009d9fe1',
  },
  'docs/planning/00-mvp-charter.md': {
    historical: '457ac29a38a286cfda8851c121180a31a20f1bb833dbb654dc58b7cd68955b98',
    current: '3d789003921f1fed8d2e5d757fb5ec0a70cbaae4473c7ae461a74055db9b8f14',
  },
});

export function verifyRel05CurrentPin(current, ledgerPin) {
  const pin = ledgerPin && Object.hasOwn(pins, ledgerPin.path) ? pins[ledgerPin.path] : undefined;
  if (!pin || ledgerPin.sha256 !== pin.historical || hash(current) !== pin.current)
    throw new Error('REL-05 current file pin mismatch: ' + (ledgerPin?.path ?? 'unknown'));
}

export function verifyRel05OriginalConfig(original, ledgerPin) {
  if (ledgerPin?.path !== 'content/local-assembled-candidate.json'
    || ledgerPin.sha256 !== pins[ledgerPin.path].historical || hash(original) !== ledgerPin.sha256)
    throw new Error('REL-05 historical config pin mismatch');
}
