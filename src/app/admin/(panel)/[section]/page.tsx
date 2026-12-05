import type { Metadata } from "next";
import EntityManager, { type AdminField } from "@/components/admin/EntityManager";
import { BookingsManager, MessagesManager, ProfileForm, SettingsForm } from "@/components/admin/AdminForms";
import { Icon } from "@/components/ui/Icons";
import { requireAdmin } from "@/lib/auth";
import {
  getActivities,
  getApprovedReviews,
  getBookings,
  getContactMessages,
  getFaqs,
  getFoodMenu,
  getGallery,
  getHomeSections,
  getPackages,
  getSettings,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const LABELS: Record<string, string> = {
  add: "Ajouter",
  edit: "Modifier",
  delete: "Supprimer",
  save: "Enregistrer",
  cancel: "Annuler",
  search: "Rechercher…",
  upload: "Téléverser une image",
  uploadMany: "Téléverser plusieurs images",
  confirmTitle: "Confirmer la suppression",
  confirmText: "Cette action est définitive et supprimera l'élément :",
  records: "élément(s)",
  all: "Tous",
  active: "Publiés",
  inactive: "Masqués",
  yes: "Oui",
  no: "Non",
  empty: "Aucun élément pour le moment. Cliquez sur « Ajouter » pour en créer un.",
};

const ICON_OPTIONS = ["camel", "quad", "buggy", "tea", "food", "sunset", "sun", "sparkle", "camera", "users", "shield", "star"].map(
  (v) => ({ value: v, label: v }),
);

const tri = (base: string, label: string, type: "text" | "textarea" = "text"): AdminField[] => [
  { name: `${base}Fr`, label: `${label} — Français`, type, ...(type === "textarea" ? { rows: 4 } : {}) },
  { name: `${base}En`, label: `${label} — English`, type, ...(type === "textarea" ? { rows: 4 } : {}) },
  { name: `${base}Ar`, label: `${label} — العربية`, type, ...(type === "textarea" ? { rows: 4 } : {}) },
];

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  return { title: `Admin — ${section}`, robots: { index: false, follow: false } };
}

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  await requireAdmin();
  const { section } = await params;
  const settings = await getSettings();

  if (section === "activities") {
    const items = await getActivities({ includeInactive: true });
    return (
      <EntityManager
        entity="activities"
        title="Gestion des activités"
        subtitle="Ajoutez un nombre illimité d'activités, modifiez les prix, durées, photos et la visibilité."
        initialItems={items}
        titleField="titleFr"
        imageField="image"
        columns={["price", "duration", "featured"]}
        labels={LABELS}
        fields={[
          ...tri("title", "Titre"),
          ...tri("description", "Description", "textarea"),
          { name: "price", label: "Prix (MAD)", type: "number", hint: "Laisser vide = « Prix sur demande » sur le site." },
          { name: "duration", label: "Durée (minutes)", type: "number" },
          { name: "icon", label: "Icône", type: "select", options: ICON_OPTIONS },
          { name: "image", label: "Photo principale", type: "image" },
          { name: "images", label: "Galerie de l'activité", type: "images" },
          { name: "slug", label: "Slug (URL)", type: "text", hint: "Généré automatiquement si laissé vide." },
          { name: "featured", label: "Mettre en avant sur la page d'accueil", type: "switch" },
          { name: "active", label: "Publiée sur le site", type: "switch" },
        ]}
      />
    );
  }

  if (section === "packages") {
    const [pkgs, acts] = await Promise.all([getPackages({ includeInactive: true }), getActivities({ includeInactive: true })]);
    const items = pkgs.map((p) => ({ ...p, activityIds: p.includedActivities.map((a) => a.id) }));
    return (
      <EntityManager
        entity="packages"
        title="Gestion des forfaits"
        subtitle="Forfaits illimités : prix, promotions, activités incluses, badges, mise en avant et ordre d'affichage."
        initialItems={items}
        titleField="titleFr"
        imageField="image"
        columns={["price", "promoPrice", "badge", "showOnHome"]}
        labels={LABELS}
        fields={[
          ...tri("title", "Nom du forfait"),
          ...tri("description", "Description", "textarea"),
          { name: "price", label: "Prix (MAD)", type: "number", hint: "Laisser vide = « Prix sur demande »." },
          { name: "promoPrice", label: "Prix promotionnel (MAD)", type: "number", hint: "Le pourcentage de réduction est calculé automatiquement." },
          { name: "duration", label: "Durée (minutes)", type: "number" },
          {
            name: "badge",
            label: "Badge",
            type: "select",
            options: [
              { value: "", label: "Aucun" },
              { value: "bestseller", label: "Meilleure vente" },
              { value: "special", label: "Offre spéciale" },
            ],
          },
          {
            name: "activityIds",
            label: "Activités incluses",
            type: "multiselect",
            options: acts.map((a) => ({ value: a.id, label: a.titleFr })),
            hint: "Ces activités s'affichent dans la liste « Inclus dans ce forfait ».",
          },
          { name: "image", label: "Photo principale", type: "image" },
          { name: "images", label: "Photos du forfait", type: "images" },
          { name: "slug", label: "Slug (URL)", type: "text" },
          { name: "featured", label: "Meilleure vente (featured)", type: "switch" },
          { name: "showOnHome", label: "Afficher sur la page d'accueil", type: "switch" },
          { name: "active", label: "Publié sur le site", type: "switch" },
        ]}
      />
    );
  }

  if (section === "menu") {
    const menu = await getFoodMenu({ includeInactive: true });
    return (
      <div className="space-y-14">
        <EntityManager
          entity="food-items"
          title="Gestion des plats"
          subtitle="Ajoutez, modifiez, supprimez et réorganisez les plats du restaurant et du thé marocain."
          initialItems={menu.categories.flatMap((c) => c.items).concat(menu.uncategorized)}
          titleField="nameFr"
          imageField="image"
          columns={["categoryId", "price"]}
          labels={LABELS}
          fields={[
            {
              name: "categoryId",
              label: "Catégorie",
              type: "select",
              options: [
                { value: "", label: "— Sans catégorie —" },
                ...menu.categories.map((c) => ({ value: c.id, label: c.nameFr })),
              ],
            },
            ...tri("name", "Nom du plat"),
            ...tri("description", "Description", "textarea"),
            { name: "price", label: "Prix (MAD)", type: "number" },
            { name: "image", label: "Photo", type: "image" },
            { name: "active", label: "Publié", type: "switch" },
          ]}
        />
        <EntityManager
          entity="food-categories"
          title="Catégories du menu"
          subtitle="Petit-déjeuner, déjeuner, dîner, thé marocain, plats traditionnels…"
          initialItems={menu.categories}
          titleField="nameFr"
          columns={["slug"]}
          labels={LABELS}
          fields={[
            ...tri("name", "Nom de la catégorie"),
            ...tri("description", "Description", "textarea"),
            { name: "slug", label: "Slug (ancre)", type: "text" },
            { name: "active", label: "Visible sur le site", type: "switch" },
          ]}
        />
      </div>
    );
  }

  if (section === "gallery") {
    const items = await getGallery({ includeInactive: true });
    const categories = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
    return (
      <EntityManager
        entity="gallery"
        title="Gestion de la galerie"
        subtitle="Téléversez plusieurs photos, classez-les par catégorie, modifiez titres et descriptions, réorganisez."
        initialItems={items}
        titleField="titleFr"
        imageField="url"
        columns={["category"]}
        labels={LABELS}
        fields={[
          { name: "url", label: "Photo", type: "image" },
          ...tri("title", "Titre"),
          ...tri("description", "Description", "textarea"),
          {
            name: "category",
            label: "Catégorie",
            type: "select",
            options: [
              ...categories.map((c) => ({ value: c, label: c })),
              { value: "desert", label: "desert" },
              { value: "camel", label: "camel" },
              { value: "adventure", label: "adventure" },
              { value: "camp", label: "camp" },
              { value: "sunset", label: "sunset" },
            ],
            hint: "Choisissez une catégorie existante (les filtres de la galerie publique se génèrent automatiquement).",
          },
          { name: "active", label: "Publiée", type: "switch" },
        ]}
      />
    );
  }

  if (section === "reviews") {
    const items = await getApprovedReviews({ includeUnapproved: true });
    return (
      <EntityManager
        entity="reviews"
        title="Avis clients"
        subtitle="Approuvez, mettez en avant ou supprimez les avis. Seuls les avis approuvés apparaissent sur le site."
        initialItems={items}
        titleField="name"
        columns={["rating", "featured", "createdAt"]}
        toggleField="approved"
        sortable={false}
        labels={{ ...LABELS, active: "Approuvés", inactive: "En attente", empty: "Aucun avis pour le moment." }}
        fields={[
          { name: "name", label: "Nom du client", type: "text" },
          { name: "country", label: "Pays", type: "text" },
          { name: "rating", label: "Note (1 à 5)", type: "number" },
          { name: "comment", label: "Commentaire", type: "textarea", rows: 5, full: true },
          { name: "approved", label: "Approuvé (visible sur le site)", type: "switch" },
          { name: "featured", label: "Mis en avant", type: "switch" },
        ]}
      />
    );
  }

  if (section === "home") {
    const [sections] = await Promise.all([getHomeSections()]);
    const heroFields: AdminField[] = [
      { name: "heroImage", label: "Image de la bannière principale", type: "image", full: true },
      ...tri("heroTitle", "Titre principal"),
      ...tri("heroSubtitle", "Sous-titre", "textarea"),
      { name: "tagline", label: "Signature (petit texte au-dessus du titre)", type: "text", full: true },
      ...tri("aboutTitle", "Titre de la présentation"),
      ...tri("aboutText", "Texte de présentation", "textarea"),
    ];
    return (
      <div className="space-y-14">
        <SettingsForm
          settings={settings}
          fields={heroFields}
          labels={{ ...LABELS, saved: "Modifications enregistrées ✓" }}
          title="Bannière & présentation"
          subtitle="Titre principal, sous-titre, images et texte de présentation de l'entreprise."
        />
        <EntityManager
          entity="sections"
          title="Sections de la page d'accueil"
          subtitle="Titres, textes et images de chaque section. Désactivez une section pour la masquer."
          initialItems={sections}
          titleField="titleFr"
          imageField="image"
          columns={["sectionKey"]}
          labels={LABELS}
          fields={[
            {
              name: "sectionKey",
              label: "Clé de la section",
              type: "select",
              options: ["about", "why", "packages", "dining", "gallery", "reviews", "faq"].map((k) => ({
                value: k,
                label: k,
              })),
              hint: "Ne changez la clé que si vous savez ce que vous faites.",
            },
            ...tri("title", "Titre"),
            ...tri("text", "Texte", "textarea"),
            { name: "image", label: "Image", type: "image" },
            { name: "active", label: "Visible", type: "switch" },
          ]}
        />
        <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6">
          <h3 className="font-display text-xl font-semibold text-sand-100">Activités & forfaits en avant</h3>
          <p className="mt-2 text-sm text-sand-200/60">
            La sélection des contenus mis en avant sur la page d'accueil se fait directement dans les modules
            « Activités » (champ <span className="text-gold-400">Mettre en avant</span>) et « Forfaits » (champ{" "}
            <span className="text-gold-400">Afficher sur la page d'accueil</span>).
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href="/admin/activities" className="inline-flex items-center gap-2 rounded-xl border border-white/12 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-sand-200/75 hover:border-gold-500 hover:text-gold-400">
              <Icon name="sun" className="h-4 w-4" /> Activités
            </a>
            <a href="/admin/packages" className="inline-flex items-center gap-2 rounded-xl border border-white/12 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-sand-200/75 hover:border-gold-500 hover:text-gold-400">
              <Icon name="box" className="h-4 w-4" /> Forfaits
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (section === "faq") {
    const items = await getFaqs();
    return (
      <EntityManager
        entity="faqs"
        title="Questions fréquentes"
        subtitle="Les questions et réponses apparaissent sur la page d'accueil (avec données structurées FAQPage)."
        initialItems={items}
        titleField="questionFr"
        columns={["active"]}
        labels={LABELS}
        fields={[
          ...tri("question", "Question"),
          ...tri("answer", "Réponse", "textarea"),
          { name: "active", label: "Publiée", type: "switch" },
        ]}
      />
    );
  }

  if (section === "bookings") {
    const items = await getBookings();
    return (
      <BookingsManager
        initial={items}
        whatsapp={settings.whatsapp}
        labels={{
          title: "Gestion des réservations",
          subtitle:
            "Une demande n'est pas une réservation confirmée : validez, annulez ou clôturez chaque demande, puis contactez le client sur WhatsApp.",
          search: "Référence, nom, téléphone, formule…",
          allStatus: "Tous les statuts",
          status_pending: "En attente",
          status_confirmed: "Confirmée",
          status_cancelled: "Annulée",
          status_completed: "Terminée",
          empty: "Aucune réservation pour le moment.",
          details: "Détails",
          delete: "Supprimer",
          fItem: "Formule choisie",
          fType: "Type",
          fDate: "Date souhaitée",
          fPeople: "Participants",
          fPhone: "Téléphone",
          fCreated: "Reçue le",
          fMessage: "Message du client",
          fNote: "Note interne (non visible par le client)",
        }}
      />
    );
  }

  if (section === "messages") {
    const items = await getContactMessages();
    return (
      <MessagesManager
        initial={items}
        labels={{
          title: "Boîte de réception",
          subtitle: "Messages envoyés depuis le formulaire de contact du site.",
          empty: "Aucun message reçu pour le moment.",
          markRead: "Marquer comme lu",
          markUnread: "Marquer non lu",
          reply: "Répondre",
          delete: "Supprimer",
        }}
      />
    );
  }

  if (section === "settings") {
    return (
      <SettingsForm
        settings={settings as unknown as Record<string, never>}
        labels={{ ...LABELS, saved: "Paramètres enregistrés ✓" }}
        title="Paramètres du site"
        subtitle="Identité, coordonnées, WhatsApp, localisation Google Maps, logo, réseaux sociaux et SEO."
        fields={[
          { name: "siteName", label: "Nom de l'entreprise", type: "text" },
          { name: "tagline", label: "Signature / baseline", type: "text" },
          { name: "whatsapp", label: "Numéro WhatsApp (format international)", type: "text", hint: "Ex. +212626227796" },
          { name: "whatsappDisplay", label: "Numéro affiché sur le site", type: "text" },
          { name: "email", label: "Adresse e-mail", type: "text" },
          { name: "location", label: "Localisation (texte)", type: "text" },
          {
            name: "mapEmbedUrl",
            label: "URL d'intégration Google Maps",
            type: "text",
            full: true,
            hint: "Google Maps → Partager → Intégrer une carte → copier la valeur de src (https://www.google.com/maps/embed?pb=…).",
          },
          { name: "logoUrl", label: "Logo", type: "image" },
          { name: "heroImage", label: "Image de la bannière d'accueil", type: "image" },
          { name: "ogImage", label: "Image de partage (Open Graph)", type: "image" },
          { name: "facebook", label: "Facebook (URL)", type: "text" },
          { name: "instagram", label: "Instagram (URL)", type: "text" },
          { name: "tiktok", label: "TikTok (URL)", type: "text" },
          { name: "youtube", label: "YouTube (URL)", type: "text" },
          { name: "seoTitle", label: "Titre SEO principal", type: "text", full: true },
          { name: "seoDescription", label: "Méta-description", type: "textarea", rows: 3, full: true },
          {
            name: "seoKeywords",
            label: "Mots-clés SEO (séparés par des virgules)",
            type: "textarea",
            rows: 3,
            full: true,
          },
        ]}
      />
    );
  }

  if (section === "profile") {
    const session = await requireAdmin();
    return (
      <ProfileForm
        user={{ name: session.name, email: session.email }}
        labels={{
          title: "Profil administrateur",
          subtitle: "Gérez votre compte, votre e-mail de connexion et votre mot de passe.",
          account: "Informations du compte",
          password: "Changer le mot de passe",
          name: "Nom affiché",
          current: "Mot de passe actuel",
          next: "Nouveau mot de passe (8 caractères minimum)",
          confirm: "Confirmer le nouveau mot de passe",
          updatePassword: "Mettre à jour le mot de passe",
          saved: "Profil mis à jour ✓",
          passwordChanged: "Mot de passe mis à jour ✓",
          mismatch: "Les mots de passe ne correspondent pas.",
          save: "Enregistrer",
        }}
      />
    );
  }

  return (
    <div className="rounded-2xl border border-dashed border-white/12 p-14 text-center">
      <Icon name="sparkle" className="mx-auto h-8 w-8 text-gold-400" />
      <h2 className="font-display mt-4 text-2xl font-semibold text-sand-100">Section introuvable</h2>
      <p className="mt-2 text-sm text-sand-200/60">
        Le module « {section} » n'existe pas. Utilisez le menu latéral pour accéder aux modules disponibles.
      </p>
      <a href="/admin" className="mt-6 inline-block rounded-xl bg-gold-500 px-6 py-3 text-xs font-bold uppercase tracking-widest text-night-900">
        Tableau de bord
      </a>
    </div>
  );
}
