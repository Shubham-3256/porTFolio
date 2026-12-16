import assert from 'node:assert/strict';
import { getCanonicalSiteUrl } from '@/config/site.config';
import {
  DEFAULT_NEURAL_INPUTS,
  evaluateDeepLearningLab,
  getPreviewNeuronY,
  selectStratifiedPreviewEdges,
} from '@/lib/experiments/deepLearningAdapter';
import { calculateDocumentScrollProgress, getStaggerDelaySeconds } from '@/config/motion.config';
import { validateUploadedFile } from '@/lib/storage/validation';

export function runPhase076Tests(): {
  passed: number;
  checks: string[];
} {
  const checks: string[] = [];

  // 1. Verify Neural Engine 5-layer preview coordinates connect strictly valid per-layer neuron indices across all 4 transitions
  const snap = evaluateDeepLearningLab(DEFAULT_NEURAL_INPUTS);
  assert.deepEqual(snap.topology.layers, [8, 14, 18, 14, 4]);
  const stratified = selectStratifiedPreviewEdges(
    snap.highlightedEdges,
    snap.topology.layers.length - 1,
    16,
  );
  assert.ok(stratified.length >= 20, 'Expected stratified edges across network layers');

  const representedLayers = new Set(stratified.map((e) => e.sourceLayer));
  assert.equal(
    representedLayers.size,
    4,
    'All 4 layer transitions (0->1, 1->2, 2->3, 3->4) must be represented',
  );

  for (const edge of stratified) {
    const c1 = snap.topology.layers[edge.sourceLayer];
    const c2 = snap.topology.layers[edge.sourceLayer + 1];
    assert.ok(edge.sourceLocalIndex >= 0 && edge.sourceLocalIndex < c1);
    assert.ok(edge.targetLocalIndex >= 0 && edge.targetLocalIndex < c2);

    const y1 = getPreviewNeuronY(edge.sourceLocalIndex, c1);
    const y2 = getPreviewNeuronY(edge.targetLocalIndex, c2);
    assert.ok(y1 >= 22 && y1 <= 180, `y1=${y1} out of valid SVG neuron band`);
    assert.ok(y2 >= 22 && y2 <= 180, `y2=${y2} out of valid SVG neuron band`);
  }
  checks.push('Neural Engine preview stratified edges & valid local Y coordinates');

  // 2. Verify canonical URL resolution never leaks localhost
  const prevUrl = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    process.env.NEXT_PUBLIC_SITE_URL = 'http://localhost:3000';
    assert.equal(getCanonicalSiteUrl(), null);

    process.env.NEXT_PUBLIC_SITE_URL = 'https://127.0.0.1:3000';
    assert.equal(getCanonicalSiteUrl(), null);

    process.env.NEXT_PUBLIC_SITE_URL = 'https://visible-intelligence.example/';
    assert.equal(getCanonicalSiteUrl(), 'https://visible-intelligence.example');
  } finally {
    process.env.NEXT_PUBLIC_SITE_URL = prevUrl;
  }
  checks.push('Canonical URL excludes localhost and strips trailing slash');

  // 3. Reject executable SVG/HTML/script upload spoofing & ensure bounded motion helpers remain deterministic
  const svgAttack = new TextEncoder().encode('<svg onload="alert(1)"></svg>');
  const svgUpload = validateUploadedFile({
    bytes: svgAttack,
    mimeType: 'image/svg+xml',
    fileName: 'diagram.svg',
    category: 'architecture-diagram',
  });
  assert.equal(svgUpload.valid, false);
  assert.equal(calculateDocumentScrollProgress(500, 1500, 500), 0.5);
  assert.equal(getStaggerDelaySeconds(50), 0.52);
  checks.push('Upload hardening rejects inline SVG scripts & motion helpers bounded');

  return { passed: checks.length, checks };
}
