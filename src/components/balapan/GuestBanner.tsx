import { useEffect, useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";

/** Thin top banner for anonymous (demo) sessions; linking an email keeps all their data. */
export function GuestBanner({ account = false }: { account?: boolean }) {
  const { t } = useI18n();
  const [guest, setGuest] = useState(false);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) setGuest(Boolean(data.user?.is_anonymous));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setGuest(Boolean(session?.user.is_anonymous)));
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (!guest) return null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { error: err } = await supabase.auth.updateUser({ email: email.trim(), password }, { emailRedirectTo: `${window.location.origin}/today` });
      if (err) throw err;
      setSentTo(email.trim());
      setPassword("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(/already|exists|registered/i.test(msg) ? t("guest.emailTaken") : t("auth.error", { message: msg }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {account ? <Button className="mt-3 w-full" onClick={() => setOpen(true)}>{t("guest.saveTitle")}</Button> : <div className="flex items-center gap-2 bg-warm-soft text-warm-foreground px-4 py-1.5 text-sm" role="status">
        <p className="min-w-0 flex-1 font-semibold leading-tight">{t("guest.banner")}</p>
        <Button size="sm" className="min-h-11 shrink-0 rounded-full px-3" onClick={() => setOpen(true)}>{t("guest.save")}</Button>
      </div>}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>{t("guest.saveTitle")}</DialogTitle>
            <DialogDescription>{t("guest.saveText")}</DialogDescription>
          </DialogHeader>
          {sentTo ? (
            <div className="text-center" role="status">
              <MailCheck className="mx-auto size-10 text-success" aria-hidden />
              <p className="mt-3 font-semibold">{t("guest.sent", { email: sentTo })}</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="guest-email" className="font-bold">{t("auth.email")}</Label>
                <Input id="guest-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-2xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="guest-password" className="font-bold">{t("auth.password")}</Label>
                <Input id="guest-password" type="password" required minLength={6} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-2xl" />
                <p className="text-xs text-muted-foreground">{t("auth.passwordHint")}</p>
              </div>
              {error && <p role="alert" className="rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
              <Button type="submit" size="lg" className="w-full" disabled={busy}>{t("guest.saveCta")}</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
