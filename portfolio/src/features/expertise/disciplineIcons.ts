import {
  BrainCircuit,
  Layers,
  LineChart,
  Microscope,
  Sparkles,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import type { DisciplineIconKey } from '@/types/portfolio';

export const DISCIPLINE_ICON_MAP: Record<DisciplineIconKey, LucideIcon> = {
  ml: BrainCircuit,
  dl: Layers,
  ds: LineChart,
  genai: Sparkles,
  agentic: Workflow,
  research: Microscope,
};
