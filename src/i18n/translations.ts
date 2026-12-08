import { Language } from '../types/exposome';

export const UI_COPY: Record<
  Language,
  {
    brandName: string;
    brandTag: string;
    brandSub: string;
    actualAge: string;
    yearsOld: string;
    bioAge: string;
    aiSimMode: string;
    aiRealMode: string;
    exportBackup: string;
    importBackup: string;
    sharePoster: string;
    resetDemo: string;
    timelineTitle: string;
    currentlyViewing: string;
    todayLabel: string;
    verdictShortYounger: string;
    verdictShortOlder: string;
    verdictShortSteady: string;
    yesterdayRemedyTitle: string;
    checkImmediateBonus: string;
    noYesterdayRemedy: string;
    studioTitle: string;
    studioSubtitle: string;
    clearBtn: string;
    presetsLabel: string;
    tabDiet: string;
    tabPlace: string;
    tabInteraction: string;
    filterAll: string;
    filterReju: string;
    filterAging: string;
    searchPlaceholder: string;
    polarityReju: string;
    polarityAging: string;
    intensityHint: string;
    diaryLabel: string;
    diaryHint: string;
    diaryPlaceholder: string;
    nlpCaptured: string;
    sleepBaselineTitle: string;
    lifestyleQuickTitle: string;
    analyzeCta: string;
    analyzingCta: string;
    youthTitle: string;
    youthSubtitle: string;
    longevityTitle: string;
    longevitySubtitle: string;
    previewBadge: string;
    simEngineBadge: string;
    llmEngineBadge: string;
    daysUnit: string;
    organMapTitle: string;
    organClickHint: string;
    telemetryTitle: string;
    telemetrySub: string;
    radarToggleRadar: string;
    radarToggleBars: string;
    baseline74: string;
    tomorrowPlanTitle: string;
    tomorrowPlanSubPrefix: string;
    previewOnBtn: string;
    previewOffBtn: string;
    advanceDayBtn: string;
    prescriptionPrefix: string;
    targetPrefix: string;
    mechanismPrefix: string;
    trendTitle: string;
    trendSub: string;
    previewTomorrowAxis: string;
    modalTitle: string;
    modalModeLabel: string;
    modalSimOption: string;
    modalOpenAIOption: string;
    modalGeminiOption: string;
    modalPresetsHint: string;
    modalModelLabel: string;
    modalKeyLabel: string;
    modalNote: string;
    cancel: string;
    save: string;
    posterModalTitle: string;
    downloadPosterBtn: string;
  }
> = {
  zh: {
    brandName: '逆龄 · NILING',
    brandTag: 'EXPOSOME LAB',
    brandSub: '日常外部环境（饮食 · 场所 · 互动）生理时钟模拟与 AI 逆龄对冲系统',
    actualAge: '实际年龄',
    yearsOld: '岁',
    bioAge: '测算生理年龄',
    aiSimMode: 'AI：内置生理仿真',
    aiRealMode: 'AI：',
    exportBackup: '导出记录',
    importBackup: '导入',
    sharePoster: '日签海报',
    resetDemo: '重置示例',
    timelineTitle: '每日暴露组档案时间轴',
    currentlyViewing: '当前查看：',
    todayLabel: '今日',
    verdictShortYounger: '逆龄',
    verdictShortOlder: '变老',
    verdictShortSteady: '稳态',
    yesterdayRemedyTitle: '前一日遗留「弥补方案」打卡回血',
    checkImmediateBonus: '勾选立即对冲加分',
    noYesterdayRemedy: '该日为起始记录日，无前一日待弥补任务。完成今日分析后将自动生成次日弥补清单。',
    studioTitle: '记录外部环境暴露组',
    studioSubtitle: '点选 42 项暴露因子（再次点击已选标签可切换 1.5x 重度）或输入文字',
    clearBtn: '清空',
    presetsLabel: '典型一日剧本快测：',
    tabDiet: '吃了什么',
    tabPlace: '去过场所',
    tabInteraction: '外界互动',
    filterAll: '全部',
    filterReju: '🌿 逆龄+',
    filterAging: '⚠️ 促衰-',
    searchPlaceholder: '搜索食物 / 场所 / 互动（如：防晒、咖啡、火锅、冥想）...',
    polarityReju: '逆龄+',
    polarityAging: '促衰-',
    intensityHint: '点击底部已选标签可切换 ×1.5 重度暴露',
    diaryLabel: '自然语言自由补充（AI 自动识别因子）',
    diaryHint: '支持中英文日常流水账',
    diaryPlaceholder: '例如：中午吃了麻辣烫配冰可乐，下午没涂防晒出门暴晒，傍晚去公园散步并撸了会儿猫...',
    nlpCaptured: 'AI 语义捕捉：',
    sleepBaselineTitle: '昨夜睡眠与昼夜节律',
    lifestyleQuickTitle: '今日活动步数与饮水代谢',
    analyzeCta: 'AI 推演今日身体变化与双指数',
    analyzingCta: '正在推演细胞生化反应与逆龄处方...',
    youthTitle: '年轻指数',
    youthSubtitle: '短期外显活力 · 胶原抗糖 · 精力饱满度',
    longevityTitle: '长寿指数',
    longevitySubtitle: '长期细胞底盘 · 慢性抗炎 · 端粒自噬韧性',
    previewBadge: '弥补预览',
    simEngineBadge: '暴露组生理仿真引擎 v2.4',
    llmEngineBadge: '真实大模型 · ',
    daysUnit: '天',
    organMapTitle: '人体五大系统生理映射',
    organClickHint: '点击节点查看机制',
    telemetryTitle: '今日身体微观生理变化（五维遥测）',
    telemetrySub: '推演饮食、场所与社交互动在细胞层面的即时生化反应',
    radarToggleRadar: '五维雷达图',
    radarToggleBars: '详细遥测条',
    baseline74: '稳态基线 = 74',
    tomorrowPlanTitle: '明日逆龄弥补处方（Targeted Offset Plan）',
    tomorrowPlanSubPrefix: '针对今日受损最明显的薄弱项，AI 定制 3 条次日对冲行动',
    previewOnBtn: '关闭回血预览',
    previewOffBtn: '预览执行弥补后的指数',
    advanceDayBtn: '开启新一天并载入打卡',
    prescriptionPrefix: '处方',
    targetPrefix: '靶向:',
    mechanismPrefix: '生理机制：',
    trendTitle: '多日「年轻指数 × 长寿指数」演化轨迹',
    trendSub: '年轻指数反映当日敏感状态波动，长寿指数反映跨日累积韧性（点击日期节点可回溯）',
    previewTomorrowAxis: '明日预览',
    modalTitle: '配置 AI 分析驱动引擎',
    modalModeLabel: '运行模式',
    modalSimOption: '内置暴露组生理仿真引擎（免 API Key · 毫秒级响应）',
    modalOpenAIOption: 'OpenAI 兼容接口（DeepSeek / OpenAI / Kimi / SiliconFlow）',
    modalGeminiOption: 'Google Gemini 官方 API',
    modalPresetsHint: '快捷填入服务商预设：',
    modalModelLabel: '模型名称 (Model)',
    modalKeyLabel: 'API Key（仅保存在本地浏览器 localStorage）',
    modalNote:
      '系统会先运行本地 42 因子五维暴露组数学基线计算，再结合你的自然语言细节由大模型生成深度医学级推演与定制弥补方案。',
    cancel: '取消',
    save: '保存配置',
    posterModalTitle: '今日逆龄生理时钟日签海报',
    downloadPosterBtn: '下载高清 PNG 海报',
  },
  en: {
    brandName: 'NILING · 逆龄',
    brandTag: 'EXPOSOME LAB',
    brandSub: 'Daily Exposome (Diet · Micro-Environments · Social) Biological Clock & AI Longevity Simulator',
    actualAge: 'Chrono Age',
    yearsOld: 'y',
    bioAge: 'Perceived Bio-Age',
    aiSimMode: 'AI: Bio-Simulator',
    aiRealMode: 'AI: ',
    exportBackup: 'Export JSON',
    importBackup: 'Import',
    sharePoster: 'Share Card',
    resetDemo: 'Reset Demo',
    timelineTitle: 'Daily Exposome Log Timeline',
    currentlyViewing: 'Viewing: ',
    todayLabel: 'Today',
    verdictShortYounger: 'Younger',
    verdictShortOlder: 'Aged',
    verdictShortSteady: 'Steady',
    yesterdayRemedyTitle: "Yesterday's Offset Plan Check-In",
    checkImmediateBonus: 'Check off to heal indices',
    noYesterdayRemedy: 'Initial baseline day — complete today’s analysis to generate tomorrow’s offset plan.',
    studioTitle: 'Log Daily Exposome Inputs',
    studioSubtitle: 'Pick from 42 scientific factors (tap selected chip below to toggle 1.5x intensity) or write free text',
    clearBtn: 'Clear',
    presetsLabel: '1-Click Persona Scenarios:',
    tabDiet: 'Diet',
    tabPlace: 'Places',
    tabInteraction: 'Social',
    filterAll: 'All',
    filterReju: '🌿 Rejuvenate',
    filterAging: '⚠️ Aging',
    searchPlaceholder: 'Search food, places, interactions (e.g. UV, matcha, hotpot, sauna)...',
    polarityReju: 'Youth+',
    polarityAging: 'Age-',
    intensityHint: 'Tap selected pill below to toggle ×1.5 heavy exposure',
    diaryLabel: 'Natural Language Diary (Auto Factor Extraction)',
    diaryHint: 'Supports English & Chinese',
    diaryPlaceholder: 'e.g. Had sugary milk tea and takeout at my desk, argued in a stuffy meeting room, then walked in the park...',
    nlpCaptured: 'AI Signals:',
    sleepBaselineTitle: 'Last Night Sleep & Circadian Rhythm',
    lifestyleQuickTitle: 'Daily Steps & Hydration Metabolism',
    analyzeCta: 'Simulate Cellular Changes & Dual Indices',
    analyzingCta: 'Simulating cellular pathways & longevity remedies...',
    youthTitle: 'Youth Index',
    youthSubtitle: 'Acute Vitality · Anti-Glycation · Neural Energy',
    longevityTitle: 'Longevity Index',
    longevitySubtitle: 'Cellular Resilience · Anti-Inflammaging · Autophagy',
    previewBadge: 'Offset Preview',
    simEngineBadge: 'Exposome Bio-Simulator v2.4',
    llmEngineBadge: 'Live LLM · ',
    daysUnit: 'days',
    organMapTitle: '5-System Physiological Telemetry',
    organClickHint: 'Click node to inspect',
    telemetryTitle: 'Micro-Cellular Biomarker Changes (5-Axis)',
    telemetrySub: 'Instant biochemical impact of today’s food, environments, and social interactions',
    radarToggleRadar: '5-Axis Radar',
    radarToggleBars: 'Biomarker Bars',
    baseline74: 'Equilibrium = 74',
    tomorrowPlanTitle: "Tomorrow's Rejuvenation Offset Plan",
    tomorrowPlanSubPrefix: '3 targeted biological countermeasures for today’s weakest pathways',
    previewOnBtn: 'Hide Rebound Preview',
    previewOffBtn: 'Preview Post-Remedy Rebound',
    advanceDayBtn: 'Start Next Day with Checklist',
    prescriptionPrefix: 'Rx',
    targetPrefix: 'Target:',
    mechanismPrefix: 'Mechanism: ',
    trendTitle: 'Multi-Day Youth × Longevity Trajectory',
    trendSub: 'Youth Index tracks acute state shifts; Longevity Index tracks cumulative cellular resilience',
    previewTomorrowAxis: 'Preview',
    modalTitle: 'Configure Dual-Mode AI Engine',
    modalModeLabel: 'Engine Mode',
    modalSimOption: 'Built-in Exposome Bio-Simulator (Zero API Key · Instant)',
    modalOpenAIOption: 'OpenAI-Compatible API (DeepSeek / OpenAI / Kimi / Ollama)',
    modalGeminiOption: 'Google Gemini Official API',
    modalPresetsHint: 'Quick Provider Presets:',
    modalModelLabel: 'Model Name',
    modalKeyLabel: 'API Key (Stored locally in browser localStorage only)',
    modalNote:
      'Even in Live LLM mode, the deterministic 42-factor 5-axis mathematical baseline runs first to ground the LLM’s clinical reasoning.',
    cancel: 'Cancel',
    save: 'Save Settings',
    posterModalTitle: 'Daily Biological Clock Share Card',
    downloadPosterBtn: 'Download High-DPI PNG',
  },
};
