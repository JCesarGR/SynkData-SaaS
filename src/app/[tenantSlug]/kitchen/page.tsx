'use client'

import { useParams } from 'next/navigation'
import KitchenDisplay from '@/components/kitchen-display'

export default function KitchenPage() {
  const params = useParams()
  const tenantSlug = params.tenantSlug as string

  return <KitchenDisplay tenantSlug={tenantSlug} />
}
