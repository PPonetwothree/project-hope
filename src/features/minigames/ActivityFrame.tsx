import { useState } from 'react';
import { Modal } from '@/components/dialogs/Modal';
import { Choice } from '@/components/forms/Controls';
import { QUEST_BY_ID } from '@/data/quests';
import { ITEM_BY_ID } from '@/data/world/items';
import { onActivityFinished, questForActivity, skipQuest } from '@/game/systems/QuestSystem';
import { useGameStore } from '@/state/gameStore';
import { useSettingsStore } from '@/state/settingsStore';
import { DIFFICULTIES, DIFFICULTY_LABELS, type Difficulty } from '@/types/quest';
import { ACTIVITIES } from './registry';

interface Props {
  activityId: string;
  onClose: () => void;
}

/**
 * THE MINI-GAME FRAMEWORK. Every activity runs inside this frame, which guarantees the same things
 * for all of them: instructions first, an adjustable level, pause, leave, skip and replay.
 * There are no timers and no scores anywhere in here.
 */
export function ActivityFrame({ activityId, onClose }: Props) {
  const def = ACTIVITIES[activityId];
  const simple = useSettingsStore((s) => s.simpleLanguage);
  const short = useSettingsStore((s) => s.shortActivities);
  const [phase, setPhase] = useState<'intro' | 'play' | 'done'>('intro');
  const [paused, setPaused] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>(short ? 'gentle' : 'standard');
  const [round, setRound] = useState(0);
  const [message, setMessage] = useState('');

  const questId = questForActivity(activityId);
  const questState = useGameStore((s) => (questId ? s.quests[questId] ?? 'available' : null));
  const quest = questId ? QUEST_BY_ID[questId] : null;
  const canSkipQuest = quest && questState !== 'completed' && questState !== 'skipped';

  if (!def) {
    return (
      <Modal title="Not available" onClose={onClose}>
        <p>This activity is not available in this version of the game. Nothing has been lost.</p>
      </Modal>
    );
  }

  const finish = (msg?: string) => {
    onActivityFinished(activityId);
    setMessage(msg ?? 'All done. Thank you for spending time on this.');
    setPhase('done');
  };

  const skip = () => {
    if (questId && canSkipQuest) skipQuest(questId);
    onClose();
  };

  const Body = def.Component;

  return (
    <Modal
      title={def.title}
      onClose={onClose}
      closeLabel="Leave"
      wide
      tools={phase === 'play' ? (
        <button type="button" className="btn" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? 'Resume' : 'Pause'}
        </button>
      ) : undefined}
      footer={
        <div className="row row-between">
          <span className="small muted">{def.skill} · about {def.minutes} min · stop whenever you like</span>
          <div className="row">
            {phase !== 'done' && (
              <button type="button" className="btn" onClick={skip}>
                {canSkipQuest ? 'Skip (keep the keepsake)' : 'Skip'}
              </button>
            )}
          </div>
        </div>
      }
    >
      {phase === 'intro' && (
        <div className="stack">
          <p style={{ fontSize: '1.08rem' }}>{simple && def.introSimple ? def.introSimple : def.intro}</p>
          {quest && canSkipQuest && ITEM_BY_ID[quest.reward] && (
            <p className="small muted">Part of “{quest.title}”. Finish or skip — either way you receive: {ITEM_BY_ID[quest.reward].name}.</p>
          )}
          {def.levels && (
            <Choice
              label="How much would you like today?"
              hint="This only changes how long the activity is. You can change it any time you play."
              value={difficulty}
              options={DIFFICULTIES.map((d) => ({ value: d, label: DIFFICULTY_LABELS[d] }))}
              onChange={setDifficulty}
            />
          )}
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={() => setPhase('play')}>Begin</button>
            <button type="button" className="btn" onClick={onClose}>Not now</button>
          </div>
        </div>
      )}

      {phase === 'play' && (
        <div className="activity-body">
          {paused && (
            <div className="paused-cover" role="status">
              <h3>Paused</h3>
              <p>Everything is exactly where you left it. There is no clock running.</p>
              <button type="button" className="btn btn-primary" onClick={() => setPaused(false)}>Resume</button>
            </div>
          )}
          {/* Hidden rather than unmounted, so pausing never loses progress. */}
          <div hidden={paused}>
            <Body key={round} difficulty={difficulty} simple={simple} onDone={finish} />
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="stack center" style={{ padding: '1.5rem 0.5rem' }}>
          <p style={{ fontSize: '1.15rem' }} role="status">{message}</p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={onClose}>Finish</button>
            <button
              type="button" className="btn"
              onClick={() => { setRound((r) => r + 1); setPaused(false); setPhase(def.levels ? 'intro' : 'play'); }}
            >
              Do it again
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
