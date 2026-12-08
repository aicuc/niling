import React, { useRef, useState } from 'react';
import {
  Dna,
  Download,
  Globe,
  RotateCcw,
  Settings2,
  Share2,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import { AIConfig, Language, UserProfile } from '../types/exposome';

interface HeaderBarProps {
  profile: UserProfile;
  perceivedBioAge: number;
  aiConfig: AIConfig;
  lang: Language;
  onToggleLang: () => void;
  onChangeAge: (age: number) => void;
  onSaveAIConfig: (cfg: AIConfig) => void;
  onOpenPoster: () => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  onResetDemo: () => void;
}

const PROVIDER_PRESETS = [
  {
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
  },
  {
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
  },
  {
    label: 'Kimi (Moonshot)',
    baseUrl: 'https://api.moonshot.cn/v1',
    model: 'moonshot-v1-8k',
  },
  {
    label: 'SiliconFlow',
    baseUrl: 'https://api.siliconflow.cn/v1',
    model: 'deepseek-ai/DeepSeek-V3',
  },
];

export const HeaderBar: React.FC<HeaderBarProps> = ({
  profile,
  perceivedBioAge,
  aiConfig,
  lang,
  onToggleLang,
  onChangeAge,
  onSaveAIConfig,
  onOpenPoster,
  onExportData,
  onImportData,
  onResetDemo,
}) => {
  const copy = UI_COPY[lang];
  const [modalOpen, setModalOpen] = useState(false);
  const [draftConfig, setDraftConfig] = useState<AIConfig>(aiConfig);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const ageDiff =
    Math.round((perceivedBioAge - profile.chronologicalAge) * 10) / 10;

  const openModal = () => {
    setDraftConfig(aiConfig);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveAIConfig(draftConfig);
    setModalOpen(false);
  };

  return (
    <>
      <header className="bio-card header-bar">
        <div className="brand-cluster">
          <div className="brand-emblem">
            <Dna size={24} />
          </div>
          <div>
            <div className="brand-title">
              {copy.brandName}
              <span className="brand-tag">{copy.brandTag}</span>
            </div>
            <div className="brand-sub">{copy.brandSub}</div>
          </div>
        </div>

        <div className="header-metrics">
          <div className="age-pill">
            <div className="age-item">
              <span>{copy.actualAge}</span>
              <input
                aria-label={copy.actualAge}
                type="number"
                min={16}
                max={95}
                className="age-input"
                value={profile.chronologicalAge}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 16 && val <= 95) onChangeAge(val);
                }}
              />
              <span>{copy.yearsOld}</span>
            </div>

            <span style={{ color: 'var(--border-strong)' }}>|</span>

            <div className="age-item">
              <span>{copy.bioAge}</span>
              <span
                className={`age-num ${
                  ageDiff <= -0.3 ? 'younger' : ageDiff >= 0.3 ? 'older' : ''
                }`}
              >
                {perceivedBioAge.toFixed(1)} {copy.yearsOld}
              </span>
              <span
                style={{
                  fontSize: '0.73rem',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 600,
                  color:
                    ageDiff <= -0.2
                      ? 'var(--youth-main)'
                      : ageDiff >= 0.2
                      ? 'var(--aging-main)'
                      : 'var(--ink-muted)',
                }}
              >
                ({ageDiff > 0 ? `+${ageDiff}` : ageDiff}
                {copy.yearsOld})
              </span>
            </div>
          </div>

          <button
            type="button"
            className="btn-ghost"
            onClick={onOpenPoster}
            style={{
              background: 'var(--bg-tint-youth)',
              color: 'var(--youth-main)',
              borderColor: 'rgba(13, 148, 107, 0.24)',
            }}
          >
            <Share2 size={14} />
            {copy.sharePoster}
          </button>

          <button type="button" className="btn-ghost" onClick={openModal}>
            <Settings2 size={14} />
            {aiConfig.mode === 'simulation'
              ? copy.aiSimMode
              : `${copy.aiRealMode}${aiConfig.model || 'LLM'}`}
          </button>

          <button
            type="button"
            className="btn-ghost"
            onClick={onExportData}
            title="Export JSON Backup"
          >
            <Download size={14} />
            {copy.exportBackup}
          </button>

          <button
            type="button"
            className="btn-ghost"
            onClick={() => fileInputRef.current?.click()}
            title="Import JSON Backup"
          >
            <Upload size={14} />
            {copy.importBackup}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportData(f);
              e.target.value = '';
            }}
          />

          <button type="button" className="btn-ghost" onClick={onResetDemo}>
            <RotateCcw size={14} />
            {copy.resetDemo}
          </button>

          <button
            type="button"
            className="btn-ghost"
            onClick={onToggleLang}
            aria-label="Switch Language"
            style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}
          >
            <Globe size={14} />
            {lang === 'zh' ? 'EN' : '中文'}
          </button>
        </div>
      </header>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-label={copy.modalTitle}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <h3
                style={{
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Sparkles size={18} color="var(--youth-main)" />
                {copy.modalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ color: 'var(--ink-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    marginBottom: 6,
                  }}
                >
                  {copy.modalModeLabel}
                </label>
                <select
                  className="field-input"
                  value={draftConfig.mode}
                  onChange={(e) =>
                    setDraftConfig({
                      ...draftConfig,
                      mode: e.target.value as AIConfig['mode'],
                    })
                  }
                >
                  <option value="simulation">{copy.modalSimOption}</option>
                  <option value="openai_compatible">
                    {copy.modalOpenAIOption}
                  </option>
                  <option value="gemini">{copy.modalGeminiOption}</option>
                </select>
              </div>

              {draftConfig.mode === 'openai_compatible' && (
                <>
                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.76rem',
                        color: 'var(--ink-muted)',
                        marginBottom: 6,
                      }}
                    >
                      {copy.modalPresetsHint}
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {PROVIDER_PRESETS.map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          className="btn-ghost"
                          style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                          onClick={() =>
                            setDraftConfig({
                              ...draftConfig,
                              baseUrl: p.baseUrl,
                              model: p.model,
                            })
                          }
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        marginBottom: 5,
                      }}
                    >
                      API Base URL
                    </label>
                    <input
                      className="field-input"
                      type="url"
                      placeholder="https://api.deepseek.com/v1"
                      value={draftConfig.baseUrl}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          baseUrl: e.target.value,
                        })
                      }
                    />
                  </div>
                </>
              )}

              {draftConfig.mode !== 'simulation' && (
                <>
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        marginBottom: 5,
                      }}
                    >
                      {copy.modalModelLabel}
                    </label>
                    <input
                      className="field-input"
                      type="text"
                      placeholder={
                        draftConfig.mode === 'gemini'
                          ? 'gemini-2.5-flash'
                          : 'deepseek-chat'
                      }
                      value={draftConfig.model}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          model: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        marginBottom: 5,
                      }}
                    >
                      {copy.modalKeyLabel}
                    </label>
                    <input
                      className="field-input"
                      type="password"
                      placeholder="sk-..."
                      value={draftConfig.apiKey}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          apiKey: e.target.value,
                        })
                      }
                    />
                  </div>
                </>
              )}

              <p
                style={{
                  fontSize: '0.76rem',
                  color: 'var(--ink-muted)',
                  lineHeight: 1.5,
                  background: 'var(--bg-canvas)',
                  padding: '10px 12px',
                  borderRadius: 10,
                }}
              >
                {copy.modalNote}
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 10,
                  marginTop: 4,
                }}
              >
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setModalOpen(false)}
                >
                  {copy.cancel}
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '9px 20px', fontSize: '0.86rem' }}
                >
                  {copy.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
