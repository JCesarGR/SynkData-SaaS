'use client'

import { useParams } from 'next/navigation'
import Reservations from '@/components/reservations'

export default function ReservePage() {
  const params = useParams()
  const tenantSlug = params.tenantSlug as string

  return <Reservations tenantSlug={tenantSlug} />
}
