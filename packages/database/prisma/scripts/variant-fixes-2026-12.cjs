/**
 * 2026-12-05: turn three products' size choices into single choices with
 * correct prices (base price + delta = the real price). Option ids are kept
 * so carts that already hold them stay valid.
 *
 *  دولمة: 13,000 / 18,500 / 28,500 / 28,500 / 38,500 (the admin's prices)
 *  كبة حلب: 10 قطع 5,250 · 25 قطعة 11,500, then مفرزنات or قلي (+3,000)
 *  لحم بعجين: بدون جبن 750 · بالجبن 1,000 (from the menu list)
 */
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const DOLMA = "prod_fd1a39f2b0b246029dde";
const KIBBEH = "prod_05ad0dba21814b868bf7";
const LAHM = "prod_8eae4e0d532b4cac948f";

async function main() {
  await prisma.$transaction(async (tx) => {
    // ── دولمة ──
    await tx.product.update({ where: { id: DOLMA }, data: { price: 13000 } });
    await tx.productOptionGroup.update({
      where: { id: "e72d7714-ea3c-47fd-9bb0-a844d3180f48" },
      data: { selection: "SINGLE", required: true, minSelect: null, maxSelect: null },
    });
    const dolma = [
      ["539848cd-d1de-4b47-8484-de4a0aa96fd2", 0],
      ["d469ce68-8350-40aa-a38d-8f6ade02a897", 5500],
      ["206007bf-9ad8-4b9a-abb1-759b25e4dbb0", 15500],
      ["dbf5d91c-2097-4127-aff0-9aadb3d099c2", 15500],
      ["3fc02bf0-15cd-4685-84e7-053c7a638a33", 25500],
    ];
    for (const [id, priceDelta] of dolma) {
      await tx.productOption.update({ where: { id }, data: { priceDelta } });
    }

    // ── كبة حلب ──
    await tx.product.update({ where: { id: KIBBEH }, data: { price: 5250 } });
    const countGroup = "b36d5389-070b-4fad-82a9-15dcdb48a71f";
    await tx.productOptionGroup.update({
      where: { id: countGroup },
      data: { name: "العدد", selection: "SINGLE", required: true, minSelect: null, maxSelect: null, sortOrder: 1 },
    });
    await tx.productOption.update({
      where: { id: "8387f618-fa2a-47ba-a23a-091fdecc5de1" },
      data: { name: "10 قطع", priceDelta: 0, sortOrder: 1 },
    });
    await tx.productOption.update({
      where: { id: "c0bc3dd8-33df-4852-ace4-8a46c67c95e4" },
      data: { name: "25 قطعة", priceDelta: 6250, sortOrder: 2 },
    });
    const prep = await tx.productOptionGroup.create({
      data: { productId: KIBBEH, name: "التحضير", selection: "SINGLE", required: true, sortOrder: 2 },
    });
    await tx.productOption.update({
      where: { id: "73fda78f-4679-42a9-8bfa-302939d82e2d" },
      data: { groupId: prep.id, name: "مفرزنات", priceDelta: 0, sortOrder: 1 },
    });
    await tx.productOption.update({
      where: { id: "fc793e67-af57-4acc-be5d-0f2c4448216f" },
      data: { groupId: prep.id, name: "مقلية", priceDelta: 3000, sortOrder: 2 },
    });

    // ── لحم بعجين ──
    await tx.product.update({ where: { id: LAHM }, data: { price: 750 } });
    const lahmGroup = "f75e294b-2ab8-42dd-b880-82ae596b96a1";
    await tx.productOptionGroup.update({
      where: { id: lahmGroup },
      data: { name: "النوع", selection: "SINGLE", required: true, minSelect: null, maxSelect: null },
    });
    await tx.productOption.create({
      data: { groupId: lahmGroup, name: "بدون جبن", priceDelta: 0, sortOrder: 1 },
    });
    await tx.productOption.update({
      where: { id: "c5b13ed8-34fd-43cb-9e55-17380cbc5758" },
      data: { name: "بالجبن", priceDelta: 250, sortOrder: 2 },
    });
  }, { maxWait: 20000, timeout: 120000 });

  const rows = await prisma.product.findMany({
    where: { id: { in: [DOLMA, KIBBEH, LAHM] } },
    select: {
      name: true,
      price: true,
      optionGroups: {
        orderBy: { sortOrder: "asc" },
        select: {
          name: true,
          selection: true,
          required: true,
          options: { orderBy: { sortOrder: "asc" }, select: { name: true, priceDelta: true } },
        },
      },
    },
  });
  for (const r of rows) {
    console.log(`${r.name} (base ${r.price})`);
    for (const g of r.optionGroups) {
      console.log(`  ${g.name} [${g.selection}${g.required ? ", required" : ""}]`);
      for (const o of g.options) console.log(`    ${o.name}: ${r.price + o.priceDelta}`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
