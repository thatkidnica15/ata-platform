"use client";

import { useState } from "react";

// ─── ICONS (inline SVGs) ────────────────────────────────────

function DocumentIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function CompassIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </svg>
  );
}

function LightningIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

// ─── MOCK DATA ──────────────────────────────────────────────

interface Lesson {
  id: string;
  skill: string;
  instructor: string;
  date: string;
  dayOfWeek: string;
  duration: string;
  fileCount: number;
  summary: {
    text: string;
    takeaways: string[];
  };
  reading: { title: string; source: string }[];
  prep: string[];
  exercises: { question: string; answer: string }[];
}

const LESSONS: Lesson[] = [
  {
    id: "l1",
    skill: "Piano Fundamentals",
    instructor: "Maya Chen",
    date: "Feb 12",
    dayOfWeek: "Wednesday",
    duration: "45 min",
    fileCount: 4,
    summary: {
      text: "Covered proper hand positioning for C major scale, introduction to reading treble clef notation, and basic rhythm counting. Maya demonstrated the relationship between finger independence and clean note transitions. Practiced a simplified version of \"Ode to Joy\" focusing on right-hand melody.",
      takeaways: [
        "Thumb-under technique is essential for smooth scale passages",
        "Count out loud while playing to internalise rhythm",
        "Practice each hand separately before combining",
        "Curved fingers produce a cleaner, more controlled tone",
      ],
    },
    reading: [
      { title: "Alfred's Basic Piano Library, Lesson Book Level 1", source: "Alfred Music" },
      { title: "The Art of Piano Fingering", source: "Rami Bar-Niv" },
      { title: "Music Theory for Beginners: Treble Clef", source: "musictheory.net" },
    ],
    prep: [
      "Practice C major scale ascending and descending (hands separate) for 10 minutes daily",
      "Learn to identify notes on the treble clef staff (C4 to C5)",
      "Listen to simple piano pieces and try to count the beats",
      "Watch Maya's recommended video on wrist relaxation techniques",
    ],
    exercises: [
      { question: "What is the correct thumb position when playing the C major scale with the right hand?", answer: "The thumb (finger 1) plays C, then tucks under after finger 3 plays E, to play F. The thumb should stay relaxed and curved, not flat." },
      { question: "How many beats does a dotted half note receive in 4/4 time?", answer: "3 beats. A half note receives 2 beats, and the dot adds half the note's value (1 beat), totalling 3." },
      { question: "Name the notes on the lines of the treble clef from bottom to top.", answer: "E, G, B, D, F — commonly remembered as \"Every Good Boy Does Fine.\"" },
    ],
  },
  {
    id: "l2",
    skill: "Italian Pasta Techniques",
    instructor: "Marco Rossi",
    date: "Feb 8",
    dayOfWeek: "Saturday",
    duration: "60 min",
    fileCount: 4,
    summary: {
      text: "Focused on the fundamentals of fresh egg pasta dough — the correct flour-to-egg ratio (100g 00 flour per egg), kneading technique until the dough is smooth and elastic, and resting time. Practiced rolling by hand with a mattarello and cutting tagliatelle. Marco emphasised the importance of \"feel\" over exact measurements and demonstrated how humidity affects dough consistency.",
      takeaways: [
        "Use 00 flour for silky texture; semolina adds bite for shaped pastas",
        "Knead for at least 8-10 minutes until dough springs back when poked",
        "Rest dough for 30 minutes minimum, wrapped tightly",
        "Roll from centre outward, rotating the dough quarter-turns",
      ],
    },
    reading: [
      { title: "Mastering Pasta by Marc Vetri", source: "Ten Speed Press" },
      { title: "The Geometry of Pasta", source: "Caz Hildebrand & Jacob Kenedy" },
      { title: "Traditional Italian regional pasta shapes", source: "Serious Eats" },
    ],
    prep: [
      "Source 00 flour and practice making a basic 2-egg dough at home",
      "Watch the rolling technique video Marco shared (focus on wrist movement)",
      "Research the difference between Northern and Southern Italian pasta traditions",
      "Try cutting fettuccine (slightly wider than tagliatelle) for comparison",
    ],
    exercises: [
      { question: "What is the standard ratio for fresh egg pasta dough?", answer: "100g of 00 flour per large egg. For 4 servings, use 400g flour and 4 eggs." },
      { question: "Why is resting the dough important?", answer: "Resting allows the gluten to relax, making the dough easier to roll thin without springing back. It also allows the flour to fully hydrate." },
      { question: "What's the difference between tagliatelle and fettuccine?", answer: "Tagliatelle is about 6-7mm wide (traditional to Bologna), while fettuccine is slightly wider at 8-10mm (Roman tradition). Tagliatelle is typically made with egg, fettuccine can be either egg or eggless." },
    ],
  },
  {
    id: "l3",
    skill: "Photography Composition",
    instructor: "Aisha Patel",
    date: "Feb 3",
    dayOfWeek: "Monday",
    duration: "30 min",
    fileCount: 4,
    summary: {
      text: "Explored the rule of thirds as a starting framework, then moved into more advanced compositional techniques: leading lines, frame-within-frame, and negative space. Aisha reviewed several of your submitted photographs and identified a recurring tendency to centre subjects. Discussed how deliberate off-centre placement creates tension and visual interest.",
      takeaways: [
        "The rule of thirds is a guideline, not a rule — learn it to break it intentionally",
        "Leading lines draw the viewer's eye to the subject naturally",
        "Negative space can be as powerful as the subject itself",
        "Always ask: what am I excluding from this frame?",
      ],
    },
    reading: [
      { title: "The Photographer's Eye by Michael Freeman", source: "Focal Press" },
      { title: "Understanding Composition in Photography", source: "PetaPixel" },
      { title: "Henri Cartier-Bresson: The Decisive Moment", source: "Steidl" },
    ],
    prep: [
      "Take 20 photos this week using only the rule of thirds — no centred subjects",
      "Find 5 photos by Henri Cartier-Bresson and analyse the compositional lines",
      "Practice identifying leading lines in everyday environments",
      "Experiment with extreme negative space (subject occupying less than 20% of frame)",
    ],
    exercises: [
      { question: "What are the four intersection points in the rule of thirds?", answer: "The four points where the horizontal and vertical third-lines cross. These are considered the strongest positions for placing your main subject." },
      { question: "Name three types of leading lines found in urban photography.", answer: "Roads and pathways, architectural edges (building lines, fences), shadows, railways, and repeating patterns like columns or lampposts." },
      { question: "How does negative space affect the mood of a photograph?", answer: "Negative space creates feelings of isolation, calm, simplicity, or loneliness depending on context. It gives the subject room to \"breathe\" and draws more attention to it by contrast." },
    ],
  },
  {
    id: "l4",
    skill: "Yoga Basics",
    instructor: "Lars Eriksson",
    date: "Jan 28",
    dayOfWeek: "Tuesday",
    duration: "45 min",
    fileCount: 4,
    summary: {
      text: "Introduction to Hatha yoga fundamentals. Covered five foundational poses: Mountain (Tadasana), Downward Dog (Adho Mukha Svanasana), Warrior I (Virabhadrasana I), Child's Pose (Balasana), and Corpse Pose (Savasana). Lars focused on alignment cues and breathing coordination. Practised a simple 10-minute flow linking these poses together with breath.",
      takeaways: [
        "Breath initiates every movement — inhale to open, exhale to fold",
        "Mountain pose is the foundation for all standing poses",
        "In Downward Dog, priority is a straight spine over straight legs",
        "Child's Pose is always available as a rest position",
      ],
    },
    reading: [
      { title: "Light on Yoga by B.K.S. Iyengar", source: "Schocken Books" },
      { title: "The Heart of Yoga by T.K.V. Desikachar", source: "Inner Traditions" },
      { title: "Yoga Anatomy by Leslie Kaminoff", source: "Human Kinetics" },
    ],
    prep: [
      "Practice the 5 foundational poses for 15 minutes daily, holding each for 5 breaths",
      "Work on Downward Dog alignment — focus on pushing hips up and back",
      "Try a 5-minute breathing exercise: 4-count inhale, 4-count exhale",
      "Watch Lars's alignment video on Warrior I hip positioning",
    ],
    exercises: [
      { question: "What is the Sanskrit name for Downward-Facing Dog?", answer: "Adho Mukha Svanasana. Adho = downward, Mukha = face, Svana = dog, Asana = pose." },
      { question: "In Warrior I, where should your hips be facing?", answer: "Both hips should face forward (toward the front of the mat). The back foot is angled at about 45 degrees to help square the hips." },
      { question: "Why is breath coordination important in yoga?", answer: "Breath coordination (vinyasa) creates a moving meditation, helps maintain focus, regulates the nervous system, and ensures movements are controlled rather than forced. Breath also helps deepen stretches safely." },
    ],
  },
];

// ─── FILE SECTION COMPONENT ────────────────────────────────

function FileSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-charcoal/[0.07] bg-white/50">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-charcoal/[0.02] transition-colors"
      >
        <span className="text-charcoal/40">{icon}</span>
        <span className="flex-1 font-display text-[13px] lg:text-[14px] text-charcoal">
          {title}
        </span>
        <span className="text-charcoal/30">
          <ChevronIcon open={open} />
        </span>
      </button>
      {open && (
        <div className="px-4 pb-4 border-t border-charcoal/[0.05]">
          {children}
        </div>
      )}
    </div>
  );
}

// ─── LESSON CARD COMPONENT ─────────────────────────────────

function LessonCard({ lesson }: { lesson: Lesson }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="card-border hover-lift transition-all">
      {/* Summary row */}
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center gap-4 px-4 lg:px-5 py-4 lg:py-5 text-left"
      >
        {/* Date */}
        <div className="shrink-0 w-[52px] lg:w-[60px]">
          <p className="text-editorial-subhead text-[8px] lg:text-[9px] tracking-[2px] uppercase text-charcoal/35">
            {lesson.dayOfWeek.slice(0, 3)}
          </p>
          <p className="font-display text-[18px] lg:text-[20px] text-charcoal leading-tight">
            {lesson.date}
          </p>
        </div>

        <div className="h-8 w-[1px] bg-charcoal/[0.08] shrink-0" />

        {/* Skill + instructor */}
        <div className="flex-1 min-w-0">
          <p className="font-display text-[14px] lg:text-[15px] text-charcoal truncate">
            {lesson.skill}
          </p>
          <p className="text-[10px] lg:text-[11px] text-charcoal/40 font-sans tracking-wide">
            with {lesson.instructor}
          </p>
        </div>

        {/* Duration */}
        <div className="shrink-0 text-right hidden sm:block">
          <p className="text-editorial-subhead text-[8px] tracking-[2px] uppercase text-charcoal/30">
            Duration
          </p>
          <p className="text-[12px] text-charcoal/60 font-sans">
            {lesson.duration}
          </p>
        </div>

        {/* File count badge */}
        <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 border border-charcoal/[0.1] bg-charcoal/[0.03]">
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-charcoal/35"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span className="text-[9px] text-charcoal/45 font-sans">
            {lesson.fileCount}
          </span>
        </div>

        {/* Chevron */}
        <span className="text-charcoal/25 shrink-0">
          <ChevronIcon open={expanded} />
        </span>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="px-4 lg:px-5 pb-5 space-y-2">
          {/* Hādī badge */}
          <div className="flex items-center gap-2.5 px-3 py-2.5 bg-terracotta/[0.06] border border-terracotta/15 mb-3">
            <div className="w-6 h-6 rounded-full border border-terracotta/40 flex items-center justify-center shrink-0">
              <span className="text-terracotta text-[9px] font-sans font-medium">
                H
              </span>
            </div>
            <span className="text-[9px] lg:text-[10px] tracking-[2px] uppercase text-terracotta font-sans">
              Enhanced by H&#257;d&#299;
            </span>
          </div>

          {/* Session Summary */}
          <FileSection icon={<DocumentIcon />} title="Session Summary">
            <div className="pt-3">
              <p className="font-display text-[12.5px] lg:text-[13.5px] leading-[1.75] text-charcoal/70 mb-4">
                {lesson.summary.text}
              </p>
              <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/30 font-sans mb-2">
                Key Takeaways
              </p>
              <ul className="space-y-1.5">
                {lesson.summary.takeaways.map((t, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-[11px] lg:text-[12px] text-charcoal/60 font-sans leading-relaxed"
                  >
                    <span className="text-terracotta mt-0.5 shrink-0">
                      &bull;
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </FileSection>

          {/* Further Reading */}
          <FileSection icon={<BookIcon />} title="Further Reading">
            <div className="pt-3 space-y-2.5">
              {lesson.reading.map((r, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 px-3 py-2.5 border border-charcoal/[0.06] hover:border-charcoal/[0.12] transition-colors"
                >
                  <span className="text-charcoal/25 mt-0.5 shrink-0">
                    <BookIcon />
                  </span>
                  <div>
                    <p className="font-display text-[12px] lg:text-[13px] text-charcoal">
                      {r.title}
                    </p>
                    <p className="text-[9px] lg:text-[10px] text-charcoal/35 font-sans tracking-wide">
                      {r.source}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </FileSection>

          {/* Next Lesson Prep */}
          <FileSection icon={<CompassIcon />} title="Next Lesson Prep">
            <div className="pt-3">
              <ul className="space-y-2">
                {lesson.prep.map((p, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-[11px] lg:text-[12px] text-charcoal/60 font-sans leading-relaxed"
                  >
                    <span className="w-[18px] h-[18px] rounded-full border border-charcoal/[0.15] flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-[8px] text-charcoal/35">
                        {i + 1}
                      </span>
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </FileSection>

          {/* Exercises & Quizzes */}
          <FileSection
            icon={<LightningIcon />}
            title="Exercises &amp; Quizzes"
          >
            <div className="pt-3 space-y-3">
              {lesson.exercises.map((ex, i) => (
                <ExerciseItem key={i} question={ex.question} answer={ex.answer} index={i} />
              ))}
            </div>
          </FileSection>
        </div>
      )}
    </div>
  );
}

// ─── EXERCISE ITEM ─────────────────────────────────────────

function ExerciseItem({
  question,
  answer,
  index,
}: {
  question: string;
  answer: string;
  index: number;
}) {
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <div className="border border-charcoal/[0.07] px-3.5 py-3">
      <div className="flex items-start gap-2.5">
        <span className="w-5 h-5 rounded-full bg-charcoal/[0.06] flex items-center justify-center shrink-0 mt-0.5">
          <span className="text-[9px] text-charcoal/40 font-sans font-medium">
            Q{index + 1}
          </span>
        </span>
        <p className="font-display text-[12px] lg:text-[13px] text-charcoal leading-relaxed">
          {question}
        </p>
      </div>
      {showAnswer ? (
        <div className="mt-2.5 ml-[30px] px-3 py-2.5 bg-terracotta/[0.04] border-l-2 border-terracotta/30">
          <p className="text-[11px] lg:text-[12px] text-charcoal/60 font-sans leading-relaxed">
            {answer}
          </p>
        </div>
      ) : (
        <button
          onClick={() => setShowAnswer(true)}
          className="mt-2 ml-[30px] text-[9px] lg:text-[10px] tracking-[2px] uppercase text-terracotta font-sans hover:text-terracotta/80 transition-colors"
        >
          Reveal Answer
        </button>
      )}
    </div>
  );
}

// ─── PAGE ──────────────────────────────────────────────────

export default function LearningPage() {
  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="h-[1px] w-5 bg-terracotta" />
          <span className="text-[8.5px] lg:text-[10px] tracking-[3px] uppercase text-terracotta font-sans">
            Your Learning
          </span>
        </div>
        <h1 className="font-display text-[24px] lg:text-[28px] text-charcoal font-normal tracking-tight mb-1">
          Session Notes
        </h1>
        <p className="text-[10.5px] lg:text-xs text-charcoal/40 font-sans tracking-wide">
          Enhanced by H&#257;d&#299; &middot; {LESSONS.length} past sessions
        </p>
      </div>

      {/* Lesson list */}
      <div className="space-y-3">
        {LESSONS.map((lesson) => (
          <LessonCard key={lesson.id} lesson={lesson} />
        ))}
      </div>
    </div>
  );
}
