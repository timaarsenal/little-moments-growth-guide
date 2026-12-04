import { useEffect, useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Images, LogOut, Pencil, Repeat } from "lucide-react";

import { GuestBanner } from "@/components/balapan/GuestBanner";
import { AppShell } from "@/components/balapan/AppShell";
import { NOTIFY_PREF, WeeklyNotifier } from "@/components/balapan/WeeklyNotifier";
import { LangSwitch } from "@/components/balapan/LangSwitch";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { ageInMonths, hhmm, localTodayISO } from "@/lib/age";
import { parseNaps } from "@/lib/sleep";
import { BASE_INTERESTS, extraInterestsFor } from "@/lib/types";
import { cn } from "@/lib/utils";
import { profileQuery } from "@/lib/profile";
import { replanToday } from "@/lib/replan";
import { CITIES, DEFAULT_CITY, isCity, type CityKey } from "@/lib/weather";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Профиль — Balapan" },
      { name: "description", content: "Профиль малыша, режим дня и свободное время родителей." },
      { property: "og:title", content: "Профиль — Balapan" },
      { property: "og:description", content: "Профиль малыша и режим дня." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery),
  component: Profile,
});

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-bold">{value}</span>
    </div>
  );
}

function Profile() {
  const { t, age } = useI18n();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: profile } = useSuspenseQuery(profileQuery);
  const { user } = Route.useRouteContext();
  const update = useMutation({
    mutationFn: async (patch: { bilingual?: boolean; city?: string; interest_tags?: string[] }) => {
      const { error } = await supabase.from("child_profiles").update(patch).eq("user_id", user.id);
      if (error) throw error;
      await replanToday(user.id, queryClient);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: profileQuery.queryKey });
      toast.success(t("profileX.saved"));
    },
    onError: (err) => toast.error(t("common.error", { message: err instanceof Error ? err.message : String(err) })),
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", search: { mode: "signin" }, replace: true });
  }

  const [notify, setNotify] = useState(false);
  useEffect(() => {
    setNotify(typeof Notification !== "undefined" && Notification.permission === "granted" && localStorage.getItem(NOTIFY_PREF) === "on");
  }, []);
  async function toggleNotify(on: boolean) {
    if (!on) { localStorage.setItem(NOTIFY_PREF, "off"); setNotify(false); return; }
    if (typeof Notification === "undefined") { toast.error(t("weekly.notifyDenied")); return; }
    if (window.top !== window.self) { toast.error(t("weekly.notifyFrame")); return; }
    const perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (perm !== "granted") { toast.error(t("weekly.notifyDenied")); return; }
    localStorage.setItem(NOTIFY_PREF, "on");
    setNotify(true);
  }

  const [editingInterests, setEditingInterests] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const months = profile ? ageInMonths(profile.birth_date, localTodayISO()) : 0;
  const extras = extraInterestsFor(months);
  const allBase = !!profile && BASE_INTERESTS.every((x) => profile.interest_tags.includes(x));
  const moreOpen = showMore || allBase;
  const visibleTags = profile
    ? [...new Set<string>([...BASE_INTERESTS, ...(moreOpen ? extras : []), ...profile.interest_tags])]
    : [];

  const min = (n: number) => (n === 0 ? t("onboarding.none") : t("common.minutes", { n }));

  return (
    <AppShell>
      <h1 className="mt-2 text-3xl font-bold">{t("profile.title")}</h1>
      {profile && <>
        <section className="mt-6 border-b border-border pb-6">
          <h2 className="font-bold text-muted-foreground">{t("profile.childAndDay")}</h2>
          <p className="mt-2 text-2xl font-bold">{profile.child_name}</p>
          <p className="text-muted-foreground">{age(months)}</p>
          <div className="mt-3">
            <Row label={t("onboarding.wake")} value={hhmm(profile.wake_time)} />
            <Row label={t("profile.naps")} value={parseNaps(profile.naps).map((nap) => `${nap.start}–${nap.end}`).join(", ") || t("profile.napsNone")} />
            <Row label={t("onboarding.bed")} value={hhmm(profile.bed_time)} />
          </div>
          <Button asChild variant="soft" className="mt-3 w-full"><Link to="/onboarding"><Pencil aria-hidden />{t("profile.edit")}</Link></Button>
        </section>
        <section className="border-b border-border py-6">
          <h2 className="font-bold text-muted-foreground">{t("profile.family")}</h2>
          <h3 className="mt-3 font-bold">{t("profile.windows")}</h3>
          <Row label={t("onboarding.morning")} value={min(profile.morning_minutes)} />
          <Row label={t("onboarding.evening")} value={min(profile.evening_minutes)} />
          <Row label={t("onboarding.weekend")} value={min(profile.weekend_minutes)} />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button asChild variant="soft" className="h-auto min-h-11 whitespace-normal"><Link to="/rituals"><Repeat className="shrink-0" aria-hidden />{t("profileX.rituals")}</Link></Button>
            <Button asChild variant="soft" className="h-auto min-h-11 whitespace-normal"><Link to="/moments"><Images className="shrink-0" aria-hidden />{t("profileX.moments")}</Link></Button>
          </div>
        </section>
        <section id="interests" className="scroll-mt-28 border-b border-border py-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-bold text-muted-foreground">{t("profile.interests")}</h2>
            <Button variant="ghost" onClick={() => setEditingInterests((value) => !value)} aria-expanded={editingInterests}>{t(editingInterests ? "profile.doneInterests" : "profile.changeInterests")}</Button>
          </div>
          <p className="mt-1 font-bold">{t("weekly.newInterests")}</p>
          {!editingInterests ? <ul className="mt-3 flex flex-wrap gap-2">
            {profile.interest_tags.map((tag) => <li key={tag} className="rounded-full bg-primary-soft px-3 py-2 text-sm font-bold text-primary">{t(`interests.${tag}`)}</li>)}
            {profile.interests && <li className="break-words rounded-full bg-muted px-3 py-2 text-sm">{profile.interests}</li>}
            {!profile.interest_tags.length && !profile.interests && <li className="text-sm text-muted-foreground">{t("profile.noInterests")}</li>}
          </ul> : <>
            <p className="mt-2 text-xs text-muted-foreground">{t("profile.interestsHint")}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {visibleTags.map((tag) => {
                const selected = profile.interest_tags.includes(tag);
                return <li key={tag}><Button type="button" variant="outline" aria-pressed={selected} disabled={update.isPending}
                  onClick={() => update.mutate({ interest_tags: selected ? profile.interest_tags.filter((value) => value !== tag) : [...profile.interest_tags, tag] })}
                  className={cn("min-h-11 rounded-full border-2 px-4", selected ? "border-primary bg-primary-soft text-primary" : "border-border bg-card text-muted-foreground")}>{t(`interests.${tag}`)}</Button></li>;
              })}
              {profile.interests && <li className="break-words rounded-full bg-muted px-3 py-2 text-sm">{profile.interests}</li>}
            </ul>
            {!allBase && <Button variant="ghost" className="mt-3" onClick={() => setShowMore((value) => !value)}>{moreOpen ? t("interests.less") : t("interests.more")}</Button>}
            {moreOpen && <p className="mt-1 text-xs text-muted-foreground">{t("interests.moreHint")}</p>}
          </>}
        </section>
        <section className="space-y-5 border-b border-border py-6">
          <h2 className="font-bold text-muted-foreground">{t("profile.settings")}</h2>
          <div className="flex items-center justify-between gap-3"><span className="font-bold">{t("profile.language")}</span><LangSwitch /></div>
          <div className="flex items-start justify-between gap-3">
            <div><Label htmlFor="bilingual" className="text-base font-bold">{t("kazakh.setting")}</Label><p className="mt-1 text-sm text-muted-foreground">{t("kazakh.settingHint")}</p></div>
            <Switch id="bilingual" className="shrink-0" checked={profile.bilingual} disabled={update.isPending} onCheckedChange={(value) => update.mutate({ bilingual: value })} />
          </div>
          <div className="space-y-2"><Label htmlFor="city" className="text-base font-bold">{t("profileX.city")}</Label>
            <Select value={isCity(profile.city) ? profile.city : DEFAULT_CITY} onValueChange={(value) => update.mutate({ city: value })} disabled={update.isPending}>
              <SelectTrigger id="city" className="h-12 rounded-2xl text-base"><SelectValue /></SelectTrigger>
              <SelectContent>{(Object.keys(CITIES) as CityKey[]).map((city) => <SelectItem key={city} value={city}>{t(`cities.${city}`)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <WeeklyNotifier months={months} name={profile.child_name} />
          <div className="flex items-start justify-between gap-3">
            <div><Label htmlFor="weekly-notify" className="text-base font-bold">{t("weekly.notify")}</Label><p className="text-sm text-muted-foreground">{t("weekly.notifyHint")}</p></div>
            <Switch id="weekly-notify" className="shrink-0" checked={notify} onCheckedChange={(value) => void toggleNotify(value)} />
          </div>
        </section>
      </>}
      <section className="py-6">
        <h2 className="font-bold text-muted-foreground">{t("profile.account")}</h2>
        <p className="mt-2 break-all font-semibold">{user.is_anonymous ? t("guest.accountStatus") : user.email}</p>
        <GuestBanner account />
        <Button variant="outline" size="lg" className="mt-4 w-full" onClick={signOut}><LogOut aria-hidden />{t("profile.signOut")}</Button>
      </section>
    </AppShell>
  );
}
