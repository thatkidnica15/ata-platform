"use client";

import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { ScrollReveal } from "@/components/landing/ScrollReveal";
import { TextReveal } from "@/components/landing/TextReveal";
import { AnimatedCounter } from "@/components/landing/AnimatedCounter";
import { ParallaxSection } from "@/components/landing/ParallaxImage";

const ogakiEase = [0.13, 0.875, 0.455, 0.97] as const;

/* ─── Hero letter reveal ─── */
function HeroTitle() {
  const letters = [
    { char: "a", className: "" },
    { char: "t", className: "" },
    { char: "\u0101", className: "text-terracotta" },
  ];

  return (
    <h1 className="font-display text-8xl md:text-9xl font-bold tracking-tight mb-6 flex justify-center">
      {letters.map((l, i) => (
        <span key={i} className="inline-block overflow-hidden">
          <motion.span
            className={`inline-block ${l.className}`}
            initial={{ y: "120%" }}
            animate={{ y: "0%" }}
            transition={{
              duration: 0.7,
              delay: 0.1 * i,
              ease: ogakiEase,
            }}
          >
            {l.char}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}

/* ─── Footer divider ─── */
function FooterDivider() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <div ref={ref} className="overflow-hidden">
      <motion.div
        className="h-px bg-black/10"
        initial={{ scaleX: 0 }}
        animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 1.2, ease: ogakiEase }}
        style={{ transformOrigin: "left" }}
      />
    </div>
  );
}

/* ─── About pull-quote with animated border ─── */
function PullQuote() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <div ref={ref} className="my-12 flex">
      <motion.div
        className="w-0.5 bg-terracotta flex-shrink-0"
        initial={{ scaleY: 0 }}
        animate={isInView ? { scaleY: 1 } : { scaleY: 0 }}
        transition={{ duration: 0.8, ease: ogakiEase }}
        style={{ transformOrigin: "top" }}
      />
      <motion.blockquote
        className="pl-6 text-left"
        initial={{ opacity: 0, x: -30 }}
        animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
        transition={{ duration: 0.8, delay: 0.2, ease: ogakiEase }}
      >
        <p className="font-display text-xl italic leading-relaxed">
          &ldquo;Everyone is simultaneously a teacher and a student. At&#257;
          simply makes the introduction.&rdquo;
        </p>
      </motion.blockquote>
    </div>
  );
}

/* ─── Site Navigation ─── */
function SiteNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-cream/90 backdrop-blur-md border-b border-charcoal/[0.06]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 lg:px-10 py-4 flex items-center justify-between">
        <Link href="/" className="font-display text-xl font-semibold">
          at<span className="text-terracotta">&#257;</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link
            href="/browse"
            className="text-editorial-subhead !text-[11px] hover:text-charcoal transition-colors"
          >
            Browse
          </Link>
          <Link
            href="/discover"
            className="text-editorial-subhead !text-[11px] hover:text-charcoal transition-colors"
          >
            Discover
          </Link>
          <Link
            href="/swipe-demo"
            className="text-editorial-subhead !text-[11px] hover:text-charcoal transition-colors"
          >
            Demo
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden md:inline-block text-sm text-charcoal/60 hover:text-charcoal transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="btn-editorial !py-2 !px-5 !text-xs rounded-lg hover-lift"
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}

/* ─── Page ─── */
export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <SiteNav />

      {/* Hero */}
      <section className="flex flex-col items-center justify-center px-4 py-32 md:py-40 pt-40 md:pt-48">
        <div className="text-center max-w-3xl">
          <motion.p
            className="text-editorial-subhead mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: ogakiEase }}
          >
            The Skill Exchange
          </motion.p>

          <HeroTitle />

          <motion.p
            className="text-xl text-warm-grey max-w-md mx-auto mb-12 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.7, ease: ogakiEase }}
          >
            Trade skills. Find your match. Grow together.
          </motion.p>

          <motion.div
            className="flex gap-4 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.9, ease: ogakiEase }}
          >
            <Link
              href="/register"
              className="btn-editorial rounded-xl hover-lift"
            >
              Get Started
            </Link>
            <Link href="/login" className="btn-secondary hover-lift">
              Sign In
            </Link>
          </motion.div>

          <motion.p
            className="mt-6 text-sm tracking-wide text-warm-grey"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 1.2, ease: ogakiEase }}
          >
            or{" "}
            <Link href="/browse" className="text-terracotta underline-hover">
              explore instructors
            </Link>
            {" · "}
            <Link href="/discover" className="text-terracotta underline-hover">
              see Hādī matches
            </Link>
            {" · "}
            <Link href="/swipe-demo" className="text-terracotta underline-hover">
              try the demo
            </Link>
          </motion.p>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-32 px-4">
        <div className="max-w-5xl mx-auto">
          <ScrollReveal>
            <p className="text-editorial-subhead mb-6 text-center">
              The Process
            </p>
          </ScrollReveal>
          <TextReveal
            as="h2"
            className="font-display text-4xl md:text-5xl font-semibold text-center mb-20"
          >
            How It Works
          </TextReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {[
              {
                num: "01",
                sub: "Discover",
                title: "Match",
                desc: "Swipe through profiles of people who teach what you want to learn and want to learn what you teach. Our AI finds your perfect complement.",
              },
              {
                num: "02",
                sub: "Connect",
                title: "Learn",
                desc: "Schedule live video sessions with your match. Take turns teaching each other in focused, one-on-one exchanges built on mutual value.",
              },
              {
                num: "03",
                sub: "Evolve",
                title: "Grow",
                desc: "Build credibility through verified skills, earn badges, and unlock new connections as your profile grows with every exchange.",
              },
            ].map((step, i) => (
              <div key={step.num} className="relative hover-lift">
                <AnimatedCounter
                  value={step.num}
                  delay={0.2 * i}
                  className="font-display text-[8rem] leading-none text-charcoal/10 mb-4"
                />
                <ScrollReveal delay={0.2 * i + 0.1}>
                  <p className="text-editorial-subhead mb-3">{step.sub}</p>
                </ScrollReveal>
                <ScrollReveal delay={0.2 * i + 0.2}>
                  <h3 className="font-display text-2xl font-semibold mb-3">
                    {step.title}
                  </h3>
                </ScrollReveal>
                <ScrollReveal delay={0.2 * i + 0.3}>
                  <p className="text-sm text-warm-grey leading-relaxed">
                    {step.desc}
                  </p>
                </ScrollReveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="py-32 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <ScrollReveal>
            <p className="text-editorial-subhead mb-6">Our Story</p>
          </ScrollReveal>
          <TextReveal
            as="h2"
            className="font-display text-4xl md:text-5xl font-semibold mb-12"
          >
            About At&#257;
          </TextReveal>

          <ScrollReveal delay={0.1}>
            <p className="text-warm-grey leading-relaxed mb-8">
              At&#257; is a skill-trading platform that connects people through what
              they know and what they want to learn. No money changes hands.
              Instead, you trade your expertise for someone else&apos;s. A
              designer teaches branding to a developer who teaches React in
              return.
            </p>
          </ScrollReveal>

          <PullQuote />

          <ScrollReveal delay={0.15}>
            <p className="text-warm-grey leading-relaxed">
              Powered by Hadi, our AI matchmaker, every connection is
              intentional. We verify skills, test credibility, and pair people
              who genuinely complement each other. The result is a community
              where knowledge flows freely and everyone grows.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Trust & Safety */}
      <ParallaxSection className="bg-charcoal text-cream" offset={30}>
        <section className="py-32 px-4">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal>
              <p className="text-editorial-subhead mb-6 text-center !text-cream/50">
                Built on Trust
              </p>
            </ScrollReveal>
            <TextReveal
              as="h2"
              className="font-display text-4xl md:text-5xl font-semibold text-center mb-20 text-cream"
            >
              Trust &amp; Safety
            </TextReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: "Hadi AI Testing",
                  desc: "Our AI generates personalized skill assessments. Pass a Hadi test to prove you know your craft, earning higher credibility scores and priority matching.",
                },
                {
                  title: "Credential Upload",
                  desc: "Upload certificates, diplomas, or portfolio links as evidence. Verified credentials are displayed on your profile so matches can see your qualifications at a glance.",
                },
                {
                  title: "Credibility Scores",
                  desc: "Every skill carries a credibility score built from test results, session ratings, and uploaded evidence. Higher scores mean better matches and more trust from the community.",
                },
              ].map((card, i) => (
                <ScrollReveal key={card.title} delay={0.15 * i}>
                  <div className="border border-cream/10 rounded-2xl p-8 hover-lift hover-lift-lg transition-colors hover:border-cream/20">
                    <ScrollReveal delay={0.15 * i + 0.1}>
                      <h3 className="font-display text-xl font-semibold mb-4">
                        {card.title}
                      </h3>
                    </ScrollReveal>
                    <ScrollReveal delay={0.15 * i + 0.2}>
                      <p className="text-cream/60 text-sm leading-relaxed">
                        {card.desc}
                      </p>
                    </ScrollReveal>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      </ParallaxSection>

      {/* Testimonials */}
      <section className="py-32 px-4">
        <div className="max-w-5xl mx-auto">
          <ScrollReveal>
            <p className="text-editorial-subhead mb-6 text-center">
              Community
            </p>
          </ScrollReveal>
          <TextReveal
            as="h2"
            className="font-display text-4xl md:text-5xl font-semibold text-center mb-20"
          >
            What People Are Saying
          </TextReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote:
                  "I traded my photography skills for web development lessons. Three months later, I built my own portfolio site. At&#257; made it feel effortless.",
                name: "Amira K.",
                role: "Photographer & Aspiring Developer",
              },
              {
                quote:
                  "The Hadi tests actually pushed me to level up. Getting certified in data analysis gave me the confidence to start teaching it to others.",
                name: "Jordan M.",
                role: "Data Analyst & Piano Teacher",
              },
              {
                quote:
                  "I was skeptical about skill trading, but my first match was spot-on. I taught UX design and learned financial modeling. Both of us walked away better.",
                name: "Priya S.",
                role: "UX Designer & Finance Enthusiast",
              },
            ].map((t, i) => (
              <ScrollReveal key={t.name} delay={0.2 * i} direction="up">
                <div className="card-border p-8 hover-lift">
                  <p className="text-warm-grey text-sm leading-relaxed mb-6">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div>
                    <p className="font-medium text-sm">{t.name}</p>
                    <p className="text-xs text-warm-grey">{t.role}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <ParallaxSection offset={20}>
        <section className="py-24 px-4">
          <div className="max-w-2xl mx-auto text-center">
            <TextReveal
              as="h2"
              className="font-display text-4xl md:text-5xl font-semibold mb-6"
            >
              Ready to trade?
            </TextReveal>
            <ScrollReveal delay={0.2}>
              <p className="text-warm-grey mb-10 leading-relaxed">
                Join a community where everyone teaches and everyone learns.
              </p>
            </ScrollReveal>
            <ScrollReveal delay={0.3}>
              <Link href="/register" className="btn-editorial rounded-xl hover-lift inline-block">
                Get Started
              </Link>
            </ScrollReveal>
          </div>
        </section>
      </ParallaxSection>

      {/* Footer */}
      <footer className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <FooterDivider />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 pt-16">
            {[
              {
                title: "Platform",
                links: [
                  { label: "Get Started", href: "/register" },
                  { label: "Sign In", href: "/login" },
                  { label: "Browse Skills", href: "/browse" },
                  { label: "Hadi AI", href: "/discover" },
                ],
              },
              {
                title: "Company",
                links: [
                  { label: "About", href: null },
                  { label: "Blog", href: null },
                  { label: "Careers", href: null },
                  { label: "Press", href: null },
                ],
              },
              {
                title: "Legal",
                links: [
                  { label: "Terms of Service", href: null },
                  { label: "Privacy Policy", href: null },
                  { label: "Cookie Policy", href: null },
                  { label: "Guidelines", href: null },
                ],
              },
              {
                title: "Social",
                links: [
                  { label: "Twitter", href: null },
                  { label: "LinkedIn", href: null },
                  { label: "Instagram", href: null },
                  { label: "Discord", href: null },
                ],
              },
            ].map((col, i) => (
              <ScrollReveal key={col.title} delay={0.1 * i}>
                <div>
                  <h4 className="text-editorial-subhead mb-4">{col.title}</h4>
                  <ul className="space-y-2 text-sm text-warm-grey">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        {link.href ? (
                          <Link
                            href={link.href}
                            className="underline-hover hover:text-charcoal transition-colors"
                          >
                            {link.label}
                          </Link>
                        ) : (
                          <span className="cursor-default">{link.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div className="border-t border-black/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="font-display text-xl font-semibold">
              at<span className="text-terracotta">&#257;</span>
            </p>
            <p className="text-xs text-warm-grey">
              &copy; 2025 At&#257; Platform. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
