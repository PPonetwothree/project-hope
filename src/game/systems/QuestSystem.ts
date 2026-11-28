import { QUESTS, QUEST_BY_ID } from '@/data/quests';
import { ITEM_BY_ID } from '@/data/world/items';
import { useGameStore } from '@/state/gameStore';
import { useUiStore } from '@/state/uiStore';
import type { QuestState } from '@/types/game';
import { audio } from './AudioSystem';

/**
 * Quest rules, in one place:
 *  - every quest starts "available"; nothing is locked behind anything else;
 *  - finishing OR skipping grants the reward, exactly once;
 *  - a skipped quest can still be done later; it then shows as completed;
 *  - nothing ever expires, and nothing is taken away.
 */
export function questState(id: string): QuestState {
  return useGameStore.getState().quests[id] ?? 'available';
}

function grantReward(id: string): void {
  const game = useGameStore.getState();
  const key = `reward_${id}`;
  if (game.flags[key]) return;
  const quest = QUEST_BY_ID[id];
  if (!quest) return;
  game.setFlag(key, true);
  game.addItem(quest.reward);
}

export function startQuest(id: string): void {
  const quest = QUEST_BY_ID[id];
  if (!quest || questState(id) !== 'available') return;
  useGameStore.getState().setQuest(id, 'active');
  useUiStore.getState().toast(`Added to your quest log: ${quest.title}`);
  checkFlagQuests();
}

export function completeQuest(id: string): void {
  const quest = QUEST_BY_ID[id];
  if (!quest) return;
  const before = questState(id);
  if (before === 'completed') return;
  useGameStore.getState().setQuest(id, 'completed');
  const alreadyRewarded = Boolean(useGameStore.getState().flags[`reward_${id}`]);
  grantReward(id);
  const item = ITEM_BY_ID[quest.reward];
  useUiStore.getState().toast(
    alreadyRewarded || !item ? `Finished: ${quest.title}` : `Finished: ${quest.title}. A keepsake for you: ${item.name}.`,
  );
  audio.sfx('complete');
}

export function skipQuest(id: string): void {
  const quest = QUEST_BY_ID[id];
  if (!quest) return;
  const state = questState(id);
  if (state === 'completed' || state === 'skipped') return;
  useGameStore.getState().setQuest(id, 'skipped');
  grantReward(id);
  const item = ITEM_BY_ID[quest.reward];
  useUiStore.getState().toast(`Skipped: ${quest.title}. The keepsake is yours all the same${item ? ` — ${item.name}` : ''}.`);
}

export function questProgress(id: string): { done: number; total: number; noun: string } | null {
  const quest = QUEST_BY_ID[id];
  if (!quest || quest.objective.type !== 'flags') return null;
  const flags = useGameStore.getState().flags;
  const done = quest.objective.keys.filter((k) => Boolean(flags[k])).length;
  return { done, total: quest.objective.keys.length, noun: quest.objective.noun };
}

/** Completes any quest whose checklist of flags is satisfied — even if it was never formally accepted. */
export function checkFlagQuests(): void {
  const flags = useGameStore.getState().flags;
  for (const quest of QUESTS) {
    if (quest.objective.type !== 'flags' || questState(quest.id) === 'completed') continue;
    if (quest.objective.keys.every((k) => Boolean(flags[k]))) completeQuest(quest.id);
  }
}

/** Called when the player finishes any activity (not when they skip or leave it). */
export function onActivityFinished(activityId: string): void {
  useGameStore.getState().markActivity(activityId);
  for (const quest of QUESTS) {
    if (quest.objective.type === 'activity' && quest.objective.activity === activityId) completeQuest(quest.id);
  }
}

/** The quest an activity belongs to, if any — used so "Skip" in an activity skips its quest. */
export function questForActivity(activityId: string): string | null {
  return QUESTS.find((q) => q.objective.type === 'activity' && q.objective.activity === activityId)?.id ?? null;
}
