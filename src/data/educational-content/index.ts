import { publishable } from '@/services/content-validation/contentGate';
import type { Diagram, GlossaryTerm, Lesson, ModuleId, MythFact } from '@/types/content';
import { DIAGRAMS, GLOSSARY, MYTH_FACTS } from './extras';
import { LESSONS } from './lessons';

/**
 * The interface must import clinical content from THIS file only. Everything exported here has
 * passed the clinical content gate for the current build channel. The raw arrays in lessons.ts and
 * extras.ts are for the gate and the tests, not for components.
 */
export const visibleLessons = (): Lesson[] => publishable(LESSONS);
export const visibleGlossary = (): GlossaryTerm[] => publishable(GLOSSARY);
export const visibleMythFacts = (): MythFact[] => publishable(MYTH_FACTS);
export const visibleDiagrams = (): Diagram[] => publishable(DIAGRAMS);

export const lessonsForModule = (module: ModuleId): Lesson[] => visibleLessons().filter((l) => l.module === module);
