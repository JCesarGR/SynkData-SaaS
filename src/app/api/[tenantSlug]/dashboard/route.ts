import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'

// GET /api/[tenantSlug]/dashboard — Dashboard stats filtered by tenantId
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
    const period = searchParams.get('period') || 'today' // today, week, month, all

    // Build date filter
    const now = new Date()
    let dateFilter: Date | null = null
    switch (period) {
      case 'today':
        dateFilter = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        break
      case 'week':
        dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case 'month':
        dateFilter = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      case 'all':
      default:
        dateFilter = null
    }

    const orderWhere = {
      tenantId: tenant.id,
      ...(dateFilter ? { createdAt: { gte: dateFilter } } : {}),
    }

    // Revenue: sum of total from completed/paid orders
    const revenueResult = await db.order.aggregate({
      where: {
        ...orderWhere,
        status: { in: ['COMPLETED', 'DELIVERED'] },
      },
      _sum: { total: true },
    })

    // Order count and status breakdown
    const [totalOrders, pendingOrders, completedOrders, cancelledOrders] =
      await Promise.all([
        db.order.count({ where: orderWhere }),
        db.order.count({ where: { ...orderWhere, status: 'PENDING' } }),
        db.order.count({
          where: { ...orderWhere, status: { in: ['COMPLETED', 'DELIVERED'] } },
        }),
        db.order.count({ where: { ...orderWhere, status: 'CANCELLED' } }),
      ])

    // Product count
    const [totalProducts, activeProducts] = await Promise.all([
      db.product.count({ where: { tenantId: tenant.id } }),
      db.product.count({
        where: { tenantId: tenant.id, active: true, isAvailable: true },
      }),
    ])

    // Category count
    const totalCategories = await db.category.count({
      where: { tenantId: tenant.id },
    })

    // Today's orders (always show today regardless of period)
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const todayOrders = await db.order.count({
      where: {
        tenantId: tenant.id,
        createdAt: { gte: todayStart },
      },
    })

    const todayRevenue = await db.order.aggregate({
      where: {
        tenantId: tenant.id,
        status: { in: ['COMPLETED', 'DELIVERED'] },
        createdAt: { gte: todayStart },
      },
      _sum: { total: true },
    })

    // Recent orders (last 5)
    const recentOrders = await db.order.findMany({
      where: { tenantId: tenant.id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, image: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    })

    // Top selling products (by quantity in completed orders)
    const topProductsRaw = await db.orderItem.groupBy({
      by: ['productId'],
      where: {
        order: {
          tenantId: tenant.id,
          status: { in: ['COMPLETED', 'DELIVERED'] },
          ...(dateFilter ? { createdAt: { gte: dateFilter } } : {}),
        },
      },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    })

    // Enrich top products with product info
    const topProducts = await Promise.all(
      topProductsRaw.map(async (item) => {
        const product = await db.product.findUnique({
          where: { id: item.productId },
          select: { id: true, name: true, image: true, price: true },
        })
        return {
          ...product,
          totalQuantity: item._sum.quantity,
        }
      })
    )

    // Order type breakdown
    const localOrders = await db.order.count({
      where: { ...orderWhere, type: 'LOCAL' },
    })
    const deliveryOrders = await db.order.count({
      where: { ...orderWhere, type: 'DELIVERY' } as any,
    })
    const takeawayOrders = await db.order.count({
      where: { ...orderWhere, type: 'TAKEAWAY' } as any,
    })

    // Average ticket
    const avgTicket = totalOrders > 0
      ? (revenueResult._sum.total || 0) / completedOrders
      : 0

    // Tables summary
    const totalTables = await db.table.count({
      where: { tenantId: tenant.id },
    })
    const occupiedTables = await db.table.count({
      where: { tenantId: tenant.id, status: 'OCCUPIED' },
    })

    // Reservations today
    const todayReservations = await db.reservation.count({
      where: {
        tenantId: tenant.id,
        date: now.toISOString().split('T')[0],
      },
    })

    return NextResponse.json({
      period,
      revenue: {
        total: revenueResult._sum.total || 0,
        today: todayRevenue._sum.total || 0,
        averageTicket: Math.round(avgTicket * 100) / 100,
      },
      orders: {
        total: totalOrders,
        today: todayOrders,
        pending: pendingOrders,
        completed: completedOrders,
        cancelled: cancelledOrders,
        byType: {
          local: localOrders,
          delivery: deliveryOrders,
          takeaway: takeawayOrders,
        },
      },
      products: {
        total: totalProducts,
        active: activeProducts,
        topSelling: topProducts,
      },
      categories: {
        total: totalCategories,
      },
      tables: {
        total: totalTables,
        occupied: occupiedTables,
      },
      reservations: {
        today: todayReservations,
      },
      recentOrders,
    })
  } catch (error) {
    console.error('[DASHBOARD_GET]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
