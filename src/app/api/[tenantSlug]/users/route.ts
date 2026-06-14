import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'
import { createHash } from 'crypto'

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

// GET /api/[tenantSlug]/users — List users for tenant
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
    if (!session || (session.user as any)?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role')
    const activeOnly = searchParams.get('active') === 'true'

    const users = await db.user.findMany({
      where: {
        tenantId: tenant.id,
        ...(role ? { role } : {}),
        ...(activeOnly ? { active: true } : {}),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true,
        // Never return password
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(users)
  } catch (error) {
    console.error('[USERS_GET]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST /api/[tenantSlug]/users — Create user for tenant (ADMIN only)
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
    const { email, name, password, role, active } = body

    if (!email || !name || !password) {
      return NextResponse.json(
        { error: 'Email, nombre y contraseña son obligatorios' },
        { status: 400 }
      )
    }

    // Check for unique email within tenant
    const existing = await db.user.findUnique({
      where: { email_tenantId: { email, tenantId: tenant.id } },
    })
    if (existing) {
      return NextResponse.json(
        { error: 'Ya existe un usuario con ese email en este restaurante' },
        { status: 409 }
      )
    }

    const user = await db.user.create({
      data: {
        email,
        name,
        password: hashPassword(password),
        role: role || 'CAJA',
        active: active ?? true,
        tenantId: tenant.id,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    console.error('[USERS_POST]', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
