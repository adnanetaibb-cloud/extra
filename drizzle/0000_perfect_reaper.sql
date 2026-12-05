CREATE TABLE "activities" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title_fr" text DEFAULT '' NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ar" text DEFAULT '' NOT NULL,
	"description_fr" text DEFAULT '' NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"description_ar" text DEFAULT '' NOT NULL,
	"highlights" jsonb DEFAULT '[]' NOT NULL,
	"price" integer,
	"duration" integer DEFAULT 60 NOT NULL,
	"image" text,
	"images" jsonb DEFAULT '[]' NOT NULL,
	"icon" text DEFAULT 'sun' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"name" text DEFAULT 'Administrateur' NOT NULL,
	"role" text DEFAULT 'admin' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" serial PRIMARY KEY NOT NULL,
	"reference" text NOT NULL,
	"full_name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"item_type" text DEFAULT 'package' NOT NULL,
	"item_id" integer,
	"item_title" text DEFAULT '' NOT NULL,
	"date" text NOT NULL,
	"time" text DEFAULT '16:00' NOT NULL,
	"adults" integer DEFAULT 1 NOT NULL,
	"children" integer DEFAULT 0 NOT NULL,
	"message" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"admin_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text,
	"phone" text,
	"subject" text,
	"message" text NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_reviews" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"country" text,
	"rating" integer DEFAULT 5 NOT NULL,
	"comment" text NOT NULL,
	"approved" boolean DEFAULT false NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "faqs" (
	"id" serial PRIMARY KEY NOT NULL,
	"question_fr" text DEFAULT '' NOT NULL,
	"question_en" text DEFAULT '' NOT NULL,
	"question_ar" text DEFAULT '' NOT NULL,
	"answer_fr" text DEFAULT '' NOT NULL,
	"answer_en" text DEFAULT '' NOT NULL,
	"answer_ar" text DEFAULT '' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "food_categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name_fr" text DEFAULT '' NOT NULL,
	"name_en" text DEFAULT '' NOT NULL,
	"name_ar" text DEFAULT '' NOT NULL,
	"description_fr" text DEFAULT '' NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"description_ar" text DEFAULT '' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "food_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"category_id" integer,
	"name_fr" text DEFAULT '' NOT NULL,
	"name_en" text DEFAULT '' NOT NULL,
	"name_ar" text DEFAULT '' NOT NULL,
	"description_fr" text DEFAULT '' NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"description_ar" text DEFAULT '' NOT NULL,
	"price" integer,
	"image" text,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gallery_images" (
	"id" serial PRIMARY KEY NOT NULL,
	"title_fr" text DEFAULT '' NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ar" text DEFAULT '' NOT NULL,
	"description_fr" text DEFAULT '' NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"description_ar" text DEFAULT '' NOT NULL,
	"url" text NOT NULL,
	"category" text DEFAULT 'desert' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "home_sections" (
	"id" serial PRIMARY KEY NOT NULL,
	"section_key" text NOT NULL,
	"title_fr" text DEFAULT '' NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ar" text DEFAULT '' NOT NULL,
	"text_fr" text DEFAULT '' NOT NULL,
	"text_en" text DEFAULT '' NOT NULL,
	"text_ar" text DEFAULT '' NOT NULL,
	"image" text,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "package_activities" (
	"id" serial PRIMARY KEY NOT NULL,
	"package_id" integer NOT NULL,
	"activity_id" integer NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "packages" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title_fr" text DEFAULT '' NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ar" text DEFAULT '' NOT NULL,
	"description_fr" text DEFAULT '' NOT NULL,
	"description_en" text DEFAULT '' NOT NULL,
	"description_ar" text DEFAULT '' NOT NULL,
	"price" integer,
	"promo_price" integer,
	"discount" integer,
	"includes" jsonb DEFAULT '[]' NOT NULL,
	"duration" integer DEFAULT 60 NOT NULL,
	"image" text,
	"images" jsonb DEFAULT '[]' NOT NULL,
	"badge" text,
	"active" boolean DEFAULT true NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"show_on_home" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "website_settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"site_name" text DEFAULT 'Agafay Hamdan Desert' NOT NULL,
	"tagline" text DEFAULT 'Désert d''Agafay — Marrakech, Maroc' NOT NULL,
	"whatsapp" text DEFAULT '+212626227796' NOT NULL,
	"whatsapp_display" text DEFAULT '0626 22 77 96' NOT NULL,
	"email" text DEFAULT 'iissma42@gmail.com' NOT NULL,
	"location" text DEFAULT 'Désert d''Agafay, près de Marrakech, Maroc' NOT NULL,
	"map_embed_url" text,
	"logo_url" text,
	"hero_image" text DEFAULT '/images/hero-agafay.jpg' NOT NULL,
	"hero_title_fr" text DEFAULT 'Découvrez la magie du désert d''Agafay' NOT NULL,
	"hero_title_en" text DEFAULT 'Discover the magic of the Agafay Desert' NOT NULL,
	"hero_title_ar" text DEFAULT 'اكتشفوا سحر صحراء أكافاي' NOT NULL,
	"hero_subtitle_fr" text DEFAULT 'Des aventures inoubliables et une hospitalité marocaine authentique.' NOT NULL,
	"hero_subtitle_en" text DEFAULT 'Unforgettable adventures and authentic Moroccan hospitality.' NOT NULL,
	"hero_subtitle_ar" text DEFAULT 'مغامرات لا تُنسى وضيافة مغربية أصيلة.' NOT NULL,
	"about_title_fr" text DEFAULT 'Bienvenue chez Agafay Hamdan Desert' NOT NULL,
	"about_title_en" text DEFAULT 'Welcome to Agafay Hamdan Desert' NOT NULL,
	"about_title_ar" text DEFAULT 'مرحبا بكم في أكافاي حمدان ديزرت' NOT NULL,
	"about_text_fr" text DEFAULT '' NOT NULL,
	"about_text_en" text DEFAULT '' NOT NULL,
	"about_text_ar" text DEFAULT '' NOT NULL,
	"facebook" text,
	"instagram" text,
	"tiktok" text,
	"youtube" text,
	"seo_title" text DEFAULT 'Agafay Hamdan Desert — Activités, quad, chameau & forfaits dans le désert d''Agafay' NOT NULL,
	"seo_description" text DEFAULT 'Excursions dans le désert d''Agafay près de Marrakech : balade à dos de chameau, quad, buggy, thé marocain, repas traditionnels et forfaits sur mesure. Réservez via WhatsApp.' NOT NULL,
	"seo_keywords" text DEFAULT 'activités désert Agafay, quad Agafay, balade à dos de chameau Agafay, buggy Agafay, forfaits désert Agafay, expérience désert marocain, excursion désert Marrakech' NOT NULL,
	"og_image" text DEFAULT '/images/hero-agafay.jpg' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "food_items" ADD CONSTRAINT "food_items_category_id_food_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."food_categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "package_activities" ADD CONSTRAINT "package_activities_package_id_packages_id_fk" FOREIGN KEY ("package_id") REFERENCES "public"."packages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "package_activities" ADD CONSTRAINT "package_activities_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "activities_slug_idx" ON "activities" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "activities_active_idx" ON "activities" USING btree ("active");--> statement-breakpoint
CREATE UNIQUE INDEX "admin_users_email_idx" ON "admin_users" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "bookings_reference_idx" ON "bookings" USING btree ("reference");--> statement-breakpoint
CREATE INDEX "bookings_status_idx" ON "bookings" USING btree ("status");--> statement-breakpoint
CREATE INDEX "bookings_created_idx" ON "bookings" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "customer_reviews_approved_idx" ON "customer_reviews" USING btree ("approved");--> statement-breakpoint
CREATE INDEX "food_items_category_idx" ON "food_items" USING btree ("category_id");--> statement-breakpoint
CREATE UNIQUE INDEX "package_activities_unique_idx" ON "package_activities" USING btree ("package_id","activity_id");--> statement-breakpoint
CREATE INDEX "package_activities_package_idx" ON "package_activities" USING btree ("package_id");--> statement-breakpoint
CREATE UNIQUE INDEX "packages_slug_idx" ON "packages" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "packages_active_idx" ON "packages" USING btree ("active");