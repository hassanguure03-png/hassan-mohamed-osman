import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";

import { projects } from "../src/content/projects";
import { PrismaClient } from "../src/generated/prisma/client";

config({ path: [".env.local", ".env"], quiet: true });

const connectionString = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL in .env.local first.");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

/** Makes the database match src/content/projects.ts. Contact messages are never touched. */
async function main() {
  await prisma.$transaction(async (tx) => {
    // Sample entries go once they leave the content file. Real projects are never deleted here.
    await tx.project.deleteMany({
      where: { placeholder: true, slug: { notIn: projects.map((p) => p.slug) } },
    });

    for (const { thumbnail, images, slug, ...rest } of projects) {
      const data = {
        ...rest,
        thumbnail: thumbnail?.image ?? null,
        thumbnailAlt: thumbnail?.alt ?? "",
        thumbnailWidth: thumbnail?.width,
        thumbnailHeight: thumbnail?.height,
      };
      const { id } = await tx.project.upsert({
        where: { slug },
        create: { slug, ...data },
        update: data,
      });
      await tx.projectImage.deleteMany({ where: { projectId: id } });
      await tx.projectImage.createMany({
        data: images.map((image, order) => ({ ...image, order, projectId: id })),
      });
    }
  });
  console.log(`Published ${projects.length} projects.`);
}

main().finally(() => prisma.$disconnect());
