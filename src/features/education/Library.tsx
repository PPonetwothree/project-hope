import { useEffect, useMemo, useState } from 'react';
import { Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { Tabs } from '@/components/forms/Controls';
import { lessonsForModule, visibleDiagrams, visibleGlossary, visibleLessons } from '@/data/educational-content';
import { checkFlagQuests } from '@/game/systems/QuestSystem';
import { CONTENT_CHANNEL, SAMPLE_LABEL, isSample } from '@/services/content-validation/contentGate';
import { MEDICAL_REMINDER } from '@/services/privacy/safeguarding';
import { useGameStore } from '@/state/gameStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';
import { MODULE_IDS, MODULE_TITLES, type Diagram, type Lesson, type ModuleId, type ReviewMeta } from '@/types/content';

type Tab = 'shelves' | 'glossary' | 'diagrams' | 'about';
type Level = 'short' | 'detailed' | 'advanced';

const AUDIENCE: Record<string, string> = { children: 'children', adolescents: 'young people', adults: 'adults' };

/** Shows exactly where a piece of content stands with clinical review. */
function ReviewBadge({ meta }: { meta: ReviewMeta }) {
  if (isSample(meta)) return <span className="badge">{SAMPLE_LABEL}</span>;
  return (
    <span className="badge ok">
      Reviewed by: {meta.reviewerRole} · approved {meta.approvalDate}{meta.nextReviewDate ? ` · next review ${meta.nextReviewDate}` : ''}
    </span>
  );
}

function LessonView({ lesson, onBack }: { lesson: Lesson; onBack: () => void }) {
  const simple = useSettingsStore((s) => s.simpleLanguage);
  const [level, setLevel] = useState<Level>('short');
  const [answer, setAnswer] = useState<number | null>(null);

  useEffect(() => {
    useGameStore.getState().setFlag('read_lesson', true);
    checkFlagQuests();
  }, [lesson.id]);

  const text = level === 'short' ? lesson.shortExplanation : level === 'detailed' ? lesson.detailedExplanation : lesson.advancedExplanation;

  return (
    <article>
      <button type="button" className="btn btn-quiet" onClick={onBack}>← Back to the shelf</button>
      <h3 style={{ fontSize: '1.3rem', marginTop: '0.5rem' }}>{lesson.title}</h3>
      <p><ReviewBadge meta={lesson} /></p>
      <p className="small muted">
        Written for {lesson.audience.map((a) => AUDIENCE[a]).join(', ')}. Aim: {lesson.learningObjective}
      </p>

      <Tabs
        label="How much detail" value={level} onChange={setLevel}
        tabs={[{ id: 'short', label: 'The short version' }, { id: 'detailed', label: 'A bit more' }, ...(simple ? [] : [{ id: 'advanced' as Level, label: 'In more detail' }])]}
      />
      <p style={{ fontSize: '1.1rem' }}>{text}</p>
      {simple && level !== 'advanced' && (
        <button type="button" className="btn btn-quiet small" onClick={() => setLevel('advanced')}>Show the most detailed version</button>
      )}
      {level === 'advanced' && simple && <p className="small muted">This is the most detailed version.</p>}

      <section className="card" style={{ marginTop: '1rem' }} aria-label="Quick check">
        <h3>A quick check — only if you feel like it</h3>
        <p>{lesson.check.question}</p>
        <div className="stack">
          {lesson.check.options.map((o, i) => (
            <button key={o} type="button" className={`btn btn-left${answer === i ? ' is-on' : ''}`} aria-pressed={answer === i} onClick={() => setAnswer(i)}>{o}</button>
          ))}
        </div>
        {answer !== null && (
          <p role="status" style={{ marginTop: '0.7rem', marginBottom: 0 }}>
            {answer === lesson.check.answer ? 'Yes, that is how it is usually explained. ' : 'Thanks for having a go — here is how it is usually explained. '}
            {lesson.check.explanation}
          </p>
        )}
      </section>

      <section style={{ marginTop: '1rem' }} aria-label="Sources">
        <h3>Where this comes from</h3>
        <ul className="source-list">
          {lesson.sources.map((s) => (
            <li key={s.organisation + s.title}>
              {s.organisation}, “{s.title}”{s.url && <> — <span className="url">{s.url}</span></>}
              {!s.verifiedByReviewer && <span className="muted"> (not yet checked by a reviewer)</span>}
            </li>
          ))}
        </ul>
        <p className="small muted">Version {lesson.version}. Sources are listed as text; the game does not open websites.</p>
      </section>
      <p className="note small">{MEDICAL_REMINDER}</p>
    </article>
  );
}

function DiagramView({ diagram }: { diagram: Diagram }) {
  const [part, setPart] = useState(diagram.parts[0].id);
  const current = diagram.parts.find((p) => p.id === part) ?? diagram.parts[0];
  return (
    <section className="card" aria-label={diagram.title}>
      <h3>{diagram.title}</h3>
      <p><ReviewBadge meta={diagram} /></p>
      <p>{diagram.intro}</p>
      <svg className="diagram" viewBox="0 0 100 60" aria-hidden="true">
        {diagram.parts.map((p) => {
          const on = p.id === part;
          const common = { className: `part${on ? ' is-on' : ''}`, fill: p.color, onClick: () => setPart(p.id) };
          return (
            <g key={p.id}>
              {p.shape === 'box'
                ? <rect {...common} x={p.x} y={p.y} width={p.w} height={p.h} rx={2} />
                : <ellipse {...common} cx={p.x + p.w / 2} cy={p.y + p.h / 2} rx={p.w / 2} ry={p.h / 2} strokeDasharray={p.shape === 'blob' ? '2 1' : undefined} />}
              <text x={p.x + p.w / 2} y={p.y + p.h / 2 + 1} textAnchor="middle">{p.label}</text>
            </g>
          );
        })}
      </svg>
      <div className="row" role="group" aria-label="Parts of the picture">
        {diagram.parts.map((p) => (
          <button key={p.id} type="button" className={`btn${p.id === part ? ' is-on' : ''}`} aria-pressed={p.id === part} onClick={() => setPart(p.id)}>{p.label}</button>
        ))}
      </div>
      <p role="status" style={{ marginTop: '0.7rem', marginBottom: 0 }}><strong>{current.label}.</strong> {current.detail}</p>
    </section>
  );
}

/** THE KNOWLEDGE LIBRARY catalogue. Everything shown here has passed the clinical content gate. */
export function Library({ onClose, param }: PanelProps) {
  const simple = useSettingsStore((s) => s.simpleLanguage);
  const push = useUiStore((s) => s.push);
  const startModule = param?.startsWith('module:') ? (param.slice(7) as ModuleId) : null;
  const [tab, setTab] = useState<Tab>(param === 'glossary' ? 'glossary' : param === 'diagrams' ? 'diagrams' : 'shelves');
  const [module, setModule] = useState<ModuleId | null>(startModule);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [query, setQuery] = useState('');

  const all = useMemo(() => visibleLessons(), []);
  const glossary = useMemo(() => visibleGlossary(), []);
  const diagrams = useMemo(() => visibleDiagrams(), []);
  const terms = glossary.filter((g) => g.term.toLowerCase().includes(query.trim().toLowerCase()));
  const awaiting = (
    <div className="card">
      <h3>These shelves are waiting for their books</h3>
      <p style={{ marginBottom: 0 }}>
        Lessons appear here only after a qualified clinical reviewer has approved them. None have been approved for this
        version yet. For information about cancer in the meantime, your care team is the best source.
      </p>
    </div>
  );

  return (
    <Modal title="The Knowledge Library" onClose={onClose} wide>
      {CONTENT_CHANNEL === 'preview' && (
        <p className="note small">
          <strong>Sample material.</strong> Nothing in this library has been reviewed by a clinician yet. It is general
          information, not advice about your own health.
        </p>
      )}
      <Tabs
        label="Library sections" value={tab}
        onChange={(t) => { setTab(t); setLesson(null); }}
        tabs={[{ id: 'shelves', label: 'Shelves' }, { id: 'glossary', label: 'Words explained' }, { id: 'diagrams', label: 'Picture guides' }, { id: 'about', label: 'About this content' }]}
      />

      {tab === 'shelves' && lesson && <LessonView lesson={lesson} onBack={() => setLesson(null)} />}

      {tab === 'shelves' && !lesson && module && (
        <div>
          <button type="button" className="btn btn-quiet" onClick={() => setModule(null)}>← All shelves</button>
          <h3 style={{ fontSize: '1.3rem', marginTop: '0.5rem' }}>{MODULE_TITLES[module].title}</h3>
          <p className="muted">{MODULE_TITLES[module].blurb}</p>
          {lessonsForModule(module).length === 0 ? awaiting : (
            <div className="stack">
              {lessonsForModule(module).map((l) => (
                <button key={l.id} type="button" className="btn btn-left btn-wide" onClick={() => setLesson(l)}>
                  <span className="grow"><strong>{l.title}</strong><br /><span className="small muted">{l.learningObjective}</span></span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'shelves' && !lesson && !module && (
        all.length === 0 ? awaiting : (
          <div className="stack">
            <p>Pick any shelf. Every card comes in a short version, a fuller one and a detailed one — read whichever suits today.</p>
            {MODULE_IDS.map((m) => (
              <button key={m} type="button" className="btn btn-left btn-wide" onClick={() => setModule(m)}>
                <span className="grow">
                  <strong>{MODULE_TITLES[m].title}</strong><br />
                  <span className="small muted">{MODULE_TITLES[m].blurb} · {lessonsForModule(m).length} cards</span>
                </span>
              </button>
            ))}
            <button type="button" className="btn btn-left btn-wide" onClick={() => push({ type: 'activity', activityId: 'knowledge_cards' })}>
              <span className="grow"><strong>Myth or fact?</strong><br /><span className="small muted">A card game with no score</span></span>
            </button>
          </div>
        )
      )}

      {tab === 'glossary' && (
        glossary.length === 0 ? awaiting : (
          <div>
            <div className="field">
              <label htmlFor="glossary-search">Find a word</label>
              <input id="glossary-search" type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Start typing…" />
            </div>
            <p className="small muted" role="status">{terms.length} {terms.length === 1 ? 'word' : 'words'}</p>
            <dl>
              {terms.map((g) => (
                <div key={g.id} className="card">
                  <dt style={{ fontWeight: 700 }}>{g.term}</dt>
                  <dd style={{ margin: '0.2rem 0 0' }}>
                    {simple ? g.simple : g.definition}
                    {simple && <details className="small"><summary style={{ cursor: 'pointer' }}>More detail</summary>{g.definition}</details>}
                  </dd>
                </div>
              ))}
            </dl>
            {CONTENT_CHANNEL === 'preview' && <p><span className="badge">{SAMPLE_LABEL}</span></p>}
          </div>
        )
      )}

      {tab === 'diagrams' && (diagrams.length === 0 ? awaiting : diagrams.map((d) => <DiagramView key={d.id} diagram={d} />))}

      {tab === 'about' && (
        <div>
          <h3>How content gets onto these shelves</h3>
          <ol>
            <li><strong>Draft</strong> — being written. Never shown in the game.</li>
            <li><strong>Awaiting clinical review</strong> — written, but not yet checked. Shown only in preview versions, always with a “sample material” label.</li>
            <li><strong>Approved for publication</strong> — checked by a qualified oncology professional, with their role, the approval date and the next review date recorded.</li>
          </ol>
          <p>
            This is a <strong>{CONTENT_CHANNEL === 'preview' ? 'preview' : 'production'}</strong> version.{' '}
            {CONTENT_CHANNEL === 'preview'
              ? 'It shows sample material so the library can be tried out. A production version shows approved content only.'
              : 'It shows approved content only.'}
          </p>
          <h3>What the library is for</h3>
          <p>
            It explains general ideas and common words. It does not know anything about you, and it cannot say what any of
            this means for you: that is what your care team is for. It never suggests starting, stopping or changing a treatment.
          </p>
          <p className="note small">{MEDICAL_REMINDER}</p>
        </div>
      )}
    </Modal>
  );
}
