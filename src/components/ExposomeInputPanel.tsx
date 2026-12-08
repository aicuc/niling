import React, { useMemo, useState } from 'react';
import {
  Droplets,
  Eraser,
  Footprints,
  HeartHandshake,
  Loader2,
  MapPin,
  Moon,
  Search,
  Sparkles,
  Utensils,
  Wand2,
  X,
} from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  EXPOSOME_FACTORS,
  HYDRATION_OPTIONS,
  PERSONA_PRESETS,
  SLEEP_OPTIONS,
} from '../data/exposomeCatalog';
import { extractSignalsFromText } from '../engine/bioSimulator';
import { UI_COPY } from '../i18n/translations';
import {
  ActivityLevel,
  ExposomeCategory,
  HydrationLevel,
  Language,
  PersonaPreset,
  SleepQuality,
} from '../types/exposome';

interface ExposomeInputPanelProps {
  activeDate: string;
  selectedFactorIds: string[];
  factorIntensities: Record<string, 1 | 1.5>;
  freeText: string;
  sleepQuality: SleepQuality;
  activityLevel: ActivityLevel;
  hydrationLevel: HydrationLevel;
  isAnalyzing: boolean;
  errorMessage: string | null;
  lang: Language;
  onToggleFactor: (id: string) => void;
  onToggleIntensity: (id: string) => void;
  onChangeFreeText: (txt: string) => void;
  onChangeSleep: (sq: SleepQuality) => void;
  onChangeActivity: (act: ActivityLevel) => void;
  onChangeHydration: (hyd: HydrationLevel) => void;
  onApplyPreset: (preset: PersonaPreset) => void;
  onClearInputs: () => void;
  onRunAnalysis: () => void;
}

export const ExposomeInputPanel: React.FC<ExposomeInputPanelProps> = ({
  activeDate,
  selectedFactorIds,
  factorIntensities,
  freeText,
  sleepQuality,
  activityLevel,
  hydrationLevel,
  isAnalyzing,
  errorMessage,
  lang,
  onToggleFactor,
  onToggleIntensity,
  onChangeFreeText,
  onChangeSleep,
  onChangeActivity,
  onChangeHydration,
  onApplyPreset,
  onClearInputs,
  onRunAnalysis,
}) => {
  const copy = UI_COPY[lang];
  const isEn = lang === 'en';
  const [activeTab, setActiveTab] = useState<ExposomeCategory>('diet');
  const [polarityFilter, setPolarityFilter] = useState<
    'all' | 'rejuvenating' | 'aging'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');

  const visibleFactors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EXPOSOME_FACTORS.filter((f) => {
      if (!q && f.category !== activeTab) return false;
      if (polarityFilter !== 'all' && f.polarity !== polarityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        f.label.toLowerCase().includes(q) ||
        f.labelEn.toLowerCase().includes(q) ||
        f.shortHint.toLowerCase().includes(q) ||
        f.shortHintEn.toLowerCase().includes(q) ||
        f.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [activeTab, polarityFilter, searchQuery]);

  const liveExtracted = useMemo(
    () => extractSignalsFromText(freeText, lang),
    [freeText, lang]
  );

  const countByCat = useMemo(() => {
    const counts: Record<ExposomeCategory, number> = {
      diet: 0,
      place: 0,
      interaction: 0,
    };
    for (const id of selectedFactorIds) {
      const f = EXPOSOME_FACTORS.find((item) => item.id === id);
      if (f) counts[f.category]++;
    }
    return counts;
  }, [selectedFactorIds]);

  const selectedFactorObjects = useMemo(
    () => EXPOSOME_FACTORS.filter((f) => selectedFactorIds.includes(f.id)),
    [selectedFactorIds]
  );

  return (
    <aside className="bio-card studio-panel">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
          gap: 8,
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
            {copy.studioTitle}
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
            {activeDate} · {copy.studioSubtitle}
          </p>
        </div>

        <button
          type="button"
          className="btn-ghost"
          style={{ padding: '5px 10px', fontSize: '0.75rem', flexShrink: 0 }}
          onClick={onClearInputs}
        >
          <Eraser size={13} />
          {copy.clearBtn}
        </button>
      </div>

      {/* Quick Persona Scenario Buttons */}
      <div style={{ marginBottom: 12 }}>
        <div
          style={{
            fontSize: '0.72rem',
            fontWeight: 600,
            color: 'var(--ink-muted)',
            marginBottom: 6,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
          }}
        >
          <Wand2 size={12} /> {copy.presetsLabel}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {PERSONA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset)}
              style={{
                padding: '4px 9px',
                borderRadius: 999,
                fontSize: '0.72rem',
                fontWeight: 600,
                background: 'rgba(255, 255, 255, 0.86)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--ink-secondary)',
                transition: 'all 0.15s ease',
              }}
              title={isEn ? preset.descriptionEn : preset.description}
            >
              {isEn ? preset.titleEn : preset.title}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Category Tabs */}
      <div className="category-tabs">
        <button
          type="button"
          className={`cat-tab ${activeTab === 'diet' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('diet');
            setSearchQuery('');
          }}
        >
          <Utensils size={14} />
          {copy.tabDiet}
          {countByCat.diet > 0 && (
            <span className="cat-count">{countByCat.diet}</span>
          )}
        </button>
        <button
          type="button"
          className={`cat-tab ${activeTab === 'place' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('place');
            setSearchQuery('');
          }}
        >
          <MapPin size={14} />
          {copy.tabPlace}
          {countByCat.place > 0 && (
            <span className="cat-count">{countByCat.place}</span>
          )}
        </button>
        <button
          type="button"
          className={`cat-tab ${activeTab === 'interaction' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('interaction');
            setSearchQuery('');
          }}
        >
          <HeartHandshake size={14} />
          {copy.tabInteraction}
          {countByCat.interaction > 0 && (
            <span className="cat-count">{countByCat.interaction}</span>
          )}
        </button>
      </div>

      {/* Search + Polarity Filter Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          marginBottom: 10,
        }}
      >
        <div style={{ position: 'relative', flex: 1 }}>
          <Search
            size={13}
            style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--ink-muted)',
            }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            style={{
              width: '100%',
              padding: '6px 26px 6px 28px',
              borderRadius: 10,
              border: '1px solid var(--border-subtle)',
              background: 'rgba(255,255,255,0.85)',
              fontSize: '0.76rem',
              color: 'var(--ink-primary)',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: 7,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--ink-muted)',
              }}
            >
              <X size={12} />
            </button>
          )}
        </div>

        <div
          style={{
            display: 'inline-flex',
            background: 'var(--bg-subtle)',
            borderRadius: 10,
            padding: 2,
            flexShrink: 0,
          }}
        >
          {(
            [
              ['all', copy.filterAll],
              ['rejuvenating', copy.filterReju],
              ['aging', copy.filterAging],
            ] as const
          ).map(([key, txt]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPolarityFilter(key)}
              style={{
                padding: '4px 7px',
                borderRadius: 8,
                fontSize: '0.7rem',
                fontWeight: 600,
                background: polarityFilter === key ? '#fff' : 'transparent',
                color:
                  polarityFilter === key
                    ? 'var(--ink-primary)'
                    : 'var(--ink-muted)',
              }}
            >
              {txt}
            </button>
          ))}
        </div>
      </div>

      {/* Factor Chips Grid */}
      <div className="factor-grid">
        {visibleFactors.map((factor) => {
          const isSelected = selectedFactorIds.includes(factor.id);
          const mult = factorIntensities[factor.id] ?? 1;
          return (
            <button
              key={factor.id}
              type="button"
              onClick={() => onToggleFactor(factor.id)}
              className={`factor-chip ${isSelected ? 'selected' : ''} ${
                factor.polarity
              }`}
              title={factor.scientificRef}
            >
              <div className="factor-top">
                <span style={{ fontSize: '1.05rem' }}>{factor.emoji}</span>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    padding: '1px 6px',
                    borderRadius: 999,
                    background:
                      factor.polarity === 'rejuvenating'
                        ? 'var(--bg-tint-youth)'
                        : 'var(--bg-tint-aging)',
                    color:
                      factor.polarity === 'rejuvenating'
                        ? 'var(--youth-main)'
                        : 'var(--aging-main)',
                  }}
                >
                  {factor.polarity === 'rejuvenating'
                    ? copy.polarityReju
                    : copy.polarityAging}
                  {isSelected && mult > 1 ? ' ×1.5' : ''}
                </span>
              </div>
              <div className="factor-title">
                {isEn ? factor.labelEn : factor.label}
              </div>
              <div className="factor-hint">
                {isEn ? factor.shortHintEn : factor.shortHint}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Summary Strip with 1x / 1.5x Intensity Toggle */}
      {selectedFactorObjects.length > 0 && (
        <div
          style={{
            marginBottom: 14,
            padding: '8px 10px',
            borderRadius: 12,
            background: 'var(--bg-canvas)',
          }}
        >
          <div
            style={{
              fontSize: '0.68rem',
              color: 'var(--ink-muted)',
              marginBottom: 5,
            }}
          >
            {copy.intensityHint}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {selectedFactorObjects.map((f) => {
              const mult = factorIntensities[f.id] ?? 1;
              return (
                <span
                  key={f.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background:
                      f.polarity === 'rejuvenating'
                        ? 'var(--bg-tint-youth)'
                        : 'var(--bg-tint-aging)',
                    color:
                      f.polarity === 'rejuvenating'
                        ? 'var(--youth-main)'
                        : 'var(--aging-main)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onToggleIntensity(f.id)}
                    style={{
                      color: 'inherit',
                      fontWeight: 700,
                      fontSize: '0.72rem',
                    }}
                  >
                    {f.emoji}{' '}
                    {(isEn ? f.labelEn : f.label).split(' ')[0]}
                    {mult > 1 ? ' ×1.5' : ''}
                  </button>
                  <button
                    type="button"
                    aria-label="Remove factor"
                    onClick={() => onToggleFactor(f.id)}
                    style={{
                      color: 'inherit',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    <X size={11} />
                  </button>
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Natural Language Free Text Input */}
      <div style={{ marginBottom: 13 }}>
        <label
          htmlFor="exposome-free-diary"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.81rem',
            fontWeight: 700,
            marginBottom: 5,
            flexWrap: 'wrap',
            gap: 4,
          }}
        >
          <span>{copy.diaryLabel}</span>
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 500,
              color: 'var(--ink-muted)',
            }}
          >
            {copy.diaryHint}
          </span>
        </label>
        <textarea
          id="exposome-free-diary"
          className="diary-textarea"
          placeholder={copy.diaryPlaceholder}
          value={freeText}
          onChange={(e) => onChangeFreeText(e.target.value)}
        />

        {liveExtracted.length > 0 && (
          <div
            style={{
              marginTop: 6,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span
              style={{
                fontSize: '0.7rem',
                color: 'var(--ink-muted)',
                fontWeight: 600,
              }}
            >
              {copy.nlpCaptured}
            </span>
            {liveExtracted.map((sig) => (
              <span
                key={sig.factorId}
                style={{
                  fontSize: '0.69rem',
                  fontWeight: 600,
                  padding: '1px 7px',
                  borderRadius: 999,
                  background:
                    sig.polarity === 'rejuvenating'
                      ? 'var(--bg-tint-youth)'
                      : 'var(--bg-tint-aging)',
                  color:
                    sig.polarity === 'rejuvenating'
                      ? 'var(--youth-main)'
                      : 'var(--aging-main)',
                }}
              >
                “{sig.phrase}” → {sig.label.split(' ')[0]}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Sleep Baseline */}
      <div style={{ marginBottom: 12 }}>
        <div
          style={{
            fontSize: '0.81rem',
            fontWeight: 700,
            marginBottom: 6,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Moon size={14} color="var(--longevity-main)" />
          {copy.sleepBaselineTitle}
        </div>
        <div className="sleep-grid">
          {SLEEP_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => onChangeSleep(opt.key)}
              className={`sleep-btn ${
                sleepQuality === opt.key ? 'active' : ''
              }`}
            >
              <div
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--ink-primary)',
                }}
              >
                {isEn ? opt.labelEn : opt.label}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--ink-muted)' }}>
                {isEn ? opt.subEn : opt.sub}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Activity & Hydration Modifiers */}
      <div style={{ marginBottom: 15 }}>
        <div
          style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            marginBottom: 6,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Footprints size={14} color="var(--youth-main)" />
          {copy.lifestyleQuickTitle}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 5,
            marginBottom: 6,
          }}
        >
          {ACTIVITY_OPTIONS.map((act) => (
            <button
              key={act.key}
              type="button"
              onClick={() => onChangeActivity(act.key)}
              style={{
                padding: '6px 6px',
                borderRadius: 9,
                fontSize: '0.72rem',
                fontWeight: 600,
                textAlign: 'center',
                border: `1px solid ${
                  activityLevel === act.key
                    ? 'var(--youth-main)'
                    : 'var(--border-subtle)'
                }`,
                background:
                  activityLevel === act.key
                    ? 'var(--bg-tint-youth)'
                    : 'rgba(255,255,255,0.72)',
                color:
                  activityLevel === act.key
                    ? 'var(--youth-main)'
                    : 'var(--ink-secondary)',
              }}
            >
              {isEn ? act.labelEn : act.label}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 5,
          }}
        >
          {HYDRATION_OPTIONS.map((hyd) => (
            <button
              key={hyd.key}
              type="button"
              onClick={() => onChangeHydration(hyd.key)}
              style={{
                padding: '6px 8px',
                borderRadius: 9,
                fontSize: '0.72rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                border: `1px solid ${
                  hydrationLevel === hyd.key
                    ? 'var(--longevity-main)'
                    : 'var(--border-subtle)'
                }`,
                background:
                  hydrationLevel === hyd.key
                    ? 'var(--bg-tint-longevity)'
                    : 'rgba(255,255,255,0.72)',
                color:
                  hydrationLevel === hyd.key
                    ? 'var(--longevity-main)'
                    : 'var(--ink-secondary)',
              }}
            >
              <Droplets size={12} />
              {isEn ? hyd.labelEn : hyd.label}
            </button>
          ))}
        </div>
      </div>

      {errorMessage && (
        <div
          style={{
            marginBottom: 12,
            padding: '9px 12px',
            borderRadius: 11,
            background: 'var(--bg-tint-aging)',
            color: 'var(--aging-main)',
            fontSize: '0.77rem',
            lineHeight: 1.45,
          }}
        >
          {errorMessage}
        </div>
      )}

      <button
        type="button"
        className="btn-primary"
        style={{ width: '100%' }}
        disabled={isAnalyzing}
        onClick={onRunAnalysis}
      >
        {isAnalyzing ? (
          <>
            <Loader2 size={18} className="spin-icon" />
            {copy.analyzingCta}
          </>
        ) : (
          <>
            <Sparkles size={18} />
            {copy.analyzeCta}
          </>
        )}
      </button>
    </aside>
  );
};
