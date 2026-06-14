import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'

// GET /api/[tenantSlug]/business — Get business info for tenant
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

    const business = await db.business.findFirst({
      where: { tenantId: tenant.id },
    })

    if (!business) {
      return NextResponse.json(
        { error: 'Información de negocio no encontrada' },
        { status: 404 }
      )
    }

    return NextResponse.json(business)
  } catch (error) {
    console.error('[BUSINESS_GET]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// PUT /api/[tenantSlug]/business — Update business info (ADMIN only)
export async function PUT(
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
      phone,
      whatsapp,
      address,
      facebook,
      hours,
      promo,
      deliveryFee,
      minOrder,
      taxRate,
      logoUrl,
    } = body

    // Find or create business record
    let business = await db.business.findFirst({
      where: { tenantId: tenant.id },
    })

    if (!business) {
      // Create if not exists
      business = await db.business.create({
        data: {
          name: name || tenant.name,
          phone: phone || '',
          whatsapp: whatsapp || '',
          address: address || '',
          facebook: facebook || null,
          hours: hours || '',
          promo: promo || null,
          deliveryFee: deliveryFee ?? null,
          minOrder: minOrder ?? null,
          taxRate: taxRate ?? 0.16,
          logoUrl: logoUrl || null,
          tenantId: tenant.id,
        },
      })
    } else {
      // Update existing
      business = await db.business.update({
        where: { id: business.id },
        data: {
          ...(name !== undefined && { name }),
          ...(phone !== undefined && { phone }),
          ...(whatsapp !== undefined && { whatsapp }),
          ...(address !== undefined && { address }),
          ...(facebook !== undefined && { facebook }),
          ...(hours !== undefined && { hours }),
          ...(promo !== undefined && { promo }),
          ...(deliveryFee !== undefined && { deliveryFee: deliveryFee === null ? null : parseFloat(String(deliveryFee)) }),
          ...(minOrder !== undefined && { minOrder: minOrder === null ? null : parseFloat(String(minOrder)) }),
          ...(taxRate !== undefined && { taxRate: parseFloat(String(taxRate)) }),
          ...(logoUrl !== undefined && { logoUrl }),
        },
      })
    }

    return NextResponse.json(business)
  } catch (error) {
    console.error('[BUSINESS_PUT]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
