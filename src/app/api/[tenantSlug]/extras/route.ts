import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/[tenantSlug]/extras — List extras (optional ?productId= filter)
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
    const productId = searchParams.get('productId')
    const activeOnly = searchParams.get('active') === 'true'

    // If productId is provided, filter extras for that product (must belong to tenant)
    if (productId) {
      const product = await db.product.findFirst({
        where: { id: productId, tenantId: tenant.id },
      })
      if (!product) {
        return NextResponse.json(
          { error: 'Producto no encontrado' },
          { status: 404 }
        )
      }
    }

    const extras = await db.extra.findMany({
      where: {
        product: { tenantId: tenant.id },
        ...(productId ? { productId } : {}),
        ...(activeOnly ? { active: true } : {}),
      },
      include: {
        product: {
          select: { id: true, name: true },
        },
      },
      orderBy: { sortOrder: 'asc' },
    })

    return NextResponse.json(extras)
  } catch (error) {
    console.error('[EXTRAS_GET]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
