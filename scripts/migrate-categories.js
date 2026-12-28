const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const newCats = [
    {
      name: "Men's",
      slug: "mens",
      description: "Bold, refined signature fragrances crafted for men.",
      imageUrl: "/images/col-mens.jpg",
    },
    {
      name: "Women's",
      slug: "womens",
      description: "Elegant, alluring signature fragrances crafted for women.",
      imageUrl: "/images/col-womens.jpg",
    },
    {
      name: "Unisex",
      slug: "unisex",
      description: "Timeless, versatile fragrances designed for everyone.",
      imageUrl: "/images/col-unisex.jpg",
    },
    {
      name: "Gift Sets / Tester Box",
      slug: "gift-sets-tester-box",
      description: "Curated luxury gift boxes and discovery tester sets.",
      imageUrl:
        "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600",
    },
  ];

  const created = {};
  for (const c of newCats) {
    created[c.slug] = await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
  }

  const products = await prisma.product.findMany({
    include: { category: true },
  });

  for (const p of products) {
    const isGift =
      p.category?.slug === "gift-sets" ||
      /gift|tester|discovery/i.test(p.name);
    let targetSlug = "unisex";
    if (isGift) targetSlug = "gift-sets-tester-box";
    else if (p.gender === "MALE") targetSlug = "mens";
    else if (p.gender === "FEMALE") targetSlug = "womens";

    await prisma.product.update({
      where: { id: p.id },
      data: { categoryId: created[targetSlug].id },
    });
  }

  const keepSlugs = newCats.map((c) => c.slug);
  const deleted = await prisma.category.deleteMany({
    where: { slug: { notIn: keepSlugs } },
  });

  const finalCats = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });

  console.log("Deleted old categories:", deleted.count);
  console.log(
    "Final categories:",
    finalCats.map((c) => `${c.name} (${c.slug}): ${c._count.products} products`)
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
