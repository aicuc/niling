import React, { useEffect, useMemo, useState } from 'react';
import { BodyTelemetryPanel } from './components/BodyTelemetryPanel';
import { ExposomeInputPanel } from './components/ExposomeInputPanel';
import { HeaderBar } from './components/HeaderBar';
import { SharePosterModal } from './components/SharePosterModal';
import { TimelineStrip } from './components/TimelineStrip';
import { TomorrowPlanPanel } from './components/TomorrowPlanPanel';
import { TrendChartPanel } from './components/TrendChartPanel';
import { VerdictHero } from './components/VerdictHero';
import {
  formatDateOffset,
  generateSeedHistory,
  getTodayLocalStr,
  simulateDailyExposome,
} from './engine/bioSimulator';
import { analyzeWithDualEngine } from './engine/llmAnalyzer';
import {
  ActivityLevel,
  AIConfig,
  CompensationTask,
  DailyLogEntry,
  HydrationLevel,
  Language,
  PersonaPreset,
  SleepQuality,
  UserProfile,
} from './types/exposome';

const STORAGE_KEYS = {
  LOGS: 'niling_daily_logs_v2',
  PROFILE: 'niling_user_profile_v1',
  AICONFIG: 'niling_ai_config_v1',
  LANG: 'niling_lang_v1',
};

const DEFAULT_PROFILE: UserProfile = {
  nickname: '探索者',
  chronologicalAge: 29,
};

const DEFAULT_AI_CONFIG: AIConfig = {
  mode: 'simulation',
  apiKey: '',
  baseUrl: 'https://api.deepseek.com/v1',
  model: 'deepseek-chat',
};

function detectInitialLang(): Language {
  try {
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get('lang');
    if (qLang === 'en' || qLang === 'zh') return qLang;
    const saved = localStorage.getItem(STORAGE_KEYS.LANG);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // ignore
  }
  return 'zh';
}

export const App: React.FC = () => {
  const todayStr = useMemo(() => getTodayLocalStr(), []);
  const [lang, setLang] = useState<Language>(detectInitialLang);

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return saved ? (JSON.parse(saved) as UserProfile) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [aiConfig, setAiConfig] = useState<AIConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AICONFIG);
      return saved ? (JSON.parse(saved) as AIConfig) : DEFAULT_AI_CONFIG;
    } catch {
      return DEFAULT_AI_CONFIG;
    }
  });

  const [entries, setEntries] = useState<DailyLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
      if (saved) {
        const parsed = JSON.parse(saved) as DailyLogEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore corrupted local storage
    }
    return generateSeedHistory(todayStr, DEFAULT_PROFILE.chronologicalAge, lang);
  });

  const [activeDate, setActiveDate] = useState<string>(() => {
    const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    return sorted[sorted.length - 1]?.date ?? todayStr;
  });

  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => a.date.localeCompare(b.date)),
    [entries]
  );

  const activeEntry = useMemo(
    () =>
      sortedEntries.find((e) => e.date === activeDate) ??
      sortedEntries[sortedEntries.length - 1],
    [sortedEntries, activeDate]
  );

  const prevEntry = useMemo(() => {
    const idx = sortedEntries.findIndex((e) => e.date === activeEntry.date);
    return idx > 0 ? sortedEntries[idx - 1] : undefined;
  }, [sortedEntries, activeEntry.date]);

  // Draft editing state synced with activeEntry
  const [selectedFactorIds, setSelectedFactorIds] = useState<string[]>(
    activeEntry.selectedFactorIds
  );
  const [factorIntensities, setFactorIntensities] = useState<
    Record<string, 1 | 1.5>
  >(activeEntry.factorIntensities ?? {});
  const [freeText, setFreeText] = useState<string>(activeEntry.freeText);
  const [sleepQuality, setSleepQuality] = useState<SleepQuality>(
    activeEntry.sleepQuality
  );
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    activeEntry.activityLevel ?? 'moderate'
  );
  const [hydrationLevel, setHydrationLevel] = useState<HydrationLevel>(
    activeEntry.hydrationLevel ?? 'optimal'
  );
  const [yesterdayTasks, setYesterdayTasks] = useState<CompensationTask[]>(
    activeEntry.yesterdayTasks
  );

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [previewTomorrowOffset, setPreviewTomorrowOffset] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);

  // Sync draft form whenever user clicks another date on timeline/chart
  useEffect(() => {
    setSelectedFactorIds(activeEntry.selectedFactorIds);
    setFactorIntensities(activeEntry.factorIntensities ?? {});
    setFreeText(activeEntry.freeText);
    setSleepQuality(activeEntry.sleepQuality);
    setActivityLevel(activeEntry.activityLevel ?? 'moderate');
    setHydrationLevel(activeEntry.hydrationLevel ?? 'optimal');
    setYesterdayTasks(activeEntry.yesterdayTasks);
    setErrorMessage(null);
    setPreviewTomorrowOffset(false);
  }, [activeEntry.date]);

  // Persist to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AICONFIG, JSON.stringify(aiConfig));
  }, [aiConfig]);

  const handleToggleLang = () => {
    const nextLang: Language = lang === 'zh' ? 'en' : 'zh';
    setLang(nextLang);
    localStorage.setItem(STORAGE_KEYS.LANG, nextLang);

    try {
      const url = new URL(window.location.href);
      if (nextLang === 'en') url.searchParams.set('lang', 'en');
      else url.searchParams.delete('lang');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore
    }

    // Re-localize simulation entries seamlessly
    setEntries((prev) => {
      const list = [...prev].sort((a, b) => a.date.localeCompare(b.date));
      let pY = 75.0;
      let pL = 77.5;
      return list.map((item) => {
        if (item.analysis.analyzedBy === 'llm') {
          pY = item.analysis.youthIndex;
          pL = item.analysis.longevityIndex;
          return item;
        }
        const recomputed = simulateDailyExposome({
          selectedFactorIds: item.selectedFactorIds,
          factorIntensities: item.factorIntensities,
          freeText: item.freeText,
          sleepQuality: item.sleepQuality,
          activityLevel: item.activityLevel ?? 'moderate',
          hydrationLevel: item.hydrationLevel ?? 'optimal',
          yesterdayTasks: item.yesterdayTasks,
          prevYouthIndex: pY,
          prevLongevityIndex: pL,
          chronologicalAge: profile.chronologicalAge,
          lang: nextLang,
        });
        pY = recomputed.youthIndex;
        pL = recomputed.longevityIndex;
        return { ...item, analysis: recomputed };
      });
    });
  };

  const getPreviousIndices = (targetDate: string) => {
    const idx = sortedEntries.findIndex((e) => e.date === targetDate);
    if (idx > 0) {
      return {
        prevYouthIndex: sortedEntries[idx - 1].analysis.youthIndex,
        prevLongevityIndex: sortedEntries[idx - 1].analysis.longevityIndex,
      };
    }
    return { prevYouthIndex: 75.0, prevLongevityIndex: 77.5 };
  };

  const updateEntryAndCascade = (
    targetDate: string,
    updatedEntry: DailyLogEntry
  ) => {
    setEntries((prev) => {
      const list = [...prev].sort((a, b) => a.date.localeCompare(b.date));
      const pos = list.findIndex((e) => e.date === targetDate);
      if (pos === -1) {
        list.push(updatedEntry);
        return list.sort((a, b) => a.date.localeCompare(b.date));
      }

      list[pos] = updatedEntry;
      for (let i = pos + 1; i < list.length; i++) {
        const cur = list[i];
        const prevAnalysis = list[i - 1].analysis;
        const recomputed = simulateDailyExposome({
          selectedFactorIds: cur.selectedFactorIds,
          factorIntensities: cur.factorIntensities,
          freeText: cur.freeText,
          sleepQuality: cur.sleepQuality,
          activityLevel: cur.activityLevel ?? 'moderate',
          hydrationLevel: cur.hydrationLevel ?? 'optimal',
          yesterdayTasks: cur.yesterdayTasks,
          prevYouthIndex: prevAnalysis.youthIndex,
          prevLongevityIndex: prevAnalysis.longevityIndex,
          chronologicalAge: profile.chronologicalAge,
          lang,
        });
        list[i] = { ...cur, analysis: recomputed };
      }
      return list;
    });
  };

  const handleToggleFactor = (id: string) => {
    setSelectedFactorIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleIntensity = (id: string) => {
    setFactorIntensities((prev) => ({
      ...prev,
      [id]: prev[id] === 1.5 ? 1 : 1.5,
    }));
  };

  const handleToggleYesterdayTask = (taskId: string) => {
    const nextTasks = yesterdayTasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setYesterdayTasks(nextTasks);

    const { prevYouthIndex, prevLongevityIndex } =
      getPreviousIndices(activeEntry.date);
    const instantAnalysis = simulateDailyExposome({
      selectedFactorIds,
      factorIntensities,
      freeText,
      sleepQuality,
      activityLevel,
      hydrationLevel,
      yesterdayTasks: nextTasks,
      prevYouthIndex,
      prevLongevityIndex,
      chronologicalAge: profile.chronologicalAge,
      lang,
    });

    updateEntryAndCascade(activeEntry.date, {
      ...activeEntry,
      selectedFactorIds,
      factorIntensities,
      freeText,
      sleepQuality,
      activityLevel,
      hydrationLevel,
      yesterdayTasks: nextTasks,
      analysis: instantAnalysis,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleApplyPreset = (preset: PersonaPreset) => {
    const txt = lang === 'en' ? preset.freeTextEn : preset.freeText;
    setSelectedFactorIds(preset.selectedFactorIds);
    setFactorIntensities({});
    setFreeText(txt);
    setSleepQuality(preset.sleepQuality);
    setActivityLevel(preset.activityLevel);
    setHydrationLevel(preset.hydrationLevel);

    const { prevYouthIndex, prevLongevityIndex } =
      getPreviousIndices(activeEntry.date);
    const analysis = simulateDailyExposome({
      selectedFactorIds: preset.selectedFactorIds,
      factorIntensities: {},
      freeText: txt,
      sleepQuality: preset.sleepQuality,
      activityLevel: preset.activityLevel,
      hydrationLevel: preset.hydrationLevel,
      yesterdayTasks,
      prevYouthIndex,
      prevLongevityIndex,
      chronologicalAge: profile.chronologicalAge,
      lang,
    });

    updateEntryAndCascade(activeEntry.date, {
      ...activeEntry,
      selectedFactorIds: preset.selectedFactorIds,
      factorIntensities: {},
      freeText: txt,
      sleepQuality: preset.sleepQuality,
      activityLevel: preset.activityLevel,
      hydrationLevel: preset.hydrationLevel,
      yesterdayTasks,
      analysis,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleClearInputs = () => {
    setSelectedFactorIds([]);
    setFactorIntensities({});
    setFreeText('');
    setSleepQuality('balanced');
    setActivityLevel('moderate');
    setHydrationLevel('optimal');
  };

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    setErrorMessage(null);

    const { prevYouthIndex, prevLongevityIndex } =
      getPreviousIndices(activeEntry.date);

    const recentSummary = sortedEntries
      .slice(-3)
      .map(
        (e) =>
          `${e.date}: Y${e.analysis.youthIndex}/L${e.analysis.longevityIndex}(${e.analysis.verdict})`
      )
      .join(' -> ');

    try {
      const result = await analyzeWithDualEngine(
        {
          selectedFactorIds,
          factorIntensities,
          freeText,
          sleepQuality,
          activityLevel,
          hydrationLevel,
          yesterdayTasks,
          prevYouthIndex,
          prevLongevityIndex,
          chronologicalAge: profile.chronologicalAge,
          lang,
        },
        aiConfig,
        recentSummary
      );

      updateEntryAndCascade(activeEntry.date, {
        ...activeEntry,
        selectedFactorIds,
        factorIntensities,
        freeText,
        sleepQuality,
        activityLevel,
        hydrationLevel,
        yesterdayTasks,
        analysis: result,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unknown LLM error';
      setErrorMessage(
        lang === 'en'
          ? `${msg} — Automatically fell back to built-in Exposome Bio-Simulator.`
          : `${msg} —— 已自动回退使用内置暴露组生理仿真引擎为你完成推演。`
      );
      const fallback = simulateDailyExposome({
        selectedFactorIds,
        factorIntensities,
        freeText,
        sleepQuality,
        activityLevel,
        hydrationLevel,
        yesterdayTasks,
        prevYouthIndex,
        prevLongevityIndex,
        chronologicalAge: profile.chronologicalAge,
        lang,
      });
      updateEntryAndCascade(activeEntry.date, {
        ...activeEntry,
        selectedFactorIds,
        factorIntensities,
        freeText,
        sleepQuality,
        activityLevel,
        hydrationLevel,
        yesterdayTasks,
        analysis: fallback,
        updatedAt: new Date().toISOString(),
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAdvanceToTomorrow = () => {
    const latest = sortedEntries[sortedEntries.length - 1];
    if (!latest) return;

    const nextDate = formatDateOffset(latest.date, 1);
    const carriedTasks = latest.analysis.tomorrowPlan.map((t) => ({
      ...t,
      completed: false,
    }));

    const initialNextAnalysis = simulateDailyExposome({
      selectedFactorIds: [],
      freeText: '',
      sleepQuality: 'balanced',
      activityLevel: 'moderate',
      hydrationLevel: 'optimal',
      yesterdayTasks: carriedTasks,
      prevYouthIndex: latest.analysis.youthIndex,
      prevLongevityIndex: latest.analysis.longevityIndex,
      chronologicalAge: profile.chronologicalAge,
      lang,
    });

    const newEntry: DailyLogEntry = {
      date: nextDate,
      selectedFactorIds: [],
      factorIntensities: {},
      freeText: '',
      sleepQuality: 'balanced',
      activityLevel: 'moderate',
      hydrationLevel: 'optimal',
      yesterdayTasks: carriedTasks,
      analysis: initialNextAnalysis,
      updatedAt: new Date().toISOString(),
    };

    setEntries((prev) => [...prev, newEntry]);
    setActiveDate(nextDate);
    setPreviewTomorrowOffset(false);
  };

  const handleChangeAge = (newAge: number) => {
    setProfile((p) => ({ ...p, chronologicalAge: newAge }));
    const { prevYouthIndex, prevLongevityIndex } =
      getPreviousIndices(activeEntry.date);
    const updatedAnalysis = simulateDailyExposome({
      selectedFactorIds,
      factorIntensities,
      freeText,
      sleepQuality,
      activityLevel,
      hydrationLevel,
      yesterdayTasks,
      prevYouthIndex,
      prevLongevityIndex,
      chronologicalAge: newAge,
      lang,
    });
    updateEntryAndCascade(activeEntry.date, {
      ...activeEntry,
      analysis: updatedAnalysis,
    });
  };

  const handleExportData = () => {
    const payload = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      profile,
      entries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `niling-exposome-backup-${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed?.entries) && parsed.entries.length > 0) {
          if (parsed.profile?.chronologicalAge) {
            setProfile(parsed.profile);
          }
          setEntries(parsed.entries);
          const sorted = [...parsed.entries].sort(
            (a: DailyLogEntry, b: DailyLogEntry) =>
              a.date.localeCompare(b.date)
          );
          setActiveDate(sorted[sorted.length - 1].date);
        }
      } catch {
        setErrorMessage(
          lang === 'en'
            ? 'Invalid backup JSON file.'
            : '导入的 JSON 备份文件格式无效。'
        );
      }
    };
    reader.readAsText(file);
  };

  const handleResetDemo = () => {
    const fresh = generateSeedHistory(todayStr, profile.chronologicalAge, lang);
    setEntries(fresh);
    const last = fresh[fresh.length - 1];
    setActiveDate(last.date);
    setSelectedFactorIds(last.selectedFactorIds);
    setFactorIntensities({});
    setFreeText(last.freeText);
    setSleepQuality(last.sleepQuality);
    setActivityLevel(last.activityLevel ?? 'moderate');
    setHydrationLevel(last.hydrationLevel ?? 'optimal');
    setYesterdayTasks(last.yesterdayTasks);
    setPreviewTomorrowOffset(false);
  };

  const isLatestDay =
    sortedEntries[sortedEntries.length - 1]?.date === activeEntry.date;

  return (
    <div className="app-shell">
      <HeaderBar
        profile={profile}
        perceivedBioAge={activeEntry.analysis.perceivedBioAge}
        aiConfig={aiConfig}
        lang={lang}
        onToggleLang={handleToggleLang}
        onChangeAge={handleChangeAge}
        onSaveAIConfig={setAiConfig}
        onOpenPoster={() => setPosterOpen(true)}
        onExportData={handleExportData}
        onImportData={handleImportData}
        onResetDemo={handleResetDemo}
      />

      <TimelineStrip
        entries={sortedEntries}
        activeDate={activeEntry.date}
        todayStr={todayStr}
        onSelectDate={setActiveDate}
        yesterdayTasks={yesterdayTasks}
        onToggleYesterdayTask={handleToggleYesterdayTask}
        lang={lang}
      />

      <main className="workspace-grid">
        <ExposomeInputPanel
          activeDate={activeEntry.date}
          selectedFactorIds={selectedFactorIds}
          factorIntensities={factorIntensities}
          freeText={freeText}
          sleepQuality={sleepQuality}
          activityLevel={activityLevel}
          hydrationLevel={hydrationLevel}
          isAnalyzing={isAnalyzing}
          errorMessage={errorMessage}
          lang={lang}
          onToggleFactor={handleToggleFactor}
          onToggleIntensity={handleToggleIntensity}
          onChangeFreeText={setFreeText}
          onChangeSleep={setSleepQuality}
          onChangeActivity={setActivityLevel}
          onChangeHydration={setHydrationLevel}
          onApplyPreset={handleApplyPreset}
          onClearInputs={handleClearInputs}
          onRunAnalysis={handleRunAnalysis}
        />

        <div className="analysis-stack">
          <VerdictHero
            analysis={activeEntry.analysis}
            previewTomorrowOffset={previewTomorrowOffset}
            lang={lang}
          />

          <BodyTelemetryPanel
            biomarkers={activeEntry.analysis.biomarkers}
            prevBiomarkers={prevEntry?.analysis.biomarkers}
            organSystems={activeEntry.analysis.organSystems}
            lang={lang}
          />

          <TomorrowPlanPanel
            tasks={activeEntry.analysis.tomorrowPlan}
            previewActive={previewTomorrowOffset}
            onTogglePreview={() => setPreviewTomorrowOffset((v) => !v)}
            onAdvanceToTomorrow={handleAdvanceToTomorrow}
            isLatestDay={isLatestDay}
            lang={lang}
          />

          <TrendChartPanel
            entries={sortedEntries}
            activeDate={activeEntry.date}
            onSelectDate={setActiveDate}
            previewTomorrowOffset={previewTomorrowOffset}
            lang={lang}
          />
        </div>
      </main>

      <footer className="app-footer">
        <span>
          {lang === 'en'
            ? 'NILING · Exposome Biological Clock Simulator (Educational wellness modeling, not medical diagnosis)'
            : '逆龄 · NILING 日常暴露组与生理时钟模拟器（基于暴露组学与系统生理学科普建模，非临床医疗诊断）'}
        </span>
        <span>
          <a
            href="https://niling.hicuc.com"
            target="_blank"
            rel="noreferrer"
          >
            niling.hicuc.com
          </a>{' '}
          ·{' '}
          <a
            href="https://github.com/aicuc/niling"
            target="_blank"
            rel="noreferrer"
          >
            GitHub @aicuc/niling
          </a>{' '}
          ·{' '}
          <a href="https://hicuc.com" target="_blank" rel="noreferrer">
            More Atlases
          </a>
        </span>
      </footer>

      <SharePosterModal
        open={posterOpen}
        onClose={() => setPosterOpen(false)}
        date={activeEntry.date}
        chronologicalAge={profile.chronologicalAge}
        analysis={activeEntry.analysis}
        lang={lang}
      />
    </div>
  );
};
