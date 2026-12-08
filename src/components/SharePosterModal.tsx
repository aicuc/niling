import React, { useEffect, useRef, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { BIOMARKER_META } from '../data/exposomeCatalog';
import { UI_COPY } from '../i18n/translations';
import { DailyAnalysisResult, Language } from '../types/exposome';

interface SharePosterModalProps {
  open: boolean;
  onClose: () => void;
  date: string;
  chronologicalAge: number;
  analysis: DailyAnalysisResult;
  lang: Language;
}

export const SharePosterModal: React.FC<SharePosterModalProps> = ({
  open,
  onClose,
  date,
  chronologicalAge,
  analysis,
  lang,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const copy = UI_COPY[lang];

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 880;
    const H = 1160;
    canvas.width = W;
    canvas.height = H;

    // Background Canvas
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#eef5f1');
    bgGrad.addColorStop(0.5, '#f6f8f5');
    bgGrad.addColorStop(1, '#eaf3f6');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Decorative Top Banner
    const topGrad = ctx.createLinearGradient(44, 44, W - 44, 180);
    topGrad.addColorStop(0, '#0d946b');
    topGrad.addColorStop(1, '#0c728d');
    ctx.fillStyle = topGrad;
    roundRect(ctx, 44, 40, W - 88, 126, 26);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Plus Jakarta Sans", "PingFang SC", sans-serif';
    ctx.fillText(lang === 'en' ? 'NILING · EXPOSOME LAB' : '逆龄 · NILING 生理时钟日签', 78, 94);

    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.font = '500 20px "JetBrains Mono", "PingFang SC", monospace';
    ctx.fillText(
      `${date}  |  ${
        lang === 'en'
          ? `Chrono ${chronologicalAge}y → Bio-Age ${analysis.perceivedBioAge.toFixed(1)}y`
          : `实际年龄 ${chronologicalAge}岁 → 测算生理年龄 ${analysis.perceivedBioAge.toFixed(1)}岁`
      }`,
      78,
      134
    );

    // Main Verdict White Card
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, 44, 190, W - 88, 250, 26);
    ctx.fill();

    const isYounger = analysis.verdict === 'younger';
    const isOlder = analysis.verdict === 'older';
    const accent = isYounger ? '#0d946b' : isOlder ? '#d65532' : '#0c728d';

    ctx.fillStyle = accent;
    ctx.font = 'bold 24px "Plus Jakarta Sans", "PingFang SC", sans-serif';
    ctx.fillText(analysis.verdictTitle, 78, 240);

    const deltaSign = analysis.bioAgeDeltaDays > 0 ? '+' : '';
    ctx.font = 'bold 68px Georgia, serif';
    ctx.fillText(
      `${deltaSign}${analysis.bioAgeDeltaDays.toFixed(2)} ${lang === 'en' ? 'days' : '天'}`,
      78,
      322
    );

    // Dual Index Boxes inside Verdict Card
    drawIndexPill(
      ctx,
      460,
      216,
      168,
      196,
      lang === 'en' ? 'Youth Index' : '年轻指数',
      analysis.youthIndex,
      analysis.youthDelta,
      '#0d946b',
      '#e5f6ef'
    );
    drawIndexPill(
      ctx,
      644,
      216,
      168,
      196,
      lang === 'en' ? 'Longevity' : '长寿指数',
      analysis.longevityIndex,
      analysis.longevityDelta,
      '#0c728d',
      '#e5f3f7'
    );

    const hours = Math.abs(Math.round(analysis.bioAgeDeltaDays * 24 * 10) / 10);
    ctx.fillStyle = '#435a52';
    ctx.font = '500 20px "Plus Jakarta Sans", "PingFang SC", sans-serif';
    ctx.fillText(
      isYounger
        ? lang === 'en'
          ? `Rejuvenated by ~${hours}h today`
          : `今日生理时钟逆拨 ${hours} 小时`
        : isOlder
        ? lang === 'en'
          ? `Aged +${hours}h under acute stress`
          : `今日承受 ${hours} 小时老化负荷`
        : lang === 'en'
        ? `Balanced within ${hours}h`
        : `今日修复与损耗平衡 (${hours}h)`,
      78,
      382
    );

    // 5-Axis Radar + Biomarkers Card
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, 44, 464, W - 88, 290, 26);
    ctx.fill();

    ctx.fillStyle = '#10241d';
    ctx.font = 'bold 23px "Plus Jakarta Sans", "PingFang SC", sans-serif';
    ctx.fillText(
      lang === 'en' ? '5-Axis Cellular Biomarkers' : '五维微观细胞生理遥测',
      78,
      510
    );

    // Draw Mini Pentagon on left of middle card
    const rCx = 205;
    const rCy = 626;
    const rMax = 86;
    for (const ring of [40, 74, 98]) {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        const rad = (ring / 100) * rMax;
        const px = rCx + Math.cos(a) * rad;
        const py = rCy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = ring === 74 ? 'rgba(12,114,141,0.45)' : 'rgba(16,36,29,0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.beginPath();
    analysis.biomarkers.forEach((bm, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const rad = (bm.score / 100) * rMax;
      const px = rCx + Math.cos(a) * rad;
      const py = rCy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = isOlder ? 'rgba(214,85,50,0.22)' : 'rgba(13,148,107,0.22)';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Biomarker Horizontal Bars on right
    analysis.biomarkers.forEach((bm, idx) => {
      const y = 548 + idx * 40;
      const meta = BIOMARKER_META[bm.key];
      const name = lang === 'en' ? meta.shortRadarEn : meta.shortRadar;

      ctx.fillStyle = '#10241d';
      ctx.font = '600 18px "Plus Jakarta Sans", "PingFang SC", sans-serif';
      ctx.fillText(name, 350, y);

      ctx.fillStyle = '#eaf0ec';
      roundRect(ctx, 468, y - 14, 260, 14, 7);
      ctx.fill();

      ctx.fillStyle =
        bm.status === 'optimal'
          ? '#0d946b'
          : bm.status === 'moderate'
          ? '#0c728d'
          : '#d65532';
      roundRect(ctx, 468, y - 14, (bm.score / 100) * 260, 14, 7);
      ctx.fill();

      ctx.font = 'bold 18px "JetBrains Mono", monospace';
      ctx.fillText(String(bm.score), 744, y);
    });

    // Tomorrow's 3 Offset Prescriptions Card
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, 44, 778, W - 88, 286, 26);
    ctx.fill();

    ctx.fillStyle = '#10241d';
    ctx.font = 'bold 23px "Plus Jakarta Sans", "PingFang SC", sans-serif';
    ctx.fillText(
      lang === 'en' ? "Tomorrow's 3 Rejuvenation Remedies" : '明日三项靶向逆龄弥补处方',
      78,
      824
    );

    analysis.tomorrowPlan.slice(0, 3).forEach((task, idx) => {
      const y = 872 + idx * 62;
      ctx.fillStyle = '#e5f6ef';
      roundRect(ctx, 78, y - 24, 44, 32, 10);
      ctx.fill();

      ctx.fillStyle = '#0d946b';
      ctx.font = 'bold 17px "JetBrains Mono", monospace';
      ctx.fillText(`0${idx + 1}`, 89, y - 2);

      ctx.fillStyle = '#10241d';
      ctx.font = '600 19px "Plus Jakarta Sans", "PingFang SC", sans-serif';
      const truncated =
        task.title.length > 34 ? `${task.title.slice(0, 34)}...` : task.title;
      ctx.fillText(truncated, 136, y - 2);

      ctx.fillStyle = '#6f857d';
      ctx.font = '500 15px "JetBrains Mono", monospace';
      ctx.fillText(
        `Youth +${task.youthGain} / Longevity +${task.longevityGain}`,
        136,
        y + 20
      );
    });

    // Footer Branding
    ctx.fillStyle = '#435a52';
    ctx.font = '600 18px "JetBrains Mono", "PingFang SC", monospace';
    ctx.fillText('niling.hicuc.com  ·  Daily Exposome & Longevity AI Simulator', 44, 1114);

    setDataUrl(canvas.toDataURL('image/png'));
  }, [open, date, chronologicalAge, analysis, lang]);

  if (!open) return null;

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `niling-bio-clock-${date}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={copy.posterModalTitle}
        style={{ maxWidth: 500 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <h3
            style={{
              fontSize: '1.05rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Share2 size={18} color="var(--youth-main)" />
            {copy.posterModalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{ color: 'var(--ink-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {dataUrl && (
          <img
            src={dataUrl}
            alt="Niling Daily Bio-Clock Share Card"
            style={{
              width: '100%',
              maxHeight: '64vh',
              objectFit: 'contain',
              display: 'block',
              margin: '0 auto 14px',
              borderRadius: 16,
              border: '1px solid var(--border-subtle)',
            }}
          />
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn-ghost" onClick={onClose}>
            {copy.cancel}
          </button>
          <button
            type="button"
            className="btn-primary"
            style={{ padding: '9px 20px', fontSize: '0.86rem' }}
            onClick={handleDownload}
          >
            <Download size={16} />
            {copy.downloadPosterBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawIndexPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  val: number,
  delta: number,
  color: string,
  bg: string
) {
  ctx.fillStyle = bg;
  roundRect(ctx, x, y, w, h, 20);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.font = 'bold 19px "Plus Jakarta Sans", "PingFang SC", sans-serif';
  ctx.fillText(label, x + 22, y + 44);

  ctx.fillStyle = '#10241d';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(val.toFixed(1), x + 22, y + 112);

  ctx.fillStyle = delta >= 0 ? color : '#d65532';
  ctx.font = 'bold 19px "JetBrains Mono", monospace';
  ctx.fillText(`${delta >= 0 ? '+' : ''}${delta.toFixed(1)}`, x + 22, y + 158);
}
