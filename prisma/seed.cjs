/* eslint-disable no-console */
const { PrismaClient } = require("../lib/generated/prisma");
const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");

const prisma = new PrismaClient();

const SRC_DIR = path.join(process.cwd(), "app", "assets", "coffee");
const DEST_DIR = path.join(process.cwd(), "public", "coffee");

const IMG_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function toTitle(base) {
  const withSpaces = base.replace(/_/g, " ");
  return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1);
}

function toCategory(base) {
  const lower = base.toLowerCase();
  if (lower.includes("cano")) return "KOPI_HITAM";
  if (lower.includes("latte")) return "KOPI_SUSU";
  return "SELAIN_KOPI";
}

async function ensureDir(dir) {
  await fsp.mkdir(dir, { recursive: true });
}

async function main() {
  await ensureDir(DEST_DIR);

  const files = await fsp.readdir(SRC_DIR);
  const imageFiles = files.filter((f) => IMG_EXTS.has(path.extname(f).toLowerCase()));

  const data = [];

  for (const file of imageFiles) {
    const srcPath = path.join(SRC_DIR, file);
    const destPath = path.join(DEST_DIR, file);

    // Copy image into public/coffee for serving
    await fsp.copyFile(srcPath, destPath);

    const base = file.replace(/\.[^.]+$/, "");
    data.push({
      title: toTitle(base),
      category: toCategory(base),
      imagePath: `/coffee/${file}`,
      price: null,
      description: null,
    });
  }

  // Reset and seed
  await prisma.product.deleteMany();
  if (data.length) {
    await prisma.product.createMany({ data });
  }

  // Upsert About page
  await prisma.page.upsert({
    where: { slug: "about" },
    create: {
      slug: "about",
      title: "Tentang Sukamaju Coffee",
      content:
        "Sukamaju Coffee adalah kedai kopi lokal yang menyajikan racikan kopi terbaik dan minuman favorit lainnya. Kami percaya setiap cangkir punya cerita—datang dan temukan cerita Anda.",
      published: true,
    },
    update: {
      title: "Tentang Sukamaju Coffee",
      published: true,
    },
  });

  console.log(`Seeded ${data.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
