"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useSession } from "../../lib/useSession";
import SetupNotice from "../../components/SetupNotice";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  // Only allow redirects to pages inside this app.
  const rawNext = params.get("next") || "/";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

  const { session, loading } = useSession();
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Already logged in? Go straight on.
  useEffect(() => {
    if (!loading && session) router.replace(next);
  }, [loading, session, next, router]);

  if (!supabase) return <SetupNotice />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (mode === "signup" && password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    const creds = { email: email.trim(), password };
    const { data, error } =
      mode === "login"
        ? await supabase.auth.signInWithPassword(creds)
        : await supabase.auth.signUp(creds);
    setBusy(false);

    if (error) {
      setError(error.message);
      return;
    }
    if (!data.session) {
      // Happens only if "Confirm email" is still turned on in Supabase.
      setError(
        "Account created, but Supabase is waiting for email confirmation. Turn off “Confirm email” in your Supabase project (Authentication → Sign In / Providers → Email)."
      );
      return;
    }
    router.replace(next);
  }

  return (
    <div className="auth">
      <h1>{mode === "login" ? "Log in" : "Create an account"}</h1>
      <p className="subtitle">
        {mode === "login"
          ? "Log in to save splits and see your history."
          : "Sign up with your email and a password. No confirmation email needed."}
      </p>

      <section className="card">
        <div className="tabs">
          <button
            type="button"
            className={`toggle ${mode === "login" ? "on" : ""}`}
            onClick={() => { setMode("login"); setError(""); }}
          >
            Log in
          </button>
          <button
            type="button"
            className={`toggle ${mode === "signup" ? "on" : ""}`}
            onClick={() => { setMode("signup"); setError(""); }}
          >
            Sign up
          </button>
        </div>

        <form className="stack" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={busy}>
            {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
