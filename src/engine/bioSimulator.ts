import {
  ACTIVITY_OPTIONS,
  BIOMARKER_META,
  EXPOSOME_FACTORS,
  HYDRATION_OPTIONS,
  REMEDY_LIBRARY,
  SLEEP_OPTIONS,
} from '../data/exposomeCatalog';
import {
  ActivityLevel,
  BiomarkerKey,
  BiomarkerReading,
  CompensationTask,
  DailyAnalysisResult,
  DailyLogEntry,
  ExposomeFactor,
  ExtractedSignal,
  HydrationLevel,
  Language,
  OrganSystemStatus,
  SleepQuality,
} from '../types/exposome';

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

const round1 = (val: number) => Math.round(val * 10) / 10;
const round2 = (val: number) => Math.round(val * 100) / 100;

export function extractSignalsFromText(
  freeText: string,
  lang: Language = 'zh'
): ExtractedSignal[] {
  const clean = freeText.trim().toLowerCase();
  if (!clean) return [];

  const found: ExtractedSignal[] = [];
  const seenFactors = new Set<string>();

  for (const factor of EXPOSOME_FACTORS) {
    for (const kw of factor.keywords) {
      if (clean.includes(kw.toLowerCase()) && !seenFactors.has(factor.id)) {
        seenFactors.add(factor.id);
        found.push({
          phrase: kw,
          factorId: factor.id,
          label: lang === 'en' ? factor.labelEn : factor.label,
          category: factor.category,
          polarity: factor.polarity,
        });
        break;
      }
    }
  }

  return found;
}

export interface SimulationInput {
  selectedFactorIds: string[];
  factorIntensities?: Record<string, 1 | 1.5>;
  freeText: string;
  sleepQuality: SleepQuality;
  activityLevel?: ActivityLevel;
  hydrationLevel?: HydrationLevel;
  yesterdayTasks?: CompensationTask[];
  prevYouthIndex?: number;
  prevLongevityIndex?: number;
  chronologicalAge?: number;
  lang?: Language;
}

export function simulateDailyExposome(
  input: SimulationInput
): DailyAnalysisResult {
  const {
    selectedFactorIds,
    factorIntensities = {},
    freeText,
    sleepQuality,
    activityLevel = 'moderate',
    hydrationLevel = 'optimal',
    yesterdayTasks = [],
    prevYouthIndex = 76.0,
    prevLongevityIndex = 78.0,
    chronologicalAge = 29,
    lang = 'zh',
  } = input;

  const isEn = lang === 'en';
  const extractedSignals = extractSignalsFromText(freeText, lang);

  // Deduplicate active factors from manual card picks + NLP free-text extraction
  const activeFactorIdSet = new Set<string>(selectedFactorIds);
  for (const sig of extractedSignals) {
    activeFactorIdSet.add(sig.factorId);
  }

  const activeFactors: ExposomeFactor[] = EXPOSOME_FACTORS.filter((f) =>
    activeFactorIdSet.has(f.id)
  );

  const sleepMeta =
    SLEEP_OPTIONS.find((s) => s.key === sleepQuality) ?? SLEEP_OPTIONS[2];
  const actMeta =
    ACTIVITY_OPTIONS.find((a) => a.key === activityLevel) ?? ACTIVITY_OPTIONS[1];
  const hydMeta =
    HYDRATION_OPTIONS.find((h) => h.key === hydrationLevel) ??
    HYDRATION_OPTIONS[1];

  // Base biomarker neutral equilibrium is 74
  const rawScores: Record<BiomarkerKey, number> = {
    antiGlycation:
      74 +
      sleepMeta.impacts.antiGlycation +
      actMeta.impacts.antiGlycation +
      hydMeta.impacts.antiGlycation,
    antiInflammation:
      74 +
      sleepMeta.impacts.antiInflammation +
      actMeta.impacts.antiInflammation +
      hydMeta.impacts.antiInflammation,
    cortisolBalance:
      74 +
      sleepMeta.impacts.cortisolBalance +
      actMeta.impacts.cortisolBalance +
      hydMeta.impacts.cortisolBalance,
    antioxidantDefense:
      74 +
      sleepMeta.impacts.antioxidantDefense +
      actMeta.impacts.antioxidantDefense +
      hydMeta.impacts.antioxidantDefense,
    circadianAutophagy:
      74 +
      sleepMeta.impacts.circadianAutophagy +
      actMeta.impacts.circadianAutophagy +
      hydMeta.impacts.circadianAutophagy,
  };

  let rawYouthDelta =
    sleepMeta.youthDelta + actMeta.youthDelta + hydMeta.youthDelta;
  let rawLongevityDelta =
    sleepMeta.longevityDelta + actMeta.longevityDelta + hydMeta.longevityDelta;

  for (const factor of activeFactors) {
    const mult = factorIntensities[factor.id] ?? 1;
    rawScores.antiGlycation += factor.impacts.antiGlycation * mult;
    rawScores.antiInflammation += factor.impacts.antiInflammation * mult;
    rawScores.cortisolBalance += factor.impacts.cortisolBalance * mult;
    rawScores.antioxidantDefense += factor.impacts.antioxidantDefense * mult;
    rawScores.circadianAutophagy += factor.impacts.circadianAutophagy * mult;

    rawYouthDelta += factor.youthWeight * mult;
    rawLongevityDelta += factor.longevityWeight * mult;
  }

  // Apply completed compensation bonus from yesterday's plan
  const completedTasks = yesterdayTasks.filter((t) => t.completed);
  let youthBonus = 0;
  let longevityBonus = 0;
  for (const task of completedTasks) {
    youthBonus += task.youthGain * 0.75;
    longevityBonus += task.longevityGain * 0.85;
    rawScores[task.targetBiomarker] += 8;
  }
  youthBonus = round1(youthBonus);
  longevityBonus = round1(longevityBonus);

  // Detect physiological cross-domain synergy / antagonism
  let synergyAlert: string | undefined;
  const hasHighSugar =
    activeFactorIdSet.has('diet_sugary_drink') ||
    activeFactorIdSet.has('diet_refined_takeout');
  const hasAcuteStress =
    activeFactorIdSet.has('inter_conflict_meeting') ||
    activeFactorIdSet.has('inter_anxiety_rumination');
  const hasLateHeavyDiet =
    activeFactorIdSet.has('diet_fried_late') ||
    activeFactorIdSet.has('diet_alcohol') ||
    activeFactorIdSet.has('diet_late_snack');
  const hasCircadianBreak =
    activeFactorIdSet.has('place_dark_screen_bed') ||
    sleepQuality === 'deprived';
  const hasUV = activeFactorIdSet.has('place_uv_unprotected');
  const hasNatureMove =
    activeFactorIdSet.has('place_morning_park') ||
    activeFactorIdSet.has('place_gym_workout') ||
    activeFactorIdSet.has('place_forest_water') ||
    activeFactorIdSet.has('inter_team_play');
  const hasWarmBond =
    activeFactorIdSet.has('inter_deep_talk_laugh') ||
    activeFactorIdSet.has('inter_pet_nature_bond') ||
    activeFactorIdSet.has('inter_flow_meditation') ||
    activeFactorIdSet.has('inter_hug_family');

  if (hasUV && hasHighSugar) {
    rawScores.antiGlycation -= 6;
    rawScores.antioxidantDefense -= 6;
    rawYouthDelta -= 1.9;
    rawLongevityDelta -= 0.8;
    synergyAlert = isEn
      ? 'Cross-Amplification (Photo-Glycation Double Hit): UVA singlet oxygen accelerates AGEs crosslinking on sugar-glycated dermal collagen by >40%, dramatically amplifying dullness and elastin loss.'
      : '交叉放大效应（光老化 × 糖化双重暴击）：紫外线单线态氧自由基会使已被高糖交联的真皮胶原蛋白发生光敏脆化，使皮肤暗沉与细纹损伤比单一暴露放大 40% 以上。';
  } else if (hasHighSugar && hasAcuteStress) {
    rawScores.antiGlycation -= 6;
    rawScores.cortisolBalance -= 4;
    rawYouthDelta -= 1.6;
    rawLongevityDelta -= 0.8;
    synergyAlert = isEn
      ? 'Cross-Amplification (Glucocorticoid-Glycemic Storm): Stress-induced cortisol causes acute insulin resistance, trapping refined dietary sugars in circulation to accelerate dermal glycation and visceral fat.'
      : '交叉放大效应（糖皮质风暴）：高压情绪分泌的皮质醇会诱发急性胰岛素抵抗，使今日摄入的精制糖更难进入肌肉，转而在血液中加速胶原蛋白糖化与内脏脂质囤积。';
  } else if (hasLateHeavyDiet && hasCircadianBreak) {
    rawScores.antiInflammation -= 7;
    rawScores.circadianAutophagy -= 6;
    rawYouthDelta -= 1.8;
    rawLongevityDelta -= 1.1;
    synergyAlert = isEn
      ? 'Cross-Amplification (Nocturnal Autophagy Shutdown): Heavy late-night lipids/alcohol paired with blue-light sleep loss force hepatic detox overtime, shutting down overnight AMPK cellular recycling.'
      : '交叉放大效应（夜间自噬阻断）：重油/夜宵/酒精负荷叠加蓝光熬夜，迫使肝脏与肠道在褪黑素修复窗口超负荷解毒，直接关闭夜间 AMPK 细胞自噬清理通道。';
  } else if (hasNatureMove && hasWarmBond) {
    rawScores.cortisolBalance += 6;
    rawScores.antiInflammation += 5;
    rawYouthDelta += 1.5;
    rawLongevityDelta += 1.1;
    synergyAlert = isEn
      ? 'Positive Synergy (Serotonin × Oxytocin Resonance): Outdoor sunlight/exercise serotonin synergizes with warm social oxytocin, elevating vagal HRV and clearing silent cellular inflammation.'
      : '正向协同效应（血清素 × 催产素双频共振）：户外运动/阳光激活的血清素与温暖互动释放的催产素产生协同保护，显著拉升迷走神经张力并清除隐性炎症。';
  }

  // Clamp 5 biomarkers
  const biomarkerKeys: BiomarkerKey[] = [
    'antiGlycation',
    'antiInflammation',
    'cortisolBalance',
    'antioxidantDefense',
    'circadianAutophagy',
  ];

  const biomarkers: BiomarkerReading[] = biomarkerKeys.map((key) => {
    const score = Math.round(clamp(rawScores[key], 18, 98));
    const delta = score - 74;
    const meta = BIOMARKER_META[key];
    const status: BiomarkerReading['status'] =
      score >= 76 ? 'optimal' : score >= 58 ? 'moderate' : 'alert';

    let insight =
      score >= 72
        ? isEn
          ? meta.highMsgEn
          : meta.highMsg
        : isEn
        ? meta.lowMsgEn
        : meta.lowMsg;

    const topContributor = activeFactors
      .filter((f) => Math.abs(f.impacts[key]) >= 8)
      .sort((a, b) => Math.abs(b.impacts[key]) - Math.abs(a.impacts[key]))[0];

    if (topContributor) {
      insight = isEn
        ? `Driven by "${topContributor.labelEn}": ${topContributor.mechanismNoteEn}`
        : `受「${topContributor.label}」显著影响：${topContributor.mechanismNote}`;
    }

    return {
      key,
      label: isEn ? meta.labelEn : meta.label,
      subtitle: isEn ? meta.subtitleEn : meta.subtitle,
      score,
      delta,
      status,
      insight,
    };
  });

  const scoreMap = Object.fromEntries(
    biomarkers.map((b) => [b.key, b.score])
  ) as Record<BiomarkerKey, number>;

  // Apply gentle mean-reversion + bounded daily shift for indices, plus direct compensation bonus
  const envYouthDelta = clamp(rawYouthDelta * 0.72, -13.5, 10.5);
  const envLongevityDelta = clamp(rawLongevityDelta * 0.48, -5.2, 4.2);

  const youthDelta = round1(envYouthDelta + youthBonus);
  const longevityDelta = round1(envLongevityDelta + longevityBonus);

  const youthIndex = round1(clamp(prevYouthIndex + youthDelta, 25, 98));
  const longevityIndex = round1(
    clamp(prevLongevityIndex + longevityDelta, 35, 98)
  );

  // Biological clock shift in days: negative means rejuvenated (younger), positive means aged (older)
  const combinedShift = youthDelta * 0.65 + longevityDelta * 0.85;
  const bioAgeDeltaDays = round2(clamp(-combinedShift * 0.11, -1.15, 1.45));

  const verdict: DailyAnalysisResult['verdict'] =
    bioAgeDeltaDays <= -0.12
      ? 'younger'
      : bioAgeDeltaDays >= 0.12
      ? 'older'
      : 'steady';

  const verdictTitle = isEn
    ? verdict === 'younger'
      ? 'Bio-Clock: Cellular Rejuvenation'
      : verdict === 'older'
      ? 'Bio-Clock: Accelerated Aging'
      : 'Bio-Clock: Homeostatic Balance'
    : verdict === 'younger'
    ? '今日生理时钟：逆龄回春'
    : verdict === 'older'
    ? '今日生理时钟：加速老化'
    : '今日生理时钟：稳态持平';

  // Perceived Biological Age calculation anchored around chronologicalAge
  const compositeHealth = youthIndex * 0.55 + longevityIndex * 0.45;
  const ageOffset = (75 - compositeHealth) * 0.14;
  const perceivedBioAge = round1(
    clamp(
      chronologicalAge + ageOffset,
      Math.max(18, chronologicalAge - 7.5),
      chronologicalAge + 9.5
    )
  );

  // Map 5 Organ Systems
  const organSystems = buildOrganSystems(
    scoreMap,
    activeFactors,
    sleepQuality,
    lang
  );

  // Generate Executive Summary
  const executiveSummary = buildExecutiveSummary(
    verdict,
    bioAgeDeltaDays,
    activeFactors,
    biomarkers,
    completedTasks.length,
    sleepQuality,
    lang
  );

  // Generate Tomorrow's 3 Targeted Compensation Prescriptions
  const tomorrowPlan = buildTomorrowPlan(biomarkers, activeFactorIdSet, lang);

  return {
    verdict,
    verdictTitle,
    bioAgeDeltaDays,
    youthIndex,
    youthDelta,
    longevityIndex,
    longevityDelta,
    perceivedBioAge,
    executiveSummary,
    synergyAlert,
    extractedSignals,
    biomarkers,
    organSystems,
    tomorrowPlan,
    compensationBonusApplied: {
      count: completedTasks.length,
      youthBonus,
      longevityBonus,
    },
    analyzedBy: 'simulation',
  };
}

function buildOrganSystems(
  scores: Record<BiomarkerKey, number>,
  activeFactors: ExposomeFactor[],
  sleepQuality: SleepQuality,
  lang: Language
): OrganSystemStatus[] {
  const isEn = lang === 'en';
  const statusFromScore = (s: number): OrganSystemStatus['status'] =>
    s >= 76 ? 'thriving' : s >= 58 ? 'steady' : 'strained';

  const neuroScore = Math.round(
    scores.cortisolBalance * 0.6 + scores.circadianAutophagy * 0.4
  );
  const dermalScore = Math.round(
    scores.antiGlycation * 0.5 +
      scores.antioxidantDefense * 0.35 +
      scores.circadianAutophagy * 0.15
  );
  const cardioScore = Math.round(
    scores.antiInflammation * 0.45 +
      scores.cortisolBalance * 0.3 +
      scores.antioxidantDefense * 0.25
  );
  const metabolicScore = Math.round(
    scores.antiGlycation * 0.4 +
      scores.circadianAutophagy * 0.35 +
      scores.antiInflammation * 0.25
  );
  const immuneScore = Math.round(
    scores.antiInflammation * 0.4 +
      scores.antioxidantDefense * 0.35 +
      scores.circadianAutophagy * 0.25
  );

  const hasDietAging = activeFactors.some(
    (f) => f.category === 'diet' && f.polarity === 'aging'
  );
  const hasInterAging = activeFactors.some(
    (f) => f.category === 'interaction' && f.polarity === 'aging'
  );
  const hasPlaceAging = activeFactors.some(
    (f) => f.category === 'place' && f.polarity === 'aging'
  );

  return [
    {
      key: 'neuroEndocrine',
      name: isEn ? 'Neuro-Endocrine Axis' : '神经与内分泌轴',
      shortName: isEn ? 'Neuro' : '神经内分泌',
      enName: 'HPA & Vagal Axis',
      status: statusFromScore(neuroScore),
      score: neuroScore,
      citation: 'PNAS · Vagal Tone & HPA Cortisol Dynamics',
      headline: isEn
        ? neuroScore >= 76
          ? 'Vagal Calm · Oxytocin Protection Active'
          : neuroScore >= 58
          ? 'Mild Sympathetic Arousal · Controllable Rhythm'
          : 'HPA Axis Strained · Residual Cortisol Alert'
        : neuroScore >= 76
        ? '迷走神经舒展 · 催产素保护占优'
        : neuroScore >= 58
        ? '交感轻度唤醒 · 激素节律基本可控'
        : 'HPA轴高压紧绷 · 皮质醇滞留警报',
      physiologicalChange: isEn
        ? neuroScore >= 76
          ? 'Supportive interactions and aligned light cues keep amygdala activity quiet, boosting HRV and crisp nocturnal melatonin.'
          : hasInterAging || sleepQuality === 'deprived'
          ? 'Emotional friction or sleep debt sustains adrenal cortisol output, draining prefrontal focus and delaying deep-sleep onset.'
          : 'Routine workload created moderate neural arousal; slow evening exhales will smoothly restore parasympathetic repair.'
        : neuroScore >= 76
        ? '今日良性互动与稳定节律让杏仁核保持安静，心率变异性（HRV）充沛，夜间褪黑素分泌曲线清晰。'
        : hasInterAging || sleepQuality === 'deprived'
        ? '高强度情绪消耗或睡眠剥夺迫使肾上腺持续释放皮质醇，前额叶注意力资源下降，易伴随入睡潜伏期延长。'
        : '日常事务带来一定神经唤醒度，建议晚间通过慢呼吸切换至副交感修复态。',
    },
    {
      key: 'dermalCollagen',
      name: isEn ? 'Dermal Collagen Matrix' : '皮肤胶原与表观层',
      shortName: isEn ? 'Dermal' : '皮肤胶原',
      enName: 'Dermal Matrix',
      status: statusFromScore(dermalScore),
      score: dermalScore,
      citation: 'J. Invest. Dermatol. · AGEs & MMP-1 Photoaging',
      headline: isEn
        ? dermalScore >= 76
          ? 'Clear Collagen · Low Glycation & Bright Tone'
          : dermalScore >= 58
          ? 'Mild Barrier Oxidation · Adequate Hydration'
          : 'Elevated Collagen Glycation & Edema Risk'
        : dermalScore >= 76
        ? '真皮胶原清透 · 低糖化微循环佳'
        : dermalScore >= 58
        ? '屏障轻度氧化 · 水合度尚可'
        : '胶原糖化光损与水肿风险上升',
      physiologicalChange: isEn
        ? dermalScore >= 76
          ? 'Polyphenol antioxidants and steady blood glucose protect Type I/III collagen from AGEs crosslinking for firm morning skin.'
          : hasDietAging || activeFactors.some((f) => f.id === 'place_uv_unprotected')
          ? 'Free sugars, UV, or oxidized lipids upregulate MMP-1 collagenase, increasing risk of morning puffiness and dullness.'
          : 'Airborne particulates and screen light consume minor epidermal antioxidants; reinforce evening lipid barrier care.'
        : dermalScore >= 76
        ? '抗氧化植物多酚与平稳血糖保护了 I/III 型胶原蛋白免受非酶糖化交联，次日晨起肤色透亮紧致。'
        : hasDietAging || activeFactors.some((f) => f.id === 'place_uv_unprotected')
        ? '游离糖、紫外线或重油酒精促使基质金属蛋白酶（MMPs）上调，明日晨起易出现眼周水肿、出油暗沉。'
        : '环境微粒与屏幕蓝光对表皮脂质产生轻微自由基消耗，注意夜间屏障保湿修复。',
    },
    {
      key: 'cardioVascular',
      name: isEn ? 'Cardiovascular & Micro-Flow' : '心血管与微循环',
      shortName: isEn ? 'Vascular' : '心血微循环',
      enName: 'Micro-Circulation',
      status: statusFromScore(cardioScore),
      score: cardioScore,
      citation: 'Circulation · Endothelial Nitric Oxide & Shear Stress',
      headline: isEn
        ? cardioScore >= 76
          ? 'Supple Endothelium · Rich Capillary Oxygen'
          : cardioScore >= 58
          ? 'Steady Hemodynamics · Minor Stasis'
          : 'Endothelial Oxidative & Vasoconstriction Load'
        : cardioScore >= 76
        ? '血管内皮柔韧 · 末梢供氧充盈'
        : cardioScore >= 58
        ? '血流动力学平稳 · 局部微淤滞'
        : '血管内皮氧化与收缩负荷偏高',
      physiologicalChange: isEn
        ? cardioScore >= 76
          ? 'Endothelial nitric oxide (NO) vasodilation runs smoothly, delivering crisp oxygen exchange across cerebral and peripheral capillaries.'
          : hasPlaceAging
          ? 'Prolonged sitting or polluted air slows lower-limb venous return and stresses vascular endothelium with reactive oxygen species.'
          : 'Vascular tone sits near baseline; brief walking breaks will stimulate protective endothelial shear stress.'
        : cardioScore >= 76
        ? '一氧化氮（NO）舒张信号顺畅，四肢与脑部毛细血管氧交换效率高，静息心率保持年轻态。'
        : hasPlaceAging
        ? '久坐不动或污浊空气导致下肢静脉回流减缓、血管内皮承受活性氧刺激，易感到头昏沉重。'
        : '血管张力处于日常平均区间，增加间歇性站立活动即可快速激活血流剪切力。',
    },
    {
      key: 'metabolicGut',
      name: isEn ? 'Mitochondria & Gut Axis' : '消化与线粒体代谢',
      shortName: isEn ? 'Metabolic' : '消化线粒体',
      enName: 'Mitochondria & Gut',
      status: statusFromScore(metabolicScore),
      score: metabolicScore,
      citation: 'Cell Metabolism · AMPK, Butyrate & Glycemic Flux',
      headline: isEn
        ? metabolicScore >= 76
          ? 'High Insulin Sensitivity · Flexible Fuel Burn'
          : metabolicScore >= 58
          ? 'Moderate Glycemic Flux · Manageable Load'
          : 'Insulin Overload · Pro-Inflammatory Gut Shift'
        : metabolicScore >= 76
        ? '胰岛素敏感度高 · 线粒体燃脂顺畅'
        : metabolicScore >= 58
        ? '代谢负荷适中 · 血糖小幅波动'
        : '胰岛素超载 · 肠道菌群促炎波动',
      physiologicalChange: isEn
        ? metabolicScore >= 76
          ? 'Clean nutrient timing lets mitochondria switch fuels effortlessly while microbiome short-chain butyrate seals gut mucosa.'
          : 'High-glycemic or late-evening calories prolong elevated insulin, pausing fat oxidation and overnight organelle renewal.'
        : metabolicScore >= 76
        ? '干净饮食结构与进食节律让线粒体高效切换能量底物，肠道短链脂肪酸（丁酸盐）稳固黏膜屏障。'
        : '高升糖或夜间进食延长了胰岛素工作时长，抑制脂肪分解并暂时削弱夜间细胞器自噬更新。',
    },
    {
      key: 'immuneCellular',
      name: isEn ? 'Immunity & Telomere Shield' : '免疫与端粒自噬屏障',
      shortName: isEn ? 'Immunity' : '免疫自噬',
      enName: 'Autophagy & Telomere',
      status: statusFromScore(immuneScore),
      score: immuneScore,
      citation: 'Nature Aging · Inflammaging & Epigenetic Clocks',
      headline: isEn
        ? immuneScore >= 76
          ? 'Minimal Inflammaging · Autophagy Window Open'
          : immuneScore >= 58
          ? 'Routine Immune Patrol · Mild ROS Drain'
          : 'Elevated Inflammatory Load · Repair Diverted'
        : immuneScore >= 76
        ? '炎性衰老极低 · 细胞自噬窗口开启'
        : immuneScore >= 58
        ? '免疫巡逻常态 · 轻微自由基消耗'
        : '慢性炎性因子上调 · 修复算力受挤占',
      physiologicalChange: isEn
        ? immuneScore >= 76
          ? 'Abundant NK-cell surveillance and glutathione reserves allow nocturnal autophagosomes to clear damaged mitochondria.'
          : 'Exogenous toxins, stress, or inflammatory foods divert immune bandwidth, accelerating epigenetic clock drift if uncompensated.'
        : immuneScore >= 76
        ? 'NK 免疫细胞活性与内源谷胱甘肽储备充足，受损蛋白与衰老线粒体得以在夜间被自噬溶酶体清理。'
        : '外源毒素、压力或促炎饮食占用了大量免疫清除算力，长期累积会加快表观遗传时钟流速。',
    },
  ];
}

function buildExecutiveSummary(
  verdict: DailyAnalysisResult['verdict'],
  bioAgeDeltaDays: number,
  activeFactors: ExposomeFactor[],
  biomarkers: BiomarkerReading[],
  completedRemedyCount: number,
  sleepQuality: SleepQuality,
  lang: Language
): string {
  const isEn = lang === 'en';
  const agingFactors = activeFactors.filter((f) => f.polarity === 'aging');
  const rejuFactors = activeFactors.filter((f) => f.polarity === 'rejuvenating');
  const weakest = [...biomarkers].sort((a, b) => a.score - b.score)[0];
  const strongest = [...biomarkers].sort((a, b) => b.score - a.score)[0];

  const hours = Math.abs(Math.round(bioAgeDeltaDays * 24 * 10) / 10);
  const sleepOpt = SLEEP_OPTIONS.find((s) => s.key === sleepQuality);

  if (isEn) {
    const bonusPhrase =
      completedRemedyCount > 0
        ? ` Completing ${completedRemedyCount} offset action(s) from yesterday also restored critical cellular resilience.`
        : '';

    if (activeFactors.length === 0) {
      return `No major external stressors or rejuvenators logged yet—today's trajectory is mainly anchored by your sleep rhythm (${
        sleepOpt?.labelEn ?? 'Balanced'
      }). Add diet, micro-environment, or social cards to simulate detailed cellular pathways.${bonusPhrase}`;
    }

    if (verdict === 'younger') {
      const names = rejuFactors
        .slice(0, 3)
        .map((f) => f.labelEn)
        .join(', ');
      return `Your external exposome today created a net cellular rejuvenation state—winding your biological clock back by ~${hours} hours! Fueled by ${
        names || 'restorative habits'
      }, your [${strongest.label}] excelled (${
        strongest.score
      }/100), keeping systemic inflammation and cortisol remarkably low.${bonusPhrase}`;
    }

    if (verdict === 'older') {
      const culprits = agingFactors
        .slice(0, 3)
        .map((f) => f.labelEn)
        .join(', ');
      return `Today's environment imposed an accelerated aging load of ~${hours} hours, driven primarily by ${
        culprits || 'sleep debt'
      }—hitting [${weakest.label}] hardest (${
        weakest.score
      }/100). While your acute Youth Index dipped, your Longevity base remains buffered: execute tomorrow's 3 targeted remedies below to prevent acute strain from becoming epigenetic aging.${bonusPhrase}`;
    }

    return `Today your biological repair and environmental wear reached near-equilibrium (${hours}h net drift). Protective inputs offset acute stressors, leaving [${weakest.label}] (${weakest.score}/100) as tomorrow's highest-leverage pathway to upgrade.${bonusPhrase}`;
  }

  const bonusPhrase =
    completedRemedyCount > 0
      ? `此外，你完成了 ${completedRemedyCount} 项昨日弥补行动，成功为身体回血抵消了部分历史损耗。`
      : '';

  if (activeFactors.length === 0) {
    return `今日暂未记录显著的外部冲击或逆龄增益，主要受睡眠节律（${
      sleepOpt?.label ?? ''
    }）与基础代谢主导。整体细胞维持基线运转，建议点选饮食、场所与社交互动卡片或输入日记获取深度推演。${bonusPhrase}`;
  }

  if (verdict === 'younger') {
    const names = rejuFactors
      .slice(0, 3)
      .map((f) => f.label.split(' ')[0])
      .join('、');
    return `今日你的外部暴露组呈现出显著的「细胞滋养态」！得益于${
      names || '良好作息'
    }的正向输入，你的【${strongest.label}】表现尤为亮眼（${
      strongest.score
    }分），生理时钟相当于逆向拨回了约 ${hours} 小时。${
      agingFactors.length > 0
        ? `虽然局部存在「${agingFactors[0].label.split(' ')[0]}」的小幅消耗，但整体抗氧化与神经修复占绝对上风。`
        : '全身慢性炎症与皮质醇均处于低静息理想区间。'
    }${bonusPhrase}`;
  }

  if (verdict === 'older') {
    const culprits = agingFactors
      .slice(0, 3)
      .map((f) => f.label.split(' ')[0])
      .join('、');
    return `今日周遭环境给身体带来了较强的「加速老化负荷」，生理时钟前移了约 ${hours} 小时。核心诱因来自${
      culprits || '睡眠透支'
    }，重点冲击了你的【${weakest.label}】（跌至 ${
      weakest.score
    }分）。短期年轻指数下滑较明显，但长寿底盘仍有缓冲空间——只要明日及时执行下方针对性对冲方案，即可阻断单日损伤转化为慢性表观衰老。${bonusPhrase}`;
  }

  return `今日你在外部消耗与内在修复之间达成了动态平衡（生理时钟微幅波动 ${hours} 小时）。${
    rejuFactors[0]
      ? `「${rejuFactors[0].label.split(' ')[0]}」提供的保护力`
      : '基础代谢调节'
  }恰好对冲了${
    agingFactors[0]
      ? `「${agingFactors[0].label.split(' ')[0]}」带来的压力`
      : '日常损耗'
  }。目前【${weakest.label}】（${weakest.score}分）是明日最值得重点拉升的突破口。${bonusPhrase}`;
}

function buildTomorrowPlan(
  biomarkers: BiomarkerReading[],
  activeFactorIds: Set<string>,
  lang: Language
): CompensationTask[] {
  const isEn = lang === 'en';
  const sorted = [...biomarkers].sort((a, b) => a.score - b.score);
  const picked: CompensationTask[] = [];
  const usedIds = new Set<string>();

  for (const bm of sorted) {
    if (picked.length >= 3) break;
    const candidates = REMEDY_LIBRARY[bm.key];
    let preferred = candidates[0];
    if (
      bm.key === 'circadianAutophagy' &&
      (activeFactorIds.has('diet_fried_late') ||
        activeFactorIds.has('diet_alcohol') ||
        activeFactorIds.has('diet_late_snack'))
    ) {
      preferred = candidates[1];
    } else if (
      bm.key === 'antiInflammation' &&
      activeFactorIds.has('place_stuffy_office')
    ) {
      preferred = candidates[1];
    } else if (
      bm.key === 'antioxidantDefense' &&
      (activeFactorIds.has('place_voc_renovation') ||
        activeFactorIds.has('place_smoke_noisy'))
    ) {
      preferred = candidates[1];
    }

    if (!usedIds.has(preferred.id)) {
      usedIds.add(preferred.id);
      picked.push({
        ...preferred,
        title: isEn && preferred.titleEn ? preferred.titleEn : preferred.title,
        detail: isEn && preferred.detailEn ? preferred.detailEn : preferred.detail,
        rationale:
          isEn && preferred.rationaleEn
            ? preferred.rationaleEn
            : preferred.rationale,
        completed: false,
      });
    }
  }

  return picked;
}

export function localizeCompensationTask(
  task: CompensationTask,
  lang: Language
): CompensationTask {
  for (const list of Object.values(REMEDY_LIBRARY)) {
    const template = list.find((item) => item.id === task.id);
    if (template) {
      return {
        ...task,
        title: lang === 'en' && template.titleEn ? template.titleEn : template.title,
        detail:
          lang === 'en' && template.detailEn ? template.detailEn : template.detail,
        rationale:
          lang === 'en' && template.rationaleEn
            ? template.rationaleEn
            : template.rationale,
      };
    }
  }
  return task;
}

export function formatDateOffset(
  baseDateStr: string,
  offsetDays: number
): string {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offsetDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function getTodayLocalStr(): string {
  const now = new Date();
  const yy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function generateSeedHistory(
  todayStr: string,
  chronologicalAge: number,
  lang: Language = 'zh'
): DailyLogEntry[] {
  const seedConfigs: {
    offset: number;
    selectedFactorIds: string[];
    freeText: string;
    sleepQuality: SleepQuality;
    activityLevel: ActivityLevel;
    hydrationLevel: HydrationLevel;
    completePrevCount: number;
  }[] = [
    {
      offset: -4,
      selectedFactorIds: [
        'diet_berries_greens',
        'place_morning_park',
        'inter_flow_meditation',
      ],
      freeText:
        lang === 'en'
          ? 'Morning park sunlight walk, blueberry greens salad for lunch, 2h quiet reading flow.'
          : '早起去公园散步晒了太阳，中午吃了蔬菜沙拉配蓝莓，下午安静看书两小时。',
      sleepQuality: 'balanced',
      activityLevel: 'moderate',
      hydrationLevel: 'optimal',
      completePrevCount: 0,
    },
    {
      offset: -3,
      selectedFactorIds: [
        'diet_refined_takeout',
        'place_stuffy_office',
        'inter_doomscrolling',
      ],
      freeText:
        lang === 'en'
          ? 'Sat at office desk all day eating takeout rice, doomscrolled short videos late.'
          : '工位坐了一整天吃外卖盒饭，晚上回家刷短视频停不下来。',
      sleepQuality: 'fragmented',
      activityLevel: 'sedentary',
      hydrationLevel: 'low',
      completePrevCount: 1,
    },
    {
      offset: -2,
      selectedFactorIds: [
        'diet_omega3_fish',
        'diet_tea_polyphenol',
        'place_gym_workout',
        'inter_deep_talk_laugh',
      ],
      freeText:
        lang === 'en'
          ? '45-min gym sweat after work, steamed wild fish & green tea laughing with old friends!'
          : '下班去健身房练了45分钟出透了汗，晚上和老朋友吃清蒸海鱼喝绿茶聊得很开心！',
      sleepQuality: 'restorative',
      activityLevel: 'active',
      hydrationLevel: 'optimal',
      completePrevCount: 2,
    },
    {
      offset: -1,
      selectedFactorIds: [
        'diet_fried_late',
        'diet_sugary_drink',
        'place_stuffy_office',
        'inter_conflict_meeting',
      ],
      freeText:
        lang === 'en'
          ? 'Tense argument in a stuffy meeting room with sugary boba tea, followed by heavy spicy hotpot.'
          : '下午在闷热会议室开会争论方案压力很大，喝了杯全糖奶茶，晚上又去吃了重油火锅。',
      sleepQuality: 'fragmented',
      activityLevel: 'sedentary',
      hydrationLevel: 'low',
      completePrevCount: 1,
    },
    {
      offset: 0,
      selectedFactorIds: [
        'diet_tea_polyphenol',
        'diet_cruciferous',
        'place_morning_park',
        'inter_pet_nature_bond',
      ],
      freeText:
        lang === 'en'
          ? 'Morning park fresh air walk, hot green tea & steamed broccoli, petted the neighborhood cat at noon.'
          : '早上出门走了走呼吸新鲜空气，中午吃了西兰花泡了杯绿茶，午休时撸了会儿公司楼下的小猫。',
      sleepQuality: 'balanced',
      activityLevel: 'moderate',
      hydrationLevel: 'optimal',
      completePrevCount: 1,
    },
  ];

  const entries: DailyLogEntry[] = [];
  let prevYouth = 75.0;
  let prevLongevity = 77.5;
  let carryTasks: CompensationTask[] = [];

  for (const cfg of seedConfigs) {
    const date = formatDateOffset(todayStr, cfg.offset);
    const yesterdayTasks = carryTasks.map((t, idx) => ({
      ...t,
      completed: idx < cfg.completePrevCount,
    }));

    const analysis = simulateDailyExposome({
      selectedFactorIds: cfg.selectedFactorIds,
      freeText: cfg.freeText,
      sleepQuality: cfg.sleepQuality,
      activityLevel: cfg.activityLevel,
      hydrationLevel: cfg.hydrationLevel,
      yesterdayTasks,
      prevYouthIndex: prevYouth,
      prevLongevityIndex: prevLongevity,
      chronologicalAge,
      lang,
    });

    entries.push({
      date,
      selectedFactorIds: cfg.selectedFactorIds,
      factorIntensities: {},
      freeText: cfg.freeText,
      sleepQuality: cfg.sleepQuality,
      activityLevel: cfg.activityLevel,
      hydrationLevel: cfg.hydrationLevel,
      yesterdayTasks,
      analysis,
      updatedAt: new Date().toISOString(),
    });

    prevYouth = analysis.youthIndex;
    prevLongevity = analysis.longevityIndex;
    carryTasks = analysis.tomorrowPlan;
  }

  return entries;
}
