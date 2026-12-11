import type { DisciplineItem } from '@/types/portfolio';

export const DISCIPLINES_CONTENT: readonly DisciplineItem[] = [
  {
    index: '01',
    id: 'machine-learning',
    title: 'Machine Learning',
    icon: 'ml',
    description:
      'Supervised and unsupervised modeling, feature engineering, ensemble methods, and disciplined cross-validation for structured prediction tasks.',
    keywords: ['Scikit-learn', 'XGBoost', 'Feature Engineering', 'Evaluation'],
  },
  {
    index: '02',
    id: 'deep-learning',
    title: 'Deep Learning',
    icon: 'dl',
    description:
      'Multi-layer neural architectures, backpropagation dynamics, initialization strategies, and representation learning implemented in PyTorch and TypeScript.',
    keywords: ['PyTorch', 'Neural Architectures', 'Optimization', 'Interpretability'],
    relatedProjectIds: ['neural-engine'],
  },
  {
    index: '03',
    id: 'data-science',
    title: 'Data Science',
    icon: 'ds',
    description:
      'Exploratory data analysis, numerical computing, automated extraction pipelines, and clear statistical visualization from raw datasets.',
    keywords: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'SQL'],
  },
  {
    index: '04',
    id: 'generative-ai-llms',
    title: 'Generative AI & LLMs',
    icon: 'genai',
    description:
      'Retrieval-augmented generation, vector indexing, embedding retrieval pipelines, and grounded language model orchestration.',
    keywords: ['LangChain', 'FAISS', 'RAG', 'Embeddings'],
  },
  {
    index: '05',
    id: 'agentic-ai',
    title: 'Agentic AI',
    icon: 'agentic',
    description:
      'Stateful multi-step agent graphs, tool-calling workflows, and deterministic automation connecting reasoning models to external systems.',
    keywords: ['LangGraph', 'n8n', 'Tool Workflows', 'Intelligent Systems'],
    published: false,
  },
  {
    index: '06',
    id: 'ai-research',
    title: 'AI Research',
    icon: 'research',
    description:
      'Signal-level spatial modeling and quantitative experimentation exploring acoustic-based UAV localization and 3D trajectory estimation.',
    keywords: ['Acoustic Signal Processing', '3D Localization', 'Trajectory Estimation'],
    published: false,
  },
];
