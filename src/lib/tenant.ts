import { db } from './db'
import { headers } from 'next/headers'

export interface TenantInfo {
  id: string
  slug: string
  name: string
  logoUrl: string | null
  primaryColor: string
  secondaryColor: string
  accentColor: string
  phone: string | null
  whatsapp: string | null
  address: string | null
  hours: string | null
  promo: string | null
  plan: string
  planStatus: string
  mpAccessToken: string | null
  mpPublicKey: string | null
}

let tenantCache: Map<string, { data: TenantInfo; expiry: number }> = new Map()
const CACHE_TTL = 60_000 // 1 minute

export async function getTenant(slug: string): Promise<TenantInfo | null> {
  // Check cache
  const cached = tenantCache.get(slug)
  if (cached && cached.expiry > Date.now()) {
    return cached.data
  }

  const tenant = await db.tenant.findUnique({
    where: { slug },
    select: {
      id: true, slug: true, name: true, logoUrl: true,
      primaryColor: true, secondaryColor: true, accentColor: true,
      phone: true, whatsapp: true, address: true, hours: true, promo: true,
      plan: true, planStatus: true, mpAccessToken: true, mpPublicKey: true,
    }
  })

  if (!tenant) return null
  if (!tenant.active) return null

  // Cache it
  tenantCache.set(slug, { data: tenant, expiry: Date.now() + CACHE_TTL })
  return tenant
}

export async function getTenantFromHeaders(): Promise<TenantInfo | null> {
  const hdrs = await headers()
  const slug = hdrs.get('x-tenant-slug')
  if (!slug) return null
  return getTenant(slug)
}

export function getTenantFromPath(pathname: string): string | null {
  const segments = pathname.split('/').filter(Boolean)
  const reserved = ['superadmin', 'onboarding', 'login', 'api', '_next', 'favicon.ico']
  if (segments.length > 0 && !reserved.includes(segments[0])) {
    return segments[0]
  }
  return null
}
