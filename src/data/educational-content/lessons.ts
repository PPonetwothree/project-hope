import type { Lesson, ReviewMeta, Source } from '@/types/content';

/**
 * SAMPLE EDUCATIONAL MATERIAL — NOT CLINICALLY REVIEWED.
 *
 * Every lesson below was drafted by the development team from widely available patient information
 * and has NOT been checked by a qualified oncology professional. Each carries the status
 * `awaiting_clinical_review`, which means:
 *   - it is shown only in preview builds, always labelled as sample material;
 *   - it is hidden entirely in production-content builds (see services/content-validation).
 *
 * To approve a lesson, a reviewer changes its review fields as described in docs/CLINICAL_REVIEW.md.
 * Do not change `reviewStatus` to 'approved' on a reviewer's behalf.
 */
const AWAITING: ReviewMeta = {
  reviewStatus: 'awaiting_clinical_review',
  reviewerRole: null,
  approvalDate: null,
  evidenceDate: null,
  nextReviewDate: null,
  version: 1,
};

const NCI = (title: string, url: string | null): Source => ({
  organisation: 'National Cancer Institute (US)', title, url, verifiedByReviewer: false,
});
const WHO = (title: string, url: string | null): Source => ({
  organisation: 'World Health Organization', title, url, verifiedByReviewer: false,
});
const CRUK = (title: string): Source => ({
  organisation: 'Cancer Research UK', title, url: null, verifiedByReviewer: false,
});
const MACMILLAN = (title: string): Source => ({
  organisation: 'Macmillan Cancer Support', title, url: null, verifiedByReviewer: false,
});

export const LESSONS: Lesson[] = [
  {
    ...AWAITING,
    id: 'education_001', module: 'A', topic: 'understanding_cancer', title: 'What is cancer?',
    learningObjective: 'Describe cancer as cells growing in a way the body cannot control.',
    audience: ['children', 'adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      'Our bodies are made of tiny building blocks called cells. Normally, cells grow, do their job and are replaced in an orderly way. Cancer is when some cells start growing in a way the body cannot control.',
    detailedExplanation:
      'Cells normally divide only when the body needs new ones, and old or damaged cells die. In cancer, changes in a cell’s instructions (its genes) mean it keeps dividing when it should not. These cells can build up into a lump called a tumour or, in blood cancers, crowd out healthy blood cells. Not every lump is cancer: some are benign, which means they do not spread.',
    advancedExplanation:
      'Cancer cells differ from normal cells in several ways. They can ignore the signals that tell cells to stop dividing or to die, they can grow into nearby tissue, and they can sometimes travel through the blood or lymphatic system to other parts of the body (this is called metastasis). The gene changes behind this build up over time and have many causes. Often no single cause can be identified for an individual person.',
    check: {
      question: 'Which sentence best describes cancer?',
      options: ['Cells growing in a way the body cannot control', 'An infection you can catch from someone', 'Something caused by a person’s thoughts'],
      answer: 0,
      explanation: 'Cancer starts when cells grow out of control. It is not an infection, it cannot be caught from another person, and it is not caused by thoughts or feelings.',
    },
    sources: [
      NCI('What Is Cancer?', 'https://www.cancer.gov/about-cancer/understanding/what-is-cancer'),
      WHO('Cancer (fact sheet)', 'https://www.who.int/news-room/fact-sheets/detail/cancer'),
    ],
  },
  {
    ...AWAITING,
    id: 'education_002', module: 'A', topic: 'understanding_cancer', title: 'Why cancer is not one disease',
    learningObjective: 'Recognise that “cancer” covers many different illnesses.',
    audience: ['adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      '“Cancer” is a name for many different illnesses. They are usually named after the place they start, such as breast cancer or lung cancer, and they can behave very differently from one another.',
    detailedExplanation:
      'There are more than a hundred types of cancer. Two people whose cancers start in the same part of the body can still have different types, which may grow at different speeds and respond to different treatments. This is why one person’s experience — or something read online — may not match another’s.',
    advancedExplanation:
      'Cancers are grouped by the kind of cell they start from: carcinomas begin in cells that line or cover organs, sarcomas in bone or soft tissue, and leukaemias and lymphomas in blood and immune cells. Increasingly they are also described by features found in laboratory tests. These details help a care team decide which options to offer. Only a person’s own team can say what applies to them.',
    check: {
      question: 'Two people both have cancer. Will their treatment be the same?',
      options: ['Not necessarily — it depends on many things', 'Yes, always', 'Only if they are the same age'],
      answer: 0,
      explanation: 'Treatment depends on the type of cancer, where it is, test results and the person themselves. That is why comparing notes with someone else can be confusing.',
    },
    sources: [
      NCI('What Is Cancer?', 'https://www.cancer.gov/about-cancer/understanding/what-is-cancer'),
      CRUK('Types of cancer'),
    ],
  },
  {
    ...AWAITING,
    id: 'education_003', module: 'B', topic: 'understanding_diagnosis', title: 'Biopsy and pathology',
    learningObjective: 'Explain what a biopsy is and what happens to the sample.',
    audience: ['adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      'A biopsy is when a small sample of tissue is taken so it can be looked at under a microscope. It is often how doctors find out for certain whether something is cancer.',
    detailedExplanation:
      'The sample goes to a laboratory, where a specialist doctor called a pathologist examines it. Looking at tissue under a microscope is called histology. The pathologist writes a report describing the cells. Results can take days, sometimes longer. Waiting is hard, and it is fine to ask when and how you will hear.',
    advancedExplanation:
      'A pathology report may describe the type of cell, the grade, and whether the edges of a removed sample are clear of cancer cells. Further tests on the same sample can look for biomarkers — features of the cancer cells such as particular proteins or gene changes — which, for some cancers, help guide the choice of treatment. This is sometimes called molecular testing.',
    check: {
      question: 'What does a pathologist do?',
      options: ['Examines tissue samples in a laboratory', 'Operates the scanner', 'Books appointments'],
      answer: 0,
      explanation: 'A pathologist is a doctor who studies samples of tissue and writes a report for the rest of the team.',
    },
    sources: [NCI('How Cancer Is Diagnosed', 'https://www.cancer.gov/about-cancer/diagnosis-staging/diagnosis')],
  },
  {
    ...AWAITING,
    id: 'education_004', module: 'B', topic: 'understanding_diagnosis', title: 'Scans and imaging',
    learningObjective: 'Name common kinds of imaging and what they are for.',
    audience: ['children', 'adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      'Imaging means taking pictures of the inside of the body. X-rays, CT, MRI, ultrasound and PET scans are all kinds of imaging.',
    detailedExplanation:
      'Different scans work in different ways. Ultrasound uses sound waves. X-rays and CT scans use X-rays. MRI uses magnets and radio waves. PET uses a small amount of radioactive tracer. Scans help show where something is and how big it is. A scan on its own often cannot say for certain what something is — one reason a biopsy may be needed.',
    advancedExplanation:
      'Scans are also used during and after treatment to see how things are changing. Each kind has its own preparation, which the team doing the scan will explain. If something about a scan worries you — enclosed spaces, needles, lying still — it helps to say so beforehand. Teams are used to this and can often make it easier.',
    check: {
      question: 'Can a scan on its own always tell what a lump is?',
      options: ['Not always — other tests may be needed', 'Yes, every time'],
      answer: 0,
      explanation: 'Scans show where something is and how big it is. A biopsy is often needed to know for certain what it is.',
    },
    sources: [NCI('How Cancer Is Diagnosed', 'https://www.cancer.gov/about-cancer/diagnosis-staging/diagnosis')],
  },
  {
    ...AWAITING,
    id: 'education_005', module: 'B', topic: 'understanding_diagnosis', title: 'Grade and stage',
    learningObjective: 'Tell the difference between grade and stage.',
    audience: ['adolescents', 'adults'], difficulty: 'intermediate',
    shortExplanation:
      'Grade and stage are two different things. Grade describes how the cancer cells look. Stage describes how big the cancer is and whether it has spread.',
    detailedExplanation:
      'Grade: under the microscope, low-grade cells look more like normal cells and often grow more slowly; high-grade cells look less like normal cells. Stage: doctors use test results to describe the size of a cancer and whether it is in one place, has reached nearby lymph nodes, or has spread to other parts of the body. Many cancers are staged with numbers from 1 to 4.',
    advancedExplanation:
      'A widely used staging system is TNM: T for the size of the tumour, N for whether lymph nodes are involved, and M for metastasis (spread to other parts of the body). Blood cancers and some others use different systems. Grade and stage are two of several things a team considers. On their own they do not say what will happen to any one person.',
    check: {
      question: 'Which word describes how far a cancer has spread?',
      options: ['Stage', 'Grade'],
      answer: 0,
      explanation: 'Stage is about size and spread. Grade is about how the cells look under a microscope.',
    },
    sources: [NCI('Cancer Staging', 'https://www.cancer.gov/about-cancer/diagnosis-staging/staging')],
  },
  {
    ...AWAITING,
    id: 'education_006', module: 'C', topic: 'understanding_treatment', title: 'The main kinds of treatment',
    learningObjective: 'Name the main kinds of cancer treatment and what each does in general terms.',
    audience: ['adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      'There are several kinds of cancer treatment. Surgery removes cancer. Chemotherapy and other medicines travel around the body. Radiotherapy aims high-energy rays at one area. Many people have more than one kind.',
    detailedExplanation:
      'Surgery is an operation to remove cancer. Chemotherapy uses medicines that kill cells which divide quickly. Radiotherapy uses carefully aimed radiation to damage cancer cells in one area. Hormone therapy, for some cancers that use hormones to grow, blocks or lowers those hormones. Targeted therapy uses medicines that act on particular features of some cancer cells. Immunotherapy helps the immune system recognise and attack cancer cells.',
    advancedExplanation:
      'Treatment can have different aims — to try to cure, to control the cancer for as long as possible, or to ease symptoms — and the aim is a helpful thing to ask about. Treatment given before a main treatment is called neoadjuvant; treatment given afterwards to lower the chance of cancer returning is called adjuvant. Which treatments are suitable depends on the type of cancer, test results and the individual. Only the treating team can advise on that.',
    check: {
      question: 'Which treatment uses carefully aimed radiation?',
      options: ['Radiotherapy', 'Chemotherapy', 'Hormone therapy'],
      answer: 0,
      explanation: 'Radiotherapy uses radiation aimed at one area. Chemotherapy and hormone therapy are medicines.',
    },
    sources: [NCI('Types of Cancer Treatment', 'https://www.cancer.gov/about-cancer/treatment/types')],
  },
  {
    ...AWAITING,
    id: 'education_007', module: 'C', topic: 'understanding_treatment', title: 'The team around you',
    learningObjective: 'Understand that cancer care is planned by a team with different skills.',
    audience: ['children', 'adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation: 'Cancer care is usually planned by a team of people with different skills, not by one doctor alone.',
    detailedExplanation:
      'The team may include surgeons, oncologists (cancer doctors), radiologists (who read scans), pathologists, specialist nurses, pharmacists and others. In many hospitals they meet to talk through each person’s results and agree which options to offer. This is often called a multidisciplinary team, or MDT.',
    advancedExplanation:
      'Other professionals may be part of your care too: dietitians, physiotherapists, occupational therapists, psychologists, social workers and palliative care specialists. It is reasonable to ask who your main point of contact is and how to reach them. Many services have a named nurse or key worker for exactly this.',
    check: {
      question: 'What is a multidisciplinary team?',
      options: ['Different specialists who plan care together', 'A team made up only of surgeons'],
      answer: 0,
      explanation: 'A multidisciplinary team brings different kinds of expertise together to plan a person’s care.',
    },
    sources: [MACMILLAN('Your cancer care team'), CRUK('Multidisciplinary teams')],
  },
  {
    ...AWAITING,
    id: 'education_008', module: 'D', topic: 'supportive_care', title: 'Fatigue',
    learningObjective: 'Recognise cancer-related fatigue as common and worth reporting.',
    audience: ['adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      'Cancer-related fatigue is a tiredness that does not always go away with rest. It is very common. It is not laziness, and it is not weakness.',
    detailedExplanation:
      'Fatigue can be caused by the cancer, by treatment, by low blood counts, poor sleep, pain, worry — or several of these together. It can affect the body, concentration and mood. Because some causes can be treated, it is worth telling your care team about fatigue rather than putting up with it.',
    advancedExplanation:
      'Some people find it helps to notice their own pattern of energy across a day or a treatment cycle, to plan the things that matter most for the better times, and to accept help with the rest. What kind of activity or rest is right varies from person to person, and your team can advise on what suits you. New, sudden or severe tiredness should be reported to your team.',
    check: {
      question: 'Fatigue during cancer treatment is…',
      options: ['Common, and worth mentioning to the care team', 'A sign that someone is not trying hard enough'],
      answer: 0,
      explanation: 'Fatigue is one of the most common effects of cancer and its treatment. It says nothing about effort or character.',
    },
    sources: [NCI('Fatigue and Cancer Treatment', 'https://www.cancer.gov/about-cancer/treatment/side-effects/fatigue')],
  },
  {
    ...AWAITING,
    id: 'education_009', module: 'D', topic: 'supportive_care', title: 'Supportive and palliative care',
    learningObjective: 'Explain what supportive and palliative care are, and that they can be given at any stage.',
    audience: ['adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      'Supportive care is help with symptoms, side effects and worries — care for the whole person, not only the cancer. Palliative care is a kind of supportive care that focuses on comfort and quality of life.',
    detailedExplanation:
      'Supportive care can include easing pain or sickness, help with eating and drinking, emotional support and practical help. Palliative care specialists are experts in controlling symptoms. Palliative care can be given at any stage of a serious illness and alongside other treatments. It is not only for the end of life.',
    advancedExplanation:
      'Pain can usually be eased, and there are many approaches; describing pain honestly helps a team find what works. Emotional wellbeing is part of health too: distress is common, it is not a personal failing, and care teams can help with it or refer to someone who can. Asking for supportive care is not “giving up” on anything.',
    check: {
      question: 'Palliative care is…',
      options: ['Care focused on comfort, which can be given at any stage', 'Only for the last days of life'],
      answer: 0,
      explanation: 'Palliative care focuses on comfort and quality of life and can be given alongside other treatment at any stage.',
    },
    sources: [
      WHO('Palliative care (fact sheet)', 'https://www.who.int/news-room/fact-sheets/detail/palliative-care'),
      NCI('Palliative Care in Cancer', 'https://www.cancer.gov/about-cancer/advanced-cancer/care-choices/palliative-care-fact-sheet'),
    ],
  },
  {
    ...AWAITING,
    id: 'education_010', module: 'D', topic: 'supportive_care', title: 'Eating, drinking and avoiding infection',
    learningObjective: 'Understand that advice on food, drink and infection is individual and comes from the care team.',
    audience: ['adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      'Treatment can change appetite, taste and the energy people have for eating. It can also make it easier to catch infections for a while. Your care team will give advice that fits you.',
    detailedExplanation:
      'Many people find that food tastes different or that they feel full quickly during treatment. There is no single “cancer diet”: needs differ, and dietitians are the specialists for this. Some treatments lower the number of infection-fighting white blood cells for a time. Washing hands is a simple, well-established way to reduce the spread of germs.',
    advancedExplanation:
      'Because needs vary so much — some people need to gain weight, others have restrictions linked to their treatment or to other conditions — general rules found online may not suit you. In the same way, teams give their own patients specific instructions about signs of infection and who to call, including out of hours. If you have been given instructions, follow those. If you have not, it is a good question to ask.',
    check: {
      question: 'Who is the best source of advice on what to eat and drink during treatment?',
      options: ['My own care team or dietitian', 'A general rule from the internet'],
      answer: 0,
      explanation: 'Needs differ from person to person, so advice should come from people who know your situation.',
    },
    sources: [
      NCI('Nutrition in Cancer Care', null),
      MACMILLAN('Avoiding infection during cancer treatment'),
    ],
  },
  {
    ...AWAITING,
    id: 'education_011', module: 'E', topic: 'life_during_treatment', title: 'Getting ready for an appointment',
    learningObjective: 'Use simple preparation to make appointments easier to follow.',
    audience: ['children', 'adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      'Appointments can be a lot to take in. Writing your questions down beforehand, and the answers down afterwards, can make them easier.',
    detailedExplanation:
      'It can help to write questions down as you think of them, to put the most important ones first, to bring someone with you or have them on the phone if you wish, and to ask for anything unclear to be explained again. It is always acceptable to say, “Can you explain that in a different way?”',
    advancedExplanation:
      'Some people ask whether they can record the conversation or be given a written summary. Treatment is often arranged in cycles or sessions with gaps in between; asking for the plan in writing — what happens when, and who to contact — can help with planning daily life. A question notebook, on paper or in My Care Notebook here, keeps everything in one place.',
    check: {
      question: 'If you do not understand something at an appointment, it is fine to…',
      options: ['Ask for it to be explained again', 'Stay quiet so as not to take up time'],
      answer: 0,
      explanation: 'Care teams expect questions and would rather explain again than leave someone unsure.',
    },
    sources: [NCI('Questions to Ask Your Doctor about Your Diagnosis', null), MACMILLAN('Preparing for your appointment')],
  },
  {
    ...AWAITING,
    id: 'education_012', module: 'E', topic: 'life_during_treatment', title: 'Telling your team about symptoms',
    learningObjective: 'Know that new or concerning symptoms should be reported to the care team.',
    audience: ['children', 'adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      'If you notice something new, or something that worries you, tell your care team. You are not bothering them — it is information they need.',
    detailedExplanation:
      'Care teams usually explain which symptoms to report straight away and give a number to call. Keep that information somewhere easy to find. If you are unsure whether something matters, it is better to ask than to wait.',
    advancedExplanation:
      'This game cannot tell you which symptoms are urgent for you. That depends on your treatment and your health, and it is something your team will have told you or can tell you. If you ever feel that something may be an emergency, seek prompt medical assessment through your local emergency services.',
    check: {
      question: 'You notice a new symptom and are not sure whether it matters. A good step is to…',
      options: ['Contact my care team and ask', 'Wait for the next appointment, whatever happens'],
      answer: 0,
      explanation: 'Teams want to hear about new or worrying symptoms. If something feels urgent, seek medical help straight away.',
    },
    sources: [MACMILLAN('When to contact your cancer team'), NCI('Side Effects of Cancer Treatment', 'https://www.cancer.gov/about-cancer/treatment/side-effects')],
  },
  {
    ...AWAITING,
    id: 'education_013', module: 'F', topic: 'life_after_treatment', title: 'Follow-up after treatment',
    learningObjective: 'Understand what follow-up appointments are for.',
    audience: ['adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      'After treatment finishes, most people have follow-up appointments. These are to check how you are, to look out for any problems, and to answer questions.',
    detailedExplanation:
      'Follow-up may include conversations, examinations, blood tests or scans, depending on the type of cancer. How often it happens varies. Many people feel anxious before a follow-up visit or a scan. That is a common and understandable reaction.',
    advancedExplanation:
      'Some people are given a written summary of their treatment and a follow-up plan, sometimes called a survivorship care plan. It may list which symptoms to report and who to contact between appointments. If you do not have this information, you can ask for it.',
    check: {
      question: 'Feeling anxious before a follow-up appointment is…',
      options: ['Common and understandable', 'A sign that something is wrong'],
      answer: 0,
      explanation: 'Many people feel this way. The feeling itself does not tell you anything about the result.',
    },
    sources: [NCI('Follow-Up Medical Care', 'https://www.cancer.gov/about-cancer/coping/survivorship/follow-up-care')],
  },
  {
    ...AWAITING,
    id: 'education_014', module: 'F', topic: 'life_after_treatment', title: 'Life after treatment',
    learningObjective: 'Recognise that adjusting after treatment takes time and that feelings are often mixed.',
    audience: ['adolescents', 'adults'], difficulty: 'beginner',
    shortExplanation:
      'The end of treatment can bring mixed feelings. Relief, worry, tiredness and feeling a bit lost can all turn up together. There is no right way to feel.',
    detailedExplanation:
      '“Survivorship” is a word used for living with and beyond cancer. Not everyone likes the word, and you can use your own. Getting back to everyday routines often takes longer than people expect, and some effects of treatment can last or appear later. Support does not have to stop when treatment does.',
    advancedExplanation:
      'Some people live with cancer as a long-term condition, with treatment continuing or returning over time, so “after treatment” does not describe everyone’s situation. Whatever the circumstances, emotional adjustment, work or study, relationships and money are all reasonable things to raise with a care team, who can often point to further help.',
    check: {
      question: 'After treatment ends, people usually feel…',
      options: ['Many different things — there is no single right way', 'Happy all the time'],
      answer: 0,
      explanation: 'Mixed feelings are very common. None of them means a person is doing it wrong.',
    },
    sources: [NCI('Survivorship: Life After Cancer Treatment', null), MACMILLAN('After treatment')],
  },
  {
    // A DRAFT. It exists to prove the gate: drafts are never shown in any build.
    reviewStatus: 'draft', reviewerRole: null, approvalDate: null, evidenceDate: null, nextReviewDate: null, version: 1,
    id: 'education_015', module: 'C', topic: 'understanding_treatment', title: 'Clinical trials (draft)',
    learningObjective: 'Understand in general terms what a clinical trial is.',
    audience: ['adults'], difficulty: 'intermediate',
    shortExplanation: 'DRAFT — not written yet. Outline: what a trial is; that taking part is a choice.',
    detailedExplanation: 'DRAFT — to be written with a clinical reviewer.',
    advancedExplanation: 'DRAFT — to be written with a clinical reviewer.',
    check: { question: 'DRAFT', options: ['DRAFT', 'DRAFT'], answer: 0, explanation: 'DRAFT' },
    sources: [NCI('Clinical Trials Information for Patients and Caregivers', null)],
  },
];
