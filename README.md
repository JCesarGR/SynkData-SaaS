# 🍽️ SynkData

### Plataforma SaaS Multi-Tenant para Restaurantes

SynkData es una plataforma SaaS diseñada para la digitalización y administración de restaurantes. Permite que múltiples negocios operen desde una misma infraestructura compartida, manteniendo aislamiento total de datos mediante una arquitectura **multi-tenant**.

Cada restaurante puede gestionar su menú digital, pedidos, reservas, pagos, cocina y operaciones internas desde un panel administrativo propio, mientras que la plataforma central administra suscripciones, clientes y métricas globales.

---

## 📸 Vista General

> Plataforma SaaS orientada al sector restaurantero que combina menú digital, POS, cocina, reservas, pagos y administración multi-tenant en una sola solución.

---

## ✨ Características Principales

- 🍽️ Menú digital con QR personalizado.
- 🛒 Carrito de compras y pedidos online.
- 🏪 Sistema POS para punto de venta.
- 👨‍🍳 Kitchen Display System (KDS).
- 📅 Gestión de reservaciones.
- 🚚 Configuración de zonas de entrega.
- 💳 Integración con Mercado Pago.
- 💰 Sistema de suscripciones SaaS con Stripe.
- 🏢 Arquitectura Multi-Tenant.
- 🔐 Gestión de usuarios y roles.
- 📊 Dashboard administrativo.
- ⚡ Notificaciones en tiempo real.

---

## 🛠️ Stack Tecnológico

<p align="center">
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,nodejs,postgres,prisma,redis,docker,git,tailwind,nginx,azure" />
</p>

### Tecnologías utilizadas

| Categoría | Tecnologías |
|------------|------------|
| Frontend | Next.js, React, TypeScript |
| UI/UX | TailwindCSS, shadcn/ui, Framer Motion |
| Backend | Next.js API Routes, Node.js |
| Base de Datos | PostgreSQL |
| ORM | Prisma |
| Estado Global | Zustand |
| Data Fetching | TanStack Query |
| Autenticación | NextAuth |
| Tiempo Real | Socket.io |
| Pagos | Mercado Pago, Stripe |
| Infraestructura | Docker, Railway, Nginx |
| Runtime | Bun |

---

## 🏗️ Arquitectura

```text
                    ┌──────────────────────┐
                    │     Super Admin      │
                    └──────────┬───────────┘
                               │
                               ▼
┌────────────────────────────────────────────────┐
│             SynkData SaaS Platform             │
└────────────────────────────────────────────────┘
                               │
            ┌──────────────────┼──────────────────┐
            │                  │                  │
            ▼                  ▼                  ▼

     Tenant A          Tenant B          Tenant C
  (Restaurant)      (Restaurant)      (Restaurant)

            │                  │                  │
            └──────────────────┼──────────────────┘
                               │
                               ▼

                    PostgreSQL Database
                    (Shared Multi-Tenant)
```

---

## 🚀 Funcionalidades Técnicas

### 🏢 Arquitectura Multi-Tenant

Permite operar múltiples restaurantes utilizando una sola aplicación y una sola base de datos compartida.

Cada tenant mantiene:

- Usuarios independientes.
- Menús independientes.
- Configuración propia.
- Pagos propios.
- Datos completamente aislados.

### 🍽️ Menú Digital

- Menú QR personalizado.
- Categorías dinámicas.
- Variantes y extras.
- Carrito de compras.
- Integración con WhatsApp.

### 🛒 Sistema POS

- Gestión de órdenes.
- Cobro en caja.
- Administración de mesas.
- Control de estados de pedidos.

### 👨‍🍳 Kitchen Display System

- Recepción automática de órdenes.
- Actualización en tiempo real.
- Flujo de preparación de alimentos.
- Optimización de operaciones de cocina.

### 💳 Integración de Pagos

#### Mercado Pago

Cada restaurante configura sus propias credenciales para procesar pagos directamente.

#### Stripe

Gestión de:

- Planes SaaS.
- Suscripciones mensuales.
- Facturación automática.
- Control de renovaciones.

### 🔐 Gestión de Usuarios

Roles disponibles:

- SUPERADMIN
- ADMIN
- CAJA
- KITCHEN

Cada rol posee permisos específicos dentro de la plataforma.

---

## 📂 Estructura del Proyecto

```text
synkdata-saas/
│
├── prisma/
├── src/
│   ├── app/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   └── middleware/
│
├── mini-services/
│   └── pos-notifications/
│
├── public/
├── Dockerfile
├── railway.toml
└── package.json
```

---

## 🎯 Lo que demuestra este proyecto

- Desarrollo Full Stack.
- Arquitectura SaaS.
- Sistemas Multi-Tenant.
- Diseño de APIs empresariales.
- Integración de pagos.
- Sistemas POS.
- Gestión de suscripciones.
- Modelado avanzado de bases de datos.
- Escalabilidad horizontal.
- Despliegues cloud.

---

## 📈 Impacto del Proyecto

- Digitalización completa de restaurantes.
- Centralización operativa.
- Automatización de procesos.
- Escalabilidad para cientos de negocios.
- Modelo SaaS recurrente basado en suscripciones.

---

## 👨‍💻 Mi Rol

**Arquitecto y Desarrollador Full Stack**

Responsable de:

- Diseño de arquitectura Multi-Tenant.
- Desarrollo Frontend con Next.js.
- Desarrollo Backend con Node.js.
- Diseño de base de datos PostgreSQL.
- Implementación de Prisma ORM.
- Integración con Mercado Pago.
- Integración con Stripe.
- Sistema de autenticación con NextAuth.
- Implementación de Socket.io.
- Configuración Docker.
- Despliegue en Railway y VPS.
- Diseño del sistema SaaS.

---

## 🔥 Características Destacadas

- 🏢 Multi-Tenant SaaS
- 🍽️ Menú Digital QR
- 🛒 Sistema POS
- 👨‍🍳 Kitchen Display System
- 💳 Mercado Pago
- 💰 Stripe Billing
- ⚡ Socket.io
- 🔐 NextAuth
- 📊 Dashboard Administrativo
- 🚀 Railway Deployment

---

## 📄 Estado del Proyecto

- ✅ Plataforma funcional
- ✅ Arquitectura Multi-Tenant implementada
- ✅ POS operativo
- ✅ Menú digital QR
- ✅ Gestión de reservas
- ✅ Integración Mercado Pago
- ✅ Sistema de suscripciones Stripe
- ✅ Dockerizado
- ✅ Listo para producción

---

## 📫 Contacto

**Julio César Ríos García**

[![Portfolio](https://img.shields.io/badge/Portfolio-000?style=for-the-badge&logo=vercel&logoColor=white)](https://tu-portafolio.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/tuusuario)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/tuusuario)

---

### 🚀 Plataforma SaaS diseñada para escalar la operación digital de restaurantes modernos.
