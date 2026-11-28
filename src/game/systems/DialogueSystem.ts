import { DIALOGUE_BY_ID } from '@/data/dialogues';
import { saveNow } from '@/services/persistence/autosave';
import { useGameStore } from '@/state/gameStore';
import { useUiStore, type Overlay } from '@/state/uiStore';
import type { Condition, DialogueChoice, DialogueNode, DialogueScript, Effect } from '@/types/game';
import { giveItem } from './InventorySystem';
import { checkFlagQuests, completeQuest, questState, startQuest } from './QuestSystem';

/** Dialogue logic. Pure TypeScript: the words are rendered by React (components/dialogs/DialogueBox). */

export function evalCondition(c: Condition | undefined): boolean {
  if (!c) return true;
  const game = useGameStore.getState();
  let ok = true;
  if (c.quest) ok = ok && (c.is ?? ['active']).includes(questState(c.quest));
  if (c.flag) ok = ok && (c.eq !== undefined ? game.flags[c.flag] === c.eq : Boolean(game.flags[c.flag]));
  if (c.has) ok = ok && (game.inventory[c.has] ?? 0) > 0;
  return c.not ? !ok : ok;
}

/** Picks the next line from a rotating set so characters do not repeat themselves. */
function rotate(scriptId: string, tag: string, options: string | string[]): string {
  if (typeof options === 'string') return options;
  const key = `rot_${scriptId}_${tag}`;
  const game = useGameStore.getState();
  const n = typeof game.flags[key] === 'number' ? (game.flags[key] as number) : 0;
  game.setFlag(key, n + 1);
  return options[n % options.length];
}

/** Applies effects that change game state; returns the ones that open an interface. */
function applyEffects(effects: Effect[] | undefined): Overlay[] {
  const opens: Overlay[] = [];
  for (const e of effects ?? []) {
    switch (e.do) {
      case 'startQuest': startQuest(e.quest); break;
      case 'completeQuest': completeQuest(e.quest); break;
      case 'flag': useGameStore.getState().setFlag(e.key, e.value); checkFlagQuests(); break;
      case 'give': giveItem(e.item); break;
      case 'save': void saveNow(true); break;
      case 'activity': opens.push({ type: 'activity', activityId: e.activity }); break;
      case 'panel': opens.push({ type: 'panel', panel: e.panel, param: e.param }); break;
    }
  }
  return opens;
}

function enterNode(script: DialogueScript, nodeId: string, first: boolean): void {
  const node = script.nodes[nodeId];
  const ui = useUiStore.getState();
  if (!node) {
    if (!first) ui.pop();
    return;
  }
  const overlay: Overlay = { type: 'dialogue', scriptId: script.id, nodeId };
  if (first) ui.push(overlay);
  else ui.replaceTop(overlay);
  const opens = applyEffects(node.effects);
  opens.forEach((o) => useUiStore.getState().push(o));
}

export function startDialogue(scriptId: string): void {
  const script = DIALOGUE_BY_ID[scriptId];
  if (!script) return;
  const index = script.entries.findIndex((e) => evalCondition(e.when));
  if (index < 0) return;
  enterNode(script, rotate(scriptId, `entry${index}`, script.entries[index].node), true);
}

export function visibleChoices(node: DialogueNode): DialogueChoice[] {
  return (node.choices ?? []).filter((c) => evalCondition(c.when));
}

export function speakerFor(script: DialogueScript, node: DialogueNode): string {
  return node.speaker ?? script.speaker ?? '';
}

/** Moves the conversation on. Pass the index of the chosen option when the node offers choices. */
export function advanceDialogue(choiceIndex?: number): void {
  const ui = useUiStore.getState();
  const top = ui.overlays[ui.overlays.length - 1];
  if (!top || top.type !== 'dialogue') return;
  const script = DIALOGUE_BY_ID[top.scriptId];
  const node = script?.nodes[top.nodeId];
  if (!script || !node) {
    ui.pop();
    return;
  }
  const choices = visibleChoices(node);
  if (choices.length > 0) {
    const choice = choices[choiceIndex ?? -1];
    if (!choice) return;
    const opens = applyEffects(choice.effects);
    if (choice.next) {
      enterNode(script, rotate(script.id, `${top.nodeId}_${node.choices!.indexOf(choice)}`, choice.next), false);
    } else {
      ui.pop();
    }
    opens.forEach((o) => useUiStore.getState().push(o));
    return;
  }
  if (node.next) enterNode(script, node.next, false);
  else ui.pop();
}
