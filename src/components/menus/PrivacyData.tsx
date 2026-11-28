import { useState } from 'react';
import { ConfirmDialog, Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { buildFullExport, downloadText, journalToText } from '@/services/export/exportService';
import { deleteAllLocalData } from '@/services/privacy/dataDeletion';
import { toSave, useGameStore } from '@/state/gameStore';
import { useJournalStore } from '@/state/journalStore';
import { useNotebookStore } from '@/state/notebookStore';
import { applySettingsToDocument, settingsSnapshot, useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';

const today = () => new Date().toISOString().slice(0, 10);

export function PrivacyData({ onClose }: PanelProps) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const entries = useJournalStore((s) => s.entries);
  const toast = useUiStore((s) => s.toast);

  const exportAll = () => {
    const game = useGameStore.getState();
    const data = buildFullExport({
      save: game.started ? toSave(game) : null,
      journal: useJournalStore.getState().entries,
      notebook: useNotebookStore.getState().notebook,
      settings: settingsSnapshot(),
    });
    downloadText(`project-hope-my-data-${today()}.json`, JSON.stringify(data, null, 2), 'application/json');
    toast('Your data file has been saved to this device.');
  };

  const exportJournal = () => {
    downloadText(`project-hope-journal-${today()}.txt`, journalToText(entries));
    toast('Your journal has been saved to this device as a text file.');
  };

  const deleteEverything = async () => {
    setBusy(true);
    try {
      await deleteAllLocalData();
    } finally {
      useGameStore.getState().reset();
      useJournalStore.getState().clearMemory();
      useNotebookStore.getState().clearMemory();
      useSettingsStore.getState().resetToDefaults();
      applySettingsToDocument(settingsSnapshot());
      setBusy(false);
      setConfirming(false);
      const ui = useUiStore.getState();
      ui.setScreen('menu');
      ui.toast('Everything has been deleted from this device.');
    }
  };

  return (
    <Modal title="Privacy and my data" onClose={onClose} wide>
      <h3>The short version</h3>
      <ul>
        <li><strong>Everything stays on this device.</strong> The game has no accounts, no cloud, no analytics, no advertising and no trackers. After it has loaded, it does not contact the internet at all.</li>
        <li><strong>Nobody reads what you write.</strong> Journal entries are not analysed, scored or sent anywhere — not by people and not by software.</li>
        <li><strong>It is not locked or encrypted.</strong> Anyone who can open this browser on this device may be able to open the game and read what is saved here. If you share this device, see “Privacy on this device” in Settings.</li>
        <li><strong>You are in control.</strong> You can save a copy of everything, and you can delete everything, at any time, below.</li>
      </ul>

      <h3>What is stored</h3>
      <ul>
        <li>Your character’s nickname and look, where you are in the world, your quest log, keepsakes and garden.</li>
        <li>Anything you choose to write in the Quiet Corner or My Care Notebook.</li>
        <li>Your settings.</li>
      </ul>
      <p>The game never asks for your real name, contact details, location, hospital, diagnosis or treatment. Please do not feel you need to enter them anywhere.</p>

      <h3>For parents and carers</h3>
      <p>There is no chat, no messaging, no public profiles, no leaderboards and no links to social networks. A child can play without entering any personal information.</p>

      <h3 style={{ marginTop: '1.2rem' }}>Keep a copy</h3>
      <div className="row">
        <button type="button" className="btn" onClick={exportAll}>Download all my data</button>
        <button type="button" className="btn" onClick={exportJournal}>Download my journal as text</button>
      </div>
      <p className="small muted" style={{ marginTop: '0.5rem' }}>
        The files are saved to this device’s downloads folder. They are not encrypted, so keep them somewhere you trust.
      </p>

      <h3 style={{ marginTop: '1.2rem' }}>Delete</h3>
      <p>This removes your world, journal, notebook and settings from this device. It cannot be undone.</p>
      <button type="button" className="btn" onClick={() => setConfirming(true)}>Delete all my data…</button>

      {confirming && (
        <ConfirmDialog
          title="Delete everything on this device?"
          confirmLabel={busy ? 'Deleting…' : 'Yes, delete everything'}
          cancelLabel="No, keep it"
          onCancel={() => setConfirming(false)}
          onConfirm={() => { if (!busy) void deleteEverything(); }}
        >
          <p>This will permanently remove:</p>
          <ul>
            <li>your character, garden, keepsakes and quest log;</li>
            <li>all {entries.length} journal {entries.length === 1 ? 'entry' : 'entries'} and paintings;</li>
            <li>My Care Notebook;</li>
            <li>your settings.</li>
          </ul>
          <p><strong>It cannot be undone.</strong> If you would like a copy first, choose “No, keep it” and use the download buttons.</p>
        </ConfirmDialog>
      )}
    </Modal>
  );
}
