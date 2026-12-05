import { asc, desc, eq } from "drizzle-orm";
import type { Settings } from "@/db/schema";
import { db } from "@/db";
import {
  activities,
  adminUsers,
  bookings,
  contactMessages,
  customerReviews,
  faqs,
  foodCategories,
  foodItems,
  galleryImages,
  homeSections,
  packageActivities,
  packages,
  websiteSettings,
} from "@/db/schema";

export const DEFAULT_SETTINGS: Settings = {
  id: 1,
  siteName: "Agafay Hamdan Desert",
  tagline: "Désert d'Agafay — Marrakech, Maroc",
  whatsapp: "+212626227796",
  whatsappDisplay: "0626 22 77 96",
  email: "iissma42@gmail.com",
  location: "Désert d'Agafay, près de Marrakech, Maroc",
  mapEmbedUrl: null,
  logoUrl: null,
  heroImage: "/images/hero-agafay.jpg",
  heroTitleFr: "Découvrez la magie du désert d'Agafay",
  heroTitleEn: "Discover the magic of the Agafay Desert",
  heroTitleAr: "اكتشفوا سحر صحراء أكافاي",
  heroSubtitleFr: "Des aventures inoubliables et une hospitalité marocaine authentique.",
  heroSubtitleEn: "Unforgettable adventures and authentic Moroccan hospitality.",
  heroSubtitleAr: "مغامرات لا تُنسى وضيافة مغربية أصيلة.",
  aboutTitleFr: "Bienvenue chez Agafay Hamdan Desert",
  aboutTitleEn: "Welcome to Agafay Hamdan Desert",
  aboutTitleAr: "مرحبا بكم في أكافاي حمدان ديزرت",
  aboutTextFr: "",
  aboutTextEn: "",
  aboutTextAr: "",
  facebook: null,
  instagram: null,
  tiktok: null,
  youtube: null,
  seoTitle: "Agafay Hamdan Desert — Activités & forfaits dans le désert d'Agafay",
  seoDescription: "Excursions dans le désert d'Agafay près de Marrakech.",
  seoKeywords: "activités désert Agafay, quad Agafay, chameau Agafay",
  ogImage: "/images/hero-agafay.jpg",
  updatedAt: new Date(),
};

export async function getSettings(): Promise<Settings> {
  try {
    const rows = await db.select().from(websiteSettings).where(eq(websiteSettings.id, 1)).limit(1);
    return rows[0] ?? DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getActivities(): Promise<Activity[]> {
  try {
    return await db.select().from(activities).orderBy(activities.sortOrder);
  } catch {
    return [];
  }
}

export async function getPackages(): Promise<Package[]> {
  try {
    return await db.select().from(packages).orderBy(packages.sortOrder);
  } catch {
    return [];
  }
}

export async function getFoodMenu({ includeInactive = false } = {}) {
  try {
    const [cats, items] = await Promise.all([
      db.select().from(foodCategories).orderBy(asc(foodCategories.sortOrder), asc(foodCategories.id)),
      db.select().from(foodItems).orderBy(asc(foodItems.sortOrder), asc(foodItems.id)),
    ]);
    const categories = cats
      .filter((c) => includeInactive || c.active)
      .map((c) => ({
        ...c,
        items: items.filter((i) => i.categoryId === c.id && (includeInactive || i.active)),
      }));
    const uncategorized = items.filter((i) => !i.categoryId && (includeInactive || i.active));
    return { categories, uncategorized };
  } catch {
    return { categories: [], uncategorized: [] };
  }
}

export async function getGallery({ includeInactive = false } = {}) {
  try {
    const rows = await db
      .select()
      .from(galleryImages)
      .orderBy(asc(galleryImages.sortOrder), asc(galleryImages.id));
    return includeInactive ? rows : rows.filter((r) => r.active);
  } catch {
    return [];
  }
}

export async function getFaqs() {
  try {
    return await db.select().from(faqs).orderBy(faqs.order);
  } catch {
    return [];
  }
}

export async function getHomeSections() {
  try {
    const rows = await db.select().from(homeSections).orderBy(asc(homeSections.sortOrder));
    return rows.filter((r) => r.active);
  } catch {
    return [];
  }
}

export async function getApprovedReviews({ includeUnapproved = false } = {}) {
  try {
    const rows = await db
      .select()
      .from(customerReviews)
      .orderBy(desc(customerReviews.featured), desc(customerReviews.createdAt));
    return includeUnapproved ? rows : rows.filter((r) => r.approved);
  } catch {
    return [];
  }
}

export async function getBookings() {
  try {
    return db.select().from(bookings).orderBy(desc(bookings.createdAt));
  } catch {
    return [];
  }
}

export async function getContactMessages() {
  try {
    return db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
  } catch {
    return [];
  }
}

export async function getAdmins() {
  return db
    .select({
      id: adminUsers.id,
      email: adminUsers.email,
      name: adminUsers.name,
      role: adminUsers.role,
      createdAt: adminUsers.createdAt,
    })
    .from(adminUsers);
}

export async function getDashboardStats() {
  const [allBookings, acts, pkgs, reviews, messages] = await Promise.all([
    getBookings(),
    getActivities({ includeInactive: true }),
    getPackages({ includeInactive: true }),
    getApprovedReviews({ includeUnapproved: true }),
    getContactMessages(),
  ]);
  return {
    bookingsTotal: allBookings.length,
    bookingsPending: allBookings.filter((b) => b.status === "pending").length,
    bookingsConfirmed: allBookings.filter((b) => b.status === "confirmed").length,
    bookingsCompleted: allBookings.filter((b) => b.status === "completed").length,
    bookingsCancelled: allBookings.filter((b) => b.status === "cancelled").length,
    activitiesCount: acts.length,
    packagesCount: pkgs.length,
    reviewsPending: reviews.filter((r) => !r.approved).length,
    reviewsApproved: reviews.filter((r) => r.approved).length,
    messagesUnread: messages.filter((m) => !m.isRead).length,
    latestBookings: allBookings.slice(0, 6),
    inactiveActivities: acts.filter((a) => !a.active).length,
    packagesWithoutPrice: pkgs.filter((p) => p.price === null).length,
    activitiesWithoutPrice: acts.filter((a) => a.price === null).length,
  };
}

export type PackageWithActivities = Awaited<ReturnType<typeof getPackages>>[number];
export type FoodMenu = Awaited<ReturnType<typeof getFoodMenu>>;
export type DashboardStats = Awaited<ReturnType<typeof getDashboardStats>>;


