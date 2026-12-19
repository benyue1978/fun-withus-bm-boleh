import { defineConfig, mergeConfig } from 'vite';
import baseConfig from './vite.config.ts';
import { clientStudyPlan, validatePlan } from './scripts/validation-plan.mjs';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const outDir = process.env.BM_VALIDATION_OUT;
if (process.env.BM_LOCAL_VALIDATION !== '1' || !outDir
  || !path.isAbsolute(outDir) || path.dirname(path.dirname(outDir)) !== tmpdir()
  || !path.basename(path.dirname(outDir)).startsWith('bm-validation-') || path.basename(outDir) !== 'dist'
  || process.env.VERCEL || process.env.VERCEL_ENV || process.env.VERCEL_TARGET_ENV
  || process.env.BM_PACK_MODE && process.env.BM_PACK_MODE !== 'local-assembled')
  throw new Error('Validation config requires the local validation launcher');

const candidate = JSON.parse(readFileSync('content/local-assembled-candidate.json', 'utf8')) as { sha256: string };
const plan = process.env.BM_VALIDATION_SNAPSHOT
  ? validatePlan(JSON.parse(process.env.BM_VALIDATION_SNAPSHOT), candidate.sha256) : null;

export default mergeConfig(baseConfig, defineConfig({
  base: '/',
  build: { outDir, emptyOutDir: true },
  server: { host: '127.0.0.1' },
  define: { __LOCAL_VALIDATION_STUDY_PLAN__: JSON.stringify(clientStudyPlan(plan)) },
}));
