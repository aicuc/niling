import React from 'react';
import { LineChart } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import { DailyLogEntry, Language } from '../types/exposome';

interface TrendChartPanelProps {
  entries: DailyLogEntry[];
  activeDate: string;
  onSelectDate: (date: string) => void;
  previewTomorrowOffset: boolean;
  lang: Language;
}

export const TrendChartPanel: React.FC<TrendChartPanelProps> = ({
  entries,
  activeDate,
  onSelectDate,
  previewTomorrowOffset,
  lang,
}) => {
  const copy = UI_COPY[lang];
  const sorted = [...entries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-10);
  const latest = sorted[sorted.length - 1];

  const pointsData = sorted.map((e) => ({
    date: e.date,
    shortDate: e.date.slice(5),
    youth: e.analysis.youthIndex,
    longevity: e.analysis.longevityIndex,
    isPreview: false,
  }));

  if (previewTomorrowOffset && latest) {
    const bonusY = latest.analysis.tomorrowPlan.reduce(
      (s, t) => s + t.youthGain * 0.75,
      0
    );
    const bonusL = latest.analysis.tomorrowPlan.reduce(
      (s, t) => s + t.longevityGain * 0.85,
      0
    );
    pointsData.push({
      date: 'preview-tomorrow',
      shortDate: copy.previewTomorrowAxis,
      youth: Math.min(
        98,
        Math.round((latest.analysis.youthIndex + bonusY) * 10) / 10
      ),
      longevity: Math.min(
        98,
        Math.round((latest.analysis.longevityIndex + bonusL) * 10) / 10
      ),
      isPreview: true,
    });
  }

  const width = 760;
  const height = 228;
  const padX = 48;
  const pointInset = 28;
  const padY = 30;
  const plotW = width - (padX + pointInset) * 2;
  const plotH = height - padY * 2;

  const minVal = 35;
  const maxVal = 100;

  const toX = (idx: number) =>
    pointsData.length <= 1
      ? padX + pointInset + plotW / 2
      : padX + pointInset + (idx / (pointsData.length - 1)) * plotW;

  const toY = (val: number) =>
    padY +
    plotH -
    ((Math.max(minVal, Math.min(maxVal, val)) - minVal) / (maxVal - minVal)) *
      plotH;

  const youthPath = pointsData
    .map(
      (p, i) =>
        `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(p.youth).toFixed(1)}`
    )
    .join(' ');

  const longevityPath = pointsData
    .map(
      (p, i) =>
        `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(
          p.longevity
        ).toFixed(1)}`
    )
    .join(' ');

  return (
    <section className="bio-card" style={{ padding: 24 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div>
          <h3
            style={{
              fontSize: '1.03rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <LineChart size={17} color="var(--longevity-main)" />
            {copy.trendTitle}
          </h3>
          <p style={{ fontSize: '0.79rem', color: 'var(--ink-muted)' }}>
            {copy.trendSub}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            fontSize: '0.8rem',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: 12,
                height: 4,
                borderRadius: 99,
                background: 'var(--youth-main)',
                display: 'inline-block',
              }}
            />
            {copy.youthTitle}
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: 12,
                height: 4,
                borderRadius: 99,
                background: 'var(--longevity-main)',
                display: 'inline-block',
              }}
            />
            {copy.longevityTitle}
          </span>
        </div>
      </div>

      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', minWidth: 520, height: 'auto' }}
        >
          {[45, 60, 75, 90].map((gridVal) => {
            const y = toY(gridVal);
            return (
              <g key={gridVal}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke={
                    gridVal === 75
                      ? 'rgba(13, 148, 107, 0.28)'
                      : 'rgba(16, 36, 29, 0.07)'
                  }
                  strokeDasharray={gridVal === 75 ? '4 4' : undefined}
                />
                <text
                  x={padX - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                  fill="var(--ink-muted)"
                >
                  {gridVal}
                </text>
              </g>
            );
          })}

          <path
            d={longevityPath}
            fill="none"
            stroke="#0c728d"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <path
            d={youthPath}
            fill="none"
            stroke="#0d946b"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {pointsData.map((pt, i) => {
            const x = toX(i);
            const yYouth = toY(pt.youth);
            const yLong = toY(pt.longevity);
            const isActive = pt.date === activeDate;

            return (
              <g
                key={pt.date}
                onClick={() => !pt.isPreview && onSelectDate(pt.date)}
                style={{ cursor: pt.isPreview ? 'default' : 'pointer' }}
              >
                {isActive && (
                  <line
                    x1={x}
                    y1={padY - 6}
                    x2={x}
                    y2={height - padY + 4}
                    stroke="rgba(16, 36, 29, 0.2)"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}

                <circle
                  cx={x}
                  cy={yLong}
                  r={isActive ? 6 : 4.5}
                  fill={pt.isPreview ? '#ffffff' : '#0c728d'}
                  stroke="#0c728d"
                  strokeWidth="2.2"
                />
                <circle
                  cx={x}
                  cy={yYouth}
                  r={isActive ? 6.5 : 4.8}
                  fill={pt.isPreview ? '#ffffff' : '#0d946b'}
                  stroke="#0d946b"
                  strokeWidth="2.2"
                />

                <text
                  x={x}
                  y={yYouth <= yLong ? yYouth - 10 : yYouth + 16}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontFamily="var(--font-mono)"
                  fontWeight="600"
                  fill="#0d946b"
                >
                  {pt.youth.toFixed(1)}
                </text>

                <text
                  x={x}
                  y={height - 5}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                  fontWeight={isActive || pt.isPreview ? '700' : '500'}
                  fill={
                    pt.isPreview
                      ? 'var(--youth-main)'
                      : isActive
                      ? 'var(--ink-primary)'
                      : 'var(--ink-muted)'
                  }
                >
                  {pt.shortDate}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
};
