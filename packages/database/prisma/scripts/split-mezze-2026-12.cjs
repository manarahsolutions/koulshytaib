/**
 * 2026-12-05: split "مقبلات (بيتنجانية - لهانية - تبولة)" into three dishes.
 * The existing product becomes بيتنجانية (keeps its id, options and order
 * history); لهانية and تبولة are new products with the same sizes and prices.
 * Each gets its own photo as cover; the mixed boxes photo stays in every gallery.
 */
const { randomBytes } = require("crypto");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const SOURCE = "prod_54bda302dbb54e72b375";
const BLOB = "https://y7oxclwlgldla0kc.public.blob.vercel-storage.com/uploads/";
const IMG = {
  cabbage: BLOB + "b9870351-e55e-4adf-9fd0-f6a57524f510-XyqrQYrEtOW3E9b3ztBg5oRv7bC6RK-3pDmHHwja5QmdTAB0wUPlRmRBCtMaC.jpg",
  tabbouleh: BLOB + "7706d912-08e1-40da-b28b-9fe1b748813b-thEAUyMqZn4EACLDtWPzEu6SgChi4j-x1BX58R4ZcAhZkA2urnfaKPBgGfIyF.jpg",
  eggplant: BLOB + "eac0d783-e017-40da-8435-2ba17502d805-gJivUFesRv8fl8oaDbpkFFsZdzasQ3-u8LAiWXTvTGGDKtYuFhWrwJezeAc99.jpg",
  boxes: BLOB + "2469aaaa-16ba-4cf2-8a42-a58f8271541a-Ix0lfukUEID24YBa47zmHG6vAm5Y5r-Ifu7Su4RfZrz6GWJhMFjM7KEca34Ky.jpg",
};

const newId = () => "prod_" + randomBytes(10).toString("hex");

async function main() {
  const src = await prisma.product.findUnique({
    where: { id: SOURCE },
    include: { optionGroups: { include: { options: true } } },
  });
  if (!src) throw new Error("source product not found");
  if (!src.name.startsWith("مقبلات")) {
    console.log("Already split:", src.name);
    return;
  }

  const groups = src.optionGroups.map((g) => ({
    name: g.name,
    selection: g.selection,
    required: g.required,
    minSelect: g.minSelect,
    maxSelect: g.maxSelect,
    sortOrder: g.sortOrder,
    options: {
      create: g.options.map((o) => ({
        name: o.name.replace("صينية مقبلات", "صينية"),
        priceDelta: o.priceDelta,
        available: o.available,
        sortOrder: o.sortOrder,
      })),
    },
  }));

  const dishes = [
    {
      name: "لهانية",
      description: "سلطة لهانة ملوّنة (بيضة وحمرة) ويا جزر وذرة وزيتون، بتتبيلة خفيفة ومنعشة",
      imageSrc: IMG.cabbage,
      sortOrder: 2,
    },
    {
      name: "تبولة",
      description: "معدنوس مفروم ناعم ويا برغل وطماطة ورمان، بعصير الليمون وزيت الزيتون",
      imageSrc: IMG.tabbouleh,
      sortOrder: 3,
    },
  ];

  await prisma.$transaction(
    async (tx) => {
      await tx.product.update({
        where: { id: SOURCE },
        data: {
          name: "بيتنجانية",
          description: "بيتنجان مقلي ويا فلفل وطماطة وخضرة، بصلصة دبس رمان حامضة حلوة",
          imageSrc: IMG.eggplant,
          imageAlt: null,
          galleryImages: [IMG.boxes],
          sortOrder: 1,
        },
      });
      await tx.productOption.updateMany({
        where: { group: { productId: SOURCE }, name: "صينية مقبلات حجم وسط" },
        data: { name: "صينية حجم وسط" },
      });

      for (const d of dishes) {
        await tx.product.create({
          data: {
            id: newId(),
            name: d.name,
            description: d.description,
            categoryId: src.categoryId,
            price: src.price,
            oldPrice: src.oldPrice,
            imageSrc: d.imageSrc,
            galleryImages: [IMG.boxes],
            badgesJson: src.badgesJson ?? undefined,
            available: src.available,
            visible: src.visible,
            sortOrder: d.sortOrder,
            optionGroups: { create: groups },
          },
        });
      }
    },
    { maxWait: 20000, timeout: 120000 },
  );

  const rows = await prisma.product.findMany({
    where: { categoryId: src.categoryId },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      price: true,
      imageSrc: true,
      optionGroups: { select: { name: true, options: { orderBy: { sortOrder: "asc" }, select: { name: true, priceDelta: true } } } },
    },
  });
  for (const r of rows) {
    console.log(`${r.id}  ${r.name}  cover=${r.imageSrc?.slice(BLOB.length, BLOB.length + 8)}`);
    for (const g of r.optionGroups)
      console.log(`   ${g.name}: ` + g.options.map((o) => `${o.name} ${r.price + o.priceDelta}`).join(" | "));
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
