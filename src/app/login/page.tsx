'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, Eye, EyeOff } from 'lucide-react'

export default function SuperLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Credenciales inválidas')
        return
      }

      if (data.user?.role === 'SUPERADMIN') {
        router.push('/superadmin')
      } else if (data.user?.tenantId) {
        // Redirect to their tenant
        const tenant = await fetch(`/api/tenants`).then(r => r.json()).catch(() => null)
        router.push(`/${data.user.tenantId}/admin`)
      } else {
        setError('No tienes acceso a esta área')
      }
    } catch {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#111] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E31E24] flex items-center justify-center mb-4">
            <Shield className="text-white w-8 h-8" />
          </div>
          <h1 className="font-bebas text-4xl text-white tracking-wide">SYNKDATA</h1>
          <p className="text-gray-400 text-sm mt-1">Panel de Administración de Plataforma</p>
        </div>

        <Card className="bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="text-white text-center font-bebas text-xl">INICIAR SESIÓN</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label className="text-gray-300">Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="superadmin@synkdata.online"
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-500"
                  required
                />
              </div>
              <div>
                <Label className="text-gray-300">Contraseña</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-white/10 border-white/20 text-white pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-red-400 text-sm text-center">{error}</p>
              )}

              <Button type="submit" className="w-full bg-[#E31E24] hover:bg-[#c4191f] text-white font-bebas text-lg" disabled={loading}>
                {loading ? 'Verificando...' : 'ENTRAR'}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-white/10 text-center">
              <a href="/" className="text-gray-400 text-sm hover:text-white transition-colors">
                ← Volver al inicio
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
