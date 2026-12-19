import { createHash } from 'node:crypto';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');

// REL-05 remains a historical decision. These exact current files supersede
// its working-tree paths for verification only; they confer no new approval.
const pins = Object.freeze({
  'content/local-assembled-candidate.json': {
    historical: '2590e3d1ba65cb454bc43729a11cafcb822e74b1f1939368938cae9a2d40cbcc',
    current: 'd28ae0f2f3698c8bd7e5c8f890bf22d44d7dfd4ed8b388283bd8a4b2cff977d0',
  },
  'src/components/JourneyEditionPlayer.tsx': {
    historical: 'f041ee429c8f9cd4d169680d61016ce672dee9b387b465d740f3c4b3b0b9bec4',
    current: '8dc4f53406cced64743ada40bb53eacc2e82141524048fcd7bb71e6cfc681569',
  },
  'docs/planning/public-launch.md': {
    historical: 'ea5784157cc1cb63d00a16cc18441702b534fcf650914f879ce7376461857144',
    current: 'aa81a20e9ea3e6e93cdd8b7f05b3cdcd561f934f6e5a163e64fb448a8858b47c',
  },
  'docs/planning/launch-readiness.md': {
    historical: 'abe82e39500e20d89e415a47cf50f11b65cb23b8773ecc01e38b54a25f7e751d',
    current: '10d3e203e851ec0e0043b1ee44834585b928866c089d704b3123f877bac6eab5',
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
