"use client";

import StarEdge from "./StarEdge";

import { useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "@/lib/supabase";

const inputClass =
  "mt-2 w-full rounded-2xl border border-line bg-paper px-3 py-3 text-sm text-ink " +
  "focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";
const labelClass =
  "block text-xs font-semibold uppercase tracking-wide text-muted";

export default function AuthBox() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const credentials = { email, password };
    const { error: authError } = isSignUp
      ? await supabase.auth.signUp(credentials)
      : await supabase.auth.signInWithPassword(credentials);
    if (authError) setError(authError.message);
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-md animate-scale-in">
      <div className="rounded-3xl border border-line bg-surface p-8 shadow-xl shadow-black/5">
        <h1 className="font-display text-3xl font-bold">
          {isSignUp ? "Begin your journey" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Your practice sessions are saved to your account so you can track
          progress.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className={labelClass} htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="relative w-full rounded-fullrounded-full bg-spark px- py-3.5 text-sm font-semibold text-white shadow-lg shadow-spark/30 transition rounded-full bg-spark px- disabled:opacity-50"
          >
            {loading ? "Please wait..." : isSignUp ? "Create account" : "Sign in"}
            <StarEdge />
</button>
        </form>

        <button
          onClick={() => setIsSignUp(!isSignUp)}
          className="mt-5 text-sm text-muted hover:text-ink"
        >
          {isSignUp
            ? "Already have an account? Sign in"
            : "New here? Create an account"}
        </button>
      </div>
    </div>
  );
}