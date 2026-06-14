import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'

// GET /api/[tenantSlug]/products — List products with category, variants, extras
export async function GET(
  request: Request,
  { params }: { params: Promise<{ tenantSlug: string }> }
) {
  try {
    const { tenantSlug } = await params
    const tenant = await db.tenant.findUnique({ where: { slug: tenantSlug } })
    if (!tenant || !tenant.active) {
      return NextResponse.json({ error: 'Restaurante no encontrado' }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const activeOnly = searchParams.get('active') === 'true'
    const categoryId = searchParams.get('categoryId')
    const featured = searchParams.get('featured')
    const popular = searchParams.get('popular')

    const products = await db.product.findMany({
      where: {
        tenantId: tenant.id,
        ...(activeOnly ? { active: true, isAvailable: true } : {}),
        ...(categoryId ? { categoryId } : {}),
        ...(featured === 'true' ? { featured: true } : {}),
        ...(popular === 'true' ? { popular: true } : {}),
      },
      include: {
        category: {
          select: { id: true, name: true, icon: true },
        },
        variants: true,
        extras: {
          where: activeOnly ? { active: true } : {},
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error('[PRODUCTS_GET]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST /api/[tenantSlug]/products — Create product (ADMIN only)
export async function POST(
  request: Request,
  { params }: { params: Promise<{ tenantSlug: string }> }
) {
  try {
    const { tenantSlug } = await params
    const tenant = await db.tenant.findUnique({ where: { slug: tenantSlug } })
    if (!tenant || !tenant.active) {
      return NextResponse.json({ error: 'Restaurante no encontrado' }, { status: 404 })
    }

    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const {
      name,
      description,
      price,
      imageUrl,
      image,
      categoryId,
      active,
      featured,
      popular,
      isAvailable,
      variants,
      extras,
    } = body

    if (!name || price === undefined || !categoryId) {
      return NextResponse.json(
        { error: 'El nombre, precio y categoría son obligatorios' },
        { status: 400 }
      )
    }

    // Verify category belongs to this tenant
    const category = await db.category.findFirst({
      where: { id: categoryId, tenantId: tenant.id },
    })
    if (!category) {
      return NextResponse.json(
        { error: 'Categoría no encontrada' },
        { status: 400 }
      )
    }

    const product = await db.product.create({
      data: {
        name,
        description: description || '',
        price: parseFloat(String(price)),
        imageUrl: imageUrl || null,
        image: image || '🍕',
        categoryId,
        active: active ?? true,
        featured: featured ?? false,
        popular: popular ?? false,
        isAvailable: isAvailable ?? true,
        tenantId: tenant.id,
        variants: variants
          ? {
              create: variants.map((v: { name: string; extraPrice?: number }) => ({
                name: v.name,
                extraPrice: v.extraPrice ? parseFloat(String(v.extraPrice)) : 0,
              })),
            }
          : undefined,
        extras: extras
          ? {
              create: extras.map((e: { name: string; price?: number; sortOrder?: number }) => ({
                name: e.name,
                price: e.price ? parseFloat(String(e.price)) : 0,
                sortOrder: e.sortOrder ?? 0,
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        variants: true,
        extras: true,
      },
    })

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('[PRODUCTS_POST]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
