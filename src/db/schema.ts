import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ */
/*  1. admin_users                                                     */
/* ------------------------------------------------------------------ */
export const adminUsers = pgTable(
  "admin_users",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull().default("Administrateur"),
    role: text("role").notNull().default("admin"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("admin_users_email_idx").on(t.email)],
);

/* ------------------------------------------------------------------ */
/*  2. activities                                                      */
/* ------------------------------------------------------------------ */
export const activities = pgTable(
  "activities",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    titleFr: text("title_fr").notNull().default(""),
    titleEn: text("title_en").notNull().default(""),
    titleAr: text("title_ar").notNull().default(""),
    descriptionFr: text("description_fr").notNull().default(""),
    descriptionEn: text("description_en").notNull().default(""),
    descriptionAr: text("description_ar").notNull().default(""),
    highlights: jsonb("highlights").notNull().default("[]"), // {fr,en,ar}[]
    price: integer("price"), // MAD — null = "prix sur demande"
    duration: integer("duration").notNull().default(60), // minutes
    image: text("image"),
    images: jsonb("images").notNull().default("[]"), // string[]
    icon: text("icon").notNull().default("sun"),
    active: boolean("active").notNull().default(true),
    featured: boolean("featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("activities_slug_idx").on(t.slug), index("activities_active_idx").on(t.active)],
);

/* ------------------------------------------------------------------ */
/*  3. packages                                                        */
/* ------------------------------------------------------------------ */
export const packages = pgTable(
  "packages",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    titleFr: text("title_fr").notNull().default(""),
    titleEn: text("title_en").notNull().default(""),
    titleAr: text("title_ar").notNull().default(""),
    descriptionFr: text("description_fr").notNull().default(""),
    descriptionEn: text("description_en").notNull().default(""),
    descriptionAr: text("description_ar").notNull().default(""),
    price: integer("price"),
    promoPrice: integer("promo_price"),
    discount: integer("discount"), // % calculated / manual
    includes: jsonb("includes").notNull().default("[]"), // {fr,en,ar}[]
    duration: integer("duration").notNull().default(60),
    image: text("image"),
    images: jsonb("images").notNull().default("[]"),
    badge: text("badge"), // "bestseller" | "special" | null
    active: boolean("active").notNull().default(true),
    featured: boolean("featured").notNull().default(false),
    showOnHome: boolean("show_on_home").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("packages_slug_idx").on(t.slug), index("packages_active_idx").on(t.active)],
);

/* ------------------------------------------------------------------ */
/*  4. package_activities                                              */
/* ------------------------------------------------------------------ */
export const packageActivities = pgTable(
  "package_activities",
  {
    id: serial("id").primaryKey(),
    packageId: integer("package_id")
      .notNull()
      .references(() => packages.id, { onDelete: "cascade" }),
    activityId: integer("activity_id")
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [
    uniqueIndex("package_activities_unique_idx").on(t.packageId, t.activityId),
    index("package_activities_package_idx").on(t.packageId),
  ],
);

/* ------------------------------------------------------------------ */
/*  5. food_categories                                                 */
/* ------------------------------------------------------------------ */
export const foodCategories = pgTable("food_categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull(),
  nameFr: text("name_fr").notNull().default(""),
  nameEn: text("name_en").notNull().default(""),
  nameAr: text("name_ar").notNull().default(""),
  descriptionFr: text("description_fr").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  descriptionAr: text("description_ar").notNull().default(""),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/*  6. food_items                                                      */
/* ------------------------------------------------------------------ */
export const foodItems = pgTable(
  "food_items",
  {
    id: serial("id").primaryKey(),
    categoryId: integer("category_id").references(() => foodCategories.id, {
      onDelete: "set null",
    }),
    nameFr: text("name_fr").notNull().default(""),
    nameEn: text("name_en").notNull().default(""),
    nameAr: text("name_ar").notNull().default(""),
    descriptionFr: text("description_fr").notNull().default(""),
    descriptionEn: text("description_en").notNull().default(""),
    descriptionAr: text("description_ar").notNull().default(""),
    price: integer("price"),
    image: text("image"),
    active: boolean("active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("food_items_category_idx").on(t.categoryId)],
);

/* ------------------------------------------------------------------ */
/*  7. gallery_images                                                  */
/* ------------------------------------------------------------------ */
export const galleryImages = pgTable("gallery_images", {
  id: serial("id").primaryKey(),
  titleFr: text("title_fr").notNull().default(""),
  titleEn: text("title_en").notNull().default(""),
  titleAr: text("title_ar").notNull().default(""),
  descriptionFr: text("description_fr").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  descriptionAr: text("description_ar").notNull().default(""),
  url: text("url").notNull(),
  category: text("category").notNull().default("desert"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/*  8. bookings                                                        */
/* ------------------------------------------------------------------ */
export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
    reference: text("reference").notNull(),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    itemType: text("item_type").notNull().default("package"), // activity | package | other
    itemId: integer("item_id"),
    itemTitle: text("item_title").notNull().default(""),
    date: text("date").notNull(),
    time: text("time").notNull().default("16:00"),
    adults: integer("adults").notNull().default(1),
    children: integer("children").notNull().default(0),
    message: text("message"),
    status: text("status").notNull().default("pending"), // pending|confirmed|cancelled|completed
    adminNote: text("admin_note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("bookings_reference_idx").on(t.reference),
    index("bookings_status_idx").on(t.status),
    index("bookings_created_idx").on(t.createdAt),
  ],
);

/* ------------------------------------------------------------------ */
/*  9. customer_reviews                                                */
/* ------------------------------------------------------------------ */
export const customerReviews = pgTable(
  "customer_reviews",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    country: text("country"),
    rating: integer("rating").notNull().default(5),
    comment: text("comment").notNull(),
    approved: boolean("approved").notNull().default(false),
    featured: boolean("featured").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("customer_reviews_approved_idx").on(t.approved)],
);

/* ------------------------------------------------------------------ */
/*  10. website_settings                                               */
/* ------------------------------------------------------------------ */
export const websiteSettings = pgTable("website_settings", {
  id: serial("id").primaryKey(),
  siteName: text("site_name").notNull().default("Agafay Hamdan Desert"),
  tagline: text("tagline").notNull().default("Désert d'Agafay — Marrakech, Maroc"),
  whatsapp: text("whatsapp").notNull().default("+212626227796"),
  whatsappDisplay: text("whatsapp_display").notNull().default("0626 22 77 96"),
  email: text("email").notNull().default("iissma42@gmail.com"),
  location: text("location").notNull().default("Désert d'Agafay, près de Marrakech, Maroc"),
  mapEmbedUrl: text("map_embed_url"),
  logoUrl: text("logo_url"),
  heroImage: text("hero_image").notNull().default("/images/hero-agafay.jpg"),
  heroTitleFr: text("hero_title_fr").notNull().default("Découvrez la magie du désert d'Agafay"),
  heroTitleEn: text("hero_title_en").notNull().default("Discover the magic of the Agafay Desert"),
  heroTitleAr: text("hero_title_ar").notNull().default("اكتشفوا سحر صحراء أكافاي"),
  heroSubtitleFr: text("hero_subtitle_fr").notNull().default(
    "Des aventures inoubliables et une hospitalité marocaine authentique.",
  ),
  heroSubtitleEn: text("hero_subtitle_en").notNull().default(
    "Unforgettable adventures and authentic Moroccan hospitality.",
  ),
  heroSubtitleAr: text("hero_subtitle_ar").notNull().default(
    "مغامرات لا تُنسى وضيافة مغربية أصيلة.",
  ),
  aboutTitleFr: text("about_title_fr").notNull().default("Bienvenue chez Agafay Hamdan Desert"),
  aboutTitleEn: text("about_title_en").notNull().default("Welcome to Agafay Hamdan Desert"),
  aboutTitleAr: text("about_title_ar").notNull().default("مرحبا بكم في أكافاي حمدان ديزرت"),
  aboutTextFr: text("about_text_fr").notNull().default(""),
  aboutTextEn: text("about_text_en").notNull().default(""),
  aboutTextAr: text("about_text_ar").notNull().default(""),
  facebook: text("facebook"),
  instagram: text("instagram"),
  tiktok: text("tiktok"),
  youtube: text("youtube"),
  seoTitle: text("seo_title").notNull().default(
    "Agafay Hamdan Desert — Activités, quad, chameau & forfaits dans le désert d'Agafay",
  ),
  seoDescription: text("seo_description").notNull().default(
    "Excursions dans le désert d'Agafay près de Marrakech : balade à dos de chameau, quad, buggy, thé marocain, repas traditionnels et forfaits sur mesure. Réservez via WhatsApp.",
  ),
  seoKeywords: text("seo_keywords").notNull().default(
    "activités désert Agafay, quad Agafay, balade à dos de chameau Agafay, buggy Agafay, forfaits désert Agafay, expérience désert marocain, excursion désert Marrakech",
  ),
  ogImage: text("og_image").notNull().default("/images/hero-agafay.jpg"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/*  11. contact_messages                                               */
/* ------------------------------------------------------------------ */
export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  subject: text("subject"),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/*  12. home_sections (contenu éditable de la page d'accueil)          */
/* ------------------------------------------------------------------ */
export const homeSections = pgTable("home_sections", {
  id: serial("id").primaryKey(),
  sectionKey: text("section_key").notNull(),
  titleFr: text("title_fr").notNull().default(""),
  titleEn: text("title_en").notNull().default(""),
  titleAr: text("title_ar").notNull().default(""),
  textFr: text("text_fr").notNull().default(""),
  textEn: text("text_en").notNull().default(""),
  textAr: text("text_ar").notNull().default(""),
  image: text("image"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/*  13. faqs                                                           */
/* ------------------------------------------------------------------ */
export const faqs = pgTable("faqs", {
  id: serial("id").primaryKey(),
  questionFr: text("question_fr").notNull().default(""),
  questionEn: text("question_en").notNull().default(""),
  questionAr: text("question_ar").notNull().default(""),
  answerFr: text("answer_fr").notNull().default(""),
  answerEn: text("answer_en").notNull().default(""),
  answerAr: text("answer_ar").notNull().default(""),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Activity = typeof activities.$inferSelect;
export type Package = typeof packages.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type Review = typeof customerReviews.$inferSelect;
export type Settings = typeof websiteSettings.$inferSelect;
export type FoodCategory = typeof foodCategories.$inferSelect;
export type FoodItem = typeof foodItems.$inferSelect;
export type GalleryImage = typeof galleryImages.$inferSelect;
export type HomeSection = typeof homeSections.$inferSelect;
export type Faq = typeof faqs.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
