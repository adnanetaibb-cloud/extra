import { db } from "./src/db/index";
import { adminUsers } from "./src/db/schema";
import { eq } from "drizzle-orm";

async function main() {
  const email = process.env.ADMIN_EMAIL || "iissma42@gmail.com";
  const hash = process.env.ADMIN_PASSWORD_HASH!;
  console.log("Email:", email);
  console.log("Hash kayn?", !!hash);

  const existing = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
  if (existing.length) {
    await db.update(adminUsers).set({ passwordHash: hash }).where(eq(adminUsers.email, email));
    console.log("Admin t-updatea ✅");
  } else {
    await db.insert(adminUsers).values({ email, passwordHash: hash, role: "admin" });
    console.log("Admin t-creéa ✅");
  }
  process.exit(0);
}

main();