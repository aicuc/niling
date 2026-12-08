import React from 'react';
import {
  ArrowRight,
  CalendarPlus,
  Eye,
  HeartHandshake,
  MapPin,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { BIOMARKER_META } from '../data/exposomeCatalog';
import { UI_COPY } from '../i18n/translations';
import {
  CompensationTask,
  ExposomeCategory,
  Language,
} from '../types/exposome';

interface TomorrowPlanPanelProps {
  tasks: CompensationTask[];
  previewActive: boolean;
  onTogglePreview: () => void;
  onAdvanceToTomorrow: () => void;
  isLatestDay: boolean;
  lang: Language;
}

const CATEGORY_BADGE: Record<
  ExposomeCategory,
  {
    label: string;
    labelEn: string;
    icon: React.ReactNode;
    bg: string;
    color: string;
  }
> = {
  diet: {
    label: '饮食对冲',
    labelEn: 'Diet Offset',
    icon: <Utensils size={12} />,
    bg: 'var(--bg-tint-youth)',
    color: 'var(--youth-main)',
  },
  place: {
    label: '场所换气',
    labelEn: 'Micro-Env',
    icon: <MapPin size={12} />,
    bg: 'var(--bg-tint-longevity)',
    color: 'var(--longevity-main)',
  },
  interaction: {
    label: '神经修复',
    labelEn: 'Vagal Repair',
    icon: <HeartHandshake size={12} />,
    bg: '#f3eefc',
    color: '#6d3fc0',
  },
};

export const TomorrowPlanPanel: React.FC<TomorrowPlanPanelProps> = ({
  tasks,
  previewActive,
  onTogglePreview,
  onAdvanceToTomorrow,
  isLatestDay,
  lang,
}) => {
  const copy = UI_COPY[lang];
  const isEn = lang === 'en';
  const totalYouth =
    Math.round(tasks.reduce((s, t) => s + t.youthGain * 0.75, 0) * 10) / 10;
  const totalLongevity =
    Math.round(tasks.reduce((s, t) => s + t.longevityGain * 0.85, 0) * 10) / 10;

  return (
    <section className="bio-card" style={{ padding: 24 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <h3
            style={{
              fontSize: '1.08rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Sparkles size={18} color="var(--youth-main)" />
            {copy.tomorrowPlanTitle}
          </h3>
          <p
            style={{
              fontSize: '0.81rem',
              color: 'var(--ink-muted)',
              marginTop: 2,
            }}
          >
            {copy.tomorrowPlanSubPrefix}（
            {isEn ? 'Estimated full rebound: ' : '全部执行预计回血：'}
            {copy.youthTitle}{' '}
            <strong style={{ color: 'var(--youth-main)' }}>+{totalYouth}</strong>{' '}
            / {copy.longevityTitle}{' '}
            <strong style={{ color: 'var(--longevity-main)' }}>
              +{totalLongevity}
            </strong>
            ）
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            className="btn-ghost"
            onClick={onTogglePreview}
            style={{
              background: previewActive ? 'var(--bg-tint-youth)' : undefined,
              borderColor: previewActive ? 'var(--youth-main)' : undefined,
              color: previewActive ? 'var(--youth-main)' : undefined,
            }}
          >
            <Eye size={14} />
            {previewActive ? copy.previewOnBtn : copy.previewOffBtn}
          </button>

          {isLatestDay && (
            <button
              type="button"
              className="btn-ghost"
              onClick={onAdvanceToTomorrow}
            >
              <CalendarPlus size={14} />
              {copy.advanceDayBtn}
              <ArrowRight size={13} />
            </button>
          )}
        </div>
      </div>

      <div className="remedy-cards">
        {tasks.map((task, idx) => {
          const cat = CATEGORY_BADGE[task.category];
          const meta = BIOMARKER_META[task.targetBiomarker];
          const targetShort = isEn
            ? meta?.shortRadarEn ?? 'Repair'
            : meta?.shortRadar ?? '生理修复';

          return (
            <div key={task.id} className="remedy-card">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '3px 9px',
                      borderRadius: 999,
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      background: cat.bg,
                      color: cat.color,
                    }}
                  >
                    {cat.icon} {copy.prescriptionPrefix} 0{idx + 1} ·{' '}
                    {isEn ? cat.labelEn : cat.label}
                  </span>

                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    {copy.targetPrefix}
                    {targetShort}
                  </span>
                </div>

                <h4
                  style={{
                    fontSize: '0.92rem',
                    fontWeight: 700,
                    color: 'var(--ink-primary)',
                    lineHeight: 1.4,
                  }}
                >
                  {task.title}
                </h4>

                <p
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--ink-secondary)',
                    lineHeight: 1.5,
                  }}
                >
                  {task.detail}
                </p>
              </div>

              <div
                style={{
                  borderTop: '1px dashed var(--border-subtle)',
                  paddingTop: 10,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                }}
              >
                <p
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--ink-muted)',
                    lineHeight: 1.45,
                  }}
                >
                  <strong style={{ color: 'var(--ink-secondary)' }}>
                    {copy.mechanismPrefix}
                  </strong>
                  {task.rationale}
                </p>
                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.73rem',
                    fontWeight: 600,
                  }}
                >
                  <span style={{ color: 'var(--youth-main)' }}>
                    {copy.youthTitle} +{task.youthGain}
                  </span>
                  <span style={{ color: 'var(--longevity-main)' }}>
                    {copy.longevityTitle} +{task.longevityGain}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
