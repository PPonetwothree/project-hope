import type { ComponentType } from 'react';
import { About } from '@/components/menus/About';
import { PauseMenu } from '@/components/menus/PauseMenu';
import { PrivacyData } from '@/components/menus/PrivacyData';
import { Settings } from '@/components/menus/Settings';
import { Support } from '@/components/menus/Support';
import { CareNotebook } from '@/features/care-notebook/CareNotebook';
import { Profile } from '@/features/character/Profile';
import { WritingRoom } from '@/features/creative/WritingRoom';
import { Library } from '@/features/education/Library';
import { GardenEditor } from '@/features/garden/GardenEditor';
import { QuietCorner } from '@/features/journal/QuietCorner';
import { ActivityFrame } from '@/features/minigames/ActivityFrame';
import { QuestLog } from '@/features/quests/QuestLog';
import { RelaxationRoom } from '@/features/relaxation/RelaxationRoom';
import { useUiStore } from '@/state/uiStore';
import type { PanelId } from '@/types/game';
import { DialogueBox } from './DialogueBox';
import { Modal } from './Modal';

export interface PanelProps {
  onClose: () => void;
  param?: string;
}

const PANELS: Record<PanelId, ComponentType<PanelProps>> = {
  library: Library,
  notebook: CareNotebook,
  quiet: QuietCorner,
  garden: GardenEditor,
  relax: RelaxationRoom,
  settings: Settings,
  privacy: PrivacyData,
  support: Support,
  profile: Profile,
  quests: QuestLog,
  'writing-room': WritingRoom,
  about: About,
};

/** Renders whichever overlay is on top of the stack. Closing it reveals the one beneath. */
export function OverlayHost() {
  const overlays = useUiStore((s) => s.overlays);
  const pop = useUiStore((s) => s.pop);
  const safety = useUiStore((s) => s.safetyOpen);
  const top = overlays[overlays.length - 1];
  if (!top || safety) return null;
  const key = `${overlays.length}-${top.type}`;

  switch (top.type) {
    case 'dialogue':
      return <DialogueBox key={key + top.scriptId} scriptId={top.scriptId} nodeId={top.nodeId} />;
    case 'sign':
      return (
        <Modal key={key + top.title} title={top.title} onClose={pop}>
          <p className="sign-text">{top.text}</p>
        </Modal>
      );
    case 'pause':
      return <PauseMenu key={key} onClose={pop} />;
    case 'activity':
      return <ActivityFrame key={key + top.activityId} activityId={top.activityId} onClose={pop} />;
    case 'panel': {
      const Panel = PANELS[top.panel];
      return <Panel key={key + top.panel} onClose={pop} param={top.param} />;
    }
  }
}
