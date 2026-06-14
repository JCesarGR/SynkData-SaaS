'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Building2,
  Users,
  DollarSign,
  TrendingUp,
  Search,
  RefreshCw,
  Power,
  PowerOff,
  Eye,
  Sparkles,
  ChevronDown,
  Loader2,
  AlertTriangle,
  LayoutDashboard,
  Store,
  Settings,
  LogOut,
  BarChart3,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// ─── Types ───────────────────────────────────────────────────────
interface Tenant {
  id: string
  slug: string
  name: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  phone: string | null
  whatsapp: string | null
  address: string | null
  hours: string | null
  plan: string
  planStatus: string
  active: boolean
  createdAt: string
  _count: {
    users: number
    products: number
    orders: number
  }
}

interface SessionUser {
  userId: string
  email: string
  name: string
  role: string
}

const PLAN_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  FREE: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' },
  BASIC: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  PREMIUM: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
}

const PLAN_PRICES: Record<string, number> = {
  FREE: 0,
  BASIC: 499,
  PREMIUM: 999,
}

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  ACTIVE: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500' },
  PAST_DUE: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  SUSPENDED: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
}

// ─── Stat Card ───────────────────────────────────────────────────
function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  delay,
}: {
  title: string
  value: string | number
  subtitle: string
  icon: React.ElementType
  color: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="border-0 shadow-lg shadow-gray-100/80 rounded-2xl overflow-hidden hover:shadow-xl transition-shadow">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {title}
              </p>
              <p className="text-3xl font-bold text-gray-900 mt-2 font-bebas tracking-wide">
                {value}
              </p>
              <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
            </div>
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}
            >
              <Icon className="w-5 h-5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────
export default function SuperAdminDashboard() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [session, setSession] = useState<SessionUser | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [planFilter, setPlanFilter] = useState('ALL')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Fetch session
  useEffect(() => {
    fetch('/api/auth')
      .then((r) => r.json())
      .then((data) => {
        if (data.authenticated && data.user) {
          setSession(data.user)
        }
      })
      .catch(() => {})
  }, [])

  // Fetch tenants
  const fetchTenants = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/tenants')
      if (!res.ok) throw new Error('Error al cargar tenants')
      const data = await res.json()
      setTenants(data.tenants || [])
    } catch {
      setError('Error al cargar los restaurantes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTenants()
  }, [fetchTenants])

  // Toggle tenant active status
  const toggleTenant = async (tenant: Tenant) => {
    setActionLoading(tenant.id)
    try {
      const res = await fetch(`/api/tenants/${tenant.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !tenant.active }),
      })
      if (res.ok) {
        await fetchTenants()
      }
    } catch {
      // silently fail
    } finally {
      setActionLoading(null)
    }
  }

  // Computed stats
  const stats = {
    total: tenants.length,
    active: tenants.filter((t) => t.active).length,
    revenue: tenants.reduce((sum, t) => sum + (PLAN_PRICES[t.plan] || 0), 0),
    newThisMonth: tenants.filter((t) => {
      const d = new Date(t.createdAt)
      const now = new Date()
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    }).length,
  }

  // Plan distribution
  const planDistribution = tenants.reduce(
    (acc, t) => {
      acc[t.plan] = (acc[t.plan] || 0) + 1
      return acc
    },
    {} as Record<string, number>
  )

  // Filtered tenants
  const filteredTenants = tenants.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.slug.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPlan = planFilter === 'ALL' || t.plan === planFilter
    return matchesSearch && matchesPlan
  })

  // Show access denied for non-SUPERADMIN
  const isSuperAdmin = session?.role === 'SUPERADMIN'

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* ─── Sidebar ─── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#111111] text-white transform transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#E31E24] rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bebas text-xl tracking-wider block leading-none">
                  SYNKDATA
                </span>
                <span className="text-[10px] text-gray-400 tracking-wide">SUPER ADMIN</span>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-4 space-y-1">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/10 text-white text-sm font-semibold">
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 text-sm transition-colors">
              <Store className="w-4 h-4" />
              Restaurantes
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 text-sm transition-colors">
              <BarChart3 className="w-4 h-4" />
              Analíticas
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 text-sm transition-colors">
              <Settings className="w-4 h-4" />
              Configuración
            </button>
          </nav>

          {/* User info */}
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#E31E24] rounded-full flex items-center justify-center text-sm font-bold">
                {session?.name?.charAt(0)?.toUpperCase() || 'S'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">
                  {session?.name || 'SuperAdmin'}
                </p>
                <p className="text-xs text-gray-400 truncate">
                  {session?.email || 'superadmin@synkdata.online'}
                </p>
              </div>
              <button className="text-gray-400 hover:text-white transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ─── Main Content ─── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <h1 className="font-bebas text-xl sm:text-2xl text-gray-900 tracking-wide">
                DASHBOARD
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">
                Panel de administración SynkData
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchTenants}
              disabled={loading}
              className="gap-1.5 text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Actualizar
            </Button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 sm:p-6 space-y-6">
          {/* Auth warning */}
          {session && !isSuperAdmin && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3"
            >
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Acceso restringido</p>
                <p className="text-xs text-amber-700">
                  Solo los usuarios con rol SUPERADMIN pueden acceder a este panel.
                </p>
              </div>
            </motion.div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Restaurantes"
              value={stats.total}
              subtitle="Todos los registrados"
              icon={Building2}
              color="bg-red-100 text-red-600"
              delay={0}
            />
            <StatCard
              title="Restaurantes Activos"
              value={stats.active}
              subtitle={`${Math.round((stats.active / Math.max(stats.total, 1)) * 100)}% del total`}
              icon={Users}
              color="bg-green-100 text-green-600"
              delay={0.1}
            />
            <StatCard
              title="Ingresos Mensuales"
              value={`$${stats.revenue.toLocaleString()} MXN`}
              subtitle="Estimado por suscripciones"
              icon={DollarSign}
              color="bg-amber-100 text-amber-600"
              delay={0.2}
            />
            <StatCard
              title="Nuevos este Mes"
              value={stats.newThisMonth}
              subtitle="Restaurantes registrados"
              icon={TrendingUp}
              color="bg-purple-100 text-purple-600"
              delay={0.3}
            />
          </div>

          {/* Plan Distribution + Tenant Table */}
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            {/* Plan Distribution Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="xl:col-span-1"
            >
              <Card className="border-0 shadow-lg shadow-gray-100/80 rounded-2xl h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="font-bebas text-lg tracking-wide text-gray-900">
                    DISTRIBUCIÓN POR PLAN
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {['FREE', 'BASIC', 'PREMIUM'].map((plan) => {
                    const count = planDistribution[plan] || 0
                    const percentage = tenants.length > 0 ? (count / tenants.length) * 100 : 0
                    const colors = PLAN_COLORS[plan]
                    return (
                      <div key={plan} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-gray-700">{plan}</span>
                          <span className="text-sm font-bold text-gray-900">
                            {count} ({Math.round(percentage)}%)
                          </span>
                        </div>
                        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.8, delay: 0.5 }}
                            className={`h-full rounded-full ${
                              plan === 'FREE'
                                ? 'bg-gray-400'
                                : plan === 'BASIC'
                                ? 'bg-blue-500'
                                : 'bg-amber-500'
                            }`}
                          />
                        </div>
                        <p className="text-xs text-gray-400">
                          ${PLAN_PRICES[plan]} MXN/mes
                        </p>
                      </div>
                    )
                  })}

                  {/* Revenue breakdown */}
                  <div className="mt-6 pt-4 border-t border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 mb-3">
                      DESGLOSE DE INGRESOS
                    </p>
                    {['BASIC', 'PREMIUM'].map((plan) => {
                      const count = planDistribution[plan] || 0
                      const rev = count * PLAN_PRICES[plan]
                      return (
                        <div key={plan} className="flex items-center justify-between text-sm mb-2">
                          <span className="text-gray-600">{plan} × {count}</span>
                          <span className="font-semibold text-gray-900">
                            ${rev.toLocaleString()}
                          </span>
                        </div>
                      )
                    })}
                    <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-100 mt-2">
                      <span className="font-bold text-gray-900">Total</span>
                      <span className="font-bold text-[#E31E24]">
                        ${stats.revenue.toLocaleString()} MXN
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Tenant Table */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="xl:col-span-3"
            >
              <Card className="border-0 shadow-lg shadow-gray-100/80 rounded-2xl">
                <CardHeader className="pb-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <CardTitle className="font-bebas text-lg tracking-wide text-gray-900">
                      RESTAURANTES
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <Input
                          placeholder="Buscar restaurante..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-9 h-9 text-sm w-48"
                        />
                      </div>
                      <Select value={planFilter} onValueChange={setPlanFilter}>
                        <SelectTrigger className="h-9 text-sm w-32">
                          <SelectValue placeholder="Plan" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ALL">Todos</SelectItem>
                          <SelectItem value="FREE">FREE</SelectItem>
                          <SelectItem value="BASIC">BASIC</SelectItem>
                          <SelectItem value="PREMIUM">PREMIUM</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-16">
                      <Loader2 className="w-8 h-8 text-[#E31E24] animate-spin mb-3" />
                      <p className="text-sm text-gray-500">Cargando restaurantes...</p>
                    </div>
                  ) : error ? (
                    <div className="flex flex-col items-center justify-center py-16">
                      <AlertTriangle className="w-8 h-8 text-amber-500 mb-3" />
                      <p className="text-sm text-gray-500">{error}</p>
                      <Button variant="outline" size="sm" onClick={fetchTenants} className="mt-3">
                        Reintentar
                      </Button>
                    </div>
                  ) : filteredTenants.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16">
                      <Store className="w-8 h-8 text-gray-300 mb-3" />
                      <p className="text-sm text-gray-500">
                        {searchQuery || planFilter !== 'ALL'
                          ? 'No se encontraron restaurantes con esos filtros'
                          : 'No hay restaurantes registrados aún'}
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-t border-gray-100">
                            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                              Restaurante
                            </th>
                            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                              Slug
                            </th>
                            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                              Plan
                            </th>
                            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">
                              Estado
                            </th>
                            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                              Productos
                            </th>
                            <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                              Registro
                            </th>
                            <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                              Acciones
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredTenants.map((tenant, idx) => {
                            const planStyle = PLAN_COLORS[tenant.plan] || PLAN_COLORS.FREE
                            const statusStyle =
                              STATUS_STYLES[tenant.planStatus] || STATUS_STYLES.ACTIVE
                            return (
                              <motion.tr
                                key={tenant.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className={`border-t border-gray-50 hover:bg-gray-50/50 transition-colors ${
                                  !tenant.active ? 'opacity-60' : ''
                                }`}
                              >
                                <td className="px-5 py-3.5">
                                  <div className="flex items-center gap-3">
                                    <div
                                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                                      style={{ backgroundColor: tenant.primaryColor }}
                                    >
                                      {tenant.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-sm font-semibold text-gray-900 truncate max-w-[160px]">
                                        {tenant.name}
                                      </p>
                                      <p className="text-xs text-gray-400">
                                        {tenant._count.users} usuarios
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-5 py-3.5 hidden sm:table-cell">
                                  <code className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-1 rounded-md">
                                    {tenant.slug}
                                  </code>
                                </td>
                                <td className="px-5 py-3.5">
                                  <Badge
                                    variant="outline"
                                    className={`${planStyle.bg} ${planStyle.text} ${planStyle.border} text-xs font-semibold`}
                                  >
                                    {tenant.plan}
                                  </Badge>
                                </td>
                                <td className="px-5 py-3.5 hidden md:table-cell">
                                  <div className="flex items-center gap-1.5">
                                    <div
                                      className={`w-2 h-2 rounded-full ${statusStyle.dot}`}
                                    />
                                    <span className={`text-xs font-medium ${statusStyle.text}`}>
                                      {tenant.planStatus}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-5 py-3.5 hidden lg:table-cell">
                                  <span className="text-sm text-gray-600">
                                    {tenant._count.products}
                                  </span>
                                </td>
                                <td className="px-5 py-3.5 hidden lg:table-cell">
                                  <span className="text-xs text-gray-500">
                                    {new Date(tenant.createdAt).toLocaleDateString('es-MX', {
                                      day: '2-digit',
                                      month: 'short',
                                      year: 'numeric',
                                    })}
                                  </span>
                                </td>
                                <td className="px-5 py-3.5 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <a
                                      href={`/${tenant.slug}/menu`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                                      title="Ver menú"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </a>
                                    <button
                                      onClick={() => toggleTenant(tenant)}
                                      disabled={actionLoading === tenant.id}
                                      className={`p-1.5 rounded-lg transition-colors ${
                                        tenant.active
                                          ? 'hover:bg-red-50 text-gray-400 hover:text-red-600'
                                          : 'hover:bg-green-50 text-gray-400 hover:text-green-600'
                                      }`}
                                      title={tenant.active ? 'Suspender' : 'Activar'}
                                    >
                                      {actionLoading === tenant.id ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                      ) : tenant.active ? (
                                        <PowerOff className="w-4 h-4" />
                                      ) : (
                                        <Power className="w-4 h-4" />
                                      )}
                                    </button>
                                  </div>
                                </td>
                              </motion.tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  )
}
