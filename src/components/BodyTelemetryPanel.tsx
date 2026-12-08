import React, { useState } from 'react';
import { Activity, BarChart3, BookOpen, Hexagon, ShieldCheck } from 'lucide-react';
import { BIOMARKER_META } from '../data/exposomeCatalog';
import { UI_COPY } from '../i18n/translations';
import {
  BiomarkerReading,
  Language,
  OrganSystemKey,
  OrganSystemStatus,
} from '../types/exposome';

interface BodyTelemetryPanelProps {
  biomarkers: BiomarkerReading[];
  prevBiomarkers?: BiomarkerReading[];
  organSystems: OrganSystemStatus[];
  lang: Language;
}

const ORGAN_COORDS: Record<OrganSystemKey, { cx: number; cy: number }> = {
  neuroEndocrine: { cx: 110, cy: 36 },
  dermalCollagen: { cx: 146, cy: 62 },
  cardioVascular: { cx: 115, cy: 108 },
  metabolicGut: { cx: 110, cy: 154 },
  immuneCellular: { cx: 110, cy: 204 },
};

const statusColor = (status: OrganSystemStatus['status']) =>
  status === 'thriving'
    ? '#0d946b'
    : status === 'steady'
    ? '#0c728d'
    : '#d65532';

const biomarkerBarColor = (status: BiomarkerReading['status']) =>
  status === 'optimal'
    ? 'linear-gradient(90deg, #10b981 0%, #0d946b 100%)'
    : status === 'moderate'
    ? 'linear-gradient(90deg, #38bdf8 0%, #0c728d 100%)'
    : 'linear-gradient(90deg, #f59e0b 0%, #d65532 100%)';

const CellularRadarChart: React.FC<{
  biomarkers: BiomarkerReading[];
  prevBiomarkers?: BiomarkerReading[];
  lang: Language;
}> = ({ biomarkers, prevBiomarkers, lang }) => {
  const cx = 170;
  const cy = 148;
  const maxR = 104;

  const angleFor = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / 5;

  const pointAt = (i: number, val: number) => {
    const r = (Math.max(0, Math.min(100, val)) / 100) * maxR;
    const a = angleFor(i);
    return {
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r,
    };
  };

  const polyString = (vals: number[]) =>
    vals
      .map((v, i) => {
        const pt = pointAt(i, v);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const avgScore =
    biomarkers.reduce((acc, b) => acc + b.score, 0) /
    Math.max(1, biomarkers.length);
  const strokeCol = avgScore >= 68 ? '#0d946b' : '#d65532';
  const fillCol =
    avgScore >= 68 ? 'rgba(13, 148, 107, 0.2)' : 'rgba(214, 85, 50, 0.18)';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <svg
        viewBox="0 0 340 296"
        style={{ width: '100%', maxWidth: 360, height: 'auto' }}
      >
        {/* Concentric Pentagon Rings */}
        {[35, 55, 74, 95].map((ring) => (
          <polygon
            key={ring}
            points={polyString([ring, ring, ring, ring, ring])}
            fill="none"
            stroke={
              ring === 74
                ? 'rgba(12, 114, 141, 0.45)'
                : 'rgba(16, 36, 29, 0.09)'
            }
            strokeWidth={ring === 74 ? 1.4 : 1}
            strokeDasharray={ring === 74 ? '4 3' : undefined}
          />
        ))}

        {/* Axis Spokes */}
        {biomarkers.map((bm, i) => {
          const outer = pointAt(i, 100);
          const labelPos = pointAt(i, 122);
          const meta = BIOMARKER_META[bm.key];
          const shortTxt = lang === 'en' ? meta.shortRadarEn : meta.shortRadar;

          return (
            <g key={bm.key}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="rgba(16, 36, 29, 0.09)"
              />
              <text
                x={labelPos.x}
                y={labelPos.y - 4}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill="var(--ink-primary)"
              >
                {shortTxt}
              </text>
              <text
                x={labelPos.x}
                y={labelPos.y + 11}
                textAnchor="middle"
                fontSize="11"
                fontFamily="var(--font-mono)"
                fontWeight="700"
                fill={
                  bm.status === 'optimal'
                    ? '#0d946b'
                    : bm.status === 'moderate'
                    ? '#0c728d'
                    : '#d65532'
                }
              >
                {bm.score} ({bm.delta >= 0 ? `+${bm.delta}` : bm.delta})
              </text>
            </g>
          );
        })}

        {/* Yesterday Ghost Polygon */}
        {prevBiomarkers && prevBiomarkers.length === 5 && (
          <polygon
            points={polyString(prevBiomarkers.map((b) => b.score))}
            fill="rgba(12, 114, 141, 0.06)"
            stroke="rgba(12, 114, 141, 0.45)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        )}

        {/* Today's Active Polygon */}
        <polygon
          points={polyString(biomarkers.map((b) => b.score))}
          fill={fillCol}
          stroke={strokeCol}
          strokeWidth="2.5"
        />

        {biomarkers.map((bm, i) => {
          const pt = pointAt(i, bm.score);
          return (
            <circle
              key={bm.key}
              cx={pt.x}
              cy={pt.y}
              r="4.5"
              fill={strokeCol}
              stroke="#fff"
              strokeWidth="1.8"
            />
          );
        })}
      </svg>

      <div
        style={{
          display: 'flex',
          gap: 16,
          fontSize: '0.74rem',
          color: 'var(--ink-muted)',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        <span>
          <strong style={{ color: strokeCol }}>●</strong>{' '}
          {lang === 'en' ? "Today's Cellular Profile" : '今日五维生理包络'}
        </span>
        {prevBiomarkers && (
          <span>
            <strong style={{ color: '#0c728d' }}>◌</strong>{' '}
            {lang === 'en' ? "Yesterday's Baseline" : '前一日对照包络'}
          </span>
        )}
        <span>
          <strong style={{ color: '#0c728d' }}>---</strong>{' '}
          {lang === 'en' ? 'Equilibrium (74)' : '稳态基准环 (74)'}
        </span>
      </div>

      {/* Compact Mechanism Cards below Radar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 8,
          width: '100%',
        }}
      >
        {biomarkers.map((bm) => (
          <div
            key={bm.key}
            style={{
              padding: '9px 11px',
              borderRadius: 12,
              background: 'rgba(255,255,255,0.75)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.75rem',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 2 }}>{bm.label}</div>
            <div style={{ color: 'var(--ink-secondary)', lineHeight: 1.42 }}>
              {bm.insight}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BodyTelemetryPanel: React.FC<BodyTelemetryPanelProps> = ({
  biomarkers,
  prevBiomarkers,
  organSystems,
  lang,
}) => {
  const copy = UI_COPY[lang];
  const [activeOrganKey, setActiveOrganKey] =
    useState<OrganSystemKey>('neuroEndocrine');
  const [viewMode, setViewMode] = useState<'bars' | 'radar'>('bars');

  const activeOrgan =
    organSystems.find((o) => o.key === activeOrganKey) ?? organSystems[0];

  return (
    <section className="bio-card telemetry-grid">
      {/* Left: Human Organ System Interactive Silhouette */}
      <div className="body-silhouette-stage">
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 6,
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
            <Activity size={15} color="var(--youth-main)" />
            {copy.organMapTitle}
          </span>
          <span
            style={{
              fontSize: '0.71rem',
              color: 'var(--ink-muted)',
              fontFamily: 'var(--font-mono)',
            }}
          >
            {copy.organClickHint}
          </span>
        </div>

        <svg
          width="220"
          height="252"
          viewBox="0 0 220 256"
          style={{ overflow: 'visible' }}
        >
          <circle
            cx="110"
            cy="128"
            r="96"
            fill="none"
            stroke="rgba(13, 148, 107, 0.13)"
            strokeDasharray="3 5"
          />
          <circle
            cx="110"
            cy="128"
            r="68"
            fill="none"
            stroke="rgba(12, 114, 141, 0.12)"
          />

          <g
            fill="rgba(255, 255, 255, 0.88)"
            stroke="rgba(16, 36, 29, 0.22)"
            strokeWidth="1.6"
          >
            <circle cx="110" cy="38" r="20" />
            <path d="M102 58 L118 58 L124 68 L146 74 C153 76 157 83 155 92 L147 152 C146 158 140 160 137 154 L134 102 L130 166 L133 236 C133 242 124 244 121 238 L113 182 L107 182 L99 238 C96 244 87 242 87 236 L90 166 L86 102 L83 154 C80 160 74 158 73 152 L65 92 C63 83 67 76 74 74 L96 68 Z" />
          </g>

          <line
            x1="110"
            y1="36"
            x2="110"
            y2="206"
            stroke="rgba(13, 148, 107, 0.24)"
            strokeWidth="1.5"
            strokeDasharray="2 3"
          />

          {organSystems.map((org) => {
            const pos = ORGAN_COORDS[org.key];
            const color = statusColor(org.status);
            const isSelected = org.key === activeOrganKey;

            return (
              <g
                key={org.key}
                onClick={() => setActiveOrganKey(org.key)}
                style={{ cursor: 'pointer' }}
              >
                <circle
                  className="organ-pulse"
                  cx={pos.cx}
                  cy={pos.cy}
                  r={isSelected ? 17 : 12}
                  fill={color}
                />
                <circle
                  cx={pos.cx}
                  cy={pos.cy}
                  r={isSelected ? 8.5 : 6.5}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>

        {/* Organ Selector Pills */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 5,
            justifyContent: 'center',
            marginBottom: 10,
          }}
        >
          {organSystems.map((org) => {
            const isSel = org.key === activeOrganKey;
            const col = statusColor(org.status);
            return (
              <button
                key={org.key}
                type="button"
                onClick={() => setActiveOrganKey(org.key)}
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  padding: '4px 9px',
                  borderRadius: 999,
                  border: `1px solid ${isSel ? col : 'var(--border-subtle)'}`,
                  background: isSel ? col : '#ffffff',
                  color: isSel ? '#ffffff' : 'var(--ink-secondary)',
                  transition: 'all 0.16s ease',
                }}
              >
                {org.shortName} · {org.score}
              </button>
            );
          })}
        </div>

        {/* Active Organ Detail Box */}
        {activeOrgan && (
          <div
            style={{
              width: '100%',
              background: '#ffffff',
              borderRadius: 15,
              padding: '12px 14px',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 4,
              }}
            >
              <span style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                {activeOrgan.name}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  color: statusColor(activeOrgan.status),
                }}
              >
                {activeOrgan.score} / 100
              </span>
            </div>
            <div
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: statusColor(activeOrgan.status),
                marginBottom: 4,
              }}
            >
              {activeOrgan.headline}
            </div>
            <p
              style={{
                fontSize: '0.77rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.5,
                marginBottom: 6,
              }}
            >
              {activeOrgan.physiologicalChange}
            </p>
            <div
              style={{
                fontSize: '0.68rem',
                fontFamily: 'var(--font-mono)',
                color: 'var(--ink-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <BookOpen size={11} />
              {activeOrgan.citation}
            </div>
          </div>
        )}
      </div>

      {/* Right: 5 Cellular Biomarker Bars OR 5-Axis Radar Chart */}
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
              {copy.telemetryTitle}
            </h3>
            <p style={{ fontSize: '0.79rem', color: 'var(--ink-muted)' }}>
              {copy.telemetrySub}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div
              style={{
                display: 'inline-flex',
                background: 'var(--bg-subtle)',
                padding: 3,
                borderRadius: 999,
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode('bars')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: '0.73rem',
                  fontWeight: 600,
                  background: viewMode === 'bars' ? '#fff' : 'transparent',
                  color:
                    viewMode === 'bars'
                      ? 'var(--ink-primary)'
                      : 'var(--ink-secondary)',
                  boxShadow:
                    viewMode === 'bars'
                      ? '0 1px 4px rgba(16,36,29,0.08)'
                      : 'none',
                }}
              >
                <BarChart3 size={12} />
                {copy.radarToggleBars}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('radar')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: '0.73rem',
                  fontWeight: 600,
                  background: viewMode === 'radar' ? '#fff' : 'transparent',
                  color:
                    viewMode === 'radar'
                      ? 'var(--ink-primary)'
                      : 'var(--ink-secondary)',
                  boxShadow:
                    viewMode === 'radar'
                      ? '0 1px 4px rgba(16,36,29,0.08)'
                      : 'none',
                }}
              >
                <Hexagon size={12} />
                {copy.radarToggleRadar}
              </button>
            </div>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: '0.72rem',
                color: 'var(--longevity-main)',
                background: 'var(--bg-tint-longevity)',
                padding: '4px 9px',
                borderRadius: 999,
                fontWeight: 600,
              }}
            >
              <ShieldCheck size={12} /> {copy.baseline74}
            </span>
          </div>
        </div>

        {viewMode === 'radar' ? (
          <CellularRadarChart
            biomarkers={biomarkers}
            prevBiomarkers={prevBiomarkers}
            lang={lang}
          />
        ) : (
          <div className="biomarker-list">
            {biomarkers.map((bm) => (
              <div key={bm.key} className="biomarker-item">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                      {bm.label}
                    </span>
                    <span
                      style={{
                        marginLeft: 8,
                        fontSize: '0.73rem',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {bm.subtitle}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.73rem',
                        fontWeight: 600,
                        color:
                          bm.delta >= 0
                            ? 'var(--youth-main)'
                            : 'var(--aging-main)',
                      }}
                    >
                      {bm.delta >= 0 ? `+${bm.delta}` : bm.delta}
                    </span>
                    <span
                      style={{
                        fontSize: '0.95rem',
                        fontWeight: 700,
                        color:
                          bm.status === 'optimal'
                            ? 'var(--youth-main)'
                            : bm.status === 'moderate'
                            ? 'var(--longevity-main)'
                            : 'var(--aging-main)',
                      }}
                    >
                      {bm.score}
                    </span>
                  </div>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${bm.score}%`,
                      background: biomarkerBarColor(bm.status),
                    }}
                  />
                </div>

                <p
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--ink-secondary)',
                    lineHeight: 1.48,
                  }}
                >
                  {bm.insight}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
