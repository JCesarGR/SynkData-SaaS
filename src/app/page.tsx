'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Sparkles, Store, Shield, ArrowRight, Globe, Cpu, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-nunito">
      {/* Header */}
      <header className="w-full bg-[#111111] text-white py-4 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#E31E24] rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bebas text-2xl tracking-wider">SYNKDATA</span>
          </div>
          <nav className="hidden sm:flex items-center gap-4">
            <Link href="/onboarding" className="text-sm text-gray-300 hover:text-white transition-colors">
              Registrarse
            </Link>
            <Link href="/superadmin" className="text-sm text-gray-300 hover:text-white transition-colors">
              SuperAdmin
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10 text-xs">
                Iniciar Sesión
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="relative overflow-hidden">
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #E31E24 1px, transparent 0)`,
            backgroundSize: '40px 40px',
          }} />

          <div className="relative max-w-6xl mx-auto px-6 py-20 sm:py-28">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="text-center max-w-3xl mx-auto"
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="inline-flex items-center gap-2 bg-red-50 text-[#E31E24] px-4 py-1.5 rounded-full text-xs font-bold mb-6 border border-red-100"
              >
                <Sparkles className="w-3.5 h-3.5" />
                PLATAFORMA SaaS MULTI-TENANT
              </motion.div>

              <h1 className="font-bebas text-5xl sm:text-7xl lg:text-8xl text-[#111111] tracking-wide leading-[0.9]">
                TU RESTAURANTE
                <br />
                <span className="text-[#E31E24]">EN LA NUBE</span>
              </h1>

              <p className="text-gray-500 text-base sm:text-lg mt-6 max-w-xl mx-auto leading-relaxed">
                Menú digital, sistema POS, pedidos en línea y más — todo en una plataforma
                diseñada para restaurantes. Regístrate en minutos y empieza a vender.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
                <Link href="/onboarding">
                  <Button className="bg-[#E31E24] hover:bg-[#C41920] h-12 px-8 text-sm font-bold gap-2 rounded-xl shadow-lg shadow-red-200">
                    <Store className="w-4 h-4" />
                    Crear mi Restaurante
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/superadmin">
                  <Button variant="outline" className="h-12 px-8 text-sm font-bold gap-2 rounded-xl border-gray-300">
                    <Shield className="w-4 h-4" />
                    Panel SuperAdmin
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="bg-[#FAFAFA] py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-6">
            <h2 className="font-bebas text-3xl sm:text-4xl text-center text-[#111111] tracking-wide mb-12">
              TODO LO QUE NECESITAS
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                {
                  icon: Globe,
                  title: 'MENÚ DIGITAL',
                  desc: 'Menú QR con tu marca, productos, variantes y pedidos en línea.',
                  color: 'bg-red-100 text-[#E31E24]',
                },
                {
                  icon: Cpu,
                  title: 'SISTEMA POS',
                  desc: 'Punto de venta completo con mesas, cocina y gestión de órdenes.',
                  color: 'bg-green-100 text-green-600',
                },
                {
                  icon: BarChart3,
                  title: 'DASHBOARD',
                  desc: 'Estadísticas, reservaciones y control total de tu negocio.',
                  color: 'bg-amber-100 text-amber-600',
                },
              ].map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.15 }}
                >
                  <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-100">
                    <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center mb-4`}>
                      <f.icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-bebas text-xl text-[#111111] tracking-wide">{f.title}</h3>
                    <p className="text-sm text-gray-500 mt-2">{f.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Demo links */}
        <section className="py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="font-bebas text-3xl sm:text-4xl text-[#111111] tracking-wide mb-4">
              DEMOS DISPONIBLES
            </h2>
            <p className="text-gray-500 text-sm mb-8">
              Explora las funcionalidades con nuestros restaurantes de demostración
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
              <Link
                href="/nitos-pizza/menu"
                className="flex items-center gap-3 p-4 rounded-xl bg-white border border-gray-200 hover:border-[#E31E24] hover:shadow-md transition-all group"
              >
                <div className="w-10 h-10 bg-[#E31E24] rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  N
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-gray-900">Nito&apos;s Pizza</p>
                  <p className="text-xs text-gray-400">PREMIUM</p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-[#E31E24] ml-auto transition-colors" />
              </Link>
              <Link
                href="/taqueria-el-sabor/menu"
                className="flex items-center gap-3 p-4 rounded-xl bg-white border border-gray-200 hover:border-green-500 hover:shadow-md transition-all group"
              >
                <div className="w-10 h-10 bg-[#2D6A4F] rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  T
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-gray-900">Taquería El Sabor</p>
                  <p className="text-xs text-gray-400">BASIC</p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-green-500 ml-auto transition-colors" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#111111] text-white py-6 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#E31E24]" />
            <span className="font-bebas text-sm tracking-wider">SYNKDATA</span>
          </div>
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} SynkData. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  )
}
