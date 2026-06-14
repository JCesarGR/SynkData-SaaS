import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'

// GET /api/[tenantSlug]/reservations — List reservations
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
    const date = searchParams.get('date')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    const reservations = await db.reservation.findMany({
      where: {
        tenantId: tenant.id,
        ...(status ? { status } : {}),
        ...(date ? { date } : {}),
      },
      include: {
        table: {
          select: { id: true, number: true, area: true, capacity: true },
        },
      },
      orderBy: [
        { date: 'asc' },
        { time: 'asc' },
      ],
      take: limit,
      skip: offset,
    })

    const total = await db.reservation.count({
      where: {
        tenantId: tenant.id,
        ...(status ? { status } : {}),
        ...(date ? { date } : {}),
      },
    })

    return NextResponse.json({ reservations, total, limit, offset })
  } catch (error) {
    console.error('[RESERVATIONS_GET]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST /api/[tenantSlug]/reservations — Create reservation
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
      customerName,
      customerPhone,
      customerEmail,
      date,
      time,
      guests,
      tableId,
      status,
      notes,
      depositPaid,
      depositAmount,
    } = body

    if (!customerName || !customerPhone || !date || !time || !guests) {
      return NextResponse.json(
        {
          error:
            'Nombre del cliente, teléfono, fecha, hora y número de invitados son obligatorios',
        },
        { status: 400 }
      )
    }

    // If tableId provided, verify it belongs to tenant
    if (tableId) {
      const table = await db.table.findFirst({
        where: { id: tableId, tenantId: tenant.id },
      })
      if (!table) {
        return NextResponse.json(
          { error: 'Mesa no encontrada' },
          { status: 400 }
        )
      }
    }

    const reservation = await db.reservation.create({
      data: {
        customerName,
        customerPhone,
        customerEmail: customerEmail || null,
        date,
        time,
        guests: parseInt(String(guests)),
        tableId: tableId || null,
        status: status || 'PENDING',
        notes: notes || null,
        depositPaid: depositPaid ?? false,
        depositAmount: depositAmount ? parseFloat(String(depositAmount)) : null,
        tenantId: tenant.id,
      },
      include: {
        table: {
          select: { id: true, number: true, area: true, capacity: true },
        },
      },
    })

    return NextResponse.json(reservation, { status: 201 })
  } catch (error) {
    console.error('[RESERVATIONS_POST]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
