"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import type { IconName } from "./Icon";
import Reveal from "./Reveal";

type Props = {
  onStart: () => void;
};

// Change this one line if your product name is different.
const BRAND = "Verve";

// Optional hero photo: save a picture as public/hero.jpg in your project,
// then change null to "/hero.jpg". Without it the hero uses animated glows.
const HERO_IMAGE: string | null = null;

const navLinks = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#fair", label: "Fairness" },
];

const features: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "interview",
    title: "Company-aware questions",
    text: "Pick a company and a role. Questions follow saved notes about what that company cares about.",
  },
  {
    icon: "spark",
    title: "Interviewer personalities",
    text: "Friendly HR, strict manager, stress interviewer or busy executive. Each one behaves differently.",
  },
  {
    icon: "history",
    title: "Practice and test mode",
    text: "Coach tips while you learn, then a no-help test that scores you at the end.",
  },
  {
    icon: "progress",
    title: "Evidence-based scores",
    text: "Five skills scored out of 10, each proved with a quote from your own answers.",
  },
  {
    icon: "mic",
    title: "Voice practice",
    text: "Speak your answers and see your speaking pace and filler words.",
  },
  {
    icon: "camera",
    title: "Body language signals",
    text: "Eye contact, posture, hand movement and how you listen. Video never leaves your device.",
  },
  {
    icon: "team",
    title: "Team leadership",
    text: "Lead a meeting with three AI teammates who each have a different personality.",
  },
  {
    icon: "resume",
    title: "Resume check",
    text: "Get a score, missing keywords and better wording for your resume.",
  },
  {
    icon: "vision",
    title: "Vision board",
    text: "Pin your career goals and get personal affirmations that keep you practising.",
  },
];

const steps = [
  {
    title: "Choose your target",
    text: "Pick the role and the company you are preparing for.",
  },
  {
    title: "Face the interviewer",
    text: "Type or speak your answers. The interviewer reacts to what you really say.",
  },
  {
    title: "Review your debrief",
    text: "Every score points to a quote, with one clear action for your next attempt.",
  },
];

const fairPoints = [
  "Everyone is graded on the same five skills.",
  "The AI judges only what you said, never your name, accent, age or gender.",
  "Camera video is processed in your browser and is never saved. Only a few percentages are kept.",
  "Voice typing uses your browser speech service. We never store your audio.",
  "Every score must point to a quote, so you can see exactly why you got it.",
];

function SectionTitle({ title, text }: { title: string; text: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="font-display text-3xl font-bold sm:text-4xl">{title}</h2>
      <div className="mx-auto mt-5 h-1 w-24 rounded-full bg-teal" />
      <p className="mt-6 text-base leading-relaxed text-muted">{text}</p>
    </div>
  );
}

function Brand({ overHero }: { overHero: boolean }) {
  return (
    <a href="#top" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-teal to-accent text-white shadow-md shadow-teal/30">
        <Icon name="spark" className="h-5 w-5" />
      </span>
      <span
        className={
          "font-display text-2xl font-bold tracking-tight " +
          (overHero ? "text-white" : "text-ink")
        }
      >
        {BRAND}
      </span>
    </a>
  );
}

function NavThemeButton({ overHero }: { overHero: boolean }) {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // storage can be blocked; the theme still changes for this visit
    }
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={
        "flex h-10 w-10 items-center justify-center rounded-full border transition-colors " +
        (overHero
          ? "border-white/30 text-white/80 hover:text-white"
          : "border-line text-muted hover:text-ink")
      }
    >
      <Icon name={dark ? "sun" : "moon"} className="h-4 w-4" />
    </button>
  );
}

export default function Landing({ onStart }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  // This page scrolls inside its own full-screen layer, so listen there.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 40);
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  // Stop the page behind the layer from scrolling too.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div
      ref={rootRef}
      id="top"
      className="fixed inset-0 z-[60] overflow-y-auto scroll-smooth bg-paper text-ink"
    >
      {/* ---------- One floating header ---------- */}
      <header
        className={
          "fixed inset-x-0 top-0 z-[70] transition-all duration-300 " +
          (scrolled
            ? "border-b border-line bg-surface/85 py-3 backdrop-blur"
            : "py-5")
        }
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6">
          <Brand overHero={!scrolled} />

          <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={
                  "transition-colors " +
                  (scrolled
                    ? "text-muted hover:text-ink"
                    : "text-white/80 hover:text-white")
                }
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <NavThemeButton overHero={!scrolled} />
            <button
              onClick={onStart}
              className={
                "hidden rounded-full px-4 py-2 text-sm font-medium transition-colors sm:block " +
                (scrolled
                  ? "text-muted hover:text-ink"
                  : "text-white/80 hover:text-white")
              }
            >
              Sign in
            </button>
            <button
              onClick={onStart}
              className="rounded-fullrounded-full bg-spark px- px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-spark/30 transition rounded-full bg-spark px-"
            >
              Get started
            </button>
          </div>
        </div>
      </header>

      {/* ---------- Hero (dark in both themes) ---------- */}
      <section className="relative isolate flex min-h-screen items-center overflow-hidden bg-[#060A12] text-white">
        {HERO_IMAGE && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={HERO_IMAGE}
            alt=""
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-[#060A12]/70" />
        <div className="absolute -left-32 top-10 -z-10 h-96 w-96 animate-glow rounded-fullrounded-full bg-spark px-/30 blur-3xl" />
        <div
          className="absolute right-0 top-40 -z-10 h-[28rem] w-[28rem] animate-glow rounded-full bg-teal/20 blur-3xl"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="mx-auto grid w-full max-w-6xl items-center gap-14 px-6 pb-20 pt-36 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium uppercase tracking-widest backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-fullrounded-full bg-spark px-" />
              AI job simulator
            </p>
            <h1
              className="mt-6 animate-fade-up font-display text-5xl font-bold leading-[1.05] sm:text-6xl lg:text-7xl"
              style={{ animationDelay: "100ms" }}
            >
              Master the art of{" "}
              <span className="italic text-[#FF6B81]">interviews.</span>
            </h1>
            <p
              className="mt-6 max-w-xl animate-fade-up text-lg leading-relaxed text-white/75"
              style={{ animationDelay: "200ms" }}
            >
              Practise with an AI interviewer who reacts to what you actually
              say. Get an honest score card that quotes your own answers.
            </p>
            <div
              className="mt-9 flex animate-fade-up flex-wrap items-center gap-4"
              style={{ animationDelay: "300ms" }}
            >
              <button
                onClick={onStart}
                className="flex items-center gap-2 rounded-fullrounded-full bg-spark px- px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-spark/30 transition hover:-translate-y-0.5 rounded-full bg-spark px-"
              >
                Start practising
                <Icon name="arrow" className="h-4 w-4" />
              </button>
              <a
                href="#how"
                className="rounded-full border border-white/30 px-8 py-3.5 text-sm font-semibold transition hover:bg-white/10"
              >
                See how it works
              </a>
            </div>
            <dl
              className="mt-12 grid max-w-md animate-fade-up grid-cols-3 gap-6"
              style={{ animationDelay: "400ms" }}
            >
              {[
                ["6", "questions"],
                ["5", "skills scored"],
                ["4", "interviewer styles"],
              ].map(([n, label]) => (
                <div key={label}>
                  <dt className="font-display text-3xl font-bold">{n}</dt>
                  <dd className="mt-1 text-xs uppercase tracking-wide text-white/60">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Floating sample card */}
          <div
            className="relative hidden animate-fade-up lg:block"
            style={{ animationDelay: "350ms" }}
          >
            <div className="animate-float rounded-2xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-md">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/60">
                Sample debrief
              </p>
              <div className="mt-4 flex items-end justify-between">
                <p className="font-display text-xl font-bold">Communication</p>
                <p className="text-sm font-semibold">8/10</p>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-white/15">
                <div className="h-full w-4/5 rounded-full bg-teal" />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-white/80">
                <span className="font-semibold text-white">Evidence: </span>
                &ldquo;I split the work by strengths and checked in every
                morning.&rdquo;
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/60">
                <span className="font-semibold text-white/80">Next time: </span>
                Add one number that shows the result.
              </p>
            </div>
            <div
              className="absolute -bottom-6 -left-6 animate-float rounded-full bg-surface px-4 py-2 text-xs font-semibold text-ink shadow-lg"
              style={{ animationDelay: "1.5s" }}
            >
              Eye contact: Good
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section id="features" className="scroll-mt-24 px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <SectionTitle
              title="Everything you need to practise like it is real"
              text="One place for interviews, team situations, your resume and your goals, with feedback you can trust."
            />
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 100} className="h-full">
                <div className="h-full rounded-2xl border border-line bg-surface p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-chip text-brand">
                    <Icon name={f.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-6 font-display text-xl font-bold">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {f.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section
        id="how"
        className="scroll-mt-24 border-y border-line bg-surface px-6 py-24"
      >
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <SectionTitle
              title="How it works"
              text="Three simple steps from first answer to a clear plan for next time."
            />
          </Reveal>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 120}>
                <p className="font-display text-6xl font-bold text-teal">
                  {i + 1}
                </p>
                <h3 className="mt-3 font-display text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Fairness ---------- */}
      <section id="fair" className="scroll-mt-24 px-6 py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Built to be fair and private
            </h2>
            <div className="mt-5 h-1 w-24 rounded-full bg-teal" />
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
              Feedback only helps if you can trust it. Here is exactly how{" "}
              {BRAND} treats you and your data.
            </p>
          </Reveal>
          <Reveal delay={150}>
            <ul className="space-y-4">
              {fairPoints.map((p) => (
                <li
                  key={p}
                  className="flex items-start gap-4 rounded-2xl border border-line bg-surface p-5"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-chip text-brand">
                    <Icon name="check" className="h-4 w-4" />
                  </span>
                  <span className="text-sm leading-relaxed">{p}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ---------- Final call to action ---------- */}
      <section className="px-6 pb-24">
        <Reveal>
          <div className="mx-auto max-w-3xl rounded-3xl border border-line bg-surface p-10 text-center shadow-xl shadow-black/5 sm:p-14">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Begin your <span className="italic text-spark">journey</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted">
              Create a free account and run your first practice interview in
              about ten minutes.
            </p>
            <button
              onClick={onStart}
              className="mt-8 rounded-fullrounded-full bg-spark px- px-9 py-3.5 text-sm font-semibold text-white shadow-lg shadow-spark/30 transition hover:-translate-y-0.5 rounded-full bg-spark px-"
            >
              Create my free account
            </button>
          </div>
        </Reveal>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-line px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-display text-xl font-bold">
              {BRAND}
              <span className="text-spark">.</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              Practise real work situations before your first job.
            </p>
          </div>
          <nav className="flex gap-6 text-sm text-muted">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-ink">
                {l.label}
              </a>
            ))}
          </nav>
          <p className="text-xs text-muted">&copy; 2026 {BRAND}</p>
        </div>
      </footer>
    </div>
  );
}