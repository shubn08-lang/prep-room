"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { STYLES } from "@/lib/prompts";
import { OTHER_STYLES, findOtherStyle } from "@/lib/interviewerStyles";
import { TOTAL_QUESTIONS } from "@/lib/config";
import { useSpeechInput } from "@/lib/useSpeechInput";
import { buildStat, summarizeVoice } from "@/lib/voice";
import { COMPANIES, LEVELS, companyFocus } from "@/lib/companies";
import type { Level } from "@/lib/companies";
import type {
  BodyReport,
  Debrief,
  InterviewerStyle,
  Message,
  Mode,
  SetupConfig,
  VoiceStat,
} from "@/lib/types";
import BodyCamera from "./BodyCamera";
import DebriefView from "./DebriefView";

type Company = { id: string; name: string; trend_notes: string | null };
type ChatItem = Message & { coachTip?: string };
type Stage = "setup" | "interview" | "debrief";
type StyleChoice = InterviewerStyle | "other" | "random";

// The style that is really used in one interview (random is decided once).
type Active = {
  style: InterviewerStyle; // base style sent to the server
  styleId?: string; // set for the 16 "Other" styles
  label: string;
  random: boolean;
};

const inputClass = "field";

const MODES: { value: Mode; title: string; text: string }[] = [
  {
    value: "practice",
    title: "Practice mode",
    text: "You get a short coach tip after every answer.",
  },
  {
    value: "test",
    title: "Test mode",
    text: "No help during the interview. Scored at the end.",
  },
];

function cardClass(selected: boolean) {
  const base = "block cursor-pointer rounded-2xl border p-4 transition-colors ";
  return (
    base +
    (selected
      ? "border-accent bg-surface ring-1 ring-accent"
      : "border-line bg-surface hover:border-muted")
  );
}

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong. Please try again.";
}

function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <span className="block text-sm font-medium">{label}</span>
      <div className="mt-2">{children}</div>
    </div>
  );
}

export default function InterviewSimulator({ userId }: { userId: string }) {
  const [stage, setStage] = useState<Stage>("setup");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [config, setConfig] = useState<{
    role: string;
    company: string;
    mode: Mode;
  }>({
    role: "",
    company: "",
    mode: "practice",
  });
  const [styleChoice, setStyleChoice] = useState<StyleChoice>("friendly");
  const [otherId, setOtherId] = useState<string>(OTHER_STYLES[0].id);
  const [active, setActive] = useState<Active | null>(null);
  const [chat, setChat] = useState<ChatItem[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [debrief, setDebrief] = useState<Debrief | null>(null);
  const [speakAloud, setSpeakAloud] = useState(false);
  const [lastStat, setLastStat] = useState<VoiceStat | null>(null);
  const [level, setLevel] = useState<Level>("junior");

  const endRef = useRef<HTMLDivElement>(null);
  const usedVoice = useRef(false);
  const voiceStatsRef = useRef<VoiceStat[]>([]);
  const bodySummaryRef = useRef<() => BodyReport | null>(() => null);
  const activeRef = useRef<Active | null>(null);

  const speech = useSpeechInput((text) => {
    usedVoice.current = true;
    setInput((prev) => (prev ? prev.trimEnd() + " " : "") + text);
  });

  useEffect(() => {
    supabase
      .from("company_profiles")
      .select("id, name, trend_notes")
      .order("name")
      .then(({ data }) => setCompanies(data ?? []));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, busy]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const savedNotes =
    companies.find((c) => c.name === config.company)?.trend_notes ?? "";
  const baseNotes = savedNotes || companyFocus(config.company);
  const hasNotes = Boolean(baseNotes);
  const levelInfo = LEVELS.find((l) => l.value === level) ?? LEVELS[1];
  const companyNotes = [
    baseNotes,
    `Candidate level: ${levelInfo.title}. ${levelInfo.guide}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  const roleForAi = `${config.role.trim()} (${levelInfo.title} level)`;
  const answered = chat.filter((m) => m.role === "user").length;
  const allAnswered = answered >= TOTAL_QUESTIONS;

  // Decide which style this interview will really use.
  function resolveStyle(): Active {
    if (styleChoice === "random") {
      const all: Active[] = [
        ...(Object.keys(STYLES) as InterviewerStyle[]).map((k) => ({
          style: k,
          label: STYLES[k].label,
          random: true,
        })),
        ...OTHER_STYLES.map((s) => ({
          style: "friendly" as InterviewerStyle,
          styleId: s.id,
          label: s.label,
          random: true,
        })),
      ];
      return all[Math.floor(Math.random() * all.length)];
    }
    if (styleChoice === "other") {
      const s = findOtherStyle(otherId) ?? OTHER_STYLES[0];
      return {
        style: "friendly",
        styleId: s.id,
        label: s.label,
        random: false,
      };
    }
    return {
      style: styleChoice,
      label: STYLES[styleChoice].label,
      random: false,
    };
  }

  function speak(text: string) {
    if (!speakAloud || typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  }

  function toggleMic() {
    if (speech.listening) {
      speech.stop();
    } else {
      stopSpeaking(); // so the microphone does not hear the interviewer
      speech.start();
    }
  }

  async function callApi(body: Record<string, unknown>) {
    const a = activeRef.current;
    if (!a) throw new Error("Please start the interview again.");
    const sendConfig: SetupConfig = {
      role: roleForAi,
      company: config.company,
      mode: config.mode,
      style: a.style,
      ...(a.styleId ? { styleId: a.styleId } : {}),
    };
    const res = await fetch("/api/groq-interview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, config: sendConfig }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Request failed.");
    return data;
  }

  async function startInterview() {
    if (!config.role.trim() || !config.company.trim()) {
      setError("Please enter the job role and the company.");
      return;
    }
    setError("");
    setBusy(true);
    setChat([]);
    setLastStat(null);
    voiceStatsRef.current = [];
    usedVoice.current = false;
    speech.resetSpan();

    const chosen = resolveStyle();
    activeRef.current = chosen;
    setActive(chosen);

    setStage("interview");
    try {
      const data = await callApi({
        action: "turn",
        companyNotes,
        messages: [],
      });
      setChat([{ role: "assistant", content: data.reply }]);
      speak(data.reply);
    } catch (e) {
      setError(errorMessage(e));
      setStage("setup");
    } finally {
      setBusy(false);
    }
  }

  async function finishInterview(finalChat: ChatItem[]) {
    const body = bodySummaryRef.current();
    const a = activeRef.current;
    speech.stop();
    stopSpeaking();
    setBusy(true);
    setError("");
    try {
      const transcript: Message[] = finalChat.map(({ role, content }) => ({
        role,
        content,
      }));
      const scored: Debrief = await callApi({
        action: "debrief",
        messages: transcript,
      });
      const voice = summarizeVoice(voiceStatsRef.current);

      const result: Debrief = { ...scored };
      if (voice) result.voice = voice;
      if (body) result.body = body;
      if (a) {
        result.styleLabel = a.label;
        result.styleWasRandom = a.random;
      }

      setDebrief(result);
      setStage("debrief");

      // Save the whole session for the Progress tab
      const { error: saveError } = await supabase.from("sessions").insert({
        user_id: userId,
        mode: config.mode,
        scenario_type: "interview",
        company: config.company,
        role: roleForAi,
        interviewer_style: a ? (a.styleId ?? a.style) : "friendly",
        transcript,
        debrief: result,
        overall_score: result.overall,
      });
      if (saveError) {
        setError(
          "Your debrief is ready, but saving it failed: " + saveError.message
        );
      }

      // Save each question and answer for the History tab
      const pairs = transcript.flatMap((m, i) =>
        m.role === "assistant" && transcript[i + 1]?.role === "user"
          ? [
              {
                user_id: userId,
                question: m.content,
                answer: transcript[i + 1].content,
                company: config.company,
                role: roleForAi,
                mode: config.mode,
              },
            ]
          : []
      );
      if (pairs.length > 0) {
        const { error: pairError } = await supabase
          .from("saved_questions")
          .insert(pairs);
        if (pairError) {
          console.error("saving questions failed:", pairError);
          setError(
            "Your questions could not be saved to History: " + pairError.message
          );
        }
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function sendAnswer() {
    const text = input.trim();
    if (!text || busy || allAnswered) return;

    speech.stop();
    stopSpeaking();

    const stat = usedVoice.current
      ? buildStat(text, speech.getSpanSeconds())
      : null;

    const next: ChatItem[] = [...chat, { role: "user", content: text }];
    setChat(next);
    setInput("");
    setBusy(true);
    setError("");

    try {
      const data = await callApi({
        action: "turn",
        companyNotes,
        messages: next.map(({ role, content }) => ({ role, content })),
      });

      if (stat) {
        voiceStatsRef.current = [...voiceStatsRef.current, stat];
        setLastStat(stat);
      } else {
        setLastStat(null);
      }
      usedVoice.current = false;
      speech.resetSpan();

      const withReply: ChatItem[] = [
        ...next,
        {
          role: "assistant",
          content: data.reply,
          coachTip: data.coachTip || undefined,
        },
      ];
      setChat(withReply);
      setBusy(false);
      speak(data.reply);
      if (data.finished) await finishInterview(withReply);
    } catch (e) {
      // put the answer back so the user does not lose it
      setChat(chat);
      setInput(text);
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  function restart() {
    stopSpeaking();
    speech.stop();
    setChat([]);
    setInput("");
    setDebrief(null);
    setError("");
    setLastStat(null);
    voiceStatsRef.current = [];
    activeRef.current = null;
    setActive(null);
    setStage("setup");
  }

  // ---------- Screen 3: debrief ----------
  if (stage === "debrief" && debrief) {
    return (
      <>
        {error && (
          <p className="mx-auto mb-4 max-w-3xl text-sm text-danger">{error}</p>
        )}
        <DebriefView debrief={debrief} onRestart={restart} />
      </>
    );
  }

  // ---------- Screen 1: setup ----------
  if (stage === "setup") {
    const otherInfo = findOtherStyle(otherId);

    return (
      <section className="mx-auto max-w-2xl">
        <h2 className="page-title">Set up your interview</h2>
        <p className="mt-1 text-sm text-muted">
          Choose the job, the company and how the interviewer should behave.
        </p>

        <div className="mt-8 space-y-7">
          <Field label="Job role you are applying for">
            <input
              className={inputClass}
              placeholder="For example: Junior Data Analyst"
              value={config.role}
              onChange={(e) => setConfig({ ...config, role: e.target.value })}
            />
          </Field>

          <Field label="Company">
            <input
              className={inputClass}
              list="company-list"
              placeholder="Pick a saved company or type your own"
              value={config.company}
              onChange={(e) =>
                setConfig({ ...config, company: e.target.value })
              }
            />
            <datalist id="company-list">
              {companies.map((c) => (
                <option key={c.id} value={c.name} />
              ))}
            </datalist>
            {hasNotes && (
              <p className="mt-2 text-xs text-muted">
                Saved company notes found. Questions will follow them.
              </p>
            )}
          </Field>

          <div>
            <span className="block text-sm font-medium">Popular companies</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {COMPANIES.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setConfig({ ...config, company: c.name })}
                  className={
                    "rounded-full border px-3 py-1 text-xs transition-colors " +
                    (config.company === c.name
                      ? "border-spark bg-spark text-white"
                      : "border-line bg-surface text-muted hover:text-ink")
                  }
                >
                  {c.name}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">
              Or type any company in the box above.
            </p>
          </div>

          <fieldset>
            <legend className="text-sm font-medium">Your level</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {LEVELS.map((l) => (
                <label key={l.value} className={cardClass(level === l.value)}>
                  <input
                    type="radio"
                    name="level"
                    className="sr-only"
                    checked={level === l.value}
                    onChange={() => setLevel(l.value)}
                  />
                  <span className="block text-sm font-medium">{l.title}</span>
                  <span className="mt-1 block text-xs text-muted">{l.text}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-medium">Interviewer behaviour</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {(Object.keys(STYLES) as InterviewerStyle[]).map((key) => (
                <label key={key} className={cardClass(styleChoice === key)}>
                  <input
                    type="radio"
                    name="style"
                    className="sr-only"
                    checked={styleChoice === key}
                    onChange={() => setStyleChoice(key)}
                  />
                  <span className="block text-sm font-medium">
                    {STYLES[key].label}
                  </span>
                  <span className="mt-1 block text-xs text-muted">
                    {STYLES[key].short}
                  </span>
                </label>
              ))}

              <label className={cardClass(styleChoice === "other")}>
                <input
                  type="radio"
                  name="style"
                  className="sr-only"
                  checked={styleChoice === "other"}
                  onChange={() => setStyleChoice("other")}
                />
                <span className="block text-sm font-medium">Other</span>
                <span className="mt-1 block text-xs text-muted">
                  Choose from {OTHER_STYLES.length} more behaviours.
                </span>
              </label>

              <label className={cardClass(styleChoice === "random")}>
                <input
                  type="radio"
                  name="style"
                  className="sr-only"
                  checked={styleChoice === "random"}
                  onChange={() => setStyleChoice("random")}
                />
                <span className="block text-sm font-medium">Random</span>
                <span className="mt-1 block text-xs text-muted">
                  A surprise. You find out who it was at the end.
                </span>
              </label>
            </div>

            {styleChoice === "other" && (
              <div className="mt-3">
                <select
                  className={inputClass}
                  value={otherId}
                  onChange={(e) => setOtherId(e.target.value)}
                  aria-label="Choose another interviewer behaviour"
                >
                  {OTHER_STYLES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
                {otherInfo && (
                  <p className="mt-2 text-xs text-muted">{otherInfo.blurb}</p>
                )}
              </div>
            )}
          </fieldset>

          <fieldset>
            <legend className="text-sm font-medium">Mode</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {MODES.map((m) => (
                <label
                  key={m.value}
                  className={cardClass(config.mode === m.value)}
                >
                  <input
                    type="radio"
                    name="mode"
                    className="sr-only"
                    checked={config.mode === m.value}
                    onChange={() => setConfig({ ...config, mode: m.value })}
                  />
                  <span className="block text-sm font-medium">{m.title}</span>
                  <span className="mt-1 block text-xs text-muted">{m.text}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {error && <p className="text-sm text-danger">{error}</p>}

          <button
            onClick={startInterview}
            disabled={busy}
            className="btn-primary"
          >
            Start interview
          </button>
        </div>
      </section>
    );
  }

  // ---------- Screen 2: interview ----------
  const progress =
    (Math.min(answered, TOTAL_QUESTIONS) / TOTAL_QUESTIONS) * 100;

  return (
    <section className="mx-auto flex max-w-3xl flex-col">
      <header className="border-b border-line pb-4">
        <h2 className="text-lg font-semibold">
          {config.role} at {config.company}
        </h2>
        <p className="text-sm text-muted">
          {active?.random ? "Surprise interviewer" : active?.label} |{" "}
          {levelInfo.title} |{" "}
          {config.mode === "practice" ? "Practice mode" : "Test mode"}
        </p>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-spark transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted">
          Question {Math.min(answered + 1, TOTAL_QUESTIONS)} of {TOTAL_QUESTIONS}
        </p>
      </header>

      <BodyCamera
        registerSummary={(fn) => {
          bodySummaryRef.current = fn;
        }}
      />

      <div className="mt-6 space-y-5">
        {chat.map((m, i) =>
          m.role === "assistant" ? (
            <div key={i} className="max-w-[85%] animate-fade-up">
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">
                Interviewer
              </p>
              <div className="whitespace-pre-wrap rounded-2xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed">
                {m.content}
              </div>
              {m.coachTip && (
                <div className="mt-2 border-l-2 border-accent pl-3 text-xs leading-relaxed text-muted">
                  <span className="font-semibold text-accent">Coach tip: </span>
                  {m.coachTip}
                </div>
              )}
            </div>
          ) : (
            <div key={i} className="ml-auto max-w-[85%] animate-fade-up">
              <p className="mb-1 text-right text-xs font-medium uppercase tracking-wide text-muted">
                You
              </p>
              <div className="whitespace-pre-wrap rounded-2xl bg-strong px-4 py-3 text-sm leading-relaxed text-white">
                {m.content}
              </div>
            </div>
          )
        )}
        {busy && (
          <p className="text-sm text-muted">
            {allAnswered
              ? "Preparing your debrief..."
              : "The interviewer is typing..."}
          </p>
        )}
        <div ref={endRef} />
      </div>

      <div className="sticky bottom-0 mt-6 border-t border-line bg-paper pb-2 pt-4">
        {error && <p className="mb-2 text-sm text-danger">{error}</p>}

        <div className="mb-2 flex items-center justify-between">
          {speech.supported ? (
            <button
              type="button"
              onClick={toggleMic}
              disabled={busy || allAnswered}
              className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium hover:border-muted disabled:opacity-50"
            >
              <span
                className={
                  "h-2 w-2 rounded-full " +
                  (speech.listening ? "animate-pulse bg-red-600" : "bg-muted")
                }
              />
              {speech.listening ? "Stop listening" : "Speak your answer"}
            </button>
          ) : (
            <p className="text-xs text-muted">
              Voice input works in Chrome or Edge.
            </p>
          )}
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
            <input
              type="checkbox"
              checked={speakAloud}
              onChange={(e) => {
                setSpeakAloud(e.target.checked);
                if (!e.target.checked) stopSpeaking();
              }}
            />
            Interviewer speaks aloud
          </label>
        </div>

        <textarea
          rows={3}
          className={inputClass}
          placeholder="Type your answer, or press Speak your answer. Enter to send, Shift+Enter for a new line."
          value={input}
          disabled={busy || allAnswered}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendAnswer();
            }
          }}
        />

        {speech.listening && (
          <p className="mt-2 text-xs text-muted">
            Listening... {speech.interim}
          </p>
        )}
        {speech.error && (
          <p className="mt-2 text-xs text-danger">{speech.error}</p>
        )}
        {lastStat && (
          <p className="mt-2 text-xs text-muted">
            Last spoken answer: {lastStat.words} words
            {lastStat.wpm !== null && `, about ${lastStat.wpm} words per minute`}
            {lastStat.fillerTotal > 0 &&
              `, ${lastStat.fillerTotal} filler word(s)`}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between">
          <button
            onClick={() => finishInterview(chat)}
            disabled={busy || answered < 1}
            className="text-sm text-muted hover:text-ink disabled:opacity-40"
          >
            Finish and get debrief
          </button>
          <button
            onClick={sendAnswer}
            disabled={busy || allAnswered || !input.trim()}
            className="btn-primary"
          >
            Send answer
          </button>
        </div>
      </div>
    </section>
  );
}