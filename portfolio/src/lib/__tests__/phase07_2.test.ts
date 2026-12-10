import assert from 'node:assert/strict';
import {
  computeAcousticSummary,
  estimatePositionTDOA,
  getGroundTruthPosition,
  MICROPHONE_ARRAY,
  simulateNoisyRangeDifferences,
  stepAcousticLocalization,
} from '@/lib/experiments/acousticLocalization';
import {
  createWorkflowState,
  stepWorkflowState,
  WORKFLOW_SCENARIOS,
} from '@/lib/experiments/agentWorkflow';
import {
  computeScaledDotProductAttention,
  stableSoftmax,
} from '@/lib/experiments/attention';
import {
  DEFAULT_NEURAL_INPUTS,
  evaluateDeepLearningLab,
} from '@/lib/experiments/deepLearningAdapter';
import {
  createInitialLogisticState,
  generateBinaryDataset,
  stableSigmoid,
  stepLogisticGradientDescent,
} from '@/lib/experiments/logisticRegression';
import { resolveDisciplineExperimentKey } from '@/lib/experiments/registry';
import {
  computeDistributionStats,
  computeHistogramBins,
  generateGaussianSamples,
  normalPdf,
} from '@/lib/experiments/statistics';

export async function runPhase07_2Tests(): Promise<{
  passed: number;
  checks: string[];
}> {
  const checks: string[] = [];

  // 1. Numerically stable sigmoid and Softmax
  assert.equal(stableSigmoid(1000), 1);
  assert.equal(stableSigmoid(-1000), 0);
  assert.ok(Math.abs(stableSigmoid(0) - 0.5) < 1e-12);

  const extremeSoftmax = stableSoftmax([1000, 1001, 999]);
  assert.equal(extremeSoftmax.length, 3);
  const extremeSum = extremeSoftmax.reduce((s, v) => s + v, 0);
  assert.ok(Math.abs(extremeSum - 1) < 1e-9);
  assert.ok(extremeSoftmax[1] > extremeSoftmax[0] && extremeSoftmax[0] > extremeSoftmax[2]);
  checks.push('Numerically stable sigmoid & Softmax');

  // 2. Logistic regression convergence on deterministic separable dataset
  const datasetA = generateBinaryDataset({ seed: 101, separation: 2.2, noise: 0.45, samplesPerClass: 30 });
  const datasetB = generateBinaryDataset({ seed: 101, separation: 2.2, noise: 0.45, samplesPerClass: 30 });
  assert.deepEqual(datasetA, datasetB, 'Dataset generation must be deterministic');

  const initLog = createInitialLogisticState(datasetA);
  const trainedLog = stepLogisticGradientDescent(initLog, datasetA, 0.35, 80);
  assert.ok(
    trainedLog.loss < initLog.loss * 0.5,
    `Expected BCE loss reduction, got ${initLog.loss} -> ${trainedLog.loss}`,
  );
  assert.ok(
    trainedLog.accuracy >= 0.92,
    `Expected >= 92% accuracy on separable clusters, got ${trainedLog.accuracy}`,
  );
  checks.push('Logistic regression deterministic convergence');

  // 3. Statistical calculations & histogram conservation
  const exactSampleStats = computeDistributionStats([1, 2, 3, 4, 5]);
  assert.equal(exactSampleStats.count, 5);
  assert.equal(exactSampleStats.sampleMean, 3);
  assert.equal(exactSampleStats.median, 3);
  assert.ok(Math.abs(exactSampleStats.sampleStdDev - Math.sqrt(2.5)) < 1e-9);

  const gaussSamples = generateGaussianSamples({ seed: 204, mean: 1.0, stdDev: 0.8, count: 200 });
  const bins = computeHistogramBins(gaussSamples, 15, -6, 6);
  const totalBinCount = bins.reduce((acc, b) => acc + b.count, 0);
  assert.equal(totalBinCount, 200);
  assert.ok(normalPdf(1.0, 1.0, 0.8) > normalPdf(3.0, 1.0, 0.8));
  checks.push('Statistical metrics, PDF curve & histogram conservation');

  // 4. Scaled dot-product attention matrix & row-wise Softmax normalization
  const attnLowT = computeScaledDotProductAttention({ temperature: 0.4 });
  const attnHighT = computeScaledDotProductAttention({ temperature: 2.0 });
  assert.equal(attnLowT.attentionWeights.length, attnLowT.tokens.length);

  for (let i = 0; i < attnLowT.attentionWeights.length; i++) {
    const rowSumLow = attnLowT.attentionWeights[i].reduce((s, p) => s + p, 0);
    const rowSumHigh = attnHighT.attentionWeights[i].reduce((s, p) => s + p, 0);
    assert.ok(Math.abs(rowSumLow - 1) < 1e-9, `Row ${i} softmax sum != 1: ${rowSumLow}`);
    assert.ok(Math.abs(rowSumHigh - 1) < 1e-9, `Row ${i} softmax sum != 1: ${rowSumHigh}`);
    assert.ok(
      Math.max(...attnLowT.attentionWeights[i]) >
        Math.max(...attnHighT.attentionWeights[i]),
      'Lower temperature should sharpen attention peak',
    );
  }
  checks.push('Scaled dot-product attention row-wise normalization & temperature sharpening');

  // 5. Deep Learning adapter reuses Neural Engine 8->14->18->14->4 forward pass
  const dlSnapshot = evaluateDeepLearningLab(DEFAULT_NEURAL_INPUTS);
  assert.equal(dlSnapshot.layerSummaries.length, 5);
  assert.equal(dlSnapshot.outputProbabilities.length, 4);
  const probSum = dlSnapshot.outputProbabilities.reduce((s, v) => s + v, 0);
  assert.ok(Math.abs(probSum - 1) < 1e-9);
  assert.ok(dlSnapshot.highlightedEdges.length > 0);
  checks.push('Deep Learning @neural-engine forward pass adapter');

  // 6. Deterministic Agentic workflow state transitions
  for (const scenario of WORKFLOW_SCENARIOS) {
    let wf = createWorkflowState(scenario.id);
    for (let s = 0; s < scenario.steps.length; s++) {
      wf = stepWorkflowState(wf);
    }
    assert.equal(wf.runStatus, scenario.expectedTerminal);
    assert.equal(wf.logs.length, scenario.steps.length);
  }
  let failWf = createWorkflowState('tool-timeout-failure');
  while (failWf.runStatus !== 'failed' && failWf.stepIndex < 10) {
    failWf = stepWorkflowState(failWf);
  }
  assert.equal(failWf.nodeStatuses.analysis, 'skipped');
  assert.equal(failWf.nodeStatuses.tool, 'failed');
  checks.push('Deterministic agentic workflow state transitions & failure routing');

  // 7. Acoustic TDOA localization accuracy & noise sensitivity
  const pTrue = getGroundTruthPosition(1.4);
  const zeroNoiseDiffs = simulateNoisyRangeDifferences(pTrue, MICROPHONE_ARRAY, 0, 99);
  const estPos = estimatePositionTDOA(zeroNoiseDiffs, MICROPHONE_ARRAY, { x: 0, y: 0 });
  const errZero = Math.hypot(estPos.x - pTrue.x, estPos.y - pTrue.y);
  assert.ok(errZero < 0.02, `Expected TDOA convergence < 0.02m at 0 noise, got ${errZero}`);

  const quietSamples = [0, 1, 2, 3, 4].map((tick) =>
    stepAcousticLocalization({ tick, t: tick * 0.25, noiseMeters: 0 }),
  );
  const noisySamples = [0, 1, 2, 3, 4].map((tick) =>
    stepAcousticLocalization({ tick, t: tick * 0.25, noiseMeters: 0.7 }),
  );
  const quietSummary = computeAcousticSummary(quietSamples);
  const noisySummary = computeAcousticSummary(noisySamples);
  assert.ok(quietSummary.rmse < 0.02);
  assert.ok(noisySummary.rmse > quietSummary.rmse);
  checks.push('Acoustic TDOA solver convergence & noise-error metric calculation');

  // 8. Canonical registry mapping & custom admin fallback resolution
  assert.equal(
    resolveDisciplineExperimentKey({ id: 'uuid-from-supabase', slug: 'machine-learning' }),
    'machine-learning',
  );
  assert.equal(
    resolveDisciplineExperimentKey({ id: 'deep-learning', slug: undefined }),
    'deep-learning',
  );
  assert.equal(
    resolveDisciplineExperimentKey({ id: 'uuid-2', slug: 'quantum-computing-custom' }),
    null,
  );
  checks.push('Stable discipline slug resolution & custom discipline graceful null fallback');

  return {
    passed: checks.length,
    checks,
  };
}
