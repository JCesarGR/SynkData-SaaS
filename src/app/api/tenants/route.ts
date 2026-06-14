import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { createHash } from 'crypto'

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

// GET /api/tenants - List all tenants (for SuperAdmin)
export async function GET() {
  try {
    const tenants = await db.tenant.findMany({
      select: {
        id: true,
        slug: true,
        name: true,
        primaryColor: true,
        secondaryColor: true,
        accentColor: true,
        phone: true,
        whatsapp: true,
        address: true,
        hours: true,
        plan: true,
        planStatus: true,
        active: true,
        createdAt: true,
        _count: {
          select: { users: true, products: true, orders: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ tenants })
  } catch (error) {
    console.error('Error fetching tenants:', error)
    return NextResponse.json({ error: 'Failed to fetch tenants' }, { status: 500 })
  }
}

// POST /api/tenants - Create new tenant (from onboarding)
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      name,
      slug: customSlug,
      phone,
      whatsapp,
      address,
      primaryColor,
      secondaryColor,
      accentColor,
      hours,
      adminEmail,
      adminName,
      adminPassword,
    } = body

    // Validate required fields
    if (!name || !adminEmail || !adminName || !adminPassword) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos: nombre, email, nombre de admin y contraseña' },
        { status: 400 }
      )
    }

    // Generate slug from name
    const slug = customSlug || slugify(name)

    // Check if slug already exists
    const existingTenant = await db.tenant.findUnique({ where: { slug } })
    if (existingTenant) {
      return NextResponse.json(
        { error: `El slug "${slug}" ya está en uso. Elige otro nombre.` },
        { status: 409 }
      )
    }

    // Check if admin email already exists (using findFirst because unique constraint is [email, tenantId])
    const existingUser = await db.user.findFirst({ where: { email: adminEmail } })
    if (existingUser) {
      return NextResponse.json(
        { error: `El email "${adminEmail}" ya está registrado.` },
        { status: 409 }
      )
    }

    // Create tenant + admin user in a transaction
    const result = await db.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          slug,
          name,
          phone: phone || null,
          whatsapp: whatsapp || null,
          address: address || null,
          primaryColor: primaryColor || '#E31E24',
          secondaryColor: secondaryColor || '#FFF8F0',
          accentColor: accentColor || '#F5A623',
          hours: hours || null,
          plan: 'FREE',
          planStatus: 'ACTIVE',
        },
      })

      const user = await tx.user.create({
        data: {
          email: adminEmail,
          name: adminName,
          password: hashPassword(adminPassword),
          role: 'ADMIN',
          tenantId: tenant.id,
        },
      })

      return { tenant, user }
    })

    return NextResponse.json(
      {
        message: 'Restaurante creado exitosamente',
        tenant: {
          id: result.tenant.id,
          slug: result.tenant.slug,
          name: result.tenant.name,
        },
        user: {
          id: result.user.id,
          email: result.user.email,
          name: result.user.name,
          role: result.user.role,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating tenant:', error)
    return NextResponse.json({ error: 'Error al crear el restaurante' }, { status: 500 })
  }
}
