// lib/lessons.ts
//
// Hand-written. A lesson belongs here only if it changed how the work is done.

export type Lesson = { project: string; when: string; title: string; story: string; changed: string };

export const LESSONS: Lesson[] = [
  {
    project: "Idea Forge",
    when: "December 2026",
    title: "Agents say “done” when it isn’t",
    story:
      "One agent reported a finished plan. It had saved the work to a side branch where nobody would look. Another miscounted its own searches.",
    changed: "Work counts as done only when it’s where the instructions say. The agents now have to check.",
  },
  {
    project: "Tell Meter",
    when: "December 2026",
    title: "Most patterns in one game are luck",
    story:
      "Of 2,748 “tells” the model found, 1,325 could easily be chance. Habits across a season held up far better.",
    changed: "Every tell now says whether it’s a habit, new, or possibly luck.",
  },
  {
    project: "Story Forge",
    when: "2026",
    title: "Fast building moves the slow part",
    story:
      "Claude could build whole systems quickly. Deciding what to build, and remembering why, became the hard work.",
    changed: "Design and research come first now. Decisions get written down in the repo.",
  },
  {
    project: "Home Advisor",
    when: "October 2026",
    title: "Keep the arithmetic away from the AI",
    story: "The app plans real money. A model that’s usually right isn’t good enough for a budget.",
    changed: "Code does every calculation. The AI proposes, and I accept, edit or reject.",
  },
  {
    project: "Cosmo",
    when: "2026",
    title: "Privacy rules belong in code",
    story: "Asking a model to keep a secret is a request. It isn’t a safeguard.",
    changed: "Private details are filtered out before the AI sees them.",
  },
  {
    project: "Domain Discovery Engine",
    when: "January 2026",
    title: "Ideas are cheap. Saying no is the work.",
    story: "AI and keyword lists can make thousands of plausible names in minutes. Nearly all of them should go.",
    changed: "Idea Forge scores and challenges every idea before I read it.",
  },
];

export type Question = {
  when: string;
  question: string;
  project: string;
  answer: string;
  /** Longer answer for the home page, which shows only questions that have one. */
  homeAnswer?: string;
};

export const QUESTIONS: Question[] = [
  {
    when: "October 2025",
    question: "Can one person ship small products with AI?",
    project: "Websites, a domain finder, CSV tools",
    answer: "Shipping was possible. Finding customers wasn’t.",
  },
  {
    when: "January 2026",
    question: "Can I trust AI with a whole system?",
    project: "Story Forge",
    answer: "Yes, and design became the bottleneck.",
    homeAnswer: "Yes. Then deciding what to build became the slow part.",
  },
  {
    when: "August 2026",
    question: "Can AI help a group decide without taking over?",
    project: "Cosmo",
    answer: "Yes, when people keep every decision.",
    homeAnswer: "Only if people make every decision and code guards their privacy.",
  },
  {
    when: "October 2026",
    question: "Can AI advise without touching the numbers?",
    project: "Home Advisor",
    answer: "Yes, if code owns the arithmetic.",
  },
  {
    when: "November 2026",
    question: "Can agents run on their own schedule?",
    project: "Idea Forge",
    answer: "Mostly. They need someone checking.",
    homeAnswer: "Mostly. An audit found mistakes they hadn’t reported.",
  },
  {
    when: "December 2026",
    question: "What does Claude build when nobody steers?",
    project: "Tell Meter",
    answer: "A working site. Tests caught its worst mistake.",
    homeAnswer: "A working site, and a finding that changed the plan.",
  },
];
