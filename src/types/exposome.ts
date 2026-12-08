export type Language = 'zh' | 'en';

export type ExposomeCategory = 'diet' | 'place' | 'interaction';

export type BiomarkerKey =
  | 'antiGlycation'
  | 'antiInflammation'
  | 'cortisolBalance'
  | 'antioxidantDefense'
  | 'circadianAutophagy';

export type OrganSystemKey =
  | 'neuroEndocrine'
  | 'cardioVascular'
  | 'dermalCollagen'
  | 'metabolicGut'
  | 'immuneCellular';

export type SleepQuality = 'deprived' | 'fragmented' | 'balanced' | 'restorative';
export type ActivityLevel = 'sedentary' | 'moderate' | 'active';
export type HydrationLevel = 'low' | 'optimal';

export interface ExposomeFactor {
  id: string;
  category: ExposomeCategory;
  label: string;
  labelEn: string;
  emoji: string;
  polarity: 'rejuvenating' | 'aging';
  shortHint: string;
  shortHintEn: string;
  impacts: Record<BiomarkerKey, number>;
  youthWeight: number;
  longevityWeight: number;
  mechanismNote: string;
  mechanismNoteEn: string;
  scientificRef: string;
  keywords: string[];
}

export interface ExtractedSignal {
  phrase: string;
  factorId: string;
  label: string;
  category: ExposomeCategory;
  polarity: 'rejuvenating' | 'aging';
}

export interface CompensationTask {
  id: string;
  category: ExposomeCategory;
  title: string;
  titleEn?: string;
  detail: string;
  detailEn?: string;
  rationale: string;
  rationaleEn?: string;
  targetBiomarker: BiomarkerKey;
  youthGain: number;
  longevityGain: number;
  completed?: boolean;
}

export interface BiomarkerReading {
  key: BiomarkerKey;
  label: string;
  subtitle: string;
  score: number;
  delta: number;
  status: 'optimal' | 'moderate' | 'alert';
  insight: string;
}

export interface OrganSystemStatus {
  key: OrganSystemKey;
  name: string;
  shortName: string;
  enName: string;
  status: 'thriving' | 'steady' | 'strained';
  score: number;
  headline: string;
  physiologicalChange: string;
  citation: string;
}

export interface DailyAnalysisResult {
  verdict: 'younger' | 'steady' | 'older';
  verdictTitle: string;
  bioAgeDeltaDays: number; // negative = rejuvenated (younger), positive = aged (older)
  youthIndex: number;
  youthDelta: number;
  longevityIndex: number;
  longevityDelta: number;
  perceivedBioAge: number;
  executiveSummary: string;
  synergyAlert?: string;
  extractedSignals: ExtractedSignal[];
  biomarkers: BiomarkerReading[];
  organSystems: OrganSystemStatus[];
  tomorrowPlan: CompensationTask[];
  compensationBonusApplied: {
    count: number;
    youthBonus: number;
    longevityBonus: number;
  };
  analyzedBy: 'simulation' | 'llm';
  modelName?: string;
}

export interface DailyLogEntry {
  date: string; // YYYY-MM-DD
  selectedFactorIds: string[];
  factorIntensities?: Record<string, 1 | 1.5>;
  freeText: string;
  sleepQuality: SleepQuality;
  activityLevel?: ActivityLevel;
  hydrationLevel?: HydrationLevel;
  yesterdayTasks: CompensationTask[];
  analysis: DailyAnalysisResult;
  updatedAt: string;
}

export interface UserProfile {
  nickname: string;
  chronologicalAge: number;
}

export interface AIConfig {
  mode: 'simulation' | 'openai_compatible' | 'gemini';
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface PersonaPreset {
  id: string;
  title: string;
  titleEn: string;
  badge: string;
  description: string;
  descriptionEn: string;
  selectedFactorIds: string[];
  freeText: string;
  freeTextEn: string;
  sleepQuality: SleepQuality;
  activityLevel: ActivityLevel;
  hydrationLevel: HydrationLevel;
}
