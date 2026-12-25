import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Bell, ChevronRight } from "lucide-react";

import { useAuth } from "@/components/auth-context";
import { notificationsQuery } from "@/lib/queries";
import { supabase } from "@/lib/supabase";

export function useNotifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const query = useQuery({ ...notificationsQuery(user?.id ?? ""), enabled: Boolean(user) });
  const items = query.data ?? [];

  const open = (item: (typeof items)[number]) => {
    void navigate({ href: item.to });
    if (!item.unread) return;
    // Failing to mark it as read is harmless: it just stays unread.
    void supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", item.id)
      .then(() => queryClient.invalidateQueries({ queryKey: ["notifications"] }));
  };
  return { query, items, open };
}

export function NotificationBell() {
  const navigate = useNavigate();
  const { items, open } = useNotifications();
  const unread = items.filter((item) => item.unread).length;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="relative grid size-11 place-items-center rounded-lg text-muted-foreground hover:bg-primary-tint hover:text-primary-hover"
          aria-label={unread ? `Bildirişlər, ${unread} oxunmamış` : "Bildirişlər"}
        >
          <Bell className="size-5" aria-hidden="true" />
          {unread > 0 ? (
            <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-accent text-[11px] font-bold text-foreground">
              {unread}
            </span>
          ) : null}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-[min(380px,calc(100vw-32px))] rounded-2xl border border-border bg-surface p-2 shadow-card-hover"
        >
          <div className="flex items-center justify-between px-3 py-2">
            <p className="font-heading text-lg font-semibold">Bildirişlər</p>
            <DropdownMenu.Item
              onSelect={() => void navigate({ to: "/bildirisler" })}
              className="flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-primary-hover outline-hidden focus:bg-primary-tint"
            >
              Hamısı
            </DropdownMenu.Item>
          </div>
          {items.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">Hələ bildiriş yoxdur.</p>
          ) : null}
          {items.slice(0, 5).map((item) => (
            <DropdownMenu.Item
              key={item.id}
              onSelect={() => open(item)}
              className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm leading-6 outline-hidden focus:bg-primary-tint ${item.unread ? "bg-primary-tint" : "bg-surface"}`}
            >
              <span
                className={`size-2 shrink-0 rounded-full ${item.unread ? "bg-primary" : "bg-transparent"}`}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">{item.text}</span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
