import { NPC_BY_ID } from '@/data/npcs';
import { saveNow } from '@/services/persistence/autosave';
import { useGameStore } from '@/state/gameStore';
import { useUiStore } from '@/state/uiStore';
import type { MapObject } from '@/types/game';
import { bridge } from '../bridge';
import { audio } from './AudioSystem';
import { startDialogue } from './DialogueSystem';
import { giveItem } from './InventorySystem';
import { checkFlagQuests } from './QuestSystem';

/** The words shown beside the interact button when the player is near something. */
export function promptFor(obj: MapObject): string {
  if (obj.label) return obj.label;
  if (obj.npc) return `Talk to ${NPC_BY_ID[obj.npc]?.name ?? 'them'}`;
  switch (obj.interaction?.type) {
    case 'sign': return 'Read';
    case 'travel': return 'Enter';
    case 'collect': return 'Pick up';
    case 'checkpoint': return 'Rest and save';
    default: return 'Look';
  }
}

/**
 * What happens when the player interacts with something in the world.
 * Every branch does something visible — there are no dead interactions.
 */
export function runInteraction(obj: MapObject): void {
  const ui = useUiStore.getState();
  const game = useGameStore.getState();
  bridge.emit('flush');

  if (obj.npc) {
    const npc = NPC_BY_ID[obj.npc];
    if (npc) {
      audio.sfx('blip');
      startDialogue(npc.script);
    }
    return;
  }
  const action = obj.interaction;
  if (!action) return;
  switch (action.type) {
    case 'dialogue':
      audio.sfx('blip');
      startDialogue(action.script);
      break;
    case 'sign':
      audio.sfx('blip');
      ui.push({ type: 'sign', title: action.title, text: action.text });
      if (action.flag) {
        game.setFlag(action.flag, true);
        checkFlagQuests();
      }
      break;
    case 'travel':
      bridge.emit('travel', { to: action.to, spawn: action.spawn });
      break;
    case 'activity':
      audio.sfx('open');
      ui.push({ type: 'activity', activityId: action.activity });
      break;
    case 'panel':
      audio.sfx('open');
      ui.push({ type: 'panel', panel: action.panel, param: action.param });
      break;
    case 'collect':
      if (game.collected.includes(obj.id)) {
        ui.push({ type: 'sign', title: 'A quiet spot', text: 'You have already found what was here. It is still a good place to stand for a moment.' });
        return;
      }
      game.collect(obj.id);
      ui.toast(action.message);
      if (action.item) giveItem(action.item, false);
      audio.sfx('collect');
      if (action.flag) game.setFlag(action.flag, true);
      checkFlagQuests();
      break;
    case 'checkpoint':
      audio.sfx('save');
      void saveNow(true);
      break;
  }
}
