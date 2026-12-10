export interface TrainingConfig {
  readonly learningRate: number;
  readonly batchSize: number;
  readonly epochs: number;
  readonly datasetSize: number;
  readonly datasetSeed: number;
  readonly shuffleSeed: number;
}

export const TRAINING_CONFIG: TrainingConfig = {
  learningRate: 0.05,
  batchSize: 32,
  epochs: 40,
  datasetSize: 1000,
  datasetSeed: 1337,
  shuffleSeed: 7331,
};

export const DATASET_DESCRIPTION =
  'Synthetic 4-class demonstration dataset (1,000 samples, 8 features in [0, 1], 70/15/15 stratified split).';
