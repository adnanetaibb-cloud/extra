import type { ReactNode } from "react";
import AdminShell, { type AdminNavItem } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { getDashboardStats, getSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Administration — Agafay Hamdan Desert",
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const session = await requireAdmin();
  const [settings, stats] = await Promise.all([getSettings(), getDashboardStats()]);

  const nav: AdminNavItem[] = [
    { href: "/admin", label: "Tableau de bord", icon: "grid" },
    { href: "/admin/bookings", label: "Réservations", icon: "calendar", badge: stats.bookingsPending },
    { href: "/admin/activities", label: "Activités", icon: "sun" },
    { href: "/admin/packages", label: "Forfaits", icon: "box" },
    { href: "/admin/menu", label: "Restaurant & thé", icon: "food" },
    { href: "/admin/gallery", label: "Galerie photos", icon: "image" },
    { href: "/admin/reviews", label: "Avis clients", icon: "star", badge: stats.reviewsPending },
    { href: "/admin/home", label: "Page d'accueil", icon: "sparkle" },
    { href: "/admin/faq", label: "Questions fréquentes", icon: "message" },
    { href: "/admin/messages", label: "Boîte de réception", icon: "mail", badge: stats.messagesUnread },
    { href: "/admin/settings", label: "Paramètres du site", icon: "settings" },
    { href: "/admin/profile", label: "Profil administrateur", icon: "user" },
  ];

  return (
    <AdminShell user={{ name: session.name, email: session.email }} nav={nav} siteName={settings.siteName}>
      {children}
    </AdminShell>
  );
}
