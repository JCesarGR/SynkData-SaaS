'use client'

import { useParams } from 'next/navigation'
import AdminDashboard from '@/components/admin-dashboard'

export default function AdminPage() {
  const params = useParams()
  const tenantSlug = params.tenantSlug as string

  return <AdminDashboard tenantSlug={tenantSlug} />
}
