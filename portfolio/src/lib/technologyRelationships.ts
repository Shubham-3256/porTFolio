import type { ProjectItem, SkillGroup, SkillItem } from '@/types/portfolio';

export type WorkflowStageId =
  | 'data'
  | 'processing'
  | 'modeling'
  | 'application'
  | 'deployment';

export interface WorkflowStageDefinition {
  readonly id: WorkflowStageId;
  readonly index: string;
  readonly label: string;
  readonly summary: string;
}

export const ENGINEERING_WORKFLOW_STAGES: readonly WorkflowStageDefinition[] = [
  {
    id: 'data',
    index: '01',
    label: 'Data',
    summary: 'Relational schemas, storage backends, and vector indices.',
  },
  {
    id: 'processing',
    index: '02',
    label: 'Processing',
    summary: 'Numerical arrays, tabular transforms, retrieval, and inspection.',
  },
  {
    id: 'modeling',
    index: '03',
    label: 'Modeling',
    summary: 'Statistical learning, neural training, and agent orchestration.',
  },
  {
    id: 'application',
    index: '04',
    label: 'Application',
    summary: 'Inference APIs, type-safe interfaces, and spatial WebGL/SVG UIs.',
  },
  {
    id: 'deployment',
    index: '05',
    label: 'Deployment',
    summary: 'Version control, reproducible containers, and cloud hosting.',
  },
];

/**
 * Exact, explicitly maintained alias table mapping lowercase stripped tokens
 * to canonical technology identifiers. Never performs arbitrary substring matching.
 */
export const TECHNOLOGY_ALIASES: Readonly<Record<string, string>> = {
  sklearn: 'scikitlearn',
  'scikit-learn': 'scikitlearn',
  scikitlearn: 'scikitlearn',
  pytorch: 'pytorch',
  torch: 'pytorch',
  reactjs: 'react',
  react: 'react',
  reactthreefiber: 'reactthreefiber',
  r3f: 'reactthreefiber',
  nextjs: 'nextjs',
  next: 'nextjs',
  threejs: 'threejs',
  three: 'threejs',
  postgres: 'postgresql',
  postgresql: 'postgresql',
  rag: 'retrievalaugmentedgeneration',
  retrievalaugmentedgeneration: 'retrievalaugmentedgeneration',
  tailwind: 'tailwindcss',
  tailwindcss: 'tailwindcss',
  fastapi: 'fastapi',
  langgraph: 'langgraph',
  langchain: 'langchain',
  xgboost: 'xgboost',
  pandas: 'pandas',
  numpy: 'numpy',
  matplotlib: 'matplotlib',
  faiss: 'faiss',
  n8n: 'n8n',
  flask: 'flask',
  supabase: 'supabase',
  python: 'python',
  typescript: 'typescript',
  ts: 'typescript',
  sql: 'sql',
  glsl: 'glsl',
  git: 'git',
  github: 'github',
  docker: 'docker',
  vercel: 'vercel',
  render: 'render',
  transformer: 'transformers',
  transformers: 'transformers',
  rust: 'rust',
  tauri: 'tauri',
  prophet: 'prophet',
  vitest: 'vitest',
  webworkers: 'webworkers',
};

/**
 * Explicit mapping from canonical technology key -> engineering workflow stage.
 * Tools not listed here remain unmapped rather than being guessed into a stage.
 */
export const WORKFLOW_STAGE_BY_TECH: Readonly<Record<string, WorkflowStageId>> = {
  sql: 'data',
  postgresql: 'data',
  supabase: 'data',
  faiss: 'data',

  python: 'processing',
  numpy: 'processing',
  pandas: 'processing',
  matplotlib: 'processing',
  retrievalaugmentedgeneration: 'processing',

  scikitlearn: 'modeling',
  xgboost: 'modeling',
  pytorch: 'modeling',
  langchain: 'modeling',
  langgraph: 'modeling',
  prophet: 'modeling',
  transformers: 'modeling',

  typescript: 'application',
  fastapi: 'application',
  flask: 'application',
  react: 'application',
  reactthreefiber: 'application',
  nextjs: 'application',
  tailwindcss: 'application',
  threejs: 'application',
  glsl: 'application',
  n8n: 'application',
  rust: 'application',
  tauri: 'application',

  git: 'deployment',
  github: 'deployment',
  docker: 'deployment',
  vercel: 'deployment',
  render: 'deployment',
  vitest: 'deployment',
};

export interface CategoryVisualSpec {
  readonly shortLabel: string;
  readonly tone: 'signal' | 'accent' | 'violet';
  readonly ringRadius: number;
  readonly angleDeg: number;
}

const KNOWN_CATEGORY_SPECS: Readonly<Record<string, CategoryVisualSpec>> = {
  programming: {
    shortLabel: 'Programming',
    tone: 'accent',
    ringRadius: 146,
    angleDeg: -146,
  },
  'data-science': {
    shortLabel: 'Data Science',
    tone: 'signal',
    ringRadius: 162,
    angleDeg: -102,
  },
  'machine-learning': {
    shortLabel: 'Machine Learning',
    tone: 'signal',
    ringRadius: 150,
    angleDeg: -56,
  },
  'deep-learning': {
    shortLabel: 'Deep Learning',
    tone: 'accent',
    ringRadius: 162,
    angleDeg: -16,
  },
  'generative-ai': {
    shortLabel: 'Generative AI',
    tone: 'violet',
    ringRadius: 158,
    angleDeg: 24,
  },
  'agentic-ai': {
    shortLabel: 'Agentic AI',
    tone: 'violet',
    ringRadius: 162,
    angleDeg: 68,
  },
  backend: {
    shortLabel: 'Backend',
    tone: 'accent',
    ringRadius: 148,
    angleDeg: 112,
  },
  database: {
    shortLabel: 'Database',
    tone: 'signal',
    ringRadius: 158,
    angleDeg: 148,
  },
  frontend: {
    shortLabel: 'Frontend',
    tone: 'accent',
    ringRadius: 158,
    angleDeg: 180,
  },
  'scientific-visualization': {
    shortLabel: 'SciVis / WebGL',
    tone: 'signal',
    ringRadius: 162,
    angleDeg: 38,
  },
  devops: {
    shortLabel: 'Dev & Deploy',
    tone: 'accent',
    ringRadius: 156,
    angleDeg: 214,
  },
};

// Re-tuned balanced 11-slot deterministic coordinates around viewBox 680x460 hub (340, 230)
const BALANCED_SLOTS: readonly { x: number; y: number; tone: 'signal' | 'accent' | 'violet' }[] = [
  { x: 112, y: 108, tone: 'accent' },   // 0 programming
  { x: 246, y: 58, tone: 'signal' },    // 1 data-science
  { x: 434, y: 58, tone: 'signal' },    // 2 machine-learning
  { x: 568, y: 108, tone: 'accent' },   // 3 deep-learning
  { x: 588, y: 208, tone: 'violet' },   // 4 generative-ai
  { x: 582, y: 310, tone: 'violet' },   // 5 agentic-ai
  { x: 496, y: 392, tone: 'signal' },   // 6 scientific-visualization
  { x: 340, y: 414, tone: 'accent' },   // 7 devops
  { x: 184, y: 392, tone: 'accent' },   // 8 backend
  { x: 98, y: 310, tone: 'signal' },    // 9 database
  { x: 92, y: 208, tone: 'accent' },    // 10 frontend
];

const PREFERRED_SLOT_BY_SLUG: Readonly<Record<string, number>> = {
  programming: 0,
  'data-science': 1,
  'machine-learning': 2,
  'deep-learning': 3,
  'generative-ai': 4,
  'agentic-ai': 5,
  'scientific-visualization': 6,
  devops: 7,
  backend: 8,
  database: 9,
  frontend: 10,
};

export const ECOSYSTEM_CATEGORY_EDGES: readonly [string, string][] = [
  ['programming', 'data-science'],
  ['programming', 'machine-learning'],
  ['data-science', 'machine-learning'],
  ['machine-learning', 'deep-learning'],
  ['deep-learning', 'generative-ai'],
  ['generative-ai', 'agentic-ai'],
  ['deep-learning', 'scientific-visualization'],
  ['agentic-ai', 'backend'],
  ['backend', 'database'],
  ['frontend', 'backend'],
  ['frontend', 'scientific-visualization'],
  ['backend', 'devops'],
];

/**
 * Normalizes a display label to a comparable compact key without destructive
 * substring matching. Keeps alphanumeric tokens collapsed while stripping dots/spaces/hyphens.
 */
export function normalizeTechnologyToken(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/\+\+/g, 'pp')
    .replace(/#/g, 'sharp')
    .replace(/\.js\b/g, 'js')
    .replace(/[^a-z0-9]+/g, '');
}

export function canonicalizeTechnology(raw: string): string {
  const token = normalizeTechnologyToken(raw);
  if (!token) return '';
  return TECHNOLOGY_ALIASES[token] ?? token;
}

export interface ProjectTechnologyMatch {
  readonly project: ProjectItem;
  readonly matchedLabels: readonly string[];
}

export function getPublishedProjectsOnly(
  projects: readonly ProjectItem[],
): readonly ProjectItem[] {
  return [...projects]
    .filter(
      (p) =>
        p.published !== false &&
        p.publicationStatus !== 'draft' &&
        p.publicationStatus !== 'archived',
    )
    .sort((a, b) => a.order - b.order);
}

/**
 * Matches a skill against published project metadata strictly via normalized
 * equality / explicit alias table across project.techStack (and project.tags).
 */
export function findProjectsForSkill(
  skill: SkillItem | string,
  projects: readonly ProjectItem[],
): readonly ProjectTechnologyMatch[] {
  const skillKeys = new Set<string>();
  const rawNames =
    typeof skill === 'string'
      ? [skill]
      : [skill.name, ...(skill.keywords ?? [])];

  for (const name of rawNames) {
    const canon = canonicalizeTechnology(name);
    if (canon) skillKeys.add(canon);
  }

  if (skillKeys.size === 0) return [];

  const published = getPublishedProjectsOnly(projects);
  const matches: ProjectTechnologyMatch[] = [];

  for (const project of published) {
    const metadataLabels = [
      ...project.techStack,
      ...(project.tags ?? []),
    ];
    const matchedLabels: string[] = [];

    for (const label of metadataLabels) {
      const canonLabel = canonicalizeTechnology(label);
      if (canonLabel && skillKeys.has(canonLabel) && !matchedLabels.includes(label)) {
        matchedLabels.push(label);
      }
    }

    if (matchedLabels.length > 0) {
      matches.push({ project, matchedLabels });
    }
  }

  return matches;
}

export interface CategoryProjectSummary {
  readonly project: ProjectItem;
  readonly matchedSkills: readonly string[];
}

export function findProjectsForCategory(
  group: SkillGroup,
  projects: readonly ProjectItem[],
): readonly CategoryProjectSummary[] {
  const visibleItems = group.items.filter((i) => i.published !== false);
  const byProjectId = new Map<
    string,
    { project: ProjectItem; skills: Set<string> }
  >();

  for (const item of visibleItems) {
    const hits = findProjectsForSkill(item, projects);
    for (const hit of hits) {
      const existing = byProjectId.get(hit.project.id);
      if (existing) {
        existing.skills.add(item.name);
      } else {
        byProjectId.set(hit.project.id, {
          project: hit.project,
          skills: new Set([item.name]),
        });
      }
    }
  }

  return Array.from(byProjectId.values())
    .map(({ project, skills }) => ({
      project,
      matchedSkills: Array.from(skills),
    }))
    .sort((a, b) => a.project.order - b.project.order);
}

export interface EcosystemNode {
  readonly group: SkillGroup;
  readonly slugKey: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly tone: 'signal' | 'accent' | 'violet';
  readonly x: number;
  readonly y: number;
  readonly visibleSkills: readonly SkillItem[];
  readonly relatedProjectCount: number;
  readonly isKnownCategory: boolean;
}

export interface EcosystemEdge {
  readonly id: string;
  readonly fromSlug: string;
  readonly toSlug: string;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

export interface EcosystemGraphLayout {
  readonly hubX: number;
  readonly hubY: number;
  readonly width: number;
  readonly height: number;
  readonly nodes: readonly EcosystemNode[];
  readonly secondaryEdges: readonly EcosystemEdge[];
}

function deriveShortCategoryLabel(name: string, slug?: string): string {
  if (slug && KNOWN_CATEGORY_SPECS[slug]) {
    return KNOWN_CATEGORY_SPECS[slug].shortLabel;
  }
  const clean = name.trim();
  if (clean.length <= 18) return clean;
  return `${clean.slice(0, 16).trimEnd()}…`;
}

export function getVisibleSkillGroups(
  skillGroups: readonly SkillGroup[],
): readonly SkillGroup[] {
  return [...skillGroups]
    .filter(
      (g) => g.published !== false && g.items.some((i) => i.published !== false),
    )
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .map((group) => ({
      ...group,
      items: [...group.items]
        .filter((item) => item.published !== false)
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
    }));
}

/**
 * Deterministically positions all published categories (seeded or dynamically added via Admin)
 * around the central AI Engineering hub without continuously animated physics.
 */
export function buildEcosystemGraphLayout(
  skillGroups: readonly SkillGroup[],
  projects: readonly ProjectItem[],
): EcosystemGraphLayout {
  const width = 680;
  const height = 460;
  const hubX = 340;
  const hubY = 230;

  const visibleGroups = getVisibleSkillGroups(skillGroups);
  const usedSlots = new Set<number>();
  const nodes: EcosystemNode[] = [];
  const overflowGroups: { group: SkillGroup; slugKey: string }[] = [];

  for (const group of visibleGroups) {
    const idIsUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(group.id);
    const slugKey = (
      group.slug ||
      (!idIsUuid && /^[a-z0-9-]+$/i.test(group.id) ? group.id : '') ||
      group.category
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
    ).toLowerCase();
    const preferredSlot = PREFERRED_SLOT_BY_SLUG[slugKey];

    if (
      preferredSlot !== undefined &&
      !usedSlots.has(preferredSlot) &&
      visibleGroups.length <= BALANCED_SLOTS.length
    ) {
      usedSlots.add(preferredSlot);
      const slot = BALANCED_SLOTS[preferredSlot];
      const relatedProjects = findProjectsForCategory(group, projects);
      nodes.push({
        group,
        slugKey,
        label: group.category,
        shortLabel: deriveShortCategoryLabel(group.category, group.slug),
        tone: slot.tone,
        x: slot.x,
        y: slot.y,
        visibleSkills: group.items,
        relatedProjectCount: relatedProjects.length,
        isKnownCategory: Boolean(KNOWN_CATEGORY_SPECS[slugKey]),
      });
    } else {
      overflowGroups.push({ group, slugKey });
    }
  }

  // Place unknown / extra dynamic categories deterministically into free slots or outer orbital ring
  const freeSlotIndices = BALANCED_SLOTS.map((_, idx) => idx).filter(
    (idx) => !usedSlots.has(idx),
  );
  const tones: readonly ('signal' | 'accent' | 'violet')[] = [
    'accent',
    'signal',
    'violet',
  ];

  overflowGroups.forEach(({ group, slugKey }, overflowIdx) => {
    let x: number;
    let y: number;
    let tone: 'signal' | 'accent' | 'violet';

    if (overflowIdx < freeSlotIndices.length) {
      const slot = BALANCED_SLOTS[freeSlotIndices[overflowIdx]];
      x = slot.x;
      y = slot.y;
      tone = slot.tone;
    } else {
      const extraIndex = overflowIdx - freeSlotIndices.length;
      const totalExtra = Math.max(1, overflowGroups.length - freeSlotIndices.length);
      const angle =
        -Math.PI / 2 + ((2 * Math.PI) / totalExtra) * extraIndex + Math.PI / 11;
      x = Math.round(hubX + Math.cos(angle) * 255);
      y = Math.round(hubY + Math.sin(angle) * 168);
      tone = tones[overflowIdx % tones.length];
    }

    const relatedProjects = findProjectsForCategory(group, projects);
    nodes.push({
      group,
      slugKey,
      label: group.category,
      shortLabel: deriveShortCategoryLabel(group.category, group.slug),
      tone,
      x,
      y,
      visibleSkills: group.items,
      relatedProjectCount: relatedProjects.length,
      isKnownCategory: Boolean(KNOWN_CATEGORY_SPECS[slugKey]),
    });
  });

  // Sort nodes back to displayOrder for stable keyboard & DOM order
  const orderIndex = new Map(visibleGroups.map((g, idx) => [g.id, idx]));
  nodes.sort(
    (a, b) => (orderIndex.get(a.group.id) ?? 0) - (orderIndex.get(b.group.id) ?? 0),
  );

  const nodeBySlug = new Map(nodes.map((n) => [n.slugKey, n]));
  const secondaryEdges: EcosystemEdge[] = [];

  for (const [fromSlug, toSlug] of ECOSYSTEM_CATEGORY_EDGES) {
    const a = nodeBySlug.get(fromSlug);
    const b = nodeBySlug.get(toSlug);
    if (!a || !b) continue;
    secondaryEdges.push({
      id: `${fromSlug}--${toSlug}`,
      fromSlug,
      toSlug,
      x1: a.x,
      y1: a.y,
      x2: b.x,
      y2: b.y,
    });
  }

  return {
    hubX,
    hubY,
    width,
    height,
    nodes,
    secondaryEdges,
  };
}

export interface WorkflowSkillEntry {
  readonly skill: SkillItem;
  readonly category: SkillGroup;
  readonly relatedProjectCount: number;
}

export interface PopulatedWorkflowStage extends WorkflowStageDefinition {
  readonly items: readonly WorkflowSkillEntry[];
}

export interface WorkflowDistributionResult {
  readonly stages: readonly PopulatedWorkflowStage[];
  readonly unmappedItems: readonly WorkflowSkillEntry[];
}

export function buildEngineeringWorkflowStages(
  skillGroups: readonly SkillGroup[],
  projects: readonly ProjectItem[],
): WorkflowDistributionResult {
  const visibleGroups = getVisibleSkillGroups(skillGroups);
  const byStage = new Map<WorkflowStageId, WorkflowSkillEntry[]>();
  for (const def of ENGINEERING_WORKFLOW_STAGES) {
    byStage.set(def.id, []);
  }
  const unmappedItems: WorkflowSkillEntry[] = [];

  for (const category of visibleGroups) {
    for (const skill of category.items) {
      const canon = canonicalizeTechnology(skill.name);
      const stageId = WORKFLOW_STAGE_BY_TECH[canon];
      const relatedProjectCount = findProjectsForSkill(skill, projects).length;
      const entry: WorkflowSkillEntry = {
        skill,
        category,
        relatedProjectCount,
      };
      if (stageId) {
        byStage.get(stageId)?.push(entry);
      } else {
        unmappedItems.push(entry);
      }
    }
  }

  return {
    stages: ENGINEERING_WORKFLOW_STAGES.map((def) => ({
      ...def,
      items: byStage.get(def.id) ?? [],
    })),
    unmappedItems,
  };
}
