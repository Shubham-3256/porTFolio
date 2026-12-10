import type { DisciplineItem } from '@/types/portfolio';

export type DisciplineExperimentKey =
  | 'machine-learning'
  | 'deep-learning'
  | 'data-science'
  | 'generative-ai-llms'
  | 'agentic-ai'
  | 'ai-research';

export interface DisciplineExperimentMeta {
  readonly key: DisciplineExperimentKey;
  readonly labTag: string;
  readonly demonstrates: string;
  readonly disclosure: string;
}

const KNOWN_META: Record<DisciplineExperimentKey, DisciplineExperimentMeta> = {
  'machine-learning': {
    key: 'machine-learning',
    labTag: '01 / LOGISTIC REGRESSION LAB',
    demonstrates:
      'Demonstrates real-time binary cross-entropy minimization and linear boundary alignment using batch gradient descent on a separable or overlapping 2D point cloud.',
    disclosure:
      'Synthetic Gaussian 2D dataset generated locally via Box-Muller PRNG.',
  },
  'deep-learning': {
    key: 'deep-learning',
    labTag: '02 / NEURAL FORWARD PASS',
    demonstrates:
      'Propagates an 8-dimensional input vector through the shared 8 → 14 → 18 → 14 → 4 Neural Engine architecture (ReLU hidden layers + Softmax output head).',
    disclosure:
      'Reuses deterministic seeded weights from @neural-engine (Untrained Demonstration Model).',
  },
  'data-science': {
    key: 'data-science',
    labTag: '03 / EMPIRICAL DISTRIBUTION',
    demonstrates:
      'Computes live sample statistics (mean, Bessel-corrected standard deviation, median, IQR) and empirical bin densities compared against the theoretical Normal PDF.',
    disclosure:
      'Statistics computed directly from the active synthetic sample array.',
  },
  'generative-ai-llms': {
    key: 'generative-ai-llms',
    labTag: '04 / SCALED DOT-PRODUCT ATTENTION',
    demonstrates:
      'Evaluates Attention(Q, K, V) = softmax(QKᵀ / √dₖ)V across synthetic 4-D token vectors, showing how temperature reshapes attention entropy and output blending.',
    disclosure:
      'Educational matrix demonstration using synthetic 4-D embeddings — not a pretrained LLM or external API.',
  },
  'agentic-ai': {
    key: 'agentic-ai',
    labTag: '05 / DETERMINISTIC GRAPH SIMULATOR',
    demonstrates:
      'Models stateful execution across Input Task, Planner, Research Agent, Tool Execution, Analysis Agent, and Result Aggregator including conditional retry and failure routing.',
    disclosure:
      'Local finite-state workflow simulator — agents and tools are deterministic transitions with zero external API calls.',
  },
  'ai-research': {
    key: 'ai-research',
    labTag: '06 / TDOA ACOUSTIC SIMULATION',
    demonstrates:
      'Estimates a moving 2D acoustic source from noisy microphone range-difference measurements via damped Gauss-Newton least squares and tracks trajectory RMSE.',
    disclosure:
      'Simplified 2D educational simulation — distinct from the separate UAV Acoustic 3D Trajectory Estimation research study and its reported benchmarks.',
  },
};

const KNOWN_KEYS = new Set<string>(Object.keys(KNOWN_META));

/**
 * Resolves a stable discipline experiment key from either canonical database slug
 * or static fallback identifier. Returns null for unknown admin-added domains.
 */
export function resolveDisciplineExperimentKey(
  item: Pick<DisciplineItem, 'id' | 'slug'>,
): DisciplineExperimentKey | null {
  const candidates = [item.slug, item.id];
  for (const raw of candidates) {
    if (!raw) continue;
    const normalized = raw.trim().toLowerCase();
    if (KNOWN_KEYS.has(normalized)) {
      return normalized as DisciplineExperimentKey;
    }
  }
  return null;
}

export function getDisciplineExperimentMeta(
  key: DisciplineExperimentKey | null,
): DisciplineExperimentMeta | null {
  if (!key) return null;
  return KNOWN_META[key];
}
