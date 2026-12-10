import { ANIMATION_CONFIG } from '../config/animation.config';
import { SignalPool } from './signalEngine';
import type {
  NeuronActivationRecord,
  PropagationPhase,
} from './signal.types';
import type { ForwardPassTrace } from './model/model.types';
import type { BackwardPassTrace } from './model/training.types';
import type { NetworkTopology } from './types';

/**
 * Computation-driven forward-propagation (and optional backward-gradient) scheduler.
 */
export class PropagationScheduler {
  readonly topology: NetworkTopology;
  readonly trace: ForwardPassTrace;
  readonly backwardTrace: BackwardPassTrace | null;
  readonly pool: SignalPool;
  readonly neuronActivations: NeuronActivationRecord[];

  private currentLayer = 0;
  private layerTimer = 0;
  private phase: PropagationPhase = 'Idle';
  private cycleCount = 0;
  private elapsed = 0;
  private waitingForLayerEmission = false;
  private pauseTimer = 0;
  private singlePassRequested = false;

  constructor(
    topology: NetworkTopology,
    trace: ForwardPassTrace,
    backwardTrace: BackwardPassTrace | null = null,
  ) {
    this.topology = topology;
    this.trace = trace;
    this.backwardTrace = backwardTrace;
    this.pool = new SignalPool(ANIMATION_CONFIG.maxSimultaneousSignals);
    this.neuronActivations = topology.neurons.map(() => ({
      state: 'idle',
      intensity: 0,
      holdRemaining: 0,
    }));
  }

  getPhase(): PropagationPhase {
    return this.phase;
  }

  reset(startImmediately = false): void {
    this.pool.reset();
    for (let i = 0; i < this.neuronActivations.length; i++) {
      this.neuronActivations[i].state = 'idle';
      this.neuronActivations[i].intensity = 0;
      this.neuronActivations[i].holdRemaining = 0;
    }
    this.currentLayer = 0;
    this.layerTimer = 0;
    this.pauseTimer = 0;
    this.waitingForLayerEmission = false;
    this.phase = startImmediately ? 'Input' : 'Idle';
    if (startImmediately) {
      this.activateLayer(0);
      this.waitingForLayerEmission = true;
    }
  }

  triggerSinglePass(): void {
    this.singlePassRequested = true;
    this.reset(true);
  }

  private activateLayer(layerIndex: number): void {
    const neurons = this.topology.neurons;
    for (let i = 0; i < neurons.length; i++) {
      if (neurons[i].layerIndex === layerIndex) {
        const realIntensity = this.trace.neuronTraces[i]?.visualIntensity ?? 0;
        if (realIntensity > 0.01) {
          this.stimulateNeuron(i, realIntensity);
        }
      }
    }
  }

  private stimulateNeuron(neuronIndex: number, intensity: number): void {
    const rec = this.neuronActivations[neuronIndex];
    if (!rec) return;
    // Clamp so simultaneous incoming signals never cause uncontrolled brightness
    rec.intensity = Math.min(1, Math.max(rec.intensity, intensity));
    rec.state = 'activated';
    rec.holdRemaining = ANIMATION_CONFIG.neuronActivationDuration;
  }

  private emitBackwardFromLayer(layerIndex: number): void {
    if (!this.backwardTrace || layerIndex <= 0) return;
    const neurons = this.topology.neurons;
    for (let i = 0; i < neurons.length; i++) {
      if (neurons[i].layerIndex !== layerIndex) continue;
      const adj = this.topology.adjacencyByNeuronIndex[i];
      const inc = adj.incomingConnectionIndices;
      if (inc.length === 0) continue;

      const stride = Math.max(1, Math.round(1 / ANIMATION_CONFIG.signalDensity));
      const offset = (i + this.cycleCount) % stride;
      for (let k = offset; k < inc.length; k += stride) {
        const connIdx = inc[k];
        const intensity = Math.max(
          0.18,
          this.backwardTrace.connectionGradientIntensity[connIdx] ?? 0.4,
        );
        const grad = this.backwardTrace.connectionGradients[connIdx] ?? 0;
        this.pool.acquire(
          this.topology,
          connIdx,
          this.elapsed,
          intensity,
          grad,
          'backward',
        );
      }
    }
  }
  private emitFromLayer(layerIndex: number): void {
    const neurons = this.topology.neurons;
    const totalLayers = this.topology.layers.length;
    if (layerIndex >= totalLayers - 1) return;

    for (let i = 0; i < neurons.length; i++) {
      if (neurons[i].layerIndex !== layerIndex) continue;
      const adj = this.topology.adjacencyByNeuronIndex[i];
      const out = adj.outgoingConnectionIndices;
      if (out.length === 0) continue;

      const stride = Math.max(1, Math.round(1 / ANIMATION_CONFIG.signalDensity));
      const offset = (i + this.cycleCount) % stride;
      for (let k = offset; k < out.length; k += stride) {
        const connIdx = out[k];
        const connTrace = this.trace.connectionTraces[connIdx];
        const intensity = connTrace ? Math.max(0.15, connTrace.visualIntensity) : 0.5;
        const contrib = connTrace ? connTrace.weightedContribution : null;
        const sig = this.pool.acquire(
          this.topology,
          connIdx,
          this.elapsed,
          intensity,
          contrib,
        );
        // Subtle per-neuron deterministic stagger so signals flow organically instead of a vertical wall
        if (sig) {
          sig.progress = -((i % 5) * 0.055 + (k % 3) * 0.03);
        }
      }
    }
  }

  step(
    deltaSeconds: number,
    isPlaying: boolean,
    loop: boolean,
    onPhaseChange?: (phase: PropagationPhase) => void,
  ): void {
    if (!isPlaying) return;

    const prevPhase = this.phase;
    this.elapsed += deltaSeconds;

    if (this.phase === 'Idle') {
      if (loop || this.singlePassRequested) {
        this.singlePassRequested = false;
        this.phase = 'Input';
        this.currentLayer = 0;
        this.layerTimer = 0;
        this.activateLayer(0);
        this.waitingForLayerEmission = true;
      }
    } else if (this.phase === 'Cycle complete') {
      this.pauseTimer += deltaSeconds;
      if (this.pauseTimer >= ANIMATION_CONFIG.cyclePauseDuration) {
        if (loop) {
          this.cycleCount++;
          this.pauseTimer = 0;
          this.currentLayer = 0;
          this.layerTimer = 0;
          this.phase = 'Input';
          this.activateLayer(0);
          this.waitingForLayerEmission = true;
        } else {
          this.phase = 'Idle';
        }
      }
    } else {
      // Advance active signals
      const signals = this.pool.signals;
      let anyActive = false;
      for (let i = 0; i < signals.length; i++) {
        const s = signals[i];
        if (!s.active) continue;
        s.progress += s.speed * deltaSeconds;
        if (s.progress >= 1) {
          const targetIntensity =
            this.trace.neuronTraces[s.targetIndex]?.visualIntensity ?? s.intensity;
          if (targetIntensity > 0.01) {
            this.stimulateNeuron(s.targetIndex, targetIntensity);
          }
          this.pool.release(s);
        } else {
          anyActive = true;
        }
      }

      this.layerTimer += deltaSeconds;

      if (
        this.waitingForLayerEmission &&
        this.layerTimer >= ANIMATION_CONFIG.layerActivationDelay
      ) {
        this.waitingForLayerEmission = false;
        if (this.phase === 'Backpropagating') {
          this.emitBackwardFromLayer(this.currentLayer);
        } else {
          this.emitFromLayer(this.currentLayer);
          this.phase =
            this.currentLayer === 0
              ? 'Propagating'
              : this.currentLayer < this.topology.layers.length - 2
                ? 'Hidden layer processing'
                : 'Output';
        }
      } else if (!this.waitingForLayerEmission && !anyActive) {
        if (this.phase === 'Backpropagating') {
          if (this.currentLayer > 1) {
            this.currentLayer--;
            this.layerTimer = 0;
            this.waitingForLayerEmission = true;
          } else {
            this.phase = 'Cycle complete';
            this.pauseTimer = 0;
          }
        } else if (this.currentLayer < this.topology.layers.length - 2) {
          this.currentLayer++;
          this.layerTimer = 0;
          this.waitingForLayerEmission = true;
        } else if (this.backwardTrace) {
          // Transition to backward gradient visualization
          this.phase = 'Backpropagating';
          this.currentLayer = this.topology.layers.length - 1;
          this.layerTimer = 0;
          this.waitingForLayerEmission = true;
        } else {
          this.phase = 'Cycle complete';
          this.pauseTimer = 0;
        }
      }
    }

    // Update neuron activation decay
    const decayRate = 1 / Math.max(0.05, ANIMATION_CONFIG.activationDecayDuration);
    for (let i = 0; i < this.neuronActivations.length; i++) {
      const rec = this.neuronActivations[i];
      if (rec.state === 'activated' || rec.state === 'receiving') {
        rec.holdRemaining -= deltaSeconds;
        if (rec.holdRemaining <= 0) {
          rec.state = 'decaying';
        }
      } else if (rec.state === 'decaying') {
        rec.intensity = Math.max(0, rec.intensity - decayRate * deltaSeconds);
        if (rec.intensity <= 0.001) {
          rec.intensity = 0;
          rec.state = 'idle';
        }
      }
    }

    if (this.phase !== prevPhase && onPhaseChange) {
      onPhaseChange(this.phase);
    }
  }
}
