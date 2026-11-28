import type { Diagram, GlossaryTerm, MythFact, ReviewMeta } from '@/types/content';

/** SAMPLE MATERIAL — NOT CLINICALLY REVIEWED. See the note at the top of lessons.ts. */
const AWAITING: ReviewMeta = {
  reviewStatus: 'awaiting_clinical_review',
  reviewerRole: null,
  approvalDate: null,
  evidenceDate: null,
  nextReviewDate: null,
  version: 1,
};

const term = (id: string, t: string, definition: string, simple: string): GlossaryTerm => ({
  ...AWAITING, id: `glossary_${id}`, term: t, definition, simple,
});

export const GLOSSARY: GlossaryTerm[] = [
  term('adjuvant', 'Adjuvant treatment', 'Treatment given after a main treatment, such as surgery, to lower the chance of cancer coming back.', 'Extra treatment given after the main one.'),
  term('benign', 'Benign', 'Not cancer. A benign lump does not spread to other parts of the body.', 'Not cancer.'),
  term('biomarker', 'Biomarker', 'A feature of cancer cells, such as a protein or gene change, that can be measured and may help guide treatment for some cancers.', 'Something tests can find in cancer cells that helps doctors plan.'),
  term('biopsy', 'Biopsy', 'Taking a small sample of tissue so it can be examined under a microscope.', 'Taking a tiny piece to look at closely.'),
  term('chemotherapy', 'Chemotherapy', 'Treatment with medicines that kill cells which divide quickly, including cancer cells.', 'Medicine that attacks fast-growing cells.'),
  term('cycle', 'Cycle', 'A period of treatment followed by a period of rest. Treatments are often given as a series of cycles.', 'A round of treatment, then a break.'),
  term('fatigue', 'Fatigue', 'Tiredness that does not always improve with rest. Common with cancer and its treatment.', 'Being very tired, even after resting.'),
  term('grade', 'Grade', 'A description of how cancer cells look under a microscope compared with normal cells.', 'How the cells look under a microscope.'),
  term('histology', 'Histology', 'The study of tissue under a microscope.', 'Looking at body tissue very closely.'),
  term('hormone', 'Hormone therapy', 'Treatment that blocks or lowers hormones which some cancers use to grow.', 'Medicine that blocks signals some cancers need.'),
  term('immunotherapy', 'Immunotherapy', 'Treatment that helps the immune system recognise and attack cancer cells.', 'Medicine that helps the body’s defences.'),
  term('lymph', 'Lymph nodes', 'Small bean-shaped parts of the immune system found throughout the body. Doctors often check whether cancer has reached them.', 'Small parts of the body’s defence system.'),
  term('malignant', 'Malignant', 'Cancerous. Malignant cells can grow into nearby tissue and may spread.', 'Cancer.'),
  term('mdt', 'Multidisciplinary team (MDT)', 'A group of different specialists who plan a person’s care together.', 'The group of experts who plan your care.'),
  term('metastasis', 'Metastasis', 'Cancer that has spread from where it started to another part of the body.', 'When cancer has moved to another place in the body.'),
  term('oncologist', 'Oncologist', 'A doctor who specialises in treating cancer.', 'A cancer doctor.'),
  term('palliative', 'Palliative care', 'Care that focuses on comfort, symptom relief and quality of life. It can be given at any stage and alongside other treatment.', 'Care that helps you feel as well as possible.'),
  term('pathology', 'Pathology', 'The branch of medicine that examines tissue and other samples to find out what is happening in the body.', 'Testing samples in a lab.'),
  term('prognosis', 'Prognosis', 'A doctor’s view of how an illness is likely to go. It is based on what has happened to groups of people and cannot say exactly what will happen to one person. It is a question for your own team.', 'What doctors think may happen. Only your own doctor can talk about yours.'),
  term('radiotherapy', 'Radiotherapy', 'Treatment that uses carefully aimed radiation to damage cancer cells in one area.', 'Treatment with special rays aimed at one spot.'),
  term('remission', 'Remission', 'When signs of cancer have reduced or can no longer be found. Your team can explain what it means in your case.', 'When the cancer has shrunk or cannot be found.'),
  term('side_effect', 'Side effect', 'An unwanted effect of a treatment. Side effects differ between treatments and between people.', 'Something unwanted that a treatment can cause.'),
  term('stage', 'Stage', 'A description of how big a cancer is and whether it has spread.', 'How big the cancer is and where it is.'),
  term('supportive', 'Supportive care', 'Help with symptoms, side effects, emotions and practical matters — care for the whole person.', 'Help with feeling unwell, worries and everyday things.'),
  term('surgery', 'Surgery', 'An operation. In cancer care, often to remove a tumour or to take a sample.', 'An operation.'),
  term('survivorship', 'Survivorship', 'Living with and beyond cancer. Not everyone likes the word; you can use your own.', 'Life with and after cancer.'),
  term('targeted', 'Targeted therapy', 'Medicines that act on particular features of some cancer cells.', 'Medicine aimed at one special thing about the cancer.'),
  term('tumour', 'Tumour', 'A lump formed by cells that have built up. A tumour may be benign (not cancer) or malignant (cancer).', 'A lump of cells. Some are cancer, some are not.'),
];

const card = (n: number, statement: string, isFact: boolean, explanation: string): MythFact => ({
  ...AWAITING, id: `myth_${String(n).padStart(3, '0')}`, statement, isFact, explanation,
});

export const MYTH_FACTS: MythFact[] = [
  card(1, 'You can catch cancer from someone who has it.', false, 'Cancer is not contagious. Being near, hugging or sharing a meal with someone who has cancer is safe.'),
  card(2, 'Cancer is one single disease.', false, '“Cancer” covers more than a hundred different illnesses that can behave, and be treated, very differently.'),
  card(3, 'A positive attitude can cure cancer.', false, 'There is no good evidence that attitude cures cancer or that sadness makes it worse. Nobody causes or worsens their cancer by having hard days. Feeling supported can help people cope — and that matters for its own sake.'),
  card(4, 'Palliative care can be given alongside other treatments.', true, 'Palliative care focuses on comfort and quality of life. It can be given at any stage of a serious illness, together with other treatment.'),
  card(5, 'It is fine to ask a doctor or nurse to explain something again.', true, 'Care teams expect questions. Asking again, or asking for simpler words, is a normal part of an appointment.'),
  card(6, 'Everyone with the same kind of cancer has the same treatment.', false, 'Treatment depends on the exact type, the stage, test results and the person. Two people’s plans can differ for good reasons.'),
  card(7, 'A biopsy is often needed to know for certain whether something is cancer.', true, 'Scans show where something is and how big it is. Looking at a sample under a microscope is often what confirms what it is.'),
  card(8, 'Being very tired during treatment means a person is being lazy.', false, 'Cancer-related fatigue is one of the most common effects of cancer and its treatment. It is not laziness or weakness, and it is worth telling the care team about.'),
  card(9, 'People get cancer because of something they did wrong.', false, 'Cancer has many causes, and often no single cause can be found for an individual. Blame — of yourself or anyone else — is neither accurate nor helpful.'),
  card(10, 'New or worrying symptoms should be reported to the care team.', true, 'Teams want to know. They usually explain what to look out for and who to call. If something feels urgent, seek medical help straight away.'),
];

export const DIAGRAMS: Diagram[] = [
  {
    ...AWAITING,
    id: 'diagram_cells',
    title: 'A normal cell and a cancer cell',
    intro: 'Choose a part of the picture to read about it.',
    parts: [
      { id: 'normal', label: 'A normal cell', detail: 'Grows and divides only when the body needs new cells, and stops when told to. Old or damaged cells are cleared away.', x: 8, y: 14, w: 22, h: 22, shape: 'round', color: '#f2a9bb' },
      { id: 'signals', label: 'Signals', detail: 'Cells send each other messages such as “grow” and “stop”. Healthy cells follow them.', x: 36, y: 6, w: 28, h: 12, shape: 'box', color: '#f1d06f' },
      { id: 'cancer', label: 'A cancer cell', detail: 'Keeps dividing when it should not, and can ignore the “stop” signals. It may look different from the cells around it.', x: 68, y: 12, w: 24, h: 24, shape: 'blob', color: '#b9a3d6' },
      { id: 'tumour', label: 'A tumour', detail: 'When out-of-control cells build up they can form a lump called a tumour. Not every tumour is cancer — some are benign.', x: 36, y: 34, w: 28, h: 20, shape: 'blob', color: '#9d8aba' },
    ],
  },
  {
    ...AWAITING,
    id: 'diagram_team',
    title: 'The team around you',
    intro: 'Cancer care is planned by people with different skills. Choose a role to read about it.',
    parts: [
      { id: 'you', label: 'You', detail: 'You are at the centre. Your questions, wishes and circumstances are part of every decision.', x: 40, y: 22, w: 20, h: 16, shape: 'round', color: '#f1d06f' },
      { id: 'oncologist', label: 'Oncologist', detail: 'A doctor who specialises in treating cancer, for example with medicines or radiotherapy.', x: 6, y: 4, w: 26, h: 12, shape: 'box', color: '#8fb4e0' },
      { id: 'surgeon', label: 'Surgeon', detail: 'A doctor who carries out operations, including biopsies and removing tumours.', x: 68, y: 4, w: 26, h: 12, shape: 'box', color: '#8fb4e0' },
      { id: 'nurse', label: 'Specialist nurse', detail: 'Often your main point of contact: explains things, answers questions and links you with the rest of the team.', x: 37, y: 2, w: 26, h: 12, shape: 'box', color: '#f2a9bb' },
      { id: 'lab', label: 'Pathologist and radiologist', detail: 'The pathologist examines samples in the laboratory; the radiologist reads scans. You may never meet them, but their reports guide the plan.', x: 4, y: 42, w: 32, h: 14, shape: 'box', color: '#b9a3d6' },
      { id: 'support', label: 'Supportive care team', detail: 'Dietitians, physiotherapists, psychologists, social workers, palliative care specialists and others who help with how you are living day to day.', x: 64, y: 42, w: 32, h: 14, shape: 'box', color: '#a8d390' },
    ],
  },
];
