import "dotenv/config";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "../src/infrastructure/db/schema";
import { ensureDefaultOrganization } from "../src/infrastructure/db/import/import-vendas-2026";
import { hashPassword } from "../src/lib/auth/password";
import { loadAuthSecrets } from "../src/lib/auth/config";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("DATABASE_URL is required");
    process.exit(1);
  }

  const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@maofort.local").trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? "changeme";
  const name = process.env.SEED_ADMIN_NAME ?? "Administrador";

  const pool = new pg.Pool({ connectionString: databaseUrl });
  const db = drizzle(pool, { schema });
  const secrets = loadAuthSecrets();

  try {
    const orgId = await ensureDefaultOrganization(db);
    const passwordHash = hashPassword(password, secrets.refreshTokenPepper);

    const existing = await db
      .select()
      .from(schema.users)
      .where(sql`lower(${schema.users.email}) = ${email}`)
      .limit(1);

    if (existing[0]) {
      await db
        .update(schema.users)
        .set({ passwordHash, name, role: "admin", active: true, updatedAt: new Date() })
        .where(sql`${schema.users.id} = ${existing[0].id}`);
      console.log(`Updated admin user ${email}`);
    } else {
      await db.insert(schema.users).values({
        organizationId: orgId,
        email,
        name,
        role: "admin",
        passwordHash,
        active: true,
      });
      console.log(`Created admin user ${email}`);
    }
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  if (error instanceof Error) {
    console.error(error.message);
    if (error.stack) {
      console.error(error.stack);
    }
  } else {
    console.error(String(error));
  }
  process.exit(1);
});
