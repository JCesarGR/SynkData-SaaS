'use client'

import { useParams } from 'next/navigation'
import LoginScreen from '@/components/login-screen'

export default function LoginPage() {
  const params = useParams()
  const tenantSlug = params.tenantSlug as string

  return <LoginScreen tenantSlug={tenantSlug} />
}
