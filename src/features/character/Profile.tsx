import { Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { CharacterPreview, PixelIcon } from '@/components/PixelIcon';
import { QUESTS } from '@/data/quests';
import { ITEMS } from '@/data/world/items';
import { LOCATION_NAMES } from '@/data/world/maps';
import { ACTIVITIES } from '@/features/minigames/registry';
import { useGameStore } from '@/state/gameStore';
import { useJournalStore } from '@/state/journalStore';
import { useUiStore } from '@/state/uiStore';
import { LOCATION_IDS } from '@/types/game';

/**
 * The character profile: what you have gathered and where you have been.
 * It lists things; it never totals them into a score or a percentage.
 */
export function Profile({ onClose }: PanelProps) {
  const game = useGameStore();
  const entries = useJournalStore((s) => s.entries.length);
  const setScreen = useUiStore((s) => s.setScreen);
  const push = useUiStore((s) => s.push);
  const owned = ITEMS.filter((i) => (game.inventory[i.id] ?? 0) > 0);
  const tried = Object.keys(game.activitiesDone).filter((id) => ACTIVITIES[id]);
  const finished = QUESTS.filter((q) => game.quests[q.id] === 'completed');

  return (
    <Modal title="My things" onClose={onClose} wide>
      <div className="row" style={{ alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div className="card"><CharacterPreview appearance={game.profile.appearance} size={7} label="Your character" /></div>
        <div className="grow">
          <h3>{game.profile.nickname || 'A traveller with no name yet'}</h3>
          <p className="muted">Your cottage is in the Village of Voices.</p>
          <div className="row">
            <button type="button" className="btn" onClick={() => setScreen('character')}>Change how I look</button>
            <button type="button" className="btn" onClick={() => push({ type: 'panel', panel: 'garden' })}>My garden ({game.garden.length} planted)</button>
            <button type="button" className="btn" onClick={() => push({ type: 'panel', panel: 'quiet' })}>My journal ({entries})</button>
            <button type="button" className="btn" onClick={() => push({ type: 'panel', panel: 'settings' })}>My settings</button>
          </div>
        </div>
      </div>

      <h3>Places</h3>
      <ul>
        {LOCATION_IDS.map((id) => (
          <li key={id}>{LOCATION_NAMES[id]} — {game.discovered.includes(id) ? 'visited' : 'not visited yet (it is open whenever you like)'}</li>
        ))}
      </ul>

      <h3>Keepsakes</h3>
      {owned.length === 0 ? <p className="muted">Nothing yet. Things tend to turn up as you wander.</p> : (
        <div className="item-list">
          {owned.map((i) => (
            <div key={i.id} className="card item-card" style={{ margin: 0 }}>
              <PixelIcon art={i.art} size={2.6} />
              <strong>{i.name}{game.inventory[i.id] > 1 ? ` ×${game.inventory[i.id]}` : ''}</strong>
              <span className="small muted">{i.description}</span>
            </div>
          ))}
        </div>
      )}

      <h3 style={{ marginTop: '1rem' }}>Things I have tried</h3>
      {tried.length === 0 && finished.length === 0 ? <p className="muted">Nothing yet — and there is no hurry.</p> : (
        <ul>
          {finished.map((q) => <li key={q.id}>{q.title}</li>)}
          {tried.filter((id) => !finished.some((q) => q.objective.type === 'activity' && q.objective.activity === id)).map((id) => <li key={id}>{ACTIVITIES[id].title}</li>)}
        </ul>
      )}
    </Modal>
  );
}
