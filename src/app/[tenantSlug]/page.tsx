'use client'

import { useParams } from 'next/navigation'

export default function TenantLandingPage() {
  const params = useParams()
  const tenantSlug = params.tenantSlug as string

  return (
    <div className="min-h-screen bg-[#FFF8F0] flex items-center justify-center p-6">
      <div className="text-center max-w-lg">
        <h1 className="font-bebas text-5xl text-[#111] mb-4">/{tenantSlug}</h1>
        <p className="text-gray-500 mb-8">Selecciona una opción para continuar</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a href={`/${tenantSlug}/menu`} className="block bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100 group">
            <div className="text-3xl mb-3">📋</div>
            <h2 className="font-bebas text-xl text-[#111]">Menú Digital</h2>
          </a>
          <a href={`/${tenantSlug}/login`} className="block bg-[#E31E24] rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow group">
            <div className="text-3xl mb-3">💻</div>
            <h2 className="font-bebas text-xl text-white">Sistema POS</h2>
          </a>
        </div>
      </div>
    </div>
  )
}
