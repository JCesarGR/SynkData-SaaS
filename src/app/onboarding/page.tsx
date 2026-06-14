'use client'

import { useState, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Store,
  Palette,
  UserPlus,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Loader2,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// ─── Types ───────────────────────────────────────────────────────
interface FormData {
  // Step 1
  name: string
  slug: string
  phone: string
  whatsapp: string
  address: string
  // Step 2
  primaryColor: string
  secondaryColor: string
  accentColor: string
  hours: string
  // Step 3
  adminEmail: string
  adminName: string
  adminPassword: string
  adminPasswordConfirm: string
}

const INITIAL_DATA: FormData = {
  name: '',
  slug: '',
  phone: '',
  whatsapp: '',
  address: '',
  primaryColor: '#E31E24',
  secondaryColor: '#FFF8F0',
  accentColor: '#F5A623',
  hours: 'Lunes – Domingo 12:00 PM – 10:00 PM',
  adminEmail: '',
  adminName: '',
  adminPassword: '',
  adminPasswordConfirm: '',
}

const STEPS = [
  { id: 1, title: 'Datos del Restaurante', icon: Store, description: 'Información básica de tu negocio' },
  { id: 2, title: 'Personalización', icon: Palette, description: 'Colores y horarios de tu restaurante' },
  { id: 3, title: 'Tu Cuenta', icon: UserPlus, description: 'Datos del administrador' },
  { id: 4, title: 'Confirmación', icon: CheckCircle2, description: 'Revisa y confirma tu registro' },
]

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

// ─── Color Picker Component ──────────────────────────────────────
function ColorPicker({
  label,
  value,
  onChange,
  description,
}: {
  label: string
  value: string
  onChange: (val: string) => void
  description: string
}) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold text-gray-700">{label}</Label>
      <p className="text-xs text-gray-500">{description}</p>
      <div className="flex items-center gap-3">
        <div className="relative">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-12 h-12 rounded-xl border-2 border-gray-200 cursor-pointer p-0.5"
          />
        </div>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 font-mono text-sm"
          maxLength={7}
        />
        <div
          className="w-12 h-12 rounded-xl border-2 border-gray-200 shadow-inner"
          style={{ backgroundColor: value }}
        />
      </div>
    </div>
  )
}

// ─── Step Indicator ──────────────────────────────────────────────
function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 mb-8">
      {STEPS.map((step, idx) => {
        const isActive = step.id === currentStep
        const isCompleted = step.id < currentStep
        const Icon = step.icon
        return (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                  isActive
                    ? 'bg-[#E31E24] text-white shadow-lg shadow-red-200 scale-110'
                    : isCompleted
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
                ) : (
                  <Icon className="w-5 h-5 sm:w-5 sm:h-5" />
                )}
              </div>
              <span
                className={`text-[10px] sm:text-xs mt-1.5 font-semibold text-center max-w-[70px] sm:max-w-[90px] leading-tight ${
                  isActive ? 'text-[#E31E24]' : isCompleted ? 'text-green-600' : 'text-gray-400'
                }`}
              >
                {step.title}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={`w-6 sm:w-12 h-0.5 mx-1 mb-5 transition-all duration-300 ${
                  isCompleted ? 'bg-green-500' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────
export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [data, setData] = useState<FormData>(INITIAL_DATA)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [slugManual, setSlugManual] = useState(false)

  const update = useCallback(
    (field: keyof FormData, value: string) => {
      setData((prev) => {
        const next = { ...prev, [field]: value }
        // Auto-generate slug from name
        if (field === 'name' && !slugManual) {
          next.slug = slugify(value)
        }
        return next
      })
    },
    [slugManual]
  )

  const validateStep = useMemo(() => {
    return (s: number): boolean => {
      switch (s) {
        case 1:
          return data.name.trim().length >= 2 && data.slug.trim().length >= 2
        case 2:
          return data.hours.trim().length >= 2
        case 3:
          return (
            data.adminEmail.trim().length >= 3 &&
            data.adminEmail.includes('@') &&
            data.adminName.trim().length >= 2 &&
            data.adminPassword.length >= 6 &&
            data.adminPassword === data.adminPasswordConfirm
          )
        default:
          return true
      }
    }
  }, [data])

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          slug: data.slug,
          phone: data.phone,
          whatsapp: data.whatsapp,
          address: data.address,
          primaryColor: data.primaryColor,
          secondaryColor: data.secondaryColor,
          accentColor: data.accentColor,
          hours: data.hours,
          adminEmail: data.adminEmail,
          adminName: data.adminName,
          adminPassword: data.adminPassword,
        }),
      })
      const result = await res.json()
      if (!res.ok) {
        setError(result.error || 'Error al crear el restaurante')
        return
      }
      router.push(`/${data.slug}/admin`)
    } catch {
      setError('Error de conexión. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const next = () => {
    if (validateStep(step) && step < 4) setStep(step + 1)
  }
  const prev = () => {
    if (step > 1) setStep(step - 1)
    setError('')
  }

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 80 : -80,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({
      x: direction > 0 ? -80 : 80,
      opacity: 0,
    }),
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="w-full bg-[#111111] text-white py-4 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#E31E24] rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bebas text-2xl tracking-wider">SYNKDATA</span>
          </div>
          <span className="text-xs text-gray-400 hidden sm:block">Plataforma SaaS para restaurantes</span>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-start justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-2xl">
          <StepIndicator currentStep={step} />

          <AnimatePresence mode="wait" custom={1}>
            <motion.div
              key={step}
              custom={1}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <Card className="border-0 shadow-xl shadow-gray-200/50 rounded-2xl overflow-hidden">
                {/* Card Header with red accent */}
                <div className="bg-gradient-to-r from-[#E31E24] to-[#C41920] px-6 py-5">
                  <h2 className="font-bebas text-2xl sm:text-3xl text-white tracking-wide">
                    {STEPS[step - 1].title}
                  </h2>
                  <p className="text-white/80 text-sm mt-1">{STEPS[step - 1].description}</p>
                </div>

                <CardContent className="p-6 sm:p-8 space-y-5">
                  {/* ─── Step 1: Restaurant Data ─── */}
                  {step === 1 && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-sm font-semibold text-gray-700">
                          Nombre del Restaurante *
                        </Label>
                        <Input
                          id="name"
                          placeholder="Ej: Nito's Pizza"
                          value={data.name}
                          onChange={(e) => update('name', e.target.value)}
                          className="h-11"
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="slug" className="text-sm font-semibold text-gray-700">
                            Slug (URL) *
                          </Label>
                          <button
                            type="button"
                            onClick={() => setSlugManual(!slugManual)}
                            className="text-xs text-[#E31E24] hover:underline"
                          >
                            {slugManual ? 'Auto-generar' : 'Editar manualmente'}
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-400 whitespace-nowrap">
                            synkdata.online/
                          </span>
                          <Input
                            id="slug"
                            placeholder="nitos-pizza"
                            value={data.slug}
                            onChange={(e) => {
                              setSlugManual(true)
                              update('slug', slugify(e.target.value))
                            }}
                            className="h-11 font-mono"
                          />
                        </div>
                        <p className="text-xs text-gray-400">
                          Esta será la URL de tu menú digital y panel de administración
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="phone" className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-gray-400" />
                            Teléfono
                          </Label>
                          <Input
                            id="phone"
                            placeholder="(951) 725-0827"
                            value={data.phone}
                            onChange={(e) => update('phone', e.target.value)}
                            className="h-11"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="whatsapp" className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                            <MessageCircle className="w-3.5 h-3.5 text-green-500" />
                            WhatsApp
                          </Label>
                          <Input
                            id="whatsapp"
                            placeholder="+52 1 951 461 8850"
                            value={data.whatsapp}
                            onChange={(e) => update('whatsapp', e.target.value)}
                            className="h-11"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="address" className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-gray-400" />
                          Dirección
                        </Label>
                        <Input
                          id="address"
                          placeholder="Av. Juárez 123, Oaxaca de Juárez"
                          value={data.address}
                          onChange={(e) => update('address', e.target.value)}
                          className="h-11"
                        />
                      </div>
                    </>
                  )}

                  {/* ─── Step 2: Personalization ─── */}
                  {step === 2 && (
                    <>
                      <div className="grid grid-cols-1 gap-6">
                        <ColorPicker
                          label="Color Principal"
                          description="Se usa para botones, acentos y elementos destacados"
                          value={data.primaryColor}
                          onChange={(v) => update('primaryColor', v)}
                        />
                        <ColorPicker
                          label="Color Secundario"
                          description="Se usa para fondos y áreas amplias"
                          value={data.secondaryColor}
                          onChange={(v) => update('secondaryColor', v)}
                        />
                        <ColorPicker
                          label="Color de Acento"
                          description="Se usa para promociones y elementos especiales"
                          value={data.accentColor}
                          onChange={(v) => update('accentColor', v)}
                        />
                      </div>

                      {/* Preview */}
                      <div className="mt-4 p-4 rounded-xl border-2 border-dashed border-gray-200">
                        <p className="text-xs font-semibold text-gray-500 mb-3">VISTA PREVIA</p>
                        <div className="flex items-center gap-3">
                          <div
                            className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md"
                            style={{ backgroundColor: data.primaryColor }}
                          >
                            Aa
                          </div>
                          <div
                            className="flex-1 h-16 rounded-xl flex items-center px-4"
                            style={{ backgroundColor: data.secondaryColor }}
                          >
                            <span className="text-gray-700 text-sm font-semibold">Fondo principal</span>
                          </div>
                          <div
                            className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md"
                            style={{ backgroundColor: data.accentColor }}
                          >
                            Promo
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="hours" className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          Horario *
                        </Label>
                        <Input
                          id="hours"
                          placeholder="Lunes – Domingo 12:00 PM – 10:00 PM"
                          value={data.hours}
                          onChange={(e) => update('hours', e.target.value)}
                          className="h-11"
                        />
                      </div>
                    </>
                  )}

                  {/* ─── Step 3: Account ─── */}
                  {step === 3 && (
                    <>
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-semibold text-amber-800">Cuenta de Administrador</p>
                          <p className="text-xs text-amber-700 mt-1">
                            Este será tu acceso principal para gestionar el restaurante, menú, pedidos y más.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="adminEmail" className="text-sm font-semibold text-gray-700">
                          Email del Administrador *
                        </Label>
                        <Input
                          id="adminEmail"
                          type="email"
                          placeholder="admin@mirestaurante.com"
                          value={data.adminEmail}
                          onChange={(e) => update('adminEmail', e.target.value)}
                          className="h-11"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="adminName" className="text-sm font-semibold text-gray-700">
                          Nombre Completo *
                        </Label>
                        <Input
                          id="adminName"
                          placeholder="Juan Pérez"
                          value={data.adminName}
                          onChange={(e) => update('adminName', e.target.value)}
                          className="h-11"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="adminPassword" className="text-sm font-semibold text-gray-700">
                            Contraseña *
                          </Label>
                          <Input
                            id="adminPassword"
                            type="password"
                            placeholder="Mínimo 6 caracteres"
                            value={data.adminPassword}
                            onChange={(e) => update('adminPassword', e.target.value)}
                            className="h-11"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="adminPasswordConfirm" className="text-sm font-semibold text-gray-700">
                            Confirmar Contraseña *
                          </Label>
                          <Input
                            id="adminPasswordConfirm"
                            type="password"
                            placeholder="Repetir contraseña"
                            value={data.adminPasswordConfirm}
                            onChange={(e) => update('adminPasswordConfirm', e.target.value)}
                            className={`h-11 ${
                              data.adminPasswordConfirm &&
                              data.adminPassword !== data.adminPasswordConfirm
                                ? 'border-red-400 focus:border-red-500'
                                : ''
                            }`}
                          />
                          {data.adminPasswordConfirm &&
                            data.adminPassword !== data.adminPasswordConfirm && (
                              <p className="text-xs text-red-500">Las contraseñas no coinciden</p>
                            )}
                        </div>
                      </div>
                    </>
                  )}

                  {/* ─── Step 4: Confirmation ─── */}
                  {step === 4 && (
                    <>
                      <div className="space-y-5">
                        {/* Restaurant Info */}
                        <div className="bg-gray-50 rounded-xl p-4">
                          <h3 className="font-bebas text-lg text-[#E31E24] tracking-wide mb-3 flex items-center gap-2">
                            <Store className="w-4 h-4" />
                            DATOS DEL RESTAURANTE
                          </h3>
                          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                            <div>
                              <span className="text-gray-500">Nombre:</span>
                              <p className="font-semibold">{data.name}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Slug:</span>
                              <p className="font-mono font-semibold text-[#E31E24]">{data.slug}</p>
                            </div>
                            {data.phone && (
                              <div>
                                <span className="text-gray-500">Teléfono:</span>
                                <p className="font-semibold">{data.phone}</p>
                              </div>
                            )}
                            {data.whatsapp && (
                              <div>
                                <span className="text-gray-500">WhatsApp:</span>
                                <p className="font-semibold">{data.whatsapp}</p>
                              </div>
                            )}
                            {data.address && (
                              <div className="col-span-2">
                                <span className="text-gray-500">Dirección:</span>
                                <p className="font-semibold">{data.address}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Colors */}
                        <div className="bg-gray-50 rounded-xl p-4">
                          <h3 className="font-bebas text-lg text-[#E31E24] tracking-wide mb-3 flex items-center gap-2">
                            <Palette className="w-4 h-4" />
                            PERSONALIZACIÓN
                          </h3>
                          <div className="flex items-center gap-3 mb-3">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-8 h-8 rounded-lg border border-gray-200"
                                style={{ backgroundColor: data.primaryColor }}
                              />
                              <span className="text-xs text-gray-600">Principal</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div
                                className="w-8 h-8 rounded-lg border border-gray-200"
                                style={{ backgroundColor: data.secondaryColor }}
                              />
                              <span className="text-xs text-gray-600">Secundario</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div
                                className="w-8 h-8 rounded-lg border border-gray-200"
                                style={{ backgroundColor: data.accentColor }}
                              />
                              <span className="text-xs text-gray-600">Acento</span>
                            </div>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-500">Horario:</span>{' '}
                            <span className="font-semibold">{data.hours}</span>
                          </div>
                        </div>

                        {/* Account */}
                        <div className="bg-gray-50 rounded-xl p-4">
                          <h3 className="font-bebas text-lg text-[#E31E24] tracking-wide mb-3 flex items-center gap-2">
                            <UserPlus className="w-4 h-4" />
                            CUENTA DE ADMINISTRADOR
                          </h3>
                          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                            <div>
                              <span className="text-gray-500">Email:</span>
                              <p className="font-semibold">{data.adminEmail}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Nombre:</span>
                              <p className="font-semibold">{data.adminName}</p>
                            </div>
                            <div className="col-span-2">
                              <span className="text-gray-500">Contraseña:</span>
                              <p className="font-semibold">{'•'.repeat(data.adminPassword.length)}</p>
                            </div>
                          </div>
                        </div>

                        {/* Plan info */}
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                              <Sparkles className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-green-800">Plan FREE — 14 días de prueba</p>
                              <p className="text-xs text-green-700">
                                Empieza con todas las funciones. Puedes mejorar tu plan después.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Error message */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  )}
                </CardContent>

                {/* Footer with navigation buttons */}
                <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-2 flex items-center justify-between">
                  {step > 1 ? (
                    <Button
                      variant="outline"
                      onClick={prev}
                      className="gap-1.5 h-11 px-5"
                      disabled={loading}
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Anterior
                    </Button>
                  ) : (
                    <div />
                  )}

                  {step < 4 ? (
                    <Button
                      onClick={next}
                      disabled={!validateStep(step)}
                      className="bg-[#E31E24] hover:bg-[#C41920] gap-1.5 h-11 px-6"
                    >
                      Siguiente
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button
                      onClick={handleSubmit}
                      disabled={loading || !validateStep(3)}
                      className="bg-green-600 hover:bg-green-700 gap-2 h-11 px-6"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Creando...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Crear Restaurante
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 px-6 text-center border-t border-gray-100">
        <p className="text-xs text-gray-400">
          © {new Date().getFullYear()} SynkData. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  )
}
