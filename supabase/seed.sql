-- Phase 06: Idempotent Seed Script
-- Migrates verified Phase 01-05 content from src/content/* into PostgreSQL without duplicating rows
-- or overwriting existing owner-edited records.

-- 1. Singleton Site Settings
INSERT INTO public.site_settings (
  setting_key,
  brand_name,
  monogram,
  role_identity,
  hero_headline,
  hero_description,
  neural_model_summary,
  default_theme,
  footer_text,
  seo_title,
  seo_description,
  availability_status,
  contact_enabled
)
VALUES (
  'default',
  'Visible Intelligence',
  'VI',
  'AI / ML / DATA SCIENCE',
  '["Engineering", "Intelligence", "from Data."]'::jsonb,
  'Building intelligent systems through machine learning, research and data-driven engineering.',
  '5 Layers · 58 Neurons · 672 Connections',
  'dark',
  'Artificial Intelligence, Machine Learning and Data Science',
  'Visible Intelligence — AI/ML & Data Science Portfolio',
  'Building intelligent systems through machine learning, research and data-driven engineering.',
  'Open to opportunities & research collaboration',
  true
)
ON CONFLICT (setting_key) DO NOTHING;

-- 2. Singleton Profile
INSERT INTO public.profile (
  profile_key,
  full_name,
  display_name,
  title,
  hero_headline,
  hero_description,
  bio,
  extended_bio,
  research_focus,
  qualification,
  cgpa,
  interests,
  portrait_url,
  location,
  public_email,
  github_username,
  github_profile_url,
  linkedin_url,
  availability_status,
  contact_headline,
  contact_subtext,
  resume_url,
  resume_version,
  resume_last_updated,
  published
)
VALUES (
  'default',
  '',
  'Visible Intelligence',
  'Artificial Intelligence, Machine Learning and Data Science',
  '["Engineering", "Intelligence", "from Data."]'::jsonb,
  'Building intelligent systems through machine learning, research and data-driven engineering.',
  'Computer Science graduate focused on artificial intelligence, machine learning and data science. Interested in building intelligent systems that transform complex data into meaningful insights and practical solutions.',
  'Focused on rigorous model engineering, empirical experimentation, and mathematical interpretability across deep neural architectures, language models, and autonomous tool-using systems.',
  'Acoustic-based UAV localization and three-dimensional trajectory estimation.',
  'B.Tech in Computer Science and Engineering',
  '9.01',
  ARRAY[
    'Machine Learning Engineering',
    'Deep Learning',
    'Generative AI',
    'LLMs',
    'Agentic AI',
    'Intelligent Systems'
  ],
  '',
  '',
  '',
  '',
  '',
  '',
  'Open to opportunities & research collaboration',
  'Let''s build something intelligent.',
  'Open to relevant opportunities, research collaborations and technical discussions.',
  '',
  '',
  '',
  true
)
ON CONFLICT (profile_key) DO NOTHING;

INSERT INTO public.profile_private (profile_id, private_notes, notification_email)
SELECT p.id, '', ''
FROM public.profile p
WHERE p.profile_key = 'default'
ON CONFLICT (profile_id) DO NOTHING;

-- 3. Disciplines (01-06)
INSERT INTO public.disciplines (
  slug, index_label, title, icon, description, keywords, related_project_ids, display_order, published
)
VALUES
  (
    'machine-learning',
    '01',
    'Machine Learning',
    'ml',
    'Supervised and unsupervised modeling, feature engineering, ensemble methods, and disciplined cross-validation for structured prediction tasks.',
    ARRAY['Scikit-learn', 'XGBoost', 'Feature Engineering', 'Evaluation'],
    ARRAY[]::text[],
    1,
    true
  ),
  (
    'deep-learning',
    '02',
    'Deep Learning',
    'dl',
    'Multi-layer neural architectures, backpropagation dynamics, initialization strategies, and representation learning implemented in PyTorch and TypeScript.',
    ARRAY['PyTorch', 'Neural Architectures', 'Optimization', 'Interpretability'],
    ARRAY['neural-engine'],
    2,
    true
  ),
  (
    'data-science',
    '03',
    'Data Science',
    'ds',
    'Exploratory data analysis, numerical computing, automated extraction pipelines, and clear statistical visualization from raw datasets.',
    ARRAY['Python', 'Pandas', 'NumPy', 'Matplotlib', 'SQL'],
    ARRAY[]::text[],
    3,
    true
  ),
  (
    'generative-ai-llms',
    '04',
    'Generative AI & LLMs',
    'genai',
    'Retrieval-augmented generation, vector indexing, embedding retrieval pipelines, and grounded language model orchestration.',
    ARRAY['LangChain', 'FAISS', 'RAG', 'Embeddings'],
    ARRAY[]::text[],
    4,
    true
  ),
  (
    'agentic-ai',
    '05',
    'Agentic AI',
    'agentic',
    'Stateful multi-step agent graphs, tool-calling workflows, and deterministic automation connecting reasoning models to external systems.',
    ARRAY['LangGraph', 'n8n', 'Tool Workflows', 'Intelligent Systems'],
    ARRAY[]::text[],
    5,
    false
  ),
  (
    'ai-research',
    '06',
    'AI Research',
    'research',
    'Signal-level spatial modeling and quantitative experimentation exploring acoustic-based UAV localization and 3D trajectory estimation.',
    ARRAY['Acoustic Signal Processing', '3D Localization', 'Trajectory Estimation'],
    ARRAY[]::text[],
    6,
    false
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. Skill Categories & Skills (preserving exact 11 categories and 26 items)
INSERT INTO public.skill_categories (slug, name, display_order, published)
VALUES
  ('programming', 'Programming', 1, true),
  ('machine-learning', 'Machine Learning', 2, true),
  ('deep-learning', 'Deep Learning', 3, true),
  ('data-science', 'Data Science', 4, true),
  ('generative-ai', 'Generative AI', 5, true),
  ('agentic-ai', 'Agentic AI & Automation', 6, true),
  ('backend', 'Backend', 7, true),
  ('database', 'Database', 8, true),
  ('frontend', 'Frontend', 9, true),
  ('scientific-visualization', 'Scientific Visualization', 10, true),
  ('devops', 'Development & Deployment', 11, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.skills (category_id, slug, name, related_project_ids, display_order, published)
VALUES
  ((SELECT id FROM public.skill_categories WHERE slug = 'programming'), 'python', 'Python', ARRAY[]::text[], 1, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'programming'), 'typescript', 'TypeScript', ARRAY[]::text[], 2, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'programming'), 'sql', 'SQL', ARRAY[]::text[], 3, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'machine-learning'), 'scikit-learn', 'Scikit-learn', ARRAY[]::text[], 1, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'machine-learning'), 'xgboost', 'XGBoost', ARRAY[]::text[], 2, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'deep-learning'), 'pytorch', 'PyTorch', ARRAY['neural-engine'], 1, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'data-science'), 'numpy', 'NumPy', ARRAY[]::text[], 1, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'data-science'), 'pandas', 'Pandas', ARRAY[]::text[], 2, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'data-science'), 'matplotlib', 'Matplotlib', ARRAY[]::text[], 3, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'generative-ai'), 'langchain', 'LangChain', ARRAY[]::text[], 1, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'generative-ai'), 'faiss', 'FAISS', ARRAY[]::text[], 2, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'generative-ai'), 'rag', 'Retrieval-Augmented Generation', ARRAY[]::text[], 3, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'agentic-ai'), 'langgraph', 'LangGraph', ARRAY[]::text[], 1, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'agentic-ai'), 'n8n', 'n8n', ARRAY[]::text[], 2, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'backend'), 'fastapi', 'FastAPI', ARRAY[]::text[], 1, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'backend'), 'flask', 'Flask', ARRAY[]::text[], 2, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'database'), 'postgresql', 'PostgreSQL', ARRAY[]::text[], 1, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'database'), 'supabase', 'Supabase', ARRAY[]::text[], 2, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'frontend'), 'react', 'React', ARRAY['neural-engine'], 1, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'frontend'), 'nextjs', 'Next.js', ARRAY[]::text[], 2, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'frontend'), 'tailwind-css', 'Tailwind CSS', ARRAY[]::text[], 3, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'scientific-visualization'), 'threejs', 'Three.js', ARRAY['neural-engine'], 1, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'scientific-visualization'), 'glsl', 'GLSL', ARRAY['neural-engine'], 2, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'devops'), 'git', 'Git', ARRAY[]::text[], 1, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'devops'), 'github', 'GitHub', ARRAY[]::text[], 2, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'devops'), 'docker', 'Docker', ARRAY[]::text[], 3, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'devops'), 'vercel', 'Vercel', ARRAY[]::text[], 4, true),
  ((SELECT id FROM public.skill_categories WHERE slug = 'devops'), 'render', 'Render', ARRAY[]::text[], 5, true)
ON CONFLICT (slug) DO NOTHING;

-- 5. Education
INSERT INTO public.education (
  slug, qualification, institution, start_date, end_date, period, performance, coursework, achievements, display_order, published
)
VALUES (
  'btech-cse',
  'B.Tech in Computer Science and Engineering',
  '',
  '',
  '',
  '',
  'CGPA: 9.01',
  ARRAY[]::text[],
  ARRAY[]::text[],
  1,
  true
)
ON CONFLICT (slug) DO NOTHING;

-- 6. Experience
INSERT INTO public.experience (
  slug, role, organization, start_date, end_date, is_current, location, period, summary, responsibilities, display_order, published
)
VALUES (
  'cs-infotech-intern',
  'Python Developer Intern',
  'CS Infotech',
  'May 2024',
  'July 2024',
  false,
  '',
  'May–July 2024',
  'Applied Python data analysis, numerical processing, visualization, and automated web data extraction workflows.',
  ARRAY[
    'Python programming and data manipulation.',
    'Data analysis using Pandas and NumPy.',
    'Data visualization using Matplotlib.',
    'Web scraping using BeautifulSoup.'
  ],
  1,
  true
)
ON CONFLICT (slug) DO NOTHING;

-- 7. Projects (preserving all 6 existing projects and verified Neural Engine metrics)
INSERT INTO public.projects (
  slug, title, subtitle, summary, category, categories, tags, tech_stack,
  featured, publication_status, development_status, project_date,
  cover_image, cover_alt, diagram_key, highlights,
  problem_statement, objectives, system_architecture, methodology, implementation_details,
  experimental_results, challenges, lessons_learned, limitations, display_order
)
VALUES
  (
    'neural-engine',
    'Neural Engine',
    'Interactive 3D Neural Architecture & From-Scratch ML Laboratory',
    'An interactive three-dimensional neural network visualization and machine learning laboratory built from scratch using TypeScript, Three.js, and Web Workers.',
    'Deep Learning',
    ARRAY['Deep Learning', 'Machine Learning', 'Software Engineering'],
    ARRAY['Neural Architecture', 'Backpropagation', 'WebGL', 'GLSL'],
    ARRAY['TypeScript', 'Three.js', 'React Three Fiber', 'GLSL', 'Web Workers', 'Vitest'],
    true,
    'published',
    'Completed',
    '2026',
    '/projects/neural-engine/experience-dark.png',
    'Neural Engine dark cinematic 3D neural network visualization',
    'neural-engine',
    ARRAY[
      '8 → 14 → 18 → 14 → 4 architecture (58 neurons, 672 weights, 50 biases, 722 parameters)',
      '17/17 passing unit & centered finite-difference gradient tests'
    ],
    'Web-based neural network visualizations are typically disconnected from real math, while standard ML notebooks lack spatial intuition for how weights, ReLU activations, and backpropagated gradients flow across multi-layer architectures.',
    ARRAY[
      'Implement forward propagation, ReLU, numerically stable Softmax, log-sum-exp cross-entropy, analytical backpropagation, and mini-batch SGD from scratch in TypeScript.',
      'Verify analytical gradients mathematically against centered finite-difference numerical gradient checking.',
      'Execute multi-epoch training inside a dedicated Web Worker without blocking 3D WebGL rendering.',
      'Separate a reusable portfolio Experience Mode (NeuralExperience) from the full technical Laboratory Mode.'
    ],
    'Decoupled two-tier architecture: a framework-agnostic TypeScript mathematical engine (ForwardPassTrace, BackwardPassTrace, Web Worker SGD) driving a GPU-instanced Three.js/R3F rendering layer (GLSL billboard light nodes, batched LineSegments, and a 96-slot pre-allocated SignalPool).',
    'Hidden layers use deterministic He initialization and ReLU activations; the output layer uses variance-scaled initialization and max-shifted Softmax. Analytical gradients propagate backward from output delta (p − y) through ReLU derivatives, averaged across mini-batches of 32 samples.',
    ARRAY[
      'Replaced 58 high-poly sphere meshes (~55,680 triangles) with camera-aligned GLSL billboard quads (116 triangles total) and lightweight picking spheres.',
      'Pre-allocated a bounded 96-slot SignalPool and batched all 672 edges into a single LineSegments BufferGeometry draw call.',
      'Implemented 5 camera modes (Cinematic, Architecture, Layer Focus, Neuron Focus, Free Orbit), interruptible Auto Tour, and portrait-aware distance scaling.',
      'Exposed NeuralExperience as a standalone lazy-loaded React component embedded directly inside the portfolio hero.'
    ],
    '{
      "isSynthetic": true,
      "disclaimer": "Results measured on a deterministic 4-class synthetic Gaussian-clamped demonstration dataset (seed 1337) over 40 epochs (LR 0.05, Batch 32). These figures verify mathematical convergence and do not represent real-world classification benchmarks.",
      "metrics": [
        { "label": "Train Accuracy", "value": "99.6%", "note": "Loss: 0.0177" },
        { "label": "Validation Accuracy", "value": "99.3%", "note": "Loss: 0.0175" },
        { "label": "Test Accuracy", "value": "100.0%", "note": "Loss: 0.008 (152 samples)" },
        { "label": "Unit & Gradient Suite", "value": "17 / 17", "note": "Vitest + finite differences" }
      ],
      "datasetSplits": {
        "total": 1000,
        "train": 700,
        "validation": 148,
        "test": 152,
        "note": "Stratified split of 250 samples/class: floor(250×0.70)=175 train, floor(250×0.15)=37 val, remainder 38 test per class."
      },
      "confusionMatrix": {
        "labels": ["C0", "C1", "C2", "C3"],
        "matrix": [
          [38, 0, 0, 0],
          [0, 38, 0, 0],
          [0, 0, 38, 0],
          [0, 0, 0, 38]
        ]
      }
    }'::jsonb,
    ARRAY[
      'Avoiding main-thread UI stalls while training 40 epochs across 700 samples simultaneously with WebGL rendering.',
      'Reducing shader and geometry overhead from ~55k sphere triangles to 116 billboard triangles to maintain responsiveness under CPU-emulated SwiftShader.'
    ],
    ARRAY[
      'Separating mathematical traces from visual scheduling allows identical math to drive both an educational laboratory and a lightweight portfolio centerpiece.',
      'Numerical finite-difference gradient checking catches subtle indexing or activation-derivative bugs early.'
    ],
    ARRAY[
      'Fixed 5-layer MLP topology ([8, 14, 18, 14, 4]) and synthetic demonstration data rather than real-world benchmarks.',
      'Automated FPS benchmarks were captured using headless SwiftShader CPU rendering rather than native GPU hardware.'
    ],
    1
  ),
  (
    'uav-trajectory-estimation',
    'UAV Acoustic 3D Trajectory Estimation',
    'Multichannel Acoustic Localization & Spatial Sequence Modeling',
    'Acoustic-based UAV localization and three-dimensional trajectory estimation using microphone-array signals and deep learning architectures.',
    'Research',
    ARRAY['Research', 'Deep Learning'],
    ARRAY['Acoustic Localization', '3D Trajectory', 'Spatial Modeling'],
    ARRAY['Python', 'PyTorch', 'Log-Spectrograms', 'GCC-PHAT', 'ResNet', 'LSTM', 'Transformers'],
    true,
    'published',
    'Preliminary',
    'Ongoing',
    '',
    '',
    'uav-trajectory',
    ARRAY[
      'Multichannel microphone-array acoustic feature extraction (Log-Spectrograms, GCC-PHAT, TDOA)',
      'Architectural exploration across CNN/ResNet, LSTM, and Transformer spatial regressors'
    ],
    'Estimating the continuous three-dimensional position and flight trajectory of unmanned aerial vehicles solely from passive multichannel acoustic signals captured by a ground microphone array.',
    ARRAY[
      'Extract time-frequency and inter-channel phase-delay representations (log-spectrograms, GCC-PHAT, TDOA) from multichannel audio.',
      'Compare spatial regression capabilities across convolutional (CNN/ResNet), recurrent (LSTM), and attention-based (Transformer) architectures.'
    ],
    'Multichannel audio ingestion → signal preprocessing (STFT log-spectrograms and GCC-PHAT cross-correlation / TDOA cues) → spatiotemporal neural backbone → continuous 3D coordinate regression.',
    'Preliminary experimental investigation combining classical acoustic array cues (time difference of arrival) with end-to-end learned spatiotemporal representations.',
    ARRAY[
      'Evaluating convolutional feature extractors (ResNet variants) for localized spectral patterns alongside temporal sequence models (LSTM and Transformer encoders) for trajectory smoothness.'
    ],
    NULL,
    ARRAY[
      'Acoustic multipath propagation, ambient background noise, and Doppler shifts during rapid UAV maneuvers.'
    ],
    ARRAY[]::text[],
    ARRAY[
      'Preliminary research entry; exact dataset details, benchmarks, and publication metrics are omitted pending verification.'
    ],
    2
  ),
  (
    'multi-agent-analyst',
    'Multi-Agent Analyst',
    'Coordinated Intelligent Analytical Workflows',
    'A multi-agent analytical system coordinating specialized reasoning and tool-execution steps through stateful graph workflows.',
    'Agentic AI',
    ARRAY['Agentic AI', 'Generative AI'],
    ARRAY['Multi-Agent', 'LangGraph', 'Orchestration'],
    ARRAY['Python', 'LangGraph', 'FastAPI', 'Docker'],
    true,
    'published',
    'Preliminary',
    'Preliminary',
    '',
    '',
    'multi-agent',
    ARRAY[
      'Stateful graph-based agent orchestration with LangGraph',
      'Containerized FastAPI service architecture'
    ],
    'Single-prompt LLM workflows struggle with multi-step analytical verification, structured state transitions, and deterministic error recovery.',
    ARRAY[
      'Structure multi-step analytical workflows as explicit stateful graphs in LangGraph.',
      'Expose reproducible execution endpoints through FastAPI packaged with Docker.'
    ],
    'FastAPI request layer → LangGraph state-machine orchestrator → coordinated analytical nodes and shared workflow state → structured response synthesis.',
    'Graph-based workflow orchestration separating planning, execution, and state transitions.',
    ARRAY[
      'Backend service architecture built with Python, FastAPI, LangGraph, and Docker containerization.'
    ],
    NULL,
    ARRAY[]::text[],
    ARRAY[]::text[],
    ARRAY[
      'Preliminary project structure; specific agent benchmarks and public deployment links will be added upon final verification.'
    ],
    3
  ),
  (
    'ecotrack-ai',
    'EcoTrack AI',
    'Energy Consumption & Carbon Analytics with Time-Series Forecasting',
    'An intelligent energy consumption and carbon emission analytics application incorporating predictive forecasting.',
    'Machine Learning',
    ARRAY['Machine Learning', 'Data Science'],
    ARRAY['Forecasting', 'Time-Series', 'Sustainability'],
    ARRAY['Python', 'Prophet', 'XGBoost', 'Flask', 'Next.js'],
    true,
    'published',
    'Preliminary',
    'Preliminary',
    '',
    '',
    'ecotrack',
    ARRAY[
      'Time-series trend and gradient-boosted forecasting with Prophet and XGBoost',
      'Flask model serving paired with a Next.js analytics interface'
    ],
    'Monitoring raw energy readings alone does not provide visibility into upcoming consumption patterns or projected carbon emission trends.',
    ARRAY[
      'Combine additive seasonal forecasting (Prophet) with tabular gradient boosting (XGBoost) for usage projections.',
      'Deliver forecasting APIs via Flask consumed by a Next.js web interface.'
    ],
    'Historical consumption data → Python preprocessing → Prophet & XGBoost forecasting pipelines → Flask API → Next.js dashboard.',
    'Dual-model forecasting architecture pairing seasonal decomposition with feature-driven gradient boosting.',
    ARRAY[
      'Python modeling pipeline served via Flask REST endpoints to a Next.js frontend.'
    ],
    NULL,
    ARRAY[]::text[],
    ARRAY[]::text[],
    ARRAY[
      'Preliminary project entry; verified forecast evaluation metrics and live demo URLs are withheld until documentation is finalized.'
    ],
    4
  ),
  (
    'aqi-prediction',
    'AQI Prediction',
    'Air Quality Index Regression & Classification Pipeline',
    'Machine learning-based air quality index regression and categorical classification from environmental pollutant measurements.',
    'Data Science',
    ARRAY['Machine Learning', 'Data Science'],
    ARRAY['Regression', 'Classification', 'Environmental ML'],
    ARRAY['Python', 'Pandas', 'NumPy', 'Scikit-learn'],
    false,
    'published',
    'Preliminary',
    'Preliminary',
    '',
    '',
    'aqi',
    ARRAY[
      'Structured tabular preprocessing and Scikit-learn modeling workflows'
    ],
    'Estimating composite Air Quality Index values and health-risk categories from heterogeneous atmospheric pollutant measurements.',
    ARRAY[
      'Clean and transform multi-pollutant environmental observations using Pandas and NumPy.',
      'Evaluate classical regression and classification models in Scikit-learn.'
    ],
    'Pollutant measurements → Pandas/NumPy cleaning & feature scaling → Scikit-learn regression/classification models → AQI output.',
    'Supervised tabular modeling pipeline with structured preprocessing.',
    ARRAY[
      'Implemented in Python using Pandas, NumPy, and Scikit-learn estimators.'
    ],
    NULL,
    ARRAY[]::text[],
    ARRAY[]::text[],
    ARRAY[
      'Preliminary project entry; evaluation metrics will be published once original validation runs are verified.'
    ],
    5
  ),
  (
    'fastdrop',
    'FastDrop',
    'Offline-First Wireless Local File Transfer',
    'An offline-first wireless local file transfer application engineered for cross-platform Windows and Android workflows.',
    'Software Engineering',
    ARRAY['Software Engineering'],
    ARRAY['Networking', 'Rust', 'Tauri'],
    ARRAY['Rust', 'Tauri', 'React', 'HTTPS/TCP', 'QUIC'],
    false,
    'published',
    'Preliminary',
    'Preliminary',
    '',
    '',
    'fastdrop',
    ARRAY[
      'Cross-platform Tauri + Rust desktop/mobile core with React UI',
      'Local network peer discovery and high-throughput HTTPS/TCP & QUIC transport design'
    ],
    'Transferring files directly between local devices without internet connectivity or cloud intermediaries often requires slow, fragmented workarounds.',
    ARRAY[
      'Build a lightweight native shell using Rust and Tauri with a responsive React interface.',
      'Support local device discovery and direct peer-to-peer transfer over HTTPS/TCP and QUIC.'
    ],
    'React UI → Tauri IPC bridge → Rust local discovery & transport engine (HTTPS/TCP, QUIC) → cross-device LAN transfer.',
    'Systems-level local networking architecture separating UI state from async Rust transport streams.',
    ARRAY[
      'Cross-platform desktop/mobile architecture combining Rust backend performance with React interface responsiveness.'
    ],
    NULL,
    ARRAY[]::text[],
    ARRAY[]::text[],
    ARRAY[
      'Preliminary project entry; throughput benchmarks and repository links will be added upon release verification.'
    ],
    6
  )
ON CONFLICT (slug) DO NOTHING;

-- 8. Seed Neural Engine Gallery Assets idempotently (avoid duplicates on repeated execution)
INSERT INTO public.project_assets (project_id, asset_type, url, alt, caption, display_order)
SELECT p.id, 'screenshot', g.url, g.alt, g.caption, g.display_order
FROM public.projects p
CROSS JOIN (
  VALUES
    ('/projects/neural-engine/experience-dark.png', 'Neural Engine Experience Mode in dark theme', 'Experience Mode (Dark) — GLSL light-node rendering and forward propagation', 1),
    ('/projects/neural-engine/experience-light.png', 'Neural Engine Experience Mode in light theme', 'Experience Mode (Light) — Scientific ivory palette with graphite connections', 2),
    ('/projects/neural-engine/laboratory-inference.png', 'Neural Engine Laboratory inference panel and live predictions', 'Laboratory Mode — Interactive 8-input editing and Softmax probability bars', 3),
    ('/projects/neural-engine/laboratory-training.png', 'Neural Engine Laboratory training charts and confusion matrix', 'Laboratory Mode — 40-epoch Web Worker training, loss/accuracy curves, and 4×4 confusion matrix', 4)
) AS g(url, alt, caption, display_order)
WHERE p.slug = 'neural-engine'
  AND NOT EXISTS (
    SELECT 1 FROM public.project_assets pa
    WHERE pa.project_id = p.id AND pa.url = g.url
  );

-- 9. Seed Research Entry (preserving exact status 'Ongoing Research', never falsely labeled published paper)
INSERT INTO public.research_entries (
  slug, title, research_area, research_status, summary, methodology, concepts, related_project_slug, publication_status, display_order
)
VALUES (
  'uav-acoustic-localization',
  'Acoustic-Based UAV Localization and 3D Trajectory Estimation',
  'Acoustic Signal Processing · Deep Learning',
  'Ongoing Research',
  'Investigating passive multichannel microphone-array signal representations paired with spatiotemporal deep neural networks to estimate continuous three-dimensional UAV positions and flight paths.',
  'Combines time-frequency log-spectrogram features and classical cross-correlation cues (GCC-PHAT, TDOA) with learned convolutional, recurrent, and attention-based spatial regressors (CNN, ResNet, LSTM, Transformer).',
  ARRAY[
    'Multichannel Acoustic Signals',
    'Log-Spectrograms',
    'GCC-PHAT',
    'TDOA',
    'CNN / ResNet',
    'LSTM',
    'Transformer',
    '3D Spatial Regression'
  ],
  'uav-trajectory-estimation',
  'published',
  1
)
ON CONFLICT (slug) DO NOTHING;
