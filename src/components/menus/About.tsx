import { Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { CONTENT_CHANNEL } from '@/services/content-validation/contentGate';

export function About({ onClose }: PanelProps) {
  return (
    <Modal title="About this game" onClose={onClose} wide>
      <p>
        PROJECT HOPE is a small world for people affected by cancer: a place to explore when you have energy,
        rest when you are tired, learn when you are curious, and express yourself when you want to.
        Nothing here is required. You can skip anything, and nothing is taken away if you do.
      </p>

      <h3>What it is not</h3>
      <ul>
        <li><strong>Not medical advice.</strong> The library gives general information. It cannot tell you about your own health, and it never replaces your treating team.</li>
        <li><strong>Not a medical device, a treatment or therapy.</strong> The activities are for enjoyment and gentle practice. No claim is made that they improve memory, mood or health, and none has been tested for that.</li>
        <li><strong>Not a test.</strong> The game keeps no score about you and makes no judgement of how you play or feel.</li>
      </ul>

      <h3>The educational content</h3>
      {CONTENT_CHANNEL === 'preview' ? (
        <p className="note">
          This is a preview build. The lessons in the Knowledge Library are <strong>sample material that has not yet been
          reviewed by a qualified oncology professional</strong>. They are labelled as such wherever they appear.
        </p>
      ) : (
        <p>Only lessons approved by a qualified clinical reviewer are shown in this version. Each lesson shows its reviewer’s role and review dates.</p>
      )}

      <h3>Art and sound</h3>
      <p>
        All pictures in the game are original pixel art drawn by the game’s own code, and all sound is generated
        on your device. No third-party artwork, music, fonts or libraries of assets are included.
      </p>

      <h3>Built with</h3>
      <p className="small muted">
        Phaser 3, React, Zustand, Dexie and Zod (all open source). The game has no advertising, no analytics and no accounts.
        Version 0.1.
      </p>
    </Modal>
  );
}
