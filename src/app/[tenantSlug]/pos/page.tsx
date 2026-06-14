'use client'

import { useParams } from 'next/navigation'
import POSSystem from '@/components/pos-system'

export default function POSPage() {
  const params = useParams()
  const tenantSlug = params.tenantSlug as string

  return <POSSystem tenantSlug={tenantSlug} />
}
