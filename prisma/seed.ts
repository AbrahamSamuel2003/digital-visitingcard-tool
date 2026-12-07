import { PrismaClient } from "@prisma/client";
import { DEFAULT_TEMPLATES } from "../src/templates/default-templates";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding default visiting card templates...");

  for (const tpl of DEFAULT_TEMPLATES) {
    await prisma.cardTemplate.upsert({
      where: { id: tpl.id },
      update: {
        name: tpl.name,
        category: tpl.category,
        frontConfig: tpl.frontConfig as unknown as object,
        backConfig: tpl.backConfig as unknown as object,
        isActive: true,
      },
      create: {
        id: tpl.id,
        name: tpl.name,
        category: tpl.category,
        frontConfig: tpl.frontConfig as unknown as object,
        backConfig: tpl.backConfig as unknown as object,
        isActive: true,
      },
    });
  }

  const activeIds = DEFAULT_TEMPLATES.map((t) => t.id);
  await prisma.cardTemplate.deleteMany({
    where: { id: { notIn: activeIds } },
  });

  console.log(`Seeded ${DEFAULT_TEMPLATES.length} templates.`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

