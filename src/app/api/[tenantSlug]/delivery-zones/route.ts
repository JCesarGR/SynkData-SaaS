import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'

// GET /api/[tenantSlug]/delivery-zones — List delivery zones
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

    const zones = await db.deliveryZone.findMany({
      where: {
        tenantId: tenant.id,
        ...(activeOnly ? { active: true } : {}),
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(zones)
  } catch (error) {
    console.error('[DELIVERY_ZONES_GET]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST /api/[tenantSlug]/delivery-zones — Create delivery zone (ADMIN only)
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
    const { name, fee, estimatedMinutes, active } = body

    if (!name || fee === undefined) {
      return NextResponse.json(
        { error: 'El nombre y la tarifa son obligatorios' },
        { status: 400 }
      )
    }

    const zone = await db.deliveryZone.create({
      data: {
        name,
        fee: parseFloat(String(fee)),
        estimatedMinutes: estimatedMinutes ?? 30,
        active: active ?? true,
        tenantId: tenant.id,
      },
    })

    return NextResponse.json(zone, { status: 201 })
  } catch (error) {
    console.error('[DELIVERY_ZONES_POST]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
