import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { AppShell } from "@/components/balapan/AppShell";
import { useI18n } from "@/i18n";
import { deleteEmptyThreads, NEW_THREAD, threadsQuery } from "@/lib/chat";
import { profileQuery } from "@/lib/profile";

export const Route = createFileRoute("/_authenticated/assistant/")({
  validateSearch: (search: Record<string, unknown>): { activity?: string } =>
    typeof search["activity"] === "string" ? { activity: search["activity"] } : {},
  head: () => ({
    meta: [
      { title: "Помощник — Balapan" },
      { name: "description", content: "Переписки с ИИ-помощником Balapan: поддержка родителей и обсуждение занятий." },
      { property: "og:title", content: "Помощник — Balapan" },
      { property: "og:description", content: "Поддержка родителей и обсуждение занятий малыша в Balapan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await deleteEmptyThreads(context.user.id);
    return Promise.all([
    context.queryClient.ensureQueryData(threadsQuery(context.user.id)),
    context.queryClient.ensureQueryData(profileQuery),
  ]);
  },
  component: Threads,
});

function Threads() {
  const { t } = useI18n();
  const { user } = Route.useRouteContext();
  const { activity } = Route.useSearch();
  const { data: threads } = useSuspenseQuery(threadsQuery(user.id));
  const navigate = useNavigate();
  useEffect(() => {
    const existing = activity ? threads.find((thread) => thread.activity_key === activity) : threads[0];
    void navigate({ to: "/assistant/$threadId", params: { threadId: existing?.id ?? NEW_THREAD }, search: activity ? { activity } : {}, replace: true });
  }, [activity, threads, navigate]);
  return <AppShell fill><div className="flex flex-1 items-center justify-center" role="status"><Loader2 className="size-8 animate-spin text-primary" aria-label={t("assistant.thinking")} /></div></AppShell>;
}
