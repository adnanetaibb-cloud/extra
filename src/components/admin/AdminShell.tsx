"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Icon, Logo } from "@/components/ui/Icons";
import { LogoutButton } from "./AdminForms";
import { cn } from "@/lib/utils";

export type AdminNavItem = { href: string; label: string; icon: string; badge?: number };

export default function AdminShell({
  user,
  nav,
  siteName,
  children,
}: {
  user: { name: string; email: string };
  nav: AdminNavItem[];
  siteName: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-night-900 text-sand-100">
      {/* sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-50 flex w-72 flex-col border-e border-white/8 bg-night-800 transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "ltr:-translate-x-full rtl:translate-x-full",
        )}
      >
        <div className="flex items-center gap-3 border-b border-white/8 px-5 py-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-500/40 text-gold-400">
            <Logo className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="font-display truncate text-base font-semibold text-sand-100">{siteName}</p>
            <p className="tracking-luxe text-[9px] font-bold uppercase text-gold-400/70">Administration</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="ms-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/10 lg:hidden"
            aria-label="Fermer"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {nav.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-gold-500/15 text-gold-300 ring-1 ring-gold-500/30"
                    : "text-sand-200/65 hover:bg-white/5 hover:text-sand-100",
                )}
              >
                <Icon name={item.icon} className="h-4 w-4" />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge ? (
                  <span className="rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-bold text-night-900">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-white/8 p-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-sand-200/65 transition-colors hover:bg-white/5 hover:text-sand-100"
          >
            <Icon name="eye" className="h-4 w-4" /> Voir le site
          </Link>
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3.5 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-clay-900 font-display text-sm font-bold text-gold-300">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold text-sand-100">{user.name}</span>
              <span className="block truncate text-[10px] text-sand-200/50" dir="ltr">
                {user.email}
              </span>
            </span>
          </div>
          <LogoutButton label="Déconnexion" />
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 bg-night-900/70 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* main */}
      <div className="lg:ps-72">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/8 bg-night-900/85 px-4 py-3.5 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 lg:hidden"
            aria-label="Menu"
          >
            <Icon name="menu" className="h-4 w-4" />
          </button>
          <p className="text-xs font-semibold uppercase tracking-widest text-sand-200/50">
            {nav.find((n) => n.href === pathname)?.label ?? "Tableau de bord"}
          </p>
          <Link
            href="/"
            target="_blank"
            className="ms-auto hidden items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2 text-[11px] font-bold uppercase tracking-widest text-sand-200/70 hover:border-gold-500 hover:text-gold-400 sm:flex"
          >
            <Icon name="globe" className="h-3.5 w-3.5" /> Site public
          </Link>
        </header>
        <main className="px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
