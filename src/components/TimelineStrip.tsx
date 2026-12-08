import React from 'react';
import { CalendarDays, CheckCircle2, Circle, Sparkles } from 'lucide-react';
import { localizeCompensationTask } from '../engine/bioSimulator';
import { UI_COPY } from '../i18n/translations';
import {
  CompensationTask,
  DailyLogEntry,
  Language,
} from '../types/exposome';

interface TimelineStripProps {
  entries: DailyLogEntry[];
  activeDate: string;
  todayStr: string;
  onSelectDate: (date: string) => void;
  yesterdayTasks: CompensationTask[];
  onToggleYesterdayTask: (taskId: string) => void;
  lang: Language;
}

export const TimelineStrip: React.FC<TimelineStripProps> = ({
  entries,
  activeDate,
  todayStr,
  onSelectDate,
  yesterdayTasks,
  onToggleYesterdayTask,
  lang,
}) => {
  const copy = UI_COPY[lang];
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="timeline-row">
      {/* Left: Multi-Day Switcher */}
      <div className="bio-card" style={{ padding: '16px 20px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 10,
            flexWrap: 'wrap',
            gap: 6,
          }}
        >
          <span
            style={{
              fontSize: '0.84rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <CalendarDays size={15} color="var(--longevity-main)" />
            {copy.timelineTitle}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
            {copy.currentlyViewing}
            {activeDate}{' '}
            {activeDate === todayStr ? `(${copy.todayLabel})` : ''}
          </span>
        </div>

        <div className="day-pills">
          {sorted.map((entry) => {
            const isActive = entry.date === activeDate;
            const verdict = entry.analysis.verdict;
            const label =
              verdict === 'younger'
                ? copy.verdictShortYounger
                : verdict === 'older'
                ? copy.verdictShortOlder
                : copy.verdictShortSteady;

            return (
              <button
                key={entry.date}
                type="button"
                className={`day-pill ${isActive ? 'active' : ''}`}
                onClick={() => onSelectDate(entry.date)}
              >
                <span className="day-pill-date">
                  {entry.date === todayStr
                    ? copy.todayLabel
                    : entry.date.slice(5)}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontWeight: 700,
                    fontSize: '1.04rem',
                  }}
                >
                  {entry.analysis.youthIndex.toFixed(0)}
                </span>
                <span className={`day-pill-verdict ${verdict}`}>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Yesterday's Compensation Remedies Carry-Over */}
      <div className="bio-card" style={{ padding: '16px 20px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
            flexWrap: 'wrap',
            gap: 6,
          }}
        >
          <span
            style={{
              fontSize: '0.84rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Sparkles size={15} color="var(--youth-main)" />
            {copy.yesterdayRemedyTitle}
          </span>
          <span
            style={{
              fontSize: '0.73rem',
              color: 'var(--youth-main)',
              fontFamily: 'var(--font-mono)',
              fontWeight: 600,
            }}
          >
            {copy.checkImmediateBonus}
          </span>
        </div>

        {yesterdayTasks.length === 0 ? (
          <div
            style={{
              fontSize: '0.8rem',
              color: 'var(--ink-muted)',
              padding: '14px 4px',
            }}
          >
            {copy.noYesterdayRemedy}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {yesterdayTasks.map((rawTask) => {
              const task = localizeCompensationTask(rawTask, lang);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onToggleYesterdayTask(task.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '7px 11px',
                    borderRadius: 11,
                    textAlign: 'left',
                    border: `1px solid ${
                      task.completed
                        ? 'var(--youth-main)'
                        : 'var(--border-subtle)'
                    }`,
                    background: task.completed
                      ? 'var(--bg-tint-youth)'
                      : 'rgba(255, 255, 255, 0.72)',
                    transition: 'all 0.16s ease',
                  }}
                >
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: 'var(--ink-primary)',
                    }}
                  >
                    {task.completed ? (
                      <CheckCircle2
                        size={16}
                        color="var(--youth-main)"
                        style={{ flexShrink: 0 }}
                      />
                    ) : (
                      <Circle
                        size={16}
                        color="var(--ink-muted)"
                        style={{ flexShrink: 0 }}
                      />
                    )}
                    <span
                      style={{
                        textDecoration: task.completed
                          ? 'line-through'
                          : 'none',
                        opacity: task.completed ? 0.85 : 1,
                      }}
                    >
                      {task.title}
                    </span>
                  </span>

                  <span
                    style={{
                      flexShrink: 0,
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.71rem',
                      fontWeight: 700,
                      color: 'var(--youth-main)',
                    }}
                  >
                    +{Math.round(task.youthGain * 0.75 * 10) / 10}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
