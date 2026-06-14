import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'

// GET /api/[tenantSlug]/products/[id] — Get single product
export async function GET(
  request: Request,
  { params }: { params: Promise<{ tenantSlug: string; id: string }> }
) {
  try {
    const { tenantSlug, id } = await params
    const tenant = await db.tenant.findUnique({ where: { slug: tenantSlug } })
    if (!tenant || !tenant.active) {
      return NextResponse.json({ error: 'Restaurante no encontrado' }, { status: 404 })
    }

    const product = await db.product.findFirst({
      where: { id, tenantId: tenant.id },
      include: {
        category: {
          select: { id: true, name: true, icon: true },
        },
        variants: true,
        extras: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    })

    if (!product) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
    }

    return NextResponse.json(product)
  } catch (error) {
    console.error('[PRODUCT_GET]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// PUT /api/[tenantSlug]/products/[id] — Update product (ADMIN only)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ tenantSlug: string; id: string }> }
) {
  try {
    const { tenantSlug, id } = await params
    const tenant = await db.tenant.findUnique({ where: { slug: tenantSlug } })
    if (!tenant || !tenant.active) {
      return NextResponse.json({ error: 'Restaurante no encontrado' }, { status: 404 })
    }

    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Verify product belongs to tenant
    const existing = await db.product.findFirst({
      where: { id, tenantId: tenant.id },
    })
    if (!existing) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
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
    } = body

    // If changing category, verify it belongs to tenant
    if (categoryId && categoryId !== existing.categoryId) {
      const category = await db.category.findFirst({
        where: { id: categoryId, tenantId: tenant.id },
      })
      if (!category) {
        return NextResponse.json(
          { error: 'Categoría no encontrada' },
          { status: 400 }
        )
      }
    }

    const product = await db.product.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: parseFloat(String(price)) }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(image !== undefined && { image }),
        ...(categoryId !== undefined && { categoryId }),
        ...(active !== undefined && { active }),
        ...(featured !== undefined && { featured }),
        ...(popular !== undefined && { popular }),
        ...(isAvailable !== undefined && { isAvailable }),
      },
      include: {
        category: true,
        variants: true,
        extras: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    })

    return NextResponse.json(product)
  } catch (error) {
    console.error('[PRODUCT_PUT]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// DELETE /api/[tenantSlug]/products/[id] — Delete product (ADMIN only)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ tenantSlug: string; id: string }> }
) {
  try {
    const { tenantSlug, id } = await params
    const tenant = await db.tenant.findUnique({ where: { slug: tenantSlug } })
    if (!tenant || !tenant.active) {
      return NextResponse.json({ error: 'Restaurante no encontrado' }, { status: 404 })
    }

    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Verify product belongs to tenant
    const existing = await db.product.findFirst({
      where: { id, tenantId: tenant.id },
    })
    if (!existing) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 })
    }

    // Delete related variants, extras, and order items first (cascading should handle this but let's be safe)
    await db.variant.deleteMany({ where: { productId: id } })
    await db.extra.deleteMany({ where: { productId: id } })
    await db.product.delete({ where: { id } })

    return NextResponse.json({ message: 'Producto eliminado' })
  } catch (error) {
    console.error('[PRODUCT_DELETE]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
