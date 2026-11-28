import { useEffect, useId, useRef } from 'react';
import { CharacterPreview } from '@/components/PixelIcon';
import { DIALOGUE_BY_ID } from '@/data/dialogues';
import { NPCS } from '@/data/npcs';
import { advanceDialogue, speakerFor, visibleChoices } from '@/game/systems/DialogueSystem';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';

interface Props {
  scriptId: string;
  nodeId: string;
}

/** Shows one line of conversation. All dialogue is real text, so it can be read aloud and resized. */
export function DialogueBox({ scriptId, nodeId }: Props) {
  const simple = useSettingsStore((s) => s.simpleLanguage);
  const pop = useUiStore((s) => s.pop);
  const box = useRef<HTMLDivElement>(null);
  const shownAt = useRef(0);
  const lineId = useId();
  const nameId = useId();

  const script = DIALOGUE_BY_ID[scriptId];
  const node = script?.nodes[nodeId];

  useEffect(() => {
    shownAt.current = performance.now();
    box.current?.querySelector<HTMLElement>('button')?.focus();
  }, [scriptId, nodeId]);

  if (!script || !node) return null;
  const speaker = speakerFor(script, node);
  const npc = NPCS.find((n) => n.script === scriptId);
  const showPortrait = Boolean(npc && speaker);
  const choices = visibleChoices(node);
  const text = simple && node.simple ? node.simple : node.text;

  // A held-down Enter key must not race through the whole conversation.
  const go = (index?: number) => {
    if (performance.now() - shownAt.current < 220) return;
    advanceDialogue(index);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      e.preventDefault();
      pop();
    }
    if (e.key === 'Tab' && box.current) {
      const buttons = Array.from(box.current.querySelectorAll<HTMLElement>('button'));
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  return (
    <div className="dialogue-wrap">
      <div
        ref={box} key={nodeId} className={`dialogue${showPortrait ? '' : ' narration'}`}
        role="dialog" aria-modal="true" aria-labelledby={speaker ? nameId : undefined}
        aria-label={speaker ? undefined : 'Narration'} aria-describedby={lineId} onKeyDown={onKeyDown}
      >
        {showPortrait && npc && (
          <div className="portrait"><CharacterPreview appearance={npc.appearance} size={5} /></div>
        )}
        <div>
          {speaker && <div className="speaker" id={nameId}>{speaker}</div>}
          <p className="line" id={lineId}>{text}</p>
          <div className="stack">
            {choices.length > 0 ? (
              choices.map((c, i) => (
                <button key={c.label} type="button" className="btn btn-left" onClick={() => go(i)}>{c.label}</button>
              ))
            ) : (
              <div className="row row-end">
                <button type="button" className="btn btn-primary" onClick={() => go()}>{node.next ? 'Continue' : 'Goodbye'}</button>
              </div>
            )}
            <div className="row row-end">
              <button type="button" className="btn btn-quiet small" onClick={pop}>Leave the conversation</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
