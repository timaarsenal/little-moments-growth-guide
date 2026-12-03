import { Link, useNavigate } from "@tanstack/react-router";
import { MailCheck, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Brand } from "@/components/balapan/Brand";
import { Chick } from "@/components/illustrations";
import { Disclaimer } from "@/components/balapan/Disclaimer";
import { LangSwitch } from "@/components/balapan/LangSwitch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { localTodayISO } from "@/lib/age";
import { startGuest } from "@/lib/guest";

export type AuthMode = "signin" | "signup" | "forgot";

export function AuthScreen({ mode }: { mode: AuthMode }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [resetTo, setResetTo] = useState<string | null>(null);

  // Someone who is already signed in has nothing to do on this screen.
  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data, error: err }) => {
      if (active && !err && data.user) void navigate({ to: "/today", replace: true });
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  function friendly(err: unknown): string {
    const code = (err as { code?: string } | null)?.code ?? "";
    const msg = err instanceof Error ? err.message : String(err);
    if (code === "invalid_credentials" || /invalid login/i.test(msg)) return t("auth.wrongPassword");
    if (code === "email_not_confirmed" || /not confirmed/i.test(msg)) return t("auth.notConfirmed");
    if (code === "user_already_exists" || /already registered/i.test(msg)) return t("auth.alreadyRegistered");
    if (code.includes("rate_limit") || /rate limit/i.test(msg)) return t("auth.tooMany");
    return t("auth.error", { message: msg });
  }

  async function tryAsGuest() {
    setBusy(true);
    setError(null);
    try {
      await startGuest(localTodayISO(), t("guest.childName"));
      await navigate({ to: "/today" });
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "forgot") {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (err) throw err;
        setResetTo(email);
      } else if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (err) throw err;
        // A confirmed address comes back without identities: it already has an account.
        if (data.user && data.user.identities?.length === 0) {
          setError(t("auth.alreadyRegistered"));
          return;
        }
        if (data.session) {
          await navigate({ to: "/today" });
        } else {
          setSentTo(email);
        }
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        await navigate({ to: "/today" });
      }
    } catch (err) {
      setError(friendly(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-background bg-warm-glow">
      <header className="flex items-center justify-between px-5 py-3">
        <Brand />
        <LangSwitch />
      </header>

      <main className="flex flex-1 flex-col px-5 pb-6">
        <Chick className="mx-auto mt-2 size-28" />
        {resetTo ? (
          <div className="mt-10 rounded-3xl bg-card p-6 text-center shadow-soft animate-pop-in" role="status">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-success">
              <MailCheck className="size-8" aria-hidden />
            </span>
            <p className="mt-4 text-lg font-semibold">{t("auth.resetSent", { email: resetTo })}</p>
            <Button asChild variant="outline" className="mt-6 w-full">
              <Link to="/" search={{ mode: "signin" }} onClick={() => setResetTo(null)}>{t("auth.signIn")}</Link>
            </Button>
          </div>
        ) : sentTo ? (
          <div className="mt-10 rounded-3xl bg-card p-6 text-center shadow-soft animate-pop-in">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-success">
              <MailCheck className="size-8" aria-hidden />
            </span>
            <p className="mt-4 text-lg font-semibold">{t("auth.checkEmail", { email: sentTo })}</p>
            <Button asChild variant="outline" className="mt-6 w-full">
              <Link to="/" search={{ mode: "signin" }} onClick={() => setSentTo(null)}>
                {t("auth.signIn")}
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <h1 className="mt-8 text-3xl font-bold">
              {mode === "signup" ? t("auth.titleUp") : mode === "forgot" ? t("auth.forgotTitle") : t("auth.titleIn")}
            </h1>
            <p className="mt-2 text-muted-foreground">{mode === "forgot" ? t("auth.forgotSubtitle") : t("auth.subtitle")}</p>

            {mode !== "forgot" && (
              <div className="mt-6">
                <Button type="button" size="lg" variant="soft" className="w-full" disabled={busy} onClick={() => void tryAsGuest()}>
                  <Sparkles aria-hidden />
                  {t("guest.try")}
                </Button>
                <p className="mt-2 text-center text-sm text-muted-foreground">{t("guest.tryHint")}</p>
                <div className="mt-5 flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="h-px flex-1 bg-border" />
                  {t("guest.or")}
                  <span className="h-px flex-1 bg-border" />
                </div>
              </div>
            )}

            <form onSubmit={onSubmit} className="mt-5 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-base font-bold">
                  {t("auth.email")}
                </Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-14 rounded-2xl bg-card px-4 text-lg"
                />
              </div>
              {mode !== "forgot" && <div className="space-y-2">
                <Label htmlFor="password" className="text-base font-bold">
                  {t("auth.password")}
                </Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-14 rounded-2xl bg-card px-4 text-lg"
                />
                {mode === "signup" && (
                  <p className="text-sm text-muted-foreground">{t("auth.passwordHint")}</p>
                )}
                {mode === "signin" && (
                  <Link to="/" search={{ mode: "forgot" }} onClick={() => setError(null)} className="block text-right text-sm font-bold text-primary underline">
                    {t("auth.forgot")}
                  </Link>
                )}
              </div>}

              {error && (
                <p role="alert" className="rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </p>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={busy}>
                {mode === "signup" ? t("auth.signUp") : mode === "forgot" ? t("auth.sendLink") : t("auth.signIn")}
              </Button>
            </form>

            <Button asChild variant="link" className="mt-4">
              <Link to="/" search={{ mode: mode === "signin" ? "signup" : "signin" }} onClick={() => setError(null)}>
                {mode === "signin" ? t("auth.toSignUp") : t("auth.toSignIn")}
              </Link>
            </Button>
          </>
        )}

        <Disclaimer className="mt-auto pt-10" />
      </main>
    </div>
  );
}
