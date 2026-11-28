import { useEffect, useState } from 'react';
import { Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { MEDICAL_REMINDER } from '@/services/privacy/safeguarding';
import { SupportResourcesSchema, type SupportResources } from '@/types/journal';

const EMPTY: SupportResources = { region: null, emergencyGuidance: null, resources: [] };

/**
 * Safeguarding information. Local contacts come from public/config/support-resources.json, which
 * the deploying organisation fills in and verifies. The game never invents helpline details.
 */
export function Support({ onClose }: PanelProps) {
  const [config, setConfig] = useState<SupportResources>(EMPTY);

  useEffect(() => {
    let live = true;
    fetch('./config/support-resources.json')
      .then((r) => (r.ok ? r.json() : EMPTY))
      .then((json) => {
        const parsed = SupportResourcesSchema.safeParse(json);
        if (live && parsed.success) setConfig(parsed.data);
      })
      .catch(() => undefined);
    return () => { live = false; };
  }, []);

  return (
    <Modal title="Support and safety" onClose={onClose} wide>
      <div className="note rose">
        <p><strong>This game cannot see what you write, does not watch over you, and cannot call for help.</strong> It is a game. The people below can help.</p>
      </div>

      <h3 style={{ marginTop: '1rem' }}>If you are in immediate danger, or might harm yourself</h3>
      <ul>
        <li>Contact your local emergency services now.</li>
        <li>If you can, tell someone near you — you do not have to explain everything, only that you need them.</li>
      </ul>
      {config.emergencyGuidance && <p className="card">{config.emergencyGuidance}</p>}

      <h3>If you feel overwhelmed, very low, or frightened</h3>
      <ul>
        <li>Talk to someone you trust: a friend, a relative, a neighbour, a faith or community leader.</li>
        <li>Tell your cancer care team. Distress is something they expect and can help with, or they can refer you to someone who can. You are not wasting their time.</li>
        <li>Many hospitals and cancer organisations have psychologists, counsellors, social workers or peer supporters. It is fair to ask what is available to you.</li>
      </ul>

      <h3>If you have a medical question or a new symptom</h3>
      <p>{MEDICAL_REMINDER}</p>

      <h3>Local support contacts</h3>
      {config.resources.length === 0 ? (
        <div className="card">
          <p>No local contacts have been added to this copy of the game.</p>
          <p className="small muted" style={{ marginBottom: 0 }}>
            The hospital, clinic or organisation that gave you this game can add verified local contacts here.
            Until then, your care team is the best place to ask who to call, including outside normal hours.
          </p>
        </div>
      ) : (
        <>
          {config.region && <p className="muted">For: {config.region}</p>}
          {config.resources.map((r) => (
            <div key={r.name} className="card">
              <strong>{r.name}</strong>
              <p style={{ marginBottom: '0.3rem' }}>{r.description}</p>
              <p style={{ marginBottom: '0.3rem' }}><strong>{r.contact}</strong>{r.hours ? ` · ${r.hours}` : ''}</p>
              <p className="small muted" style={{ marginBottom: 0 }}>Checked by {r.verifiedBy} on {r.verifiedOn}</p>
            </div>
          ))}
        </>
      )}

      <h3 style={{ marginTop: '1rem' }}>For children and young people</h3>
      <p>If something in this game, or anything else, is worrying you, tell a grown-up you trust — a parent or carer, a nurse, a play specialist or a teacher. You will not be in trouble for saying how you feel.</p>
    </Modal>
  );
}
