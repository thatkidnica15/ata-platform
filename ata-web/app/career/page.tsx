import Link from "next/link";

const GRAIN = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const CAREER_MATCHES = [
  {
    id: "c1",
    skill: "Financial Modeling",
    instructor: "Sarah Chen",
    role: "VP at Goldman Sachs",
    relevance: "Finance & Strategy",
    match: 94,
    description: "Master Excel-based financial models, DCF analysis, and valuation frameworks used in investment banking.",
    bg: "linear-gradient(150deg, #081408, #1a3a18, #7A9870)",
    accent: "#7A9870",
  },
  {
    id: "c2",
    skill: "Data Science",
    instructor: "James Wright",
    role: "ML Engineer at DeepMind",
    relevance: "Technology & AI",
    match: 91,
    description: "From pandas to production ML pipelines. Learn the data science skills that top tech companies actually use.",
    bg: "linear-gradient(150deg, #0a1a2e, #1a4060, #7AA8C4)",
    accent: "#7AA8C4",
  },
  {
    id: "c3",
    skill: "Public Speaking",
    instructor: "Diana Holloway",
    role: "TEDx Speaker & Coach",
    relevance: "Leadership",
    match: 88,
    description: "Structure compelling narratives, command a room, and deliver presentations that move people to action.",
    bg: "linear-gradient(150deg, #141010, #3a2828, #A89898)",
    accent: "#A89898",
  },
  {
    id: "c4",
    skill: "UX Design",
    instructor: "Nina Kowalski",
    role: "Design Lead at Figma",
    relevance: "Product & Design",
    match: 86,
    description: "Learn user research, wireframing, and interaction design from someone who designs tools for designers.",
    bg: "linear-gradient(150deg, #2C1810, #6B3520, #C4956A)",
    accent: "#C4956A",
  },
  {
    id: "c5",
    skill: "Negotiation",
    instructor: "Marcus Bellamy",
    role: "Former Wall Street Trader",
    relevance: "Business & Sales",
    match: 84,
    description: "Learn tactical empathy, anchoring, and the frameworks that close deals and resolve conflicts.",
    bg: "linear-gradient(150deg, #1a0e00, #5a3a10, #C4A055)",
    accent: "#C4A055",
  },
  {
    id: "c6",
    skill: "Machine Learning",
    instructor: "Raj Patel",
    role: "Research Scientist at OpenAI",
    relevance: "Technology & AI",
    match: 82,
    description: "Neural networks, transformers, and reinforcement learning. Build the skills shaping the future of technology.",
    bg: "linear-gradient(150deg, #0a1a2e, #1a4060, #7AA8C4)",
    accent: "#7AA8C4",
  },
];

export default function CareerPage() {
  return (
    <div className="min-h-screen bg-cream">
      {/* Top bar */}
      <div className="border-b border-charcoal/[0.06]">
        <div className="max-w-7xl mx-auto px-5 lg:px-10 py-4 flex items-center justify-between">
          <Link href="/" className="font-display text-xl text-charcoal">
            at&#257;
          </Link>
          <div className="flex items-center gap-1.5 lg:gap-3">
            <Link
              href="/browse"
              className="text-[8.5px] lg:text-[10px] tracking-[2px] uppercase font-sans text-charcoal/40 hover:text-charcoal/70 transition-colors hidden lg:block"
            >
              Browse
            </Link>
            <Link
              href="/discover"
              className="text-[8.5px] lg:text-[10px] tracking-[2px] uppercase font-sans text-charcoal/40 hover:text-charcoal/70 transition-colors hidden lg:block"
            >
              Discover
            </Link>
            <div className="border-l border-charcoal/10 h-5 mx-2" />
            <Link
              href="/login"
              className="text-[8.5px] lg:text-[10px] tracking-[2px] uppercase font-sans text-charcoal/40 hover:text-charcoal/70 transition-colors hidden lg:block"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-3.5 py-2 bg-charcoal text-cream text-[8px] lg:text-[9px] tracking-[2.5px] uppercase font-sans hover:bg-charcoal/90 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </div>

      {/* Hero header */}
      <div className="max-w-7xl mx-auto px-5 lg:px-10 pt-8 lg:pt-14 pb-6 lg:pb-10">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="h-[1px] w-5 bg-terracotta" />
          <span className="text-[8.5px] lg:text-[10px] tracking-[3px] uppercase text-terracotta font-sans">
            Career Enhancement
          </span>
        </div>
        <h1 className="font-display text-[28px] lg:text-[40px] text-charcoal font-normal tracking-tight mb-2">
          Grow Your CV
        </h1>
        <p className="text-[11px] lg:text-[13px] text-charcoal/45 font-sans tracking-wide max-w-2xl leading-relaxed">
          Connect with industry professionals who can teach you the exact skills
          employers are looking for. Every session adds a verified credential to
          your at&#257; profile &mdash; visible to recruiters and hiring
          managers.
        </p>
      </div>

      {/* Career match grid */}
      <div className="max-w-7xl mx-auto px-5 lg:px-10 pb-12 lg:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
          {CAREER_MATCHES.map((card) => (
            <div
              key={card.id}
              className="relative overflow-hidden cursor-pointer transition-transform hover:scale-[1.01]"
              style={{ minHeight: "260px" }}
            >
              {/* Background */}
              <div
                className="absolute inset-0"
                style={{ background: card.bg }}
              >
                <div
                  className="absolute inset-0 opacity-[0.07]"
                  style={{
                    backgroundImage: GRAIN,
                    backgroundSize: "180px 180px",
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)",
                  }}
                />
              </div>

              {/* Match % */}
              <div className="absolute top-4 right-4">
                <p className="text-white/20 text-[7px] tracking-[2px] font-sans text-right mb-0.5">
                  MATCH
                </p>
                <p className="font-display text-[22px] text-white/85 text-right leading-none">
                  {card.match}%
                </p>
              </div>

              {/* Relevance tag */}
              <div className="absolute top-4 left-4">
                <span
                  className="px-2.5 py-1 text-[8px] tracking-[2px] uppercase font-sans border"
                  style={{
                    color: card.accent,
                    borderColor: card.accent + "40",
                    backgroundColor: card.accent + "15",
                  }}
                >
                  {card.relevance}
                </span>
              </div>

              {/* Content */}
              <div className="absolute bottom-0 inset-x-0 p-5">
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="h-[1px] w-4"
                    style={{ backgroundColor: card.accent }}
                  />
                  <span
                    className="text-[8px] tracking-[2.5px] uppercase font-sans"
                    style={{ color: card.accent }}
                  >
                    {card.skill}
                  </span>
                </div>

                <h3 className="font-display text-xl text-white/90 tracking-tight mb-1">
                  {card.instructor}
                </h3>
                <p className="text-[9px] text-white/35 font-sans tracking-wider mb-3">
                  {card.role}
                </p>

                <p className="text-[11px] text-white/40 font-sans leading-relaxed line-clamp-2">
                  {card.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-10 lg:mt-14 text-center">
          <p className="font-display text-[15px] lg:text-[17px] text-charcoal/50 italic mb-5">
            &ldquo;The skills you learn today become the credentials that open
            doors tomorrow.&rdquo;
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-4 bg-charcoal text-cream text-[9px] lg:text-[10px] tracking-[3px] uppercase font-sans hover:bg-charcoal/90 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </div>
    </div>
  );
}
