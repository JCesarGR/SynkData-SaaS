import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

// PATCH /api/tenants/[id] - Update tenant (activate/suspend, change plan)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { active, plan, planStatus } = body

    const tenant = await db.tenant.findUnique({ where: { id } })
    if (!tenant) {
      return NextResponse.json({ error: 'Tenant no encontrado' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {}
    if (typeof active === 'boolean') updateData.active = active
    if (plan) updateData.plan = plan
    if (planStatus) updateData.planStatus = planStatus

    const updated = await db.tenant.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        slug: true,
        name: true,
        plan: true,
        planStatus: true,
        active: true,
      },
    })

    return NextResponse.json({ tenant: updated })
  } catch (error) {
    console.error('Error updating tenant:', error)
    return NextResponse.json({ error: 'Error al actualizar tenant' }, { status: 500 })
  }
}

// DELETE /api/tenants/[id] - Delete tenant
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const tenant = await db.tenant.findUnique({ where: { id } })
    if (!tenant) {
      return NextResponse.json({ error: 'Tenant no encontrado' }, { status: 404 })
    }

    // Delete in order respecting foreign keys
    await db.$transaction(async (tx) => {
      await tx.orderItem.deleteMany({ where: { order: { tenantId: id } } })
      await tx.order.deleteMany({ where: { tenantId: id } })
      await tx.reservation.deleteMany({ where: { tenantId: id } })
      await tx.extra.deleteMany({ where: { product: { tenantId: id } } })
      await tx.variant.deleteMany({ where: { product: { tenantId: id } } })
      await tx.product.deleteMany({ where: { tenantId: id } })
      await tx.category.deleteMany({ where: { tenantId: id } })
      await tx.table.deleteMany({ where: { tenantId: id } })
      await tx.deliveryZone.deleteMany({ where: { tenantId: id } })
      await tx.business.deleteMany({ where: { tenantId: id } })
      await tx.user.deleteMany({ where: { tenantId: id } })
      await tx.tenant.delete({ where: { id } })
    })

    return NextResponse.json({ message: 'Tenant eliminado exitosamente' })
  } catch (error) {
    console.error('Error deleting tenant:', error)
    return NextResponse.json({ error: 'Error al eliminar tenant' }, { status: 500 })
  }
}
