import Link from "next/link";
import { Icon } from "@/components/ui/Icons";
import { requireAdmin } from "@/lib/auth";
import { getDashboardStats, getSettings } from "@/lib/queries";
import { formatDate, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-gold-500/15 text-gold-300 border-gold-500/30",
  confirmed: "bg-[#25D366]/15 text-[#4ade80] border-[#25D366]/30",
  cancelled: "bg-red-500/15 text-red-300 border-red-500/30",
  completed: "bg-sky-500/15 text-sky-300 border-sky-500/30",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  cancelled: "Annulée",
  completed: "Terminée",
};

export default async function AdminDashboard() {
  const session = await requireAdmin();
  const [stats, settings] = await Promise.all([getDashboardStats(), getSettings()]);

  const cards = [
    { label: "Réservations totales", value: stats.bookingsTotal, icon: "calendar", href: "/admin/bookings" },
    { label: "En attente", value: stats.bookingsPending, icon: "clock", href: "/admin/bookings" },
    { label: "Confirmées", value: stats.bookingsConfirmed, icon: "check", href: "/admin/bookings" },
    { label: "Terminées", value: stats.bookingsCompleted, icon: "star", href: "/admin/bookings" },
    { label: "Activités", value: stats.activitiesCount, icon: "sun", href: "/admin/activities" },
    { label: "Forfaits", value: stats.packagesCount, icon: "box", href: "/admin/packages" },
    { label: "Avis en attente", value: stats.reviewsPending, icon: "message", href: "/admin/reviews" },
    { label: "Messages non lus", value: stats.messagesUnread, icon: "mail", href: "/admin/messages" },
  ];

  const alerts: Array<{ text: string; href: string; level: "warn" | "info" }> = [];
  if (stats.activitiesWithoutPrice > 0 || stats.packagesWithoutPrice > 0) {
    alerts.push({
      text: `${stats.activitiesWithoutPrice} activité(s) et ${stats.packagesWithoutPrice} forfait(s) n'ont pas encore de prix. Le site affiche « Prix sur demande » tant qu'ils ne sont pas définis.`,
      href: "/admin/activities",
      level: "warn",
    });
  }
  if (!settings.mapEmbedUrl) {
    alerts.push({
      text: "L'emplacement Google Maps n'est pas configuré — la page Contact affiche un encart vide.",
      href: "/admin/settings",
      level: "info",
    });
  }
  if (stats.reviewsApproved === 0) {
    alerts.push({
      text: "Aucun avis client approuvé : la section avis de la page d'accueil est vide.",
      href: "/admin/reviews",
      level: "info",
    });
  }
  if (!settings.instagram && !settings.facebook) {
    alerts.push({ text: "Aucun réseau social renseigné dans les paramètres.", href: "/admin/settings", level: "info" });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 border-b border-white/8 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="tracking-luxe text-[10px] font-bold uppercase text-gold-400">
            {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-sand-100 sm:text-4xl">
            Bonjour {session.name}
          </h1>
          <p className="mt-1 text-sm text-sand-200/60">
            Pilotez {settings.siteName} : contenu, réservations et paramètres, sans toucher au code.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-3 text-xs font-bold uppercase tracking-widest text-night-900 hover:bg-gold-400"
          >
            <Icon name="calendar" className="h-4 w-4" /> Réservations
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-xl border border-white/12 px-5 py-3 text-xs font-bold uppercase tracking-widest text-sand-200/75 hover:border-gold-500 hover:text-gold-400"
          >
            <Icon name="eye" className="h-4 w-4" /> Voir le site
          </Link>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert, i) => (
            <Link
              key={i}
              href={alert.href}
              className={
                "flex items-start gap-3 rounded-2xl border px-5 py-4 text-sm transition-colors " +
                (alert.level === "warn"
                  ? "border-gold-500/30 bg-gold-500/[0.07] text-gold-200 hover:bg-gold-500/[0.12]"
                  : "border-white/10 bg-white/[0.03] text-sand-200/75 hover:border-gold-500/40")
              }
            >
              <Icon name="sparkle" className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="flex-1">{alert.text}</span>
              <Icon name="chevronRight" className="mt-0.5 h-4 w-4 shrink-0 rtl:rotate-180" />
            </Link>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group rounded-2xl border border-white/8 bg-white/[0.03] p-6 transition-all hover:-translate-y-0.5 hover:border-gold-500/40 hover:bg-white/[0.06]"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-night-900 text-gold-400 transition-colors group-hover:bg-gold-500 group-hover:text-night-900">
                <Icon name={card.icon} className="h-5 w-5" />
              </span>
              <Icon name="arrowRight" className="h-4 w-4 text-sand-200/30 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
            </div>
            <p className="font-display mt-5 text-4xl font-bold text-sand-100">{card.value}</p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-sand-200/50">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-white/8 bg-white/[0.03] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-sand-100">Dernières demandes</h2>
            <Link href="/admin/bookings" className="text-[11px] font-bold uppercase tracking-widest text-gold-400 hover:text-gold-300">
              Tout voir
            </Link>
          </div>
          {stats.latestBookings.length === 0 ? (
            <p className="mt-6 rounded-xl border border-dashed border-white/12 p-8 text-center text-sm text-sand-200/50">
              Aucune demande de réservation pour l'instant. Les demandes envoyées depuis le site apparaîtront ici.
            </p>
          ) : (
            <div className="mt-5 space-y-2">
              {stats.latestBookings.map((b) => (
                <div key={b.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/8 bg-night-800/50 p-3.5">
                  <span className="font-mono text-[10px] text-gold-400" dir="ltr">{b.reference}</span>
                  <span className="text-sm font-semibold text-sand-100">{b.fullName}</span>
                  <span className="text-xs text-sand-200/55">{b.itemTitle}</span>
                  <span className="ms-auto flex items-center gap-3">
                    <span className="text-[11px] text-sand-200/45">{formatDate(b.date, "fr")}</span>
                    <span className={"rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest " + (STATUS_STYLE[b.status] ?? "")}>
                      {STATUS_LABEL[b.status] ?? b.status}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/8 bg-white/[0.03] p-6">
          <h2 className="font-display text-xl font-semibold text-sand-100">Raccourcis</h2>
          <div className="mt-5 grid gap-2">
            {[
              { href: "/admin/activities", label: "Ajouter une activité", icon: "plus" },
              { href: "/admin/packages", label: "Créer un forfait", icon: "plus" },
              { href: "/admin/gallery", label: "Téléverser des photos", icon: "upload" },
              { href: "/admin/home", label: "Modifier la page d'accueil", icon: "sparkle" },
              { href: "/admin/menu", label: "Mettre à jour le menu", icon: "food" },
              { href: "/admin/settings", label: "Paramètres & réseaux sociaux", icon: "settings" },
            ].map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                className="flex items-center gap-3 rounded-xl border border-white/8 px-4 py-3 text-sm text-sand-200/75 transition-colors hover:border-gold-500/40 hover:text-gold-300"
              >
                <Icon name={link.icon} className="h-4 w-4" /> {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-6 rounded-xl border border-white/8 bg-night-900/50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-sand-200/40">Sécurité</p>
            <p className="mt-2 text-xs leading-relaxed text-sand-200/60">
              Session administrateur signée (HMAC-SHA256), mot de passe hashé avec scrypt. Toutes les écritures
              passent par <code className="text-gold-400/80">/api/admin</code> et vérifient la session côté serveur.
            </p>
            <p className="mt-2 text-[11px] text-sand-200/40">
              Dernière connexion de ce compte : {formatDateTime(new Date(), "fr")}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
