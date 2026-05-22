import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { FIRMS_SEED } from "../../data/firms";

async function seed() {
  const sql = neon(process.env.DATABASE_URL!);
  const db = drizzle(sql, { schema });

  console.log("Seeding firms...");

  for (const firm of FIRMS_SEED) {
    const { details, challenges, ...firmData } = firm;

    const [inserted] = await db
      .insert(schema.firms)
      .values(firmData)
      .onConflictDoUpdate({ target: schema.firms.slug, set: firmData })
      .returning();

    await db
      .insert(schema.firmDetails)
      .values({ firmId: inserted.id, ...details })
      .onConflictDoUpdate({
        target: schema.firmDetails.firmId,
        set: { firmId: inserted.id, ...details },
      });

    for (const challenge of challenges) {
      await db
        .insert(schema.challenges)
        .values({ firmId: inserted.id, ...challenge })
        .onConflictDoNothing();
    }

    console.log(`  ✓ ${firm.name}`);
  }

  console.log(`Seeded ${FIRMS_SEED.length} firms.`);
}

seed().catch(console.error);
