import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TRAINING_CONFIG } from '../config/training.config';
import { stratifiedSplit } from '../engine/dataset/datasetSplit';
import { generateSyntheticDataset } from '../engine/dataset/syntheticDataset';
import { runBackpropagation } from '../engine/model/backpropagation';
import { evaluateModel } from '../engine/model/evaluation';
import { runForwardPass } from '../engine/model/forwardPropagation';
import type { ForwardPassTrace, NeuralModel } from '../engine/model/model.types';
import {
  applySgdUpdate,
  cloneNeuralModel,
} from '../engine/model/optimizer';
import type {
  BackwardPassTrace,
  EpochMetrics,
  EvaluationResult,
  ModelStatusLabel,
  TrainingRunState,
} from '../engine/model/training.types';
import type { NetworkTopology } from '../engine/types';
import type {
  WorkerInMessage,
  WorkerOutMessage,
} from '../workers/training.worker';

export type TrainingSubMode = 'continuous' | 'step';
export type StepStage = 'ready' | 'forward' | 'backward' | 'updated';

export function useTraining(
  model: NeuralModel,
  topology: NetworkTopology,
  onModelUpdated: (nextModel: NeuralModel, nextVersion: number) => void,
  onResetModel: () => void,
) {
  const [subMode, setSubMode] = useState<TrainingSubMode>('continuous');
  const [runState, setRunState] = useState<TrainingRunState>('idle');
  const [learningRate, setLearningRate] = useState<number>(
    TRAINING_CONFIG.learningRate,
  );
  const [batchSize, setBatchSize] = useState<number>(TRAINING_CONFIG.batchSize);
  const [epochs, setEpochs] = useState<number>(TRAINING_CONFIG.epochs);
  const [datasetSeed, setDatasetSeed] = useState<number>(
    TRAINING_CONFIG.datasetSeed,
  );

  const [parameterVersion, setParameterVersion] = useState<number>(1);
  const [metricsHistory, setMetricsHistory] = useState<EpochMetrics[]>([]);
  const [testEvaluation, setTestEvaluation] = useState<EvaluationResult | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Step-by-step state
  const [stepSampleIndex, setStepSampleIndex] = useState<number>(0);
  const [stepStage, setStepStage] = useState<StepStage>('ready');
  const [stepForwardTrace, setStepForwardTrace] =
    useState<ForwardPassTrace | null>(null);
  const [stepBackwardTrace, setStepBackwardTrace] =
    useState<BackwardPassTrace | null>(null);
  const [previousWeightsSnapshot, setPreviousWeightsSnapshot] =
    useState<Float64Array | null>(null);

  const workerRef = useRef<Worker | null>(null);

  const datasetSplits = useMemo(() => {
    const all = generateSyntheticDataset(
      TRAINING_CONFIG.datasetSize,
      datasetSeed,
    );
    return stratifiedSplit(all, TRAINING_CONFIG.shuffleSeed);
  }, [datasetSeed]);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  const modelStatus: ModelStatusLabel = useMemo(() => {
    if (runState === 'running') return 'Training in Progress';
    if (runState === 'paused') return 'Training Paused';
    if (parameterVersion > 1) return 'Trained on Synthetic Dataset';
    return 'Untrained Demonstration Model';
  }, [runState, parameterVersion]);

  const startTraining = useCallback(() => {
    if (
      !Number.isFinite(learningRate) ||
      learningRate <= 0 ||
      learningRate > 5
    ) {
      setErrorMessage('Learning rate must be between 0 and 5.');
      return;
    }
    if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 256) {
      setErrorMessage('Batch size must be an integer between 1 and 256.');
      return;
    }
    if (!Number.isInteger(epochs) || epochs < 1 || epochs > 500) {
      setErrorMessage('Epochs must be an integer between 1 and 500.');
      return;
    }

    setErrorMessage(null);
    setTestEvaluation(null);
    setMetricsHistory([]);
    setRunState('running');

    workerRef.current?.terminate();
    const worker = new Worker(
      new URL('../workers/training.worker.ts', import.meta.url),
      { type: 'module' },
    );
    workerRef.current = worker;

    worker.onmessage = (e: MessageEvent<WorkerOutMessage>) => {
      const msg = e.data;
      if (msg.type === 'epoch') {
        setMetricsHistory((prev) => [...prev, msg.metrics]);
        setParameterVersion(msg.parameterVersion);
        onModelUpdated(msg.model, msg.parameterVersion);
      } else if (msg.type === 'completed') {
        setParameterVersion(msg.parameterVersion);
        onModelUpdated(msg.model, msg.parameterVersion);
        setRunState('completed');
        worker.terminate();
        workerRef.current = null;
      } else if (msg.type === 'paused') {
        setRunState('paused');
      } else if (msg.type === 'stopped') {
        setRunState('stopped');
        worker.terminate();
        workerRef.current = null;
      } else if (msg.type === 'error') {
        setErrorMessage(msg.message);
        setRunState('error');
        worker.terminate();
        workerRef.current = null;
      }
    };

    const startMsg: WorkerInMessage = {
      type: 'start',
      model: cloneNeuralModel(model),
      trainSamples: datasetSplits.train,
      valSamples: datasetSplits.validation,
      learningRate,
      batchSize,
      epochs,
      shuffleSeed: TRAINING_CONFIG.shuffleSeed,
      startEpoch: 0,
      parameterVersion,
    };
    worker.postMessage(startMsg);
  }, [
    learningRate,
    batchSize,
    epochs,
    model,
    datasetSplits,
    parameterVersion,
    onModelUpdated,
  ]);

  const pauseTraining = useCallback(() => {
    workerRef.current?.postMessage({ type: 'pause' } satisfies WorkerInMessage);
    setRunState('paused');
  }, []);

  const resumeTraining = useCallback(() => {
    workerRef.current?.postMessage({ type: 'resume' } satisfies WorkerInMessage);
    setRunState('running');
  }, []);

  const stopTraining = useCallback(() => {
    workerRef.current?.postMessage({ type: 'stop' } satisfies WorkerInMessage);
    workerRef.current?.terminate();
    workerRef.current = null;
    setRunState('stopped');
  }, []);

  const resetAllTraining = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
    setRunState('idle');
    setMetricsHistory([]);
    setTestEvaluation(null);
    setErrorMessage(null);
    setParameterVersion(1);
    setStepStage('ready');
    setStepForwardTrace(null);
    setStepBackwardTrace(null);
    setPreviousWeightsSnapshot(null);
    onResetModel();
  }, [onResetModel]);

  const evaluateOnTest = useCallback(() => {
    const res = evaluateModel(model, datasetSplits.test, topology);
    setTestEvaluation(res);
  }, [model, datasetSplits.test, topology]);

  // Step-by-step operations
  const currentSample =
    datasetSplits.train[stepSampleIndex % datasetSplits.train.length];

  const stepForward = useCallback(() => {
    const fTrace = runForwardPass(model, currentSample.features, topology);
    setStepForwardTrace(fTrace);
    setStepBackwardTrace(null);
    setStepStage('forward');
    return fTrace;
  }, [model, currentSample, topology]);

  const stepBackward = useCallback(() => {
    const fTrace =
      stepForwardTrace ?? runForwardPass(model, currentSample.features, topology);
    const bTrace = runBackpropagation(
      model,
      fTrace,
      currentSample.label,
      topology,
    );
    setStepForwardTrace(fTrace);
    setStepBackwardTrace(bTrace);
    setStepStage('backward');
    return bTrace;
  }, [model, currentSample, topology, stepForwardTrace]);

  const stepApplyUpdate = useCallback(() => {
    if (!stepBackwardTrace) return;
    // Snapshot layer 0 weights for before/after comparison
    const snapshot = new Float64Array(model.totalWeights);
    let offset = 0;
    for (const p of model.layerParams) {
      snapshot.set(p.weights, offset);
      offset += p.weights.length;
    }
    setPreviousWeightsSnapshot(snapshot);

    const nextModel = cloneNeuralModel(model);
    applySgdUpdate(nextModel, stepBackwardTrace.layerGradients, learningRate, 1);
    const nextVer = parameterVersion + 1;
    setParameterVersion(nextVer);
    onModelUpdated(nextModel, nextVer);
    setStepStage('updated');
  }, [stepBackwardTrace, model, learningRate, parameterVersion, onModelUpdated]);

  const nextStepSample = useCallback(() => {
    setStepSampleIndex((i) => (i + 1) % datasetSplits.train.length);
    setStepStage('ready');
    setStepForwardTrace(null);
    setStepBackwardTrace(null);
  }, [datasetSplits.train.length]);

  return {
    subMode,
    setSubMode,
    runState,
    modelStatus,
    learningRate,
    setLearningRate,
    batchSize,
    setBatchSize,
    epochs,
    setEpochs,
    datasetSeed,
    setDatasetSeed,
    datasetSplits,
    parameterVersion,
    metricsHistory,
    testEvaluation,
    errorMessage,
    startTraining,
    pauseTraining,
    resumeTraining,
    stopTraining,
    resetAllTraining,
    evaluateOnTest,
    // Step-by-step
    currentSample,
    stepStage,
    stepForwardTrace,
    stepBackwardTrace,
    previousWeightsSnapshot,
    stepForward,
    stepBackward,
    stepApplyUpdate,
    nextStepSample,
  };
}
