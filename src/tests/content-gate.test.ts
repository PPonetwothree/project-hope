import { describe, expect, it } from 'vitest';
import { GLOSSARY, MYTH_FACTS, DIAGRAMS } from '@/data/educational-content/extras';
import { LESSONS } from '@/data/educational-content/lessons';
import { isFullyApproved, isPublishable, isSample, publishable, resolveChannel } from '@/services/content-validation/contentGate';
import {
  DiagramSchema, GlossaryTermSchema, LessonSchema, MODULE_IDS, MythFactSchema, type ReviewMeta,
} from '@/types/content';

const meta = (over: Partial<ReviewMeta>): ReviewMeta => ({
  reviewStatus: 'awaiting_clinical_review', reviewerRole: null, approvalDate: null, evidenceDate: null,
  nextReviewDate: null, version: 1, ...over,
});
const approved = meta({ reviewStatus: 'approved', reviewerRole: 'Consultant medical oncologist', approvalDate: '2026-01-10', nextReviewDate: '2027-01-10' });
const today = new Date('2026-06-01');

describe('clinical content gate', () => {
  it('defaults to the preview channel unless production is requested explicitly', () => {
    expect(resolveChannel(undefined)).toBe('preview');
    expect(resolveChannel('anything-else')).toBe('preview');
    expect(resolveChannel('production')).toBe('production');
  });

  it('never publishes drafts, in any channel', () => {
    const draft = meta({ reviewStatus: 'draft' });
    expect(isPublishable(draft, 'preview', today)).toBe(false);
    expect(isPublishable(draft, 'production', today)).toBe(false);
  });

  it('shows content awaiting review in preview only', () => {
    const waiting = meta({});
    expect(isPublishable(waiting, 'preview', today)).toBe(true);
    expect(isPublishable(waiting, 'production', today)).toBe(false);
    expect(isSample(waiting)).toBe(true);
  });

  it('publishes fully approved content in production', () => {
    expect(isPublishable(approved, 'production', today)).toBe(true);
    expect(isSample(approved)).toBe(false);
  });

  it('rejects "approved" content that is missing a reviewer or an approval date', () => {
    expect(isFullyApproved(meta({ reviewStatus: 'approved', approvalDate: '2026-01-10' }), today)).toBe(false);
    expect(isFullyApproved(meta({ reviewStatus: 'approved', reviewerRole: 'Oncology nurse specialist' }), today)).toBe(false);
  });

  it('withdraws approved content once its review date has passed', () => {
    const stale = { ...approved, nextReviewDate: '2026-03-01' };
    expect(isPublishable(stale, 'production', today)).toBe(false);
    expect(isPublishable(stale, 'preview', today)).toBe(false);
  });

  it('a production build of the shipped content shows nothing, because nothing is approved yet', () => {
    expect(publishable(LESSONS, 'production')).toHaveLength(0);
    expect(publishable(GLOSSARY, 'production')).toHaveLength(0);
    expect(publishable(MYTH_FACTS, 'production')).toHaveLength(0);
    expect(publishable(DIAGRAMS, 'production')).toHaveLength(0);
  });

  it('the draft lesson in the data set is hidden even in preview', () => {
    const drafts = LESSONS.filter((l) => l.reviewStatus === 'draft');
    expect(drafts.length).toBeGreaterThan(0);
    const shown = publishable(LESSONS, 'preview').map((l) => l.id);
    for (const d of drafts) expect(shown).not.toContain(d.id);
  });
});

describe('shipped educational content', () => {
  it('matches its schemas', () => {
    for (const l of LESSONS) expect(() => LessonSchema.parse(l), l.id).not.toThrow();
    for (const g of GLOSSARY) expect(() => GlossaryTermSchema.parse(g), g.id).not.toThrow();
    for (const m of MYTH_FACTS) expect(() => MythFactSchema.parse(m), m.id).not.toThrow();
    for (const d of DIAGRAMS) expect(() => DiagramSchema.parse(d), d.id).not.toThrow();
  });

  it('has unique ids', () => {
    const ids = [...LESSONS, ...GLOSSARY, ...MYTH_FACTS, ...DIAGRAMS].map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('makes no claim of approval: nothing shipped is marked approved', () => {
    for (const c of [...LESSONS, ...GLOSSARY, ...MYTH_FACTS, ...DIAGRAMS]) {
      expect(c.reviewStatus, c.id).not.toBe('approved');
      expect(c.reviewerRole, c.id).toBeNull();
      expect(c.approvalDate, c.id).toBeNull();
    }
    for (const l of LESSONS) for (const s of l.sources) expect(s.verifiedByReviewer, l.id).toBe(false);
  });

  it('offers at least one sample lesson for every module A–F', () => {
    const preview = publishable(LESSONS, 'preview');
    for (const m of MODULE_IDS) expect(preview.some((l) => l.module === m), `module ${m}`).toBe(true);
  });

  it('every knowledge check points at one of its own options', () => {
    for (const l of LESSONS) expect(l.check.answer, l.id).toBeLessThan(l.check.options.length);
  });

  it('avoids wording the brief forbids', () => {
    const banned = [/\byou should (stop|change|delay)\b/i, /\bcure[sd]? (your|the) cancer\b/i, /\bsurvival rate\b/i, /\byou will (survive|die|recover)\b/i, /\bguarantee/i];
    for (const l of LESSONS.filter((x) => x.reviewStatus !== 'draft')) {
      const text = `${l.shortExplanation} ${l.detailedExplanation} ${l.advancedExplanation} ${l.check.explanation}`;
      for (const pattern of banned) expect(pattern.test(text), `${l.id} matches ${pattern}`).toBe(false);
    }
  });
});
