import type { ResearchEntry } from '@/types/portfolio';

export const RESEARCH_CONTENT: readonly ResearchEntry[] = [
  {
    id: 'uav-acoustic-localization',
    title: 'Acoustic-Based UAV Localization and 3D Trajectory Estimation',
    status: 'Ongoing Research',
    domain: 'Acoustic Signal Processing · Deep Learning',
    summary:
      'Investigating passive multichannel microphone-array signal representations paired with spatiotemporal deep neural networks to estimate continuous three-dimensional UAV positions and flight paths.',
    methodology:
      'Combines time-frequency log-spectrogram features and classical cross-correlation cues (GCC-PHAT, TDOA) with learned convolutional, recurrent, and attention-based spatial regressors (CNN, ResNet, LSTM, Transformer).',
    concepts: [
      'Multichannel Acoustic Signals',
      'Log-Spectrograms',
      'GCC-PHAT',
      'TDOA',
      'CNN / ResNet',
      'LSTM',
      'Transformer',
      '3D Spatial Regression',
    ],
    relatedProjectSlug: 'uav-trajectory-estimation',
    published: true,
  },
];
