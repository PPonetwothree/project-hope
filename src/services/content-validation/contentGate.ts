import type { ContentChannel, ReviewMeta } from '@/types/content';

/**
 * THE CLINICAL CONTENT GATE.
 *
 * Every lesson, glossary term, myth/fact card and diagram passes through `isPublishable` before the
 * interface can show it. There is no other route from the data folder to the screen.
 *
 *   preview     dev and default builds. Shows content AWAITING CLINICAL REVIEW (always labelled as
 *               sample material) and approved content. Never shows drafts.
 *   production  `npm run build:production`. Shows APPROVED content only, and only when the approval
 *               is complete (reviewer role + approval date) and the review date has not passed.
 */
export function resolveChannel(value: string | undefined): ContentChannel {
  return value === 'production' ? 'production' : 'preview';
}

export const CONTENT_CHANNEL: ContentChannel = resolveChannel(import.meta.env?.VITE_CONTENT_CHANNEL);

export function isFullyApproved(meta: ReviewMeta, today: Date = new Date()): boolean {
  if (meta.reviewStatus !== 'approved') return false;
  if (!meta.reviewerRole || !meta.approvalDate) return false;
  if (meta.nextReviewDate && new Date(meta.nextReviewDate).getTime() < today.getTime()) return false;
  return true;
}

export function isPublishable(
  meta: ReviewMeta, channel: ContentChannel = CONTENT_CHANNEL, today: Date = new Date(),
): boolean {
  if (meta.reviewStatus === 'draft') return false;
  if (channel === 'production') return isFullyApproved(meta, today);
  return meta.reviewStatus === 'awaiting_clinical_review' || isFullyApproved(meta, today);
}

export function publishable<T extends ReviewMeta>(
  items: readonly T[], channel: ContentChannel = CONTENT_CHANNEL, today: Date = new Date(),
): T[] {
  return items.filter((i) => isPublishable(i, channel, today));
}

/** True when the item must carry the "sample material — not clinically reviewed" label. */
export function isSample(meta: ReviewMeta): boolean {
  return meta.reviewStatus !== 'approved';
}

export const SAMPLE_LABEL = 'Sample material — not yet reviewed by a clinician';
