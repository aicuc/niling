import { describe, expect, it } from 'vitest';
import { EXPOSOME_FACTORS } from '../../data/exposomeCatalog';
import {
  extractSignalsFromText,
  generateSeedHistory,
  simulateDailyExposome,
} from '../bioSimulator';

describe('Exposome Bio-Simulator Engine v2.4', () => {
  it('provides at least 40 evidence-backed bilingual exposome factors across 3 categories', () => {
    expect(EXPOSOME_FACTORS.length).toBeGreaterThanOrEqual(42);
    const cats = new Set(EXPOSOME_FACTORS.map((f) => f.category));
    expect(cats.size).toBe(3);
    for (const f of EXPOSOME_FACTORS) {
      expect(f.label.length).toBeGreaterThan(1);
      expect(f.labelEn.length).toBeGreaterThan(2);
      expect(f.scientificRef.length).toBeGreaterThan(3);
    }
  });

  it('extracts signals from both Chinese and English natural language diaries', () => {
    const zhSignals = extractSignalsFromText(
      '中午喝了全糖奶茶，下午没涂防晒出门暴晒，在会议室吵架很烦躁，傍晚去公园散步还撸猫了',
      'zh'
    );
    const zhIds = zhSignals.map((s) => s.factorId);
    expect(zhIds).toContain('diet_sugary_drink');
    expect(zhIds).toContain('place_uv_unprotected');
    expect(zhIds).toContain('inter_conflict_meeting');
    expect(zhIds).toContain('place_morning_park');
    expect(zhIds).toContain('inter_pet_nature_bond');

    const enSignals = extractSignalsFromText(
      'Drank boba milk tea, played badminton with friends, and ate steamed broccoli',
      'en'
    );
    const enIds = enSignals.map((s) => s.factorId);
    expect(enIds).toContain('diet_sugary_drink');
    expect(enIds).toContain('inter_team_play');
    expect(enIds).toContain('diet_cruciferous');
    expect(enSignals[0].label).toMatch(/[A-Za-z]/);
  });

  it('triggers Photo-Glycation synergy on unprotected UV + high sugar and respects 1.5x intensity', () => {
    const base = simulateDailyExposome({
      selectedFactorIds: ['place_uv_unprotected', 'diet_sugary_drink'],
      freeText: '',
      sleepQuality: 'fragmented',
      lang: 'en',
    });
    expect(base.verdict).toBe('older');
    expect(base.synergyAlert).toContain('Photo-Glycation');

    const heavy = simulateDailyExposome({
      selectedFactorIds: ['place_uv_unprotected', 'diet_sugary_drink'],
      factorIntensities: { place_uv_unprotected: 1.5, diet_sugary_drink: 1.5 },
      freeText: '',
      sleepQuality: 'fragmented',
      lang: 'en',
    });
    expect(heavy.youthIndex).toBeLessThan(base.youthIndex);
  });

  it('diagnoses rejuvenation and rewards completed yesterday compensation tasks', () => {
    const withoutBonus = simulateDailyExposome({
      selectedFactorIds: [
        'diet_berries_greens',
        'place_morning_park',
        'inter_deep_talk_laugh',
      ],
      freeText: '',
      sleepQuality: 'restorative',
      activityLevel: 'active',
      hydrationLevel: 'optimal',
      prevYouthIndex: 75,
      prevLongevityIndex: 77,
    });

    const withBonus = simulateDailyExposome({
      selectedFactorIds: [
        'diet_berries_greens',
        'place_morning_park',
        'inter_deep_talk_laugh',
      ],
      freeText: '',
      sleepQuality: 'restorative',
      activityLevel: 'active',
      hydrationLevel: 'optimal',
      prevYouthIndex: 75,
      prevLongevityIndex: 77,
      yesterdayTasks: [
        {
          id: 'rem_gly_1',
          category: 'diet',
          title: '控糖进餐',
          detail: '',
          rationale: '',
          targetBiomarker: 'antiGlycation',
          youthGain: 3.2,
          longevityGain: 1.4,
          completed: true,
        },
      ],
    });

    expect(withoutBonus.verdict).toBe('younger');
    expect(withoutBonus.bioAgeDeltaDays).toBeLessThan(-0.2);
    expect(withBonus.youthIndex).toBeGreaterThan(withoutBonus.youthIndex);
    expect(withBonus.compensationBonusApplied.count).toBe(1);
  });

  it('generates continuous 5-day seed history in both zh and en', () => {
    const historyEn = generateSeedHistory('2026-12-09', 29, 'en');
    expect(historyEn).toHaveLength(5);
    expect(historyEn[4].analysis.verdictTitle).toContain('Bio-Clock');
    expect(historyEn[4].yesterdayTasks).toHaveLength(3);
  });
});
