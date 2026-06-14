import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'

// GET /api/[tenantSlug]/orders/[id] — Get single order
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

    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const order = await db.order.findFirst({
      where: { id, tenantId: tenant.id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, image: true, imageUrl: true },
            },
          },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Orden no encontrada' }, { status: 404 })
    }

    return NextResponse.json(order)
  } catch (error) {
    console.error('[ORDER_GET]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// PUT /api/[tenantSlug]/orders/[id] — Update order (ADMIN/CAJA only)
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
    if (!session || !['ADMIN', 'CAJA'].includes((session.user as any)?.role)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Verify order belongs to tenant
    const existing = await db.order.findFirst({
      where: { id, tenantId: tenant.id },
    })
    if (!existing) {
      return NextResponse.json({ error: 'Orden no encontrada' }, { status: 404 })
    }

    const body = await request.json()
    const {
      status,
      type,
      customerName,
      customerPhone,
      customerEmail,
      address,
      notes,
      total,
      discount,
      tax,
      tip,
      tableId,
      paymentMethod,
      paymentStatus,
      paymentRef,
      deliveryZone,
      deliveryFee,
    } = body

    const order = await db.order.update({
      where: { id },
      data: {
        ...(status !== undefined && { status }),
        ...(type !== undefined && { type }),
        ...(customerName !== undefined && { customerName }),
        ...(customerPhone !== undefined && { customerPhone }),
        ...(customerEmail !== undefined && { customerEmail }),
        ...(address !== undefined && { address }),
        ...(notes !== undefined && { notes }),
        ...(total !== undefined && { total: parseFloat(String(total)) }),
        ...(discount !== undefined && { discount: parseFloat(String(discount)) }),
        ...(tax !== undefined && { tax: parseFloat(String(tax)) }),
        ...(tip !== undefined && { tip: parseFloat(String(tip)) }),
        ...(tableId !== undefined && { tableId }),
        ...(paymentMethod !== undefined && { paymentMethod }),
        ...(paymentStatus !== undefined && { paymentStatus }),
        ...(paymentRef !== undefined && { paymentRef }),
        ...(deliveryZone !== undefined && { deliveryZone }),
        ...(deliveryFee !== undefined && { deliveryFee: parseFloat(String(deliveryFee)) }),
      },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, image: true, imageUrl: true },
            },
          },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    return NextResponse.json(order)
  } catch (error) {
    console.error('[ORDER_PUT]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// DELETE /api/[tenantSlug]/orders/[id] — Delete order (ADMIN only)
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

    // Verify order belongs to tenant
    const existing = await db.order.findFirst({
      where: { id, tenantId: tenant.id },
    })
    if (!existing) {
      return NextResponse.json({ error: 'Orden no encontrada' }, { status: 404 })
    }

    // Delete order items first, then the order
    await db.orderItem.deleteMany({ where: { orderId: id } })
    await db.order.delete({ where: { id } })

    return NextResponse.json({ message: 'Orden eliminada' })
  } catch (error) {
    console.error('[ORDER_DELETE]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
