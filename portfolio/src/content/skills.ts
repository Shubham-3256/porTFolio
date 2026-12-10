import type { SkillGroup } from '@/types/portfolio';

export const SKILLS_CONTENT: readonly SkillGroup[] = [
  {
    id: 'programming',
    category: 'Programming',
    items: [{ name: 'Python' }, { name: 'TypeScript' }, { name: 'SQL' }],
  },
  {
    id: 'machine-learning',
    category: 'Machine Learning',
    items: [{ name: 'Scikit-learn' }, { name: 'XGBoost' }],
  },
  {
    id: 'deep-learning',
    category: 'Deep Learning',
    items: [{ name: 'PyTorch', relatedProjectIds: ['neural-engine'] }],
  },
  {
    id: 'data-science',
    category: 'Data Science',
    items: [
      { name: 'NumPy' },
      { name: 'Pandas' },
      { name: 'Matplotlib' },
    ],
  },
  {
    id: 'generative-ai',
    category: 'Generative AI',
    items: [
      { name: 'LangChain' },
      { name: 'FAISS' },
      { name: 'Retrieval-Augmented Generation' },
    ],
  },
  {
    id: 'agentic-ai',
    category: 'Agentic AI & Automation',
    items: [{ name: 'LangGraph' }, { name: 'n8n' }],
  },
  {
    id: 'backend',
    category: 'Backend',
    items: [{ name: 'FastAPI' }, { name: 'Flask' }],
  },
  {
    id: 'database',
    category: 'Database',
    items: [{ name: 'PostgreSQL' }, { name: 'Supabase' }],
  },
  {
    id: 'frontend',
    category: 'Frontend',
    items: [
      { name: 'React', relatedProjectIds: ['neural-engine'] },
      { name: 'Next.js' },
      { name: 'Tailwind CSS' },
    ],
  },
  {
    id: 'scientific-visualization',
    category: 'Scientific Visualization',
    items: [
      { name: 'Three.js', relatedProjectIds: ['neural-engine'] },
      { name: 'GLSL', relatedProjectIds: ['neural-engine'] },
    ],
  },
  {
    id: 'devops',
    category: 'Development & Deployment',
    items: [
      { name: 'Git' },
      { name: 'GitHub' },
      { name: 'Docker' },
      { name: 'Vercel' },
      { name: 'Render' },
    ],
  },
];
