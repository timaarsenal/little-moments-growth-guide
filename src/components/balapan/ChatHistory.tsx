import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { History } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { formatShortDate, useI18n } from "@/i18n";
import { threadsQuery } from "@/lib/chat";
import { threadTitle } from "@/lib/chat-title";

export function ChatHistory({ userId, disabled = false }: { userId: string; disabled?: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { data: threads } = useSuspenseQuery(threadsQuery(userId));
  return <>
    <Button size="icon" variant="ghost" disabled={disabled} aria-label={t("assistant.history")} title={t("assistant.history")} onClick={() => setOpen(true)}><History aria-hidden /></Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[80dvh] rounded-3xl">
        <DialogHeader><DialogTitle>{t("assistant.history")}</DialogTitle><DialogDescription>{t("assistant.historyTitle")}</DialogDescription></DialogHeader>
        <ul className="min-h-0 space-y-2 overflow-y-auto">
          {threads.map((thread) => <li key={thread.id}>
            <Button asChild variant="soft" className="h-auto w-full justify-start py-3">
              <Link to="/assistant/$threadId" params={{ threadId: thread.id }} onClick={() => setOpen(false)}>
                <span className="min-w-0 text-left"><span className="block truncate font-bold">{threadTitle(thread.title, t)}</span><span className="block text-xs font-normal text-muted-foreground">{formatShortDate(new Date(thread.created_at))}</span></span>
              </Link>
            </Button>
          </li>)}
        </ul>
        {threads.length === 0 && <p className="py-6 text-center text-muted-foreground">{t("assistant.noChats")}</p>}
      </DialogContent>
    </Dialog>
  </>;
}