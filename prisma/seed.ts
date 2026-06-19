import prisma from "../lib/prisma";
import { hashPassword } from "../lib/auth/password";
import {
  InventoryPool,
  ProductCategory,
  UserRole,
} from "../src/generated/prisma/enums";

const DEV_PASSWORD = "password123";

const SAMPLE_PRODUCTS = [
  {
    name: "Premium Adult Dog Food 3kg",
    slug: "premium-adult-dog-food-3kg",
    category: ProductCategory.DOG_FOOD,
    costPrice: "1500.00",
    price: "1850.00",
    sku: "RET-DOG-001",
    quantity: 48,
  },
  {
    name: "Puppy Growth Formula 1.5kg",
    slug: "puppy-growth-formula-1-5kg",
    category: ProductCategory.DOG_FOOD,
    costPrice: "800.00",
    price: "980.00",
    sku: "RET-DOG-002",
    quantity: 32,
  },
  {
    name: "Grain-Free Cat Food 2kg",
    slug: "grain-free-cat-food-2kg",
    category: ProductCategory.CAT_FOOD,
    price: "1420.00",
    sku: "RET-CAT-001",
    quantity: 36,
  },
  {
    name: "Indoor Cat Kibble 1.2kg",
    slug: "indoor-cat-kibble-1-2kg",
    category: ProductCategory.CAT_FOOD,
    price: "890.00",
    sku: "RET-CAT-002",
    quantity: 40,
  },
  {
    name: "Chicken Jerky Pet Treats",
    slug: "chicken-jerky-pet-treats",
    category: ProductCategory.PET_TREATS,
    price: "380.00",
    sku: "RET-TREAT-001",
    quantity: 80,
  },
  {
    name: "Dental Chew Sticks (10 pack)",
    slug: "dental-chew-sticks-10-pack",
    category: ProductCategory.PET_TREATS,
    price: "450.00",
    sku: "RET-TREAT-002",
    quantity: 55,
  },
  {
    name: "Hill's Prescription Diet k/d",
    slug: "hills-prescription-diet-kd",
    category: ProductCategory.PRESCRIPTION_DIET,
    price: "3200.00",
    sku: "RET-RX-001",
    quantity: 12,
  },
  {
    name: "Royal Canin Urinary Care",
    slug: "royal-canin-urinary-care",
    category: ProductCategory.PRESCRIPTION_DIET,
    price: "2850.00",
    sku: "RET-RX-002",
    quantity: 15,
  },
  {
    name: "Salmon Omega Skin & Coat Supplement",
    slug: "salmon-omega-supplement",
    category: ProductCategory.MEDICAL_SUPPLEMENT,
    price: "920.00",
    sku: "RET-SUPP-001",
    quantity: 24,
  },
  {
    name: "Joint Support Glucosamine Tablets",
    slug: "joint-support-glucosamine",
    category: ProductCategory.MEDICAL_SUPPLEMENT,
    price: "1150.00",
    sku: "RET-SUPP-002",
    quantity: 20,
  },
  {
    name: "Gentle Grooming Shampoo 500ml",
    slug: "gentle-grooming-shampoo-500ml",
    category: ProductCategory.GROOMING_ACCESSORY,
    price: "520.00",
    sku: "RET-GROOM-001",
    quantity: 30,
  },
  {
    name: "Slicker Brush — Medium Coat",
    slug: "slicker-brush-medium-coat",
    category: ProductCategory.GROOMING_ACCESSORY,
    price: "650.00",
    sku: "RET-GROOM-002",
    quantity: 25,
  },
] as const;

const CLINICAL_MEDICINES = [
  { name: "Amoxicillin 250mg", sku: "CLIN-AMOX-250", quantity: 100, costPrice: "12.00", sellPrice: "25.00" },
  { name: "Metronidazole Suspension", sku: "CLIN-METRO-SUSP", quantity: 40, costPrice: "45.00", sellPrice: "85.00" },
  { name: "Vitamin B-Complex Injection", sku: "CLIN-VIT-B", quantity: 60, costPrice: "30.00", sellPrice: "55.00" },
  { name: "Antiseptic Wound Spray", sku: "CLIN-WOUND-SPRAY", quantity: 35, costPrice: "120.00", sellPrice: "220.00" },
] as const;

async function main() {
  const passwordHash = await hashPassword(DEV_PASSWORD);

  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: "admin@happytails.bd" },
      update: { name: "Clinic Admin", passwordHash },
      create: {
        email: "admin@happytails.bd",
        name: "Clinic Admin",
        passwordHash,
        role: UserRole.ADMIN,
        phone: "+8801511208586",
      },
    }),
    prisma.user.upsert({
      where: { email: "doctor@happytails.bd" },
      update: { name: "Dr. Rahman", passwordHash },
      create: {
        email: "doctor@happytails.bd",
        name: "Dr. Rahman",
        passwordHash,
        role: UserRole.DOCTOR,
        phone: "+8801711000001",
      },
    }),
    prisma.user.upsert({
      where: { email: "dr.khan@happytails.bd" },
      update: { name: "Dr. Khan", passwordHash },
      create: {
        email: "dr.khan@happytails.bd",
        name: "Dr. Khan",
        passwordHash,
        role: UserRole.DOCTOR,
        phone: "+8801711000002",
      },
    }),
    prisma.user.upsert({
      where: { email: "sales@happytails.bd" },
      update: { name: "Front Desk", passwordHash },
      create: {
        email: "sales@happytails.bd",
        name: "Front Desk",
        passwordHash,
        role: UserRole.SALES,
        phone: "+8801711000003",
      },
    }),
  ]);

  for (const item of SAMPLE_PRODUCTS) {
    const inventory = await prisma.inventory.upsert({
      where: { sku: item.sku },
      update: { name: item.name, quantity: item.quantity, pool: InventoryPool.RETAIL },
      create: {
        pool: InventoryPool.RETAIL,
        name: item.name,
        sku: item.sku,
        quantity: item.quantity,
        lowStockThreshold: 10,
      },
    });

    await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        category: item.category,
        costPrice: "costPrice" in item ? item.costPrice : item.price,
        price: item.price,
        inventoryId: inventory.id,
      },
      create: {
        name: item.name,
        slug: item.slug,
        category: item.category,
        costPrice: "costPrice" in item ? item.costPrice : item.price,
        price: item.price,
        inventoryId: inventory.id,
        description: `${item.name} — available at Happy Tails retail store.`,
      },
    });
  }

  for (const med of CLINICAL_MEDICINES) {
    await prisma.inventory.upsert({
      where: { sku: med.sku },
      update: {
        name: med.name,
        quantity: med.quantity,
        pool: InventoryPool.CLINICAL,
        costPrice: med.costPrice,
        sellPrice: med.sellPrice,
      },
      create: {
        pool: InventoryPool.CLINICAL,
        name: med.name,
        sku: med.sku,
        quantity: med.quantity,
        lowStockThreshold: 10,
        unit: "dose",
        costPrice: med.costPrice,
        sellPrice: med.sellPrice,
      },
    });
  }

  const admin = users[0];
  const nutritionTag = await prisma.blogTag.upsert({
    where: { slug: "nutrition" },
    update: {},
    create: { name: "nutrition", slug: "nutrition" },
  });
  const groomingTag = await prisma.blogTag.upsert({
    where: { slug: "grooming" },
    update: {},
    create: { name: "grooming", slug: "grooming" },
  });

  const post1 = await prisma.blogPost.upsert({
    where: { slug: "winter-pet-nutrition-tips" },
    update: {},
    create: {
      title: "Winter pet nutrition tips",
      slug: "winter-pet-nutrition-tips",
      excerpt: "Keep your pets healthy and energetic during Chattogram's cooler months.",
      content:
        "During cooler months, pets may need slightly more calories to maintain body heat.\n\nEnsure fresh water is always available, and consider omega supplements for skin and coat health. Consult our vets before changing prescription diets.",
      published: true,
      authorId: admin.id,
    },
  });

  await prisma.blogPostTag.upsert({
    where: { postId_tagId: { postId: post1.id, tagId: nutritionTag.id } },
    update: {},
    create: { postId: post1.id, tagId: nutritionTag.id },
  });

  const post2 = await prisma.blogPost.upsert({
    where: { slug: "at-home-grooming-basics" },
    update: {},
    create: {
      title: "At-home grooming basics",
      slug: "at-home-grooming-basics",
      excerpt: "Simple grooming routines every pet owner can follow between clinic visits.",
      content:
        "Regular brushing reduces shedding and helps you spot skin issues early.\n\nUse pet-safe shampoo, trim nails carefully, and clean ears with vet-approved solutions. Visit Happy Tails for professional grooming supplies.",
      published: true,
      authorId: admin.id,
    },
  });

  await prisma.blogPostTag.upsert({
    where: { postId_tagId: { postId: post2.id, tagId: groomingTag.id } },
    update: {},
    create: { postId: post2.id, tagId: groomingTag.id },
  });

  console.log(
    `Seeded ${users.length} staff, ${SAMPLE_PRODUCTS.length} products, ${CLINICAL_MEDICINES.length} medicines, 2 blog posts.`
  );
  console.log(`Staff password: ${DEV_PASSWORD}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
