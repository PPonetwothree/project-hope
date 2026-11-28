import { useState } from 'react';
import { Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { Tabs } from '@/components/forms/Controls';
import { PixelIcon } from '@/components/PixelIcon';
import { NPC_BY_ID } from '@/data/npcs';
import { QUESTS } from '@/data/quests';
import { ITEM_BY_ID } from '@/data/world/items';
import { LOCATION_NAMES } from '@/data/world/maps';
import { questProgress, skipQuest, startQuest } from '@/game/systems/QuestSystem';
import { useGameStore } from '@/state/gameStore';
import { useUiStore } from '@/state/uiStore';
import { LOCATION_IDS, type LocationId, type QuestState } from '@/types/game';
import { CATEGORY_LABELS, type QuestDef } from '@/types/quest';

const STATE_LABELS: Record<QuestState, string> = {
  available: 'Not started',
  active: 'In your log',
  completed: 'Finished',
  skipped: 'Skipped — keepsake received',
};

function QuestCard({ quest }: { quest: QuestDef }) {
  const state = useGameStore((s) => s.quests[quest.id] ?? 'available');
  useGameStore((s) => s.flags);
  const push = useUiStore((s) => s.push);
  const reward = ITEM_BY_ID[quest.reward];
  const progress = questProgress(quest.id);
  const open = state === 'available' || state === 'active';
  const giver = quest.giver ? NPC_BY_ID[quest.giver]?.name : null;

  return (
    <article className="card" aria-label={quest.title}>
      <div className="row row-between">
        <h3 style={{ margin: 0 }}>{quest.title}</h3>
        <span className={`badge ${state === 'completed' ? 'ok' : 'plain'}`}>{STATE_LABELS[state]}</span>
      </div>
      <p className="small muted" style={{ margin: '0.2rem 0 0.5rem' }}>
        {CATEGORY_LABELS[quest.category]} · about {quest.estimatedMinutes} min · {quest.difficulty === 'gentle' ? 'gentle' : 'a little more involved'} · optional
      </p>
      <p>{quest.story}</p>
      <p><strong>To do:</strong> {quest.objectiveText}{progress && state !== 'completed' ? ` (${progress.done} of ${progress.total} ${progress.noun})` : ''}</p>
      {quest.learningObjective && <p className="small"><strong>What it explores:</strong> {quest.learningObjective}</p>}
      {quest.reflection && <p className="small"><strong>To think about, only if you want to:</strong> {quest.reflection}</p>}
      {reward && (
        <p className="row small" style={{ gap: '0.4rem' }}>
          <PixelIcon art={reward.art} size={1.6} />
          <span><strong>Keepsake:</strong> {reward.name} — yours whether you finish or skip.</span>
        </p>
      )}
      <div className="row">
        {quest.objective.type === 'activity' && (
          <button
            type="button" className={`btn${open ? ' btn-primary' : ''}`}
            onClick={() => { startQuest(quest.id); push({ type: 'activity', activityId: (quest.objective as { activity: string }).activity }); }}
          >
            {open ? 'Do this now' : 'Do it again'}
          </button>
        )}
        {quest.objective.type !== 'activity' && open && (
          <span className="small muted">
            {giver ? `Find ${giver} in ${LOCATION_NAMES[quest.location]}.` : `Explore ${LOCATION_NAMES[quest.location]}.`}
          </span>
        )}
        {state === 'available' && quest.objective.type !== 'activity' && (
          <button type="button" className="btn" onClick={() => startQuest(quest.id)}>Add to my log</button>
        )}
        {open && <button type="button" className="btn" onClick={() => skipQuest(quest.id)}>Skip this quest</button>}
      </div>
    </article>
  );
}

/** Every quest in the world, startable and skippable from here — nothing is locked behind walking or talking. */
export function QuestLog({ onClose }: PanelProps) {
  const here = useGameStore((s) => s.location);
  const [tab, setTab] = useState<LocationId>(here);
  const quests = QUESTS.filter((q) => q.location === tab);

  return (
    <Modal title="Quest log" onClose={onClose} wide>
      <p className="muted">
        Everything here is optional. Nothing expires, nothing is lost by leaving it, and skipping gives you the same keepsake as finishing.
      </p>
      <Tabs
        label="Places" value={tab} onChange={setTab}
        tabs={LOCATION_IDS.map((id) => ({ id, label: LOCATION_NAMES[id].replace(/^The /, '') }))}
      />
      {quests.map((q) => <QuestCard key={q.id} quest={q} />)}
    </Modal>
  );
}
