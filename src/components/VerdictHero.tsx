import React from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Cpu,
  Minus,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import { DailyAnalysisResult, Language } from '../types/exposome';

interface VerdictHeroProps {
  analysis: DailyAnalysisResult;
  previewTomorrowOffset: boolean;
  lang: Language;
}

interface ArcGaugeProps {
  title: string;
  subtitle: string;
  value: number;
  delta: number;
  previewBonus: number;
  showPreview: boolean;
  previewLabel: string;
  accentColor: string;
  tintBg: string;
}

const ArcGauge: React.FC<ArcGaugeProps> = ({
  title,
  subtitle,
  value,
  delta,
  previewBonus,
  showPreview,
  previewLabel,
  accentColor,
  tintBg,
}) => {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.75;
  const arcLength = circumference * arcFraction;

  const displayVal = showPreview
    ? Math.min(99, Math.round((value + previewBonus) * 10) / 10)
    : value;
  const filledLength =
    (Math.max(0, Math.min(100, displayVal)) / 100) * arcLength;

  const isPositive = delta > 0.05;
  const isNegative = delta < -0.05;

  return (
    <div className="gauge-box">
      <div style={{ position: 'relative', width: 136, height: 118 }}>
        <svg width="136" height="126" viewBox="0 0 136 126">
          <g transform="translate(68,68) rotate(135)">
            <circle
              r={radius}
              fill="none"
              stroke="rgba(16, 36, 29, 0.08)"
              strokeWidth="10"
              strokeDasharray={`${arcLength} ${circumference}`}
              strokeLinecap="round"
            />
            <circle
              r={radius}
              fill="none"
              stroke={accentColor}
              strokeWidth="10"
              strokeDasharray={`${filledLength} ${circumference}`}
              strokeLinecap="round"
              style={{
                transition:
                  'stroke-dasharray 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </g>
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 6,
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.95rem',
              fontWeight: 700,
              color: 'var(--ink-primary)',
              lineHeight: 1,
            }}
          >
            {displayVal.toFixed(1)}
          </span>
          <span
            style={{
              marginTop: 5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 2,
              fontSize: '0.72rem',
              fontFamily: 'var(--font-mono)',
              fontWeight: 600,
              padding: '2px 7px',
              borderRadius: 999,
              background: showPreview
                ? 'var(--bg-tint-youth)'
                : isPositive
                ? tintBg
                : isNegative
                ? 'var(--bg-tint-aging)'
                : 'var(--bg-subtle)',
              color: showPreview
                ? 'var(--youth-main)'
                : isPositive
                ? accentColor
                : isNegative
                ? 'var(--aging-main)'
                : 'var(--ink-secondary)',
            }}
          >
            {showPreview ? (
              <>
                <Sparkles size={11} /> +{previewBonus.toFixed(1)} {previewLabel}
              </>
            ) : (
              <>
                {isPositive ? (
                  <ArrowUpRight size={12} />
                ) : isNegative ? (
                  <ArrowDownRight size={12} />
                ) : (
                  <Minus size={11} />
                )}
                {delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)}
              </>
            )}
          </span>
        </div>
      </div>

      <div style={{ fontWeight: 700, fontSize: '0.94rem', marginTop: 2 }}>
        {title}
      </div>
      <div
        style={{
          fontSize: '0.74rem',
          color: 'var(--ink-muted)',
          marginTop: 2,
          lineHeight: 1.35,
        }}
      >
        {subtitle}
      </div>
    </div>
  );
};

export const VerdictHero: React.FC<VerdictHeroProps> = ({
  analysis,
  previewTomorrowOffset,
  lang,
}) => {
  const copy = UI_COPY[lang];
  const isEn = lang === 'en';
  const {
    verdict,
    verdictTitle,
    bioAgeDeltaDays,
    youthIndex,
    youthDelta,
    longevityIndex,
    longevityDelta,
    executiveSummary,
    synergyAlert,
    tomorrowPlan,
    compensationBonusApplied,
    analyzedBy,
    modelName,
  } = analysis;

  const hoursDelta = Math.abs(Math.round(bioAgeDeltaDays * 24 * 10) / 10);

  const previewYouthGain =
    Math.round(
      tomorrowPlan.reduce((acc, t) => acc + t.youthGain * 0.75, 0) * 10
    ) / 10;
  const previewLongevityGain =
    Math.round(
      tomorrowPlan.reduce((acc, t) => acc + t.longevityGain * 0.85, 0) * 10
    ) / 10;

  const isPositiveSynergy =
    synergyAlert?.includes('正向协同') ||
    synergyAlert?.includes('Positive Synergy');

  return (
    <section className="bio-card verdict-grid">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <span className={`verdict-badge ${verdict}`}>
            {verdict === 'younger' ? (
              <TrendingDown size={15} />
            ) : verdict === 'older' ? (
              <TrendingUp size={15} />
            ) : (
              <Sparkles size={15} />
            )}
            {verdictTitle}
          </span>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: '0.72rem',
              fontFamily: 'var(--font-mono)',
              color: 'var(--ink-muted)',
              background: 'var(--bg-subtle)',
              padding: '3px 10px',
              borderRadius: 999,
            }}
          >
            <Cpu size={12} />
            {analyzedBy === 'llm'
              ? `${copy.llmEngineBadge}${modelName || 'LLM'}`
              : copy.simEngineBadge}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div className={`clock-shift-num ${verdict}`}>
            {bioAgeDeltaDays > 0
              ? `+${bioAgeDeltaDays.toFixed(2)} ${copy.daysUnit}`
              : `${bioAgeDeltaDays.toFixed(2)} ${copy.daysUnit}`}
          </div>
          <div
            style={{
              fontSize: '0.86rem',
              color: 'var(--ink-secondary)',
              fontWeight: 500,
            }}
          >
            {isEn
              ? verdict === 'younger'
                ? `Biologically younger today (clock rewound ${hoursDelta} hours)`
                : verdict === 'older'
                ? `Accelerated aging today (+${hoursDelta} hours cellular wear)`
                : `Balanced aging & repair today (${hoursDelta} hours drift)`
              : verdict === 'younger'
              ? `你今天比昨天变得更年轻（生理时钟逆拨 ${hoursDelta} 小时）`
              : verdict === 'older'
              ? `你今天正在加速变老（身体额外承受 ${hoursDelta} 小时老化负荷）`
              : `今日身体衰老与修复相抵（波动仅 ${hoursDelta} 小时）`}
          </div>
        </div>

        <p
          style={{
            fontSize: '0.89rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.68,
          }}
        >
          {executiveSummary}
        </p>

        {compensationBonusApplied.count > 0 && (
          <div
            style={{
              fontSize: '0.79rem',
              padding: '8px 12px',
              borderRadius: 12,
              background: 'var(--bg-tint-youth)',
              color: 'var(--youth-main)',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 7,
            }}
          >
            <Sparkles size={14} />
            {isEn
              ? `Yesterday's remedy bonus applied (${compensationBonusApplied.count} done): Youth +${compensationBonusApplied.youthBonus} / Longevity +${compensationBonusApplied.longevityBonus}`
              : `已计入昨日弥补打卡回血（完成 ${compensationBonusApplied.count} 项）：年轻指数 +${compensationBonusApplied.youthBonus} / 长寿指数 +${compensationBonusApplied.longevityBonus}`}
          </div>
        )}

        {synergyAlert && (
          <div
            style={{
              fontSize: '0.8rem',
              padding: '10px 13px',
              borderRadius: 12,
              background: isPositiveSynergy
                ? 'var(--bg-tint-longevity)'
                : 'var(--bg-tint-amber)',
              color: isPositiveSynergy ? 'var(--longevity-main)' : '#9a5204',
              border: '1px solid rgba(217, 119, 6, 0.16)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
              lineHeight: 1.5,
            }}
          >
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{synergyAlert}</span>
          </div>
        )}
      </div>

      <div className="gauges-pair">
        <ArcGauge
          title={copy.youthTitle}
          subtitle={copy.youthSubtitle}
          value={youthIndex}
          delta={youthDelta}
          previewBonus={previewYouthGain}
          showPreview={previewTomorrowOffset}
          previewLabel={copy.previewBadge}
          accentColor="#0d946b"
          tintBg="var(--bg-tint-youth)"
        />
        <ArcGauge
          title={copy.longevityTitle}
          subtitle={copy.longevitySubtitle}
          value={longevityIndex}
          delta={longevityDelta}
          previewBonus={previewLongevityGain}
          showPreview={previewTomorrowOffset}
          previewLabel={copy.previewBadge}
          accentColor="#0c728d"
          tintBg="var(--bg-tint-longevity)"
        />
      </div>
    </section>
  );
};
