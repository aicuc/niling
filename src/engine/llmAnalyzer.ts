import { EXPOSOME_FACTORS, SLEEP_OPTIONS } from '../data/exposomeCatalog';
import {
  AIConfig,
  BiomarkerKey,
  CompensationTask,
  DailyAnalysisResult,
  ExposomeCategory,
} from '../types/exposome';
import { SimulationInput, simulateDailyExposome } from './bioSimulator';

interface LLMOverridePayload {
  verdictTitle?: string;
  bioAgeDeltaDays?: number;
  youthDelta?: number;
  longevityDelta?: number;
  executiveSummary?: string;
  synergyAlert?: string;
  organInsights?: Partial<
    Record<
      | 'neuroEndocrine'
      | 'cardioVascular'
      | 'dermalCollagen'
      | 'metabolicGut'
      | 'immuneCellular',
      { headline: string; physiologicalChange: string }
    >
  >;
  tomorrowPlan?: {
    category: ExposomeCategory;
    title: string;
    detail: string;
    rationale: string;
    targetBiomarker: BiomarkerKey;
    youthGain: number;
    longevityGain: number;
  }[];
}

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));
const round1 = (val: number) => Math.round(val * 10) / 10;

function extractJsonObject(raw: string): LLMOverridePayload | null {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }
  try {
    return JSON.parse(
      cleaned.slice(firstBrace, lastBrace + 1)
    ) as LLMOverridePayload;
  } catch {
    return null;
  }
}

export async function analyzeWithDualEngine(
  input: SimulationInput,
  aiConfig: AIConfig,
  recentTrendNote?: string
): Promise<DailyAnalysisResult> {
  const baseResult = simulateDailyExposome(input);

  if (aiConfig.mode === 'simulation' || !aiConfig.apiKey.trim()) {
    return baseResult;
  }

  const isEn = input.lang === 'en';
  const pickedLabels = EXPOSOME_FACTORS.filter((f) =>
    input.selectedFactorIds.includes(f.id)
  ).map((f) => {
    const mult = input.factorIntensities?.[f.id] ?? 1;
    const tag = mult > 1 ? ' (1.5x heavy)' : '';
    return `[${f.category}] ${isEn ? f.labelEn : f.label}${tag}`;
  });

  const sleepOpt = SLEEP_OPTIONS.find((s) => s.key === input.sleepQuality);
  const sleepLabel = isEn
    ? sleepOpt?.labelEn ?? 'Balanced'
    : sleepOpt?.label ?? '规律睡眠';

  const completedRemedies = (input.yesterdayTasks ?? [])
    .filter((t) => t.completed)
    .map((t) => t.title);

  const langInstruction = isEn
    ? 'Respond with all text values strictly in natural, authoritative English.'
    : '所有文本字段请使用专业且通俗易懂的简体中文。';

  const systemPrompt = `You are a Chief Exposome & Epigenetic Longevity Systems Physiologist. ${langInstruction}
Analyze the user's daily external exposures (diet, micro-environments, social interactions, sleep, steps, hydration), infer cellular biochemical changes, determine whether today made them biologically younger or older, and prescribe 3 targeted offset actions for tomorrow.
Output ONLY a valid JSON object matching this schema:
{
  "verdictTitle": "string",
  "bioAgeDeltaDays": number (-1.2 to 1.5, negative = younger, positive = older),
  "youthDelta": number (-13 to +10),
  "longevityDelta": number (-5 to +4.2),
  "executiveSummary": "110-170 chars synthesis of environmental drivers, cellular reactions, and aging/rejuvenation verdict",
  "synergyAlert": "optional cross-domain chemical amplification or positive synergy note",
  "organInsights": {
    "neuroEndocrine": { "headline": "short phrase", "physiologicalChange": "concise cellular impact" },
    "dermalCollagen": { "headline": "short phrase", "physiologicalChange": "concise cellular impact" },
    "cardioVascular": { "headline": "short phrase", "physiologicalChange": "concise cellular impact" },
    "metabolicGut": { "headline": "short phrase", "physiologicalChange": "concise cellular impact" },
    "immuneCellular": { "headline": "short phrase", "physiologicalChange": "concise cellular impact" }
  },
  "tomorrowPlan": [
    {
      "category": "diet" | "place" | "interaction",
      "title": "actionable title",
      "detail": "specific execution protocol",
      "rationale": "physiological mechanism offsetting today's strain",
      "targetBiomarker": "antiGlycation" | "antiInflammation" | "cortisolBalance" | "antioxidantDefense" | "circadianAutophagy",
      "youthGain": 2.2 to 3.8,
      "longevityGain": 1.1 to 2.3
    }
  ]
}`;

  const userPrompt = `[User Profile] Chrono Age: ${
    input.chronologicalAge ?? 29
  }; Prev Youth Index: ${input.prevYouthIndex ?? 76}, Prev Longevity Index: ${
    input.prevLongevityIndex ?? 78
  }.
${recentTrendNote ? `[Recent Trend] ${recentTrendNote}\n` : ''}[Sleep] ${sleepLabel}; [Activity] ${
    input.activityLevel ?? 'moderate'
  }; [Hydration] ${input.hydrationLevel ?? 'optimal'}
[Selected Exposome Cards] ${
    pickedLabels.length > 0 ? pickedLabels.join('; ') : 'None'
  }
[Free-Text Diary] ${input.freeText.trim() || 'None'}
[Completed Yesterday Remedies] ${
    completedRemedies.length > 0 ? completedRemedies.join('; ') : 'None'
  }
[Deterministic Baseline Anchor] 5-Axis=${baseResult.biomarkers
    .map((b) => `${b.label}:${b.score}`)
    .join(', ')}; YouthDelta=${baseResult.youthDelta}, LongevityDelta=${
    baseResult.longevityDelta
  }.`;

  let rawResponseText = '';

  if (aiConfig.mode === 'openai_compatible') {
    const baseUrl = (aiConfig.baseUrl || 'https://api.deepseek.com/v1').replace(
      /\/+$/,
      ''
    );
    const model = aiConfig.model.trim() || 'deepseek-chat';
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aiConfig.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`API Error (${resp.status}): ${errText.slice(0, 160)}`);
    }
    const data = await resp.json();
    rawResponseText = data?.choices?.[0]?.message?.content ?? '';
  } else if (aiConfig.mode === 'gemini') {
    const model = aiConfig.model.trim() || 'gemini-2.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(aiConfig.apiKey.trim())}`;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(
        `Gemini API Error (${resp.status}): ${errText.slice(0, 160)}`
      );
    }
    const data = await resp.json();
    rawResponseText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  }

  const parsed = extractJsonObject(rawResponseText);
  if (!parsed) {
    throw new Error(
      isEn
        ? 'Failed to parse structured JSON from LLM response.'
        : 'AI 返回的数据格式无法解析为 JSON，请检查模型配置。'
    );
  }

  const prevYouth = input.prevYouthIndex ?? 76.0;
  const prevLongevity = input.prevLongevityIndex ?? 78.0;
  const chronoAge = input.chronologicalAge ?? 29;

  const youthDelta =
    typeof parsed.youthDelta === 'number'
      ? round1(clamp(parsed.youthDelta, -14, 11))
      : baseResult.youthDelta;
  const longevityDelta =
    typeof parsed.longevityDelta === 'number'
      ? round1(clamp(parsed.longevityDelta, -5.5, 4.5))
      : baseResult.longevityDelta;

  const youthIndex = round1(clamp(prevYouth + youthDelta, 25, 98));
  const longevityIndex = round1(clamp(prevLongevity + longevityDelta, 35, 98));

  const bioAgeDeltaDays =
    typeof parsed.bioAgeDeltaDays === 'number'
      ? Math.round(clamp(parsed.bioAgeDeltaDays, -1.3, 1.6) * 100) / 100
      : baseResult.bioAgeDeltaDays;

  const verdict: DailyAnalysisResult['verdict'] =
    bioAgeDeltaDays <= -0.12
      ? 'younger'
      : bioAgeDeltaDays >= 0.12
      ? 'older'
      : 'steady';

  const compositeHealth = youthIndex * 0.55 + longevityIndex * 0.45;
  const perceivedBioAge = round1(
    clamp(
      chronoAge + (75 - compositeHealth) * 0.14,
      Math.max(18, chronoAge - 7.5),
      chronoAge + 9.5
    )
  );

  const organSystems = baseResult.organSystems.map((org) => {
    const custom = parsed.organInsights?.[org.key];
    if (!custom) return org;
    return {
      ...org,
      headline: custom.headline || org.headline,
      physiologicalChange:
        custom.physiologicalChange || org.physiologicalChange,
    };
  });

  const tomorrowPlan: CompensationTask[] =
    Array.isArray(parsed.tomorrowPlan) && parsed.tomorrowPlan.length >= 2
      ? parsed.tomorrowPlan.slice(0, 3).map((t, i) => ({
          id: `llm_rem_${Date.now()}_${i}`,
          category:
            t.category === 'diet' ||
            t.category === 'place' ||
            t.category === 'interaction'
              ? t.category
              : 'diet',
          title: t.title || 'Targeted Offset Action',
          detail: t.detail || '',
          rationale: t.rationale || '',
          targetBiomarker: t.targetBiomarker || 'antiInflammation',
          youthGain: round1(clamp(Number(t.youthGain) || 2.8, 1.0, 4.5)),
          longevityGain: round1(clamp(Number(t.longevityGain) || 1.5, 0.5, 3.0)),
          completed: false,
        }))
      : baseResult.tomorrowPlan;

  return {
    ...baseResult,
    verdict,
    verdictTitle: parsed.verdictTitle || baseResult.verdictTitle,
    bioAgeDeltaDays,
    youthIndex,
    youthDelta,
    longevityIndex,
    longevityDelta,
    perceivedBioAge,
    executiveSummary: parsed.executiveSummary || baseResult.executiveSummary,
    synergyAlert: parsed.synergyAlert || baseResult.synergyAlert,
    organSystems,
    tomorrowPlan,
    analyzedBy: 'llm',
    modelName: aiConfig.model,
  };
}
