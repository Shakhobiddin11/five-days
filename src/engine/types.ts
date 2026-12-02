export const STEP_IDS = [
  'intro',
  'day1',
  'day2',
  'day3',
  'day4',
  'day5',
  'finale',
] as const;
export const EXECUTORS = ['self', 'ai'] as const;
export const AI_TOOLS = ['chatgpt', 'codex', 'claude-code'] as const;
export const PROVENANCES = ['real', 'model'] as const;
export const FEATURE_IDS = [
  'core',
  'journey',
  'workflow',
  'stack',
  'comparison',
  'share',
  'chat',
  'scene3d',
  'darkTheme',
  'english',
  'sound',
  'onboarding',
] as const;
export const LAYER_IDS = [
  'design',
  'motion',
  'mobile',
  'a11y',
  'tests',
] as const;
export const DOM_CHECK_IDS = [
  'overflow',
  'contrast',
  'tapTarget',
  'altText',
  'accessibleName',
] as const;
export const CHECK_IDS = [
  ...DOM_CHECK_IDS,
  'secretInClient',
  'bundleBudget',
  'mixedLanguage',
  'autoplayAudio',
  'noSkip',
  'stateLost',
  'noTests',
] as const;
export const FEATURED_REVIEWS = ['pending', 'found', 'skipped'] as const;
export const PREVIEW_STAGES = [
  'empty',
  'wireframe',
  'content',
  'assembled',
] as const;
export const PREVIEW_BLOCK_IDS = [
  'header',
  'hero',
  'journey',
  'workflow',
  'stack',
  'comparison',
  'share',
  'chat',
  'scene3d',
  'themeToggle',
  'langToggle',
  'soundToggle',
  'onboarding',
  'footer',
] as const;

export type StepId = (typeof STEP_IDS)[number];
export type Executor = (typeof EXECUTORS)[number];
export type AiTool = (typeof AI_TOOLS)[number];
export type Provenance = (typeof PROVENANCES)[number];
export type FeatureId = (typeof FEATURE_IDS)[number];
export type LayerId = (typeof LAYER_IDS)[number];
export type CheckId = (typeof CHECK_IDS)[number];
export type DefectId = `${FeatureId}Defect`;
export type FeaturedReview = (typeof FEATURED_REVIEWS)[number];
export type PreviewStage = (typeof PREVIEW_STAGES)[number];
export type PreviewBlockId = (typeof PREVIEW_BLOCK_IDS)[number];

export function isStepId(value: unknown): value is StepId {
  return STEP_IDS.some((step) => value === step);
}

export interface Feature {
  id: FeatureId;
  title: string;
  summary: string;
  mandatory: boolean;
  mandatoryReason?: string;
  hours: { self: number; ai: number };
  aiTool: AiTool;
  aiFailure: {
    defect: DefectId;
    check: CheckId;
    title: string;
    impact: string;
    reviewHint: string;
    reviewHours: number;
    fixHours: number;
    provenance: Provenance;
    evidenceId?: string;
  };
  previewBlock: PreviewBlockId;
}

export interface Layer {
  id: LayerId;
  title: string;
  summary: string;
  hours: number;
  missingFinding?: { check: CheckId; title: string; impact: string };
}

export interface RunState {
  v: 1;
  mode: 'play' | 'myWeek';
  step: StepId;
  furthest: StepId;
  kept: FeatureId[];
  executors: Partial<Record<FeatureId, Executor>>;
  reviewed: FeatureId[];
  featuredReview: FeaturedReview;
  layers: LayerId[];
  fixedDefects: FeatureId[];
  accepted: FindingKey[];
  preflightRun: boolean;
}

export type FindingSource =
  | { kind: 'defect'; feature: FeatureId }
  | { kind: 'missingLayer'; layer: LayerId };

export type FindingKey = string;

export interface Finding {
  key: FindingKey;
  check: CheckId;
  detection: 'dom' | 'rule';
  source: FindingSource;
  title: string;
  impact: string;
  fixHours: number;
  status: 'open' | 'fixed' | 'accepted';
  measured?: boolean;
}

export interface PreviewState {
  stage: PreviewStage;
  blocks: PreviewBlockId[];
  layers: LayerId[];
  defects: DefectId[];
  device: 'phone' | 'desktop';
}

export interface FeaturedCase {
  provenance: 'real' | 'placeholder';
  kind: 'visual' | 'code' | 'reviewLog';
  evidenceId?: string;
  screenshot?: { src: string; alt: string; width: number; height: number };
  code?: { language: string; text: string };
  hotspots?: Array<{
    id: string;
    rect?: { x: number; y: number; w: number; h: number };
    lines?: { from: number; to: number };
    correct: boolean;
    label: string;
    explanation: string;
  }>;
  promptExcerpt: string;
  whatAiDid: string;
  whyProblem: string;
  howFixed: string;
  commitUrl?: string;
  defectCheck: CheckId;
}
