'use client'

import { useParams } from 'next/navigation'
import DigitalMenu from '@/components/digital-menu'

export default function MenuPage() {
  const params = useParams()
  const tenantSlug = params.tenantSlug as string

  return <DigitalMenu tenantSlug={tenantSlug} />
}
