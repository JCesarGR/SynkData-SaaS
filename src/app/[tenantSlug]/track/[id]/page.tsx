'use client'

import { useParams } from 'next/navigation'

export default function TrackOrderPage() {
  const params = useParams()
  const tenantSlug = params.tenantSlug as string
  const id = params.id as string

  return (
    <div className="min-h-screen bg-[#FFF8F0] flex items-center justify-center p-6">
      <div className="text-center">
        <div className="text-6xl mb-4">📦</div>
        <h1 className="font-bebas text-4xl text-[#111] mb-2">Rastrear Pedido</h1>
        <p className="text-gray-500 mb-2">Pedido #{id}</p>
        <p className="text-gray-400 text-sm">Restaurante: {tenantSlug}</p>
      </div>
    </div>
  )
}
