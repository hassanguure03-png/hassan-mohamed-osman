"use client";

import {
  acceptInvite,
  AuthError,
  handleAuthCallback,
  login,
  logout,
  refreshSession,
  requestPasswordRecovery,
  updateUser,
} from "@netlify/identity";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Field, inputClass, Notice } from "@/components/admin/field";
import { Button } from "@/components/ui/button";

type Step =
  | { name: "checking" | "sign-in" | "forgot" | "recovery" }
  | { name: "invite"; token: string };

/** The library often keeps the server's answer one level down, in `cause`. */
function statusOf(problem: unknown) {
  if (!(problem instanceof AuthError)) return undefined;
  const cause = problem.cause as { status?: unknown } | undefined;
  return problem.status ?? (typeof cause?.status === "number" ? cause.status : undefined);
}

/** A full page load, so the server sees the new session. */
const openDashboard = () => window.location.replace("/admin");

/** Sign-in, first password and forgotten password, all through Netlify Identity. */
export function AdminAuth({ refusedEmail }: { refusedEmail: string | null }) {
  const [step, setStep] = useState<Step>({ name: "checking" });
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // An emailed link works once, so it must not be handled twice.
    if (started.current) return;
    started.current = true;

    (async () => {
      try {
        const result = await handleAuthCallback();
        if (result?.type === "invite" && result.token) {
          return setStep({ name: "invite", token: result.token });
        }
        if (result?.type === "recovery") return setStep({ name: "recovery" });
        if (result) return openDashboard();
        // Signed in earlier, but the one-hour pass ran out while the page was closed.
        if (!refusedEmail && (await refreshSession())) return openDashboard();
      } catch {
        if (window.location.hash) {
          setError("Link-gan wuu dhacay ama hore ayaa loo isticmaalay. Mid cusub codso.");
        }
      }
      setStep({ name: "sign-in" });
    })();
  }, [refusedEmail]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setError(null);
    setNotice(null);
    setBusy(true);

    try {
      if (step.name === "forgot") {
        await requestPasswordRecovery(email);
        setNotice("Haddii email-kaasi diiwaangashan yahay, link baa loo diray. Inbox-ka iyo spam-ka ka eeg.");
        setStep({ name: "sign-in" });
        setBusy(false);
        return;
      }
      if (step.name === "invite") {
        // Accepting an invite does not set the cookie the server reads; signing in does.
        const user = await acceptInvite(step.token, password);
        await login(user.email ?? "", password);
      } else if (step.name === "recovery") await updateUser({ password });
      else await login(email, password);
      openDashboard();
    } catch (problem) {
      const status = statusOf(problem);
      if (step.name === "sign-in" && (status === 400 || status === 401)) {
        setError("Email-ka ama password-ka waa khalad.");
      } else if (step.name === "invite" && status && status < 500) {
        setError("Link-gan wuu dhacay ama hore ayaa loo isticmaalay. Invite cusub ka dir Netlify.");
      } else if (status === 404 && step.name === "sign-in") {
        setError("Login-ka weli lama shidin. Netlify ka shid Identity.");
      } else if (step.name === "forgot" && status === 404) {
        setError("Email-kaas lama helin.");
      } else {
        setError("Wax baa khaldamay. Internet-ka hubi, kadibna mar kale isku day.");
      }
      setBusy(false);
    }
  }

  const go = (name: "sign-in" | "forgot") => () => {
    setError(null);
    setNotice(null);
    setStep({ name });
  };

  if (step.name === "checking") {
    return (
      <p role="status" className="shell text-lead py-24 text-muted-foreground">
        Waa la furayaa…
      </p>
    );
  }

  const newPassword = step.name === "invite" || step.name === "recovery";
  const copy = {
    "sign-in": { title: "Gal dashboard-ka", button: "Gal" },
    forgot: { title: "Password cusub codso", button: "Ii soo dir link" },
    invite: { title: "Dooro password-kaaga", button: "Kaydi oo gal" },
    recovery: { title: "Dooro password cusub", button: "Kaydi oo gal" },
  }[step.name];

  return (
    <div className="shell grid min-h-dvh place-items-center py-12">
      <div className="w-full max-w-[27rem] rounded-[1.5rem] bg-white p-6 shadow-frame md:p-10">
        <h1 className="font-display text-[2rem] leading-tight tracking-[-0.03em]">{copy.title}</h1>
        {refusedEmail && !newPassword ? (
          <div className="mt-6 grid gap-5">
            <Notice kind="error">{refusedEmail} ma laha oggolaansho dashboard-kan.</Notice>
            <Button
              size="lg"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                await logout().catch(() => undefined);
                openDashboard();
              }}
            >
              Ka bax oo email kale ku gal
            </Button>
          </div>
        ) : (
          <form key={step.name} onSubmit={submit} className="mt-6 grid gap-5">
            {error && <Notice kind="error">{error}</Notice>}
            {notice && <Notice kind="success">{notice}</Notice>}
            {!newPassword && (
              <Field id="email" label="Email">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  className={inputClass}
                />
              </Field>
            )}
            {step.name !== "forgot" && (
              <Field
                id="password"
                label="Password"
                hint={newPassword ? "Ugu yaraan 10 xaraf. Ha isticmaalin mid meel kale kuu yaal." : undefined}
              >
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={newPassword ? "new-password" : "current-password"}
                  minLength={newPassword ? 10 : undefined}
                  aria-describedby={newPassword ? "password-hint" : undefined}
                  required
                  className={inputClass}
                />
              </Field>
            )}
            <Button type="submit" size="lg" disabled={busy}>
              {busy ? "Sug…" : copy.button}
            </Button>
            {!newPassword && (
              <button
                type="button"
                onClick={step.name === "forgot" ? go("sign-in") : go("forgot")}
                className="text-link justify-self-start py-1 font-semibold text-brand"
              >
                {step.name === "forgot" ? "Ku noqo login-ka" : "Password-ka ma illowday?"}
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
