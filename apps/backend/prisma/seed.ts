import { PrismaClient, ResumeTemplateTier } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding resume templates...");

  await prisma.resumeTemplate.createMany({
    data: [
      { name: "Minimal", tier: ResumeTemplateTier.FREE },
      { name: "Classic", tier: ResumeTemplateTier.FREE },
      { name: "Compact", tier: ResumeTemplateTier.FREE },
      { name: "Modern Accent", tier: ResumeTemplateTier.PREMIUM },
      { name: "Executive", tier: ResumeTemplateTier.PREMIUM },
    ],
    skipDuplicates: true,
  });

  console.log("Seeding sample interview questions...");

  await prisma.interviewQuestion.createMany({
    data: [
      { category: "behavioral", text: "Tell me about a time you handled conflict in a team." },
      { category: "behavioral", text: "Describe a project you're most proud of." },
      { category: "frontend", text: "Explain the difference between server and client components in Next.js." },
      { category: "backend", text: "How would you design a rate limiter for an API?" },
    ],
    skipDuplicates: true,
  });

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
