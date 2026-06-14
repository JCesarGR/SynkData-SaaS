import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'

// GET /api/[tenantSlug]/tables — List tables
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
    const status = searchParams.get('status')
    const area = searchParams.get('area')

    const tables = await db.table.findMany({
      where: {
        tenantId: tenant.id,
        ...(status ? { status } : {}),
        ...(area ? { area } : {}),
      },
      include: {
        reservations: {
          where: { status: 'CONFIRMED' },
          orderBy: { date: 'asc' },
          take: 5,
        },
      },
      orderBy: { number: 'asc' },
    })

    return NextResponse.json(tables)
  } catch (error) {
    console.error('[TABLES_GET]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST /api/[tenantSlug]/tables — Create table (ADMIN only)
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
    const { number, qrCode, capacity, status, area } = body

    if (number === undefined || number === null) {
      return NextResponse.json(
        { error: 'El número de mesa es obligatorio' },
        { status: 400 }
      )
    }

    // Check for unique constraint (number + tenantId)
    const existing = await db.table.findFirst({
      where: { number: parseInt(String(number)), tenantId: tenant.id },
    })
    if (existing) {
      return NextResponse.json(
        { error: 'Ya existe una mesa con ese número' },
        { status: 409 }
      )
    }

    const table = await db.table.create({
      data: {
        number: parseInt(String(number)),
        qrCode: qrCode || null,
        capacity: capacity ?? 4,
        status: status || 'AVAILABLE',
        area: area || 'INDOOR',
        tenantId: tenant.id,
      },
    })

    return NextResponse.json(table, { status: 201 })
  } catch (error) {
    console.error('[TABLES_POST]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
