import { PrismaClient } from '@prisma/client'
import { createHash } from 'crypto'

const prisma = new PrismaClient()
function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

async function main() {
  console.log("🌱 Seeding multi-tenant database...")

  // Clean
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.reservation.deleteMany()
  await prisma.table.deleteMany()
  await prisma.extra.deleteMany()
  await prisma.variant.deleteMany()
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()
  await prisma.deliveryZone.deleteMany()
  await prisma.business.deleteMany()
  await prisma.user.deleteMany()
  await prisma.tenant.deleteMany()

  // ==========================================
  // SUPER ADMIN (no pertenece a ningún tenant)
  // ==========================================
  await prisma.user.create({
    data: { email: "superadmin@synkdata.online", name: "SynkData SuperAdmin", password: hashPassword("synkdata2026"), role: "SUPERADMIN", tenantId: null }
  })
  console.log("✅ SuperAdmin created (superadmin@synkdata.online / synkdata2026)")

  // ==========================================
  // TENANT 1: Nito's Pizza (Demo Premium)
  // ==========================================
  const nito = await prisma.tenant.create({
    data: {
      slug: "nitos-pizza",
      name: "Nito's Pizza",
      primaryColor: "#E31E24",
      secondaryColor: "#FFF8F0",
      accentColor: "#F5A623",
      phone: "(951) 725-0827",
      whatsapp: "+52 1 951 461 8850",
      address: "Carretera Cristóbal Colón km 30.1, Tlacolula de Matamoros, Oaxaca",
      facebook: "https://www.facebook.com/profile.php?id=100086304049257",
      hours: "Lunes – Domingo 12:00 PM – 10:00 PM",
      promo: "2x1 Martes y Jueves",
      deliveryFee: 20,
      minOrder: 150,
      taxRate: 0.16,
      plan: "PREMIUM",
      planStatus: "ACTIVE",
      mpAccessToken: null,
      mpPublicKey: null,
    }
  })
  console.log("✅ Tenant created: Nito's Pizza (PREMIUM)")

  // Nito's users
  const nitoAdmin = await prisma.user.create({
    data: { email: "admin@nitopos.com", name: "Administrador", password: hashPassword("admin123"), role: "ADMIN", tenantId: nito.id }
  })
  await prisma.user.create({
    data: { email: "caja@nitopos.com", name: "Cajero", password: hashPassword("caja123"), role: "CAJA", tenantId: nito.id }
  })
  await prisma.user.create({
    data: { email: "cocina@nitopos.com", name: "Chef Cocina", password: hashPassword("cocina123"), role: "KITCHEN", tenantId: nito.id }
  })

  // Nito's categories
  const pizzas = await prisma.category.create({ data: { name: "Pizzas", icon: "🍕", sortOrder: 1, tenantId: nito.id } })
  const especialidades = await prisma.category.create({ data: { name: "Especialidades", icon: "⭐", sortOrder: 2, tenantId: nito.id } })
  const combos = await prisma.category.create({ data: { name: "Combos", icon: "🎁", sortOrder: 3, tenantId: nito.id } })
  const bebidas = await prisma.category.create({ data: { name: "Bebidas", icon: "🥤", sortOrder: 4, tenantId: nito.id } })
  const postres = await prisma.category.create({ data: { name: "Postres", icon: "🍰", sortOrder: 5, tenantId: nito.id } })

  // Pizza extras
  const pizzaExtras = [
    { name: "Queso extra", price: 25 }, { name: "Pepperoni extra", price: 30 },
    { name: "Champiñones", price: 20 }, { name: "Jalapeño", price: 15 },
    { name: "Cebolla", price: 15 }, { name: "Pimiento", price: 15 },
    { name: "Aceitunas", price: 20 }, { name: "Piña", price: 15 },
    { name: "Tocino", price: 35 }, { name: "Carne al pastor", price: 35 },
  ]

  async function createPizza(name: string, desc: string, img: string, ind: number, med: number, gran: number, fam: number, featured = false, popular = false) {
    return prisma.product.create({
      data: { name, description: desc, image: img, categoryId: pizzas.id, price: med, featured, popular, tenantId: nito.id,
        variants: { create: [{ name: "Individual", extraPrice: ind - med }, { name: "Mediana", extraPrice: 0 }, { name: "Grande", extraPrice: gran - med }, { name: "Familiar", extraPrice: fam - med }] },
        extras: { create: pizzaExtras }
      }
    })
  }

  await createPizza("Margarita", "Salsa de tomate, mozzarella y albahaca fresca", "🍕", 89, 139, 179, 219, true, true)
  await createPizza("Pepperoni", "Clásica pizza de pepperoni con mozzarella", "🍕", 99, 149, 189, 229, true, true)
  await createPizza("Hawaiana", "Jamón, piña y mozzarella", "🍕", 99, 149, 189, 229, false, true)
  await createPizza("4 Quesos", "Mozzarella, parmesano, gorgonzola y provolone", "🧀", 109, 159, 199, 249, true)
  await createPizza("Mexicana", "Chorizo, jalapeño, cebolla y cilantro", "🌶️", 109, 159, 199, 249, false, true)
  await createPizza("Suprema", "Pepperoni, salchicha, pimiento, cebolla y champiñones", "🍕", 119, 169, 209, 259)
  await createPizza("Vegetariana", "Champiñones, pimientos, cebolla, aceitunas y tomate", "🥬", 99, 149, 189, 229)
  await createPizza("3 Carnes", "Pepperoni, jamón y salchicha", "🥩", 119, 169, 209, 259, true)
  await createPizza("Nito's Special", "Nuestra pizza estrella: pastor, piña, cilantro y salsa especial", "🔥", 119, 179, 219, 289, true, true)
  await createPizza("Pastor", "Carne al pastor, piña, cebolla y cilantro", "🌮", 109, 159, 199, 249, false, true)

  // Especialidades
  await prisma.product.create({ data: { name: "Alitas BBQ", description: "12 alitas bañadas en salsa BBQ", image: "🍗", categoryId: especialidades.id, price: 149, featured: true, popular: true, tenantId: nito.id, variants: { create: [{ name: "6 piezas", extraPrice: -60 }, { name: "12 piezas", extraPrice: 0 }, { name: "24 piezas", extraPrice: 130 }] } } })
  await prisma.product.create({ data: { name: "Empanadas de Carne", description: "4 empanadas rellenas de carne sazonada", image: "🥟", categoryId: especialidades.id, price: 99, popular: true, tenantId: nito.id, variants: { create: [{ name: "4 piezas", extraPrice: 0 }, { name: "8 piezas", extraPrice: 80 }] } } })
  await prisma.product.create({ data: { name: "Nachos Supremos", description: "Nachos con queso, jalapeño, guacamole y crema", image: "🧀", categoryId: especialidades.id, price: 119, featured: true, tenantId: nito.id, variants: { create: [{ name: "Regular", extraPrice: 0 }, { name: "Con carne", extraPrice: 40 }] } } })
  await prisma.product.create({ data: { name: "Papas a la Francesa", description: "Papas crujientes con salsa ketchup y mayo", image: "🍟", categoryId: especialidades.id, price: 69, popular: true, tenantId: nito.id, variants: { create: [{ name: "Regular", extraPrice: 0 }, { name: "Grande", extraPrice: 25 }] } } })

  // Combos
  await prisma.product.create({ data: { name: "Combo Personal", description: "Pizza individual + Refresco", image: "🎁", categoryId: combos.id, price: 129, featured: true, popular: true, tenantId: nito.id, variants: { create: [{ name: "Coca-Cola", extraPrice: 0 }, { name: "Fanta", extraPrice: 0 }] } } })
  await prisma.product.create({ data: { name: "Combo Familiar", description: "Pizza familiar + Papas + 4 Refrescos", image: "👨‍👩‍👧‍👦", categoryId: combos.id, price: 349, featured: true, popular: true, tenantId: nito.id, variants: { create: [{ name: "Coca-Cola", extraPrice: 0 }, { name: "Variado", extraPrice: 0 }] } } })

  // Bebidas
  await prisma.product.create({ data: { name: "Coca-Cola", description: "Refresco 600ml", image: "🥤", categoryId: bebidas.id, price: 30, popular: true, tenantId: nito.id } })
  await prisma.product.create({ data: { name: "Agua de Fruta", description: "Agua fresca del día", image: "🥛", categoryId: bebidas.id, price: 35, popular: true, tenantId: nito.id } })

  // Postres
  await prisma.product.create({ data: { name: "Churros", description: "6 churros con azúcar y canela", image: "🍩", categoryId: postres.id, price: 59, popular: true, tenantId: nito.id, variants: { create: [{ name: "Sin chocolate", extraPrice: 0 }, { name: "Con chocolate", extraPrice: 15 }] } } })
  await prisma.product.create({ data: { name: "Brownie con Helado", description: "Brownie caliente con helado de vainilla", image: "🍫", categoryId: postres.id, price: 79, featured: true, tenantId: nito.id } })

  // Nito's tables
  for (let i = 1; i <= 8; i++) {
    await prisma.table.create({ data: { number: i, capacity: i <= 4 ? 4 : (i <= 6 ? 6 : (i === 7 ? 8 : 2)), status: "AVAILABLE", area: i <= 4 ? "INDOOR" : (i <= 6 ? "OUTDOOR" : (i === 7 ? "TERRACE" : "BAR")), tenantId: nito.id } })
  }

  // Nito's delivery zones
  await prisma.deliveryZone.create({ data: { name: "Centro de Tlacolula", fee: 20, estimatedMinutes: 20, tenantId: nito.id } })
  await prisma.deliveryZone.create({ data: { name: "Colonias Aledañas", fee: 30, estimatedMinutes: 30, tenantId: nito.id } })

  // Nito's business
  await prisma.business.create({ data: { name: "Nito's Pizza", phone: "(951) 725-0827", whatsapp: "+52 1 951 461 8850", address: "Carretera Cristóbal Colón km 30.1, Tlacolula, Oaxaca", facebook: "https://www.facebook.com/profile.php?id=100086304049257", hours: "Lunes – Domingo 12:00 PM – 10:00 PM", promo: "2x1 Martes y Jueves", deliveryFee: 20, minOrder: 150, taxRate: 0.16, tenantId: nito.id } })

  // Nito's sample orders
  const pepperoni = await prisma.product.findFirst({ where: { name: "Pepperoni", tenantId: nito.id } })
  const margarita = await prisma.product.findFirst({ where: { name: "Margarita", tenantId: nito.id } })
  const coca = await prisma.product.findFirst({ where: { name: "Coca-Cola", tenantId: nito.id } })
  const table3 = await prisma.table.findFirst({ where: { number: 3, tenantId: nito.id } })

  if (pepperoni && margarita) {
    await prisma.order.create({ data: { orderNumber: 1001, type: "LOCAL", status: "CONFIRMED", customerName: "Mesa 3", total: 368, userId: nitoAdmin.id, tableId: table3?.id, paymentMethod: "CASH", paymentStatus: "PAID", tenantId: nito.id, items: { create: [{ productId: pepperoni.id, quantity: 1, price: 189, variants: JSON.stringify([{ name: "Grande", extraPrice: 40 }]) }, { productId: margarita.id, quantity: 1, price: 179, variants: JSON.stringify([{ name: "Grande", extraPrice: 40 }]) }] } } })
  }

  console.log("✅ Nito's Pizza fully seeded")

  // ==========================================
  // TENANT 2: Taquería El Sabor (Demo Basic)
  // ==========================================
  const sabor = await prisma.tenant.create({
    data: {
      slug: "taqueria-el-sabor",
      name: "Taquería El Sabor",
      primaryColor: "#2D6A4F",
      secondaryColor: "#FFFDF7",
      accentColor: "#E76F51",
      phone: "(951) 555-1234",
      whatsapp: "+52 1 951 555 1234",
      address: "Av. Juárez 456, Oaxaca de Juárez",
      hours: "Lunes – Sábado 10:00 AM – 11:00 PM",
      plan: "BASIC",
      planStatus: "ACTIVE",
    }
  })
  console.log("✅ Tenant created: Taquería El Sabor (BASIC)")

  const saborAdmin = await prisma.user.create({ data: { email: "admin@elsabor.com", name: "Dueño", password: hashPassword("sabor123"), role: "ADMIN", tenantId: sabor.id } })

  const tacos = await prisma.category.create({ data: { name: "Tacos", icon: "🌮", sortOrder: 1, tenantId: sabor.id } })
  const bebidasSabor = await prisma.category.create({ data: { name: "Bebidas", icon: "🥤", sortOrder: 2, tenantId: sabor.id } })

  await prisma.product.create({ data: { name: "Taco al Pastor", description: "Carne al pastor con piña y cilantro", image: "🌮", categoryId: tacos.id, price: 25, popular: true, tenantId: sabor.id, variants: { create: [{ name: "Orden 5 tacos", extraPrice: 0 }, { name: "Orden 10 tacos", extraPrice: 100 }] } } })
  await prisma.product.create({ data: { name: "Taco de Suadero", description: "Taco de suadero con cebolla y cilantro", image: "🌮", categoryId: tacos.id, price: 30, tenantId: sabor.id, variants: { create: [{ name: "Orden 5 tacos", extraPrice: 0 }, { name: "Orden 10 tacos", extraPrice: 120 }] } } })
  await prisma.product.create({ data: { name: "Quesadilla", description: "Quesadilla de tu elección", image: "🫓", categoryId: tacos.id, price: 35, popular: true, tenantId: sabor.id, variants: { create: [{ name: "Suadero", extraPrice: 0 }, { name: "Pastor", extraPrice: 0 }, { name: "Cochinita", extraPrice: 10 }] } } })
  await prisma.product.create({ data: { name: "Coca-Cola", description: "Refresco 600ml", image: "🥤", categoryId: bebidasSabor.id, price: 30, tenantId: sabor.id } })
  await prisma.product.create({ data: { name: "Agua de Horchata", description: "Agua fresca de horchata", image: "🥛", categoryId: bebidasSabor.id, price: 25, popular: true, tenantId: sabor.id } })

  await prisma.business.create({ data: { name: "Taquería El Sabor", phone: "(951) 555-1234", whatsapp: "+52 1 951 555 1234", address: "Av. Juárez 456, Oaxaca de Juárez", hours: "Lunes – Sábado 10:00 AM – 11:00 PM", taxRate: 0.16, tenantId: sabor.id } })

  console.log("✅ Taquería El Sabor seeded")

  console.log("🎉 Multi-tenant seeding complete!")
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
