import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'

// GET /api/[tenantSlug]/orders — List orders with items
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

    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    const orders = await db.order.findMany({
      where: {
        tenantId: tenant.id,
        ...(status ? { status } : {}),
        ...(type ? { type } : {}),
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
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    })

    const total = await db.order.count({
      where: {
        tenantId: tenant.id,
        ...(status ? { status } : {}),
        ...(type ? { type } : {}),
      },
    })

    return NextResponse.json({ orders, total, limit, offset })
  } catch (error) {
    console.error('[ORDERS_GET]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST /api/[tenantSlug]/orders — Create order (auto-increment orderNumber per tenant)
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

    const body = await request.json()
    const {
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
      userId,
      items,
      paymentMethod,
      paymentStatus,
      deliveryZone,
      deliveryFee,
    } = body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'La orden debe tener al menos un item' },
        { status: 400 }
      )
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'El userId es obligatorio' },
        { status: 400 }
      )
    }

    // Auto-increment orderNumber per tenant
    const lastOrder = await db.order.findFirst({
      where: { tenantId: tenant.id },
      orderBy: { orderNumber: 'desc' },
      select: { orderNumber: true },
    })
    const orderNumber = (lastOrder?.orderNumber ?? 0) + 1

    const order = await db.order.create({
      data: {
        orderNumber,
        type: type || 'LOCAL',
        status: 'PENDING',
        customerName: customerName || null,
        customerPhone: customerPhone || null,
        customerEmail: customerEmail || null,
        address: address || null,
        notes: notes || null,
        total: parseFloat(String(total || 0)),
        discount: parseFloat(String(discount || 0)),
        tax: parseFloat(String(tax || 0)),
        tip: parseFloat(String(tip || 0)),
        tableId: tableId || null,
        userId,
        paymentMethod: paymentMethod || 'CASH',
        paymentStatus: paymentStatus || 'PENDING',
        deliveryZone: deliveryZone || null,
        deliveryFee: parseFloat(String(deliveryFee || 0)),
        tenantId: tenant.id,
        items: {
          create: items.map(
            (item: {
              productId: string
              quantity: number
              price: number
              variants?: string
              notes?: string
            }) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: parseFloat(String(item.price)),
              variants: item.variants || null,
              notes: item.notes || null,
            })
          ),
        },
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

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('[ORDERS_POST]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
