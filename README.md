# SynkData.online - Guia de Despliegue Completa

## Plataforma SaaS Multi-Tenant para Restaurantes

---

## Resumen del Proyecto

SynkData.online es una plataforma SaaS (Software as a Service) multi-tenant que permite a multiples restaurantes registrarse, crear su propio menu digital, gestionar pedidos, procesar pagos y administrar su negocio desde un solo despliegue de codigo y una sola base de datos compartida. Cada restaurante (tenant) opera de forma completamente independiente con sus propios datos, colores, logo, usuarios y configuracion de pagos.

| Componente | Descripcion |
|-----------|-------------|
| Landing Page | Pagina principal de la plataforma con registro y demos |
| Onboarding Wizard | Registro de nuevos restaurantes en 4 pasos |
| Menu Digital | Menu QR por restaurante con carrito y pedidos |
| Sistema POS | Punto de venta por restaurante con notificaciones |
| Kitchen Display | Pantalla de cocina en tiempo real por restaurante |
| Admin Dashboard | Panel de administracion por restaurante |
| SuperAdmin Dashboard | Panel de control de la plataforma (SynkData) |
| API Multi-Tenant | Todas las APIs filtran por tenantId automaticamente |

---

## Arquitectura Multi-Tenant

### Estrategia: Base de datos compartida con tenantId

Todas las tablas (excepto el SuperAdmin) tienen un campo `tenantId` que referencia a la tabla `tenants`. El middleware de Next.js extrae el slug del tenant desde la URL y lo inyecta en los headers (`x-tenant-slug`) para que las APIs y paginas puedan filtrar datos correctamente.

```
URL: synkdata.online/nitos-pizza/menu
                       ^^^^^^^^^^^
                       tenantSlug (inyectado en headers como x-tenant-slug)
```

### Modelo de Datos (11 tablas)

| Tabla | tenantId | Descripcion |
|-------|----------|-------------|
| tenants | (es el tenant) | Datos del restaurante, colores, plan, tokens MP |
| users | SI | Usuarios del restaurante (ADMIN, CAJA, KITCHEN) |
| categories | SI | Categorias de productos |
| products | SI | Productos del menu |
| variants | (via product) | Variantes de tamanio/precio |
| extras | (via product) | Extras/addons de pizzas |
| tables | SI | Mesas del restaurante |
| reservations | SI | Reservaciones |
| orders | SI | Ordenes/pedidos |
| order_items | (via order) | Items de cada orden |
| business | SI | Configuracion del negocio |
| delivery_zones | SI | Zonas de entrega |

### Roles de Usuario

| Rol | Alcance | Acceso |
|-----|---------|--------|
| SUPERADMIN | Global (sin tenantId) | Panel SuperAdmin, gestion de tenants |
| ADMIN | Un tenant | Dashboard admin, POS, cocina, usuarios |
| CAJA | Un tenant | Solo POS (no puede cancelar ordenes) |
| KITCHEN | Un tenant | Solo Kitchen Display |

### Planes SaaS

| Plan | Precio MXN/mes | Funcionalidades |
|------|----------------|-----------------|
| FREE | $0 | Menu QR + WhatsApp (14 dias trial completo) |
| BASIC | $499 | Menu digital + WhatsApp + QR ilimitado |
| PREMIUM | $999 | Menu + POS + Cocina + MercadoPago + Analytics |

---

## Credenciales por Defecto (Seed)

### SuperAdmin (Plataforma)

| Campo | Valor |
|-------|-------|
| Email | superadmin@synkdata.online |
| Password | synkdata2026 |
| URL | /superadmin |

### Demo: Nito's Pizza (PREMIUM)

| Campo | Valor |
|-------|-------|
| URL | /nitos-pizza/menu |
| Admin | admin@nitopos.com / admin123 |
| Cajero | caja@nitopos.com / caja123 |
| Cocina | cocina@nitopos.com / cocina123 |

### Demo: Taqueria El Sabor (BASIC)

| Campo | Valor |
|-------|-------|
| URL | /taqueria-el-sabor/menu |
| Admin | admin@elsabor.com / sabor123 |

---

## Requisitos del Servidor

| Recurso | Minimo | Recomendado |
|---------|--------|-------------|
| Node.js | 18+ | 20.x |
| RAM | 1 GB | 2 GB |
| Disco | 5 GB | 10 GB |
| PostgreSQL | 14+ | 15+ |
| Bun | Opcional | Recomendado |
| SO | Ubuntu 20.04+ | Ubuntu 22.04 LTS |

---

## Variables de Entorno (.env)

### Obligatorias

```env
# PostgreSQL - URL de conexion a la base de datos
DATABASE_URL=postgresql://usuario:password@host:5432/synkdata

# NextAuth - Secreto para JWT (cambiar en produccion!)
NEXTAUTH_SECRET=tu-clave-secreta-muy-larga-y-aleatoria

# NextAuth - URL base de tu aplicacion
NEXTAUTH_URL=https://synkdata.online

# Puerto del servidor (Railway lo establece automaticamente)
PORT=3000
```

### Opcionales (para pagos SaaS con Stripe)

```env
# Stripe - Clave secreta para cobrar suscripciones a restaurantes
STRIPE_SECRET_KEY=sk_live_...

# Stripe - Clave publica (frontend)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...

# Stripe - Webhook secret para eventos de suscripcion
STRIPE_WEBHOOK_SECRET=whsec_...

# Stripe - Price IDs de los planes
STRIPE_BASIC_PRICE_ID=price_...
STRIPE_PREMIUM_PRICE_ID=price_...
```

### Nota sobre MercadoPago

Los tokens de MercadoPago NO estan en el `.env`. Se almacenan **por tenant** en la base de datos (campos `mp_access_token` y `mp_public_key` en la tabla `tenants`). Cada restaurante configura sus propias credenciales de MercadoPago desde su panel de administracion.

---

## Despliegue en Railway (Recomendado)

Railway es la forma mas facil de desplegar esta plataforma porque maneja automaticamente el provisioning de PostgreSQL, el build de Docker y las variables de entorno.

### Paso 1: Preparar repositorio

```bash
# Subir el proyecto a GitHub
cd synkdata-saas
git init
git add .
git commit -m "SynkData SaaS Multi-Tenant"
git remote add origin https://github.com/tu-usuario/synkdata-saas.git
git push -u origin main
```

### Paso 2: Crear proyecto en Railway

1. Ir a [railway.app](https://railway.app) y crear cuenta
2. Click en **"New Project"**
3. Seleccionar **"Deploy from GitHub repo"**
4. Conectar tu repositorio

### Paso 3: Agregar PostgreSQL

1. En el proyecto de Railway, click **"New"**
2. Seleccionar **"Database"** > **"Add PostgreSQL"**
3. Railway crea automaticamente la variable `DATABASE_URL`

### Paso 4: Configurar variables de entorno

En el servicio web de Railway, ir a **Variables** y agregar:

```
NEXTAUTH_SECRET=tu-clave-secreta-muy-larga-y-aleatoria
NEXTAUTH_URL=https://tu-app.up.railway.app
```

Railway ya proporciona `DATABASE_URL` y `PORT` automaticamente.

### Paso 5: Desplegar

Railway detecta el `Dockerfile` y construye automaticamente. El `railway-start.sh` se encarga de:

1. Generar el cliente Prisma
2. Sincronizar el esquema con PostgreSQL (`prisma db push`)
3. Ejecutar el seed si la base de datos esta vacia
4. Copiar archivos estaticos al standalone build
5. Iniciar el servidor en `0.0.0.0:${PORT}`

### Paso 6: Verificar

Una vez desplegado, acceder a:
- Landing: `https://tu-app.up.railway.app/`
- SuperAdmin: `https://tu-app.up.railway.app/superadmin`
- Demo Nito's: `https://tu-app.up.railway.app/nitos-pizza/menu`
- Onboarding: `https://tu-app.up.railway.app/onboarding`

---

## Despliegue en VPS (Ubuntu)

### 1. Instalar dependencias

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Instalar Bun (recomendado)
curl -fsSL https://bun.sh/install | bash
source ~/.bashrc

# Instalar PM2 para proceso en background
sudo npm install -g pm2

# Instalar PostgreSQL
sudo apt install -y postgresql postgresql-contrib
```

### 2. Configurar PostgreSQL

```bash
# Crear base de datos y usuario
sudo -u postgres psql
CREATE USER synkdata WITH PASSWORD 'tu-password-seguro';
CREATE DATABASE synkdata OWNER synkdata;
GRANT ALL PRIVILEGES ON DATABASE synkdata TO synkdata;
\q
```

### 3. Subir el proyecto

```bash
# Crear directorio
sudo mkdir -p /opt/synkdata
sudo chown $USER:$USER /opt/synkdata

# Copiar ZIP al servidor (desde tu maquina local)
scp synkdata-saas.zip user@tu-servidor:/opt/synkdata/

# En el servidor, descomprimir
cd /opt/synkdata
unzip synkdata-saas.zip
```

### 4. Configurar variables de entorno

```bash
cd /opt/synkdata
cp .env .env.backup  # respaldar si existe

cat > .env << 'EOF'
DATABASE_URL=postgresql://synkdata:tu-password-seguro@localhost:5432/synkdata
NEXTAUTH_SECRET=tu-clave-secreta-muy-larga-y-aleatoria
NEXTAUTH_URL=https://synkdata.online
PORT=3000
EOF
```

### 5. Instalar y preparar

```bash
cd /opt/synkdata

# Instalar dependencias
bun install
# O con npm: npm install

# Generar cliente Prisma
npx prisma generate

# Sincronizar esquema con la base de datos
npx prisma db push

# Cargar datos iniciales (2 tenants demo + superadmin)
npx tsx prisma/seed.ts
```

### 6. Compilar y ejecutar

```bash
# Compilar para produccion
bun run build

# Iniciar con PM2
pm2 start "bun run start" --name synkdata --max-memory-restart 2G

# Guardar configuracion PM2 (auto-inicio al reiniciar servidor)
pm2 save
pm2 startup
```

### 7. Configurar Nginx (Reverse Proxy)

```bash
sudo apt install -y nginx

sudo nano /etc/nginx/sites-available/synkdata
```

Contenido del archivo:

```nginx
server {
    listen 80;
    server_name synkdata.online www.synkdata.online;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Socket.io WebSocket support (si se usa mini-service)
    location /socket.io/ {
        proxy_pass http://localhost:3003;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/synkdata /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default 2>/dev/null
sudo nginx -t
sudo systemctl restart nginx
```

### 8. SSL con Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d synkdata.online -d www.synkdata.online
```

### 9. Servicio de notificaciones Socket.io (Opcional)

```bash
cd /opt/synkdata/mini-services/pos-notifications
bun install
pm2 start "bun run dev" --name synkdata-notifications
pm2 save
```

---

## Configurar MercadoPago (Pagos por Restaurante)

A diferencia de la version single-tenant, cada restaurante configura sus propias credenciales de MercadoPago desde su panel de administracion. No se requiere configuracion global.

### Para cada restaurante:

1. Ir a [mercadopago.com.mx](https://www.mercadopago.com.mx)
2. Crear cuenta de vendedor
3. Navegar a **Tu negocio > Configuracion > Credenciales**
4. Copiar **Access Token** y **Public Key**
5. En el panel del restaurante (**/{tenantSlug}/admin**), ir a la seccion de Configuracion
6. Pegar las credenciales en los campos de MercadoPago
7. Guardar cambios

Los tokens se almacenan en la base de datos (`tenants.mp_access_token` y `tenants.mp_public_key`) y se usan dinamicamente al procesar pagos para ese restaurante especifico.

**Para pruebas (sandbox):** Usar las credenciales de prueba que MercadoPago proporciona en su dashboard de desarrollador.

---

## Configurar Stripe (Suscripciones SaaS)

Stripe se usa para cobrar las suscripciones mensuales a los restaurantes. Esta es la forma en que SynkData genera ingresos.

### Paso 1: Crear cuenta en Stripe

1. Ir a [stripe.com](https://stripe.com) y crear cuenta
2. Completar la verificacion de identidad

### Paso 2: Crear productos y precios

En el dashboard de Stripe:

1. Ir a **Products > Add product**
2. Crear "Plan Basic" - $499 MXN/mes (recurring)
3. Crear "Plan Premium" - $999 MXN/mes (recurring)
4. Anotar los **Price IDs** (empiezan con `price_`)

### Paso 3: Configurar webhook

1. En Stripe, ir a **Developers > Webhooks**
2. Agregar endpoint: `https://synkdata.online/api/stripe/webhook`
3. Seleccionar eventos:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copiar el **Webhook Secret** (empieza con `whsec_`)

### Paso 4: Agregar variables de entorno

```env
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_BASIC_PRICE_ID=price_...
STRIPE_PREMIUM_PRICE_ID=price_...
```

### Flujo de Suscripcion

1. Restaurante se registra (plan FREE con 14 dias de trial)
2. Desde el panel del restaurante, puede mejorar su plan
3. Al seleccionar BASIC o PREMIUM, se redirige a Stripe Checkout
4. Stripe cobra la suscripcion mensual
5. El webhook actualiza `plan` y `planStatus` en la tabla `tenants`
6. Si el pago falla, el plan cambia a `PAST_DUE`
7. Si se cancela, el plan cambia a `SUSPENDED` y el acceso se restringe

---

## Estructura del Proyecto

```
synkdata-saas/
├── prisma/
│   ├── schema.prisma         # Esquema multi-tenant (11 modelos + Tenant)
│   └── seed.ts               # Seed con 2 tenants demo + SuperAdmin
├── src/
│   ├── middleware.ts          # Middleware que inyecta x-tenant-slug
│   ├── lib/
│   │   ├── tenant.ts         # Utilidades para resolver tenant (con cache)
│   │   ├── db.ts             # Cliente Prisma singleton
│   │   ├── auth.ts           # NextAuth (4 roles: SUPERADMIN, ADMIN, CAJA, KITCHEN)
│   │   ├── api.ts            # Hooks API (TanStack Query)
│   │   ├── store.tsx         # Estado global
│   │   ├── providers.tsx     # Providers React Query
│   │   └── utils.ts          # Utilidades generales
│   ├── app/
│   │   ├── page.tsx          # Landing page SynkData
│   │   ├── layout.tsx        # Layout global
│   │   ├── globals.css       # Estilos globales
│   │   ├── onboarding/
│   │   │   └── page.tsx      # Wizard de registro (4 pasos)
│   │   ├── superadmin/
│   │   │   └── page.tsx      # Dashboard SuperAdmin
│   │   ├── login/
│   │   │   └── page.tsx      # Login global
│   │   ├── [tenantSlug]/     # Rutas dinamicas por restaurante
│   │   │   ├── page.tsx      # Landing del restaurante
│   │   │   ├── menu/
│   │   │   │   └── page.tsx  # Menu digital
│   │   │   ├── pos/
│   │   │   │   └── page.tsx  # Sistema POS
│   │   │   ├── kitchen/
│   │   │   │   └── page.tsx  # Kitchen Display
│   │   │   ├── admin/
│   │   │   │   └── page.tsx  # Admin Dashboard
│   │   │   ├── login/
│   │   │   │   └── page.tsx  # Login del restaurante
│   │   │   ├── reserve/
│   │   │   │   └── page.tsx  # Reservaciones
│   │   │   └── track/
│   │   │       └── [id]/
│   │   │           └── page.tsx # Seguimiento de pedido
│   │   └── api/
│   │       ├── auth/         # Autenticacion
│   │       ├── tenants/      # CRUD de tenants (SuperAdmin + Onboarding)
│   │       │   └── [id]/
│   │       │       └── route.ts  # PATCH activar/suspender tenant
│   │       └── [tenantSlug]/ # APIs tenant-aware
│   │           ├── products/
│   │           │   └── [id]/
│   │           ├── categories/
│   │           ├── orders/
│   │           │   └── [id]/
│   │           ├── extras/
│   │           ├── dashboard/
│   │           ├── business/
│   │           ├── tables/
│   │           ├── users/
│   │           ├── reservations/
│   │           └── delivery-zones/
│   ├── components/
│   │   ├── digital-menu.tsx     # Menu digital con carrito y WhatsApp
│   │   ├── pos-system.tsx       # Punto de Venta
│   │   ├── kitchen-display.tsx  # Pantalla de cocina
│   │   ├── admin-dashboard.tsx  # Panel admin del restaurante
│   │   ├── landing.tsx          # Landing page (deprecated, usa page.tsx)
│   │   ├── reservations.tsx     # Reservaciones
│   │   ├── pricing.tsx          # Planes y precios
│   │   ├── login-screen.tsx     # Pantalla de login
│   │   └── ui/                  # Componentes shadcn/ui (40+)
│   └── hooks/
│       ├── use-toast.ts
│       └── use-mobile.ts
├── mini-services/
│   └── pos-notifications/    # Servicio Socket.io (puerto 3003)
├── public/                   # Archivos estaticos
├── server.ts                 # Servidor custom Next.js (0.0.0.0 + PORT)
├── railway-start.sh          # Script de inicio para Railway
├── Dockerfile                # Build multi-stage con Bun
├── railway.toml              # Config de Railway
├── next.config.ts            # Next.js config (standalone output)
├── tailwind.config.ts        # Tailwind con colores SynkData
├── tsconfig.json
├── package.json
└── .env                      # Variables de entorno
```

---

## Rutas de la Plataforma

### Rutas Globales (sin tenant)

| Ruta | Descripcion |
|------|-------------|
| `/` | Landing page de SynkData |
| `/onboarding` | Wizard de registro para nuevos restaurantes |
| `/superadmin` | Dashboard del SuperAdmin (gestion de tenants) |
| `/login` | Login global |

### Rutas por Restaurante (`[tenantSlug]`)

| Ruta | Descripcion | Plan Requerido |
|------|-------------|----------------|
| `/{slug}/menu` | Menu digital con carrito | FREE+ |
| `/{slug}/reserve` | Reservaciones | FREE+ |
| `/{slug}/track/[id]` | Seguimiento de pedido | FREE+ |
| `/{slug}/pos` | Sistema Punto de Venta | PREMIUM |
| `/{slug}/kitchen` | Kitchen Display System | PREMIUM |
| `/{slug}/admin` | Dashboard de administracion | PREMIUM |
| `/{slug}/login` | Login del restaurante | Todos |

### APIs

| Ruta | Metodo | Descripcion |
|------|--------|-------------|
| `/api/tenants` | GET | Listar tenants (SuperAdmin) |
| `/api/tenants` | POST | Crear tenant (Onboarding) |
| `/api/tenants/[id]` | PATCH | Activar/suspender tenant |
| `/api/[slug]/products` | GET/POST | Productos del tenant |
| `/api/[slug]/products/[id]` | GET/PUT/DELETE | CRUD producto |
| `/api/[slug]/categories` | GET/POST | Categorias del tenant |
| `/api/[slug]/orders` | GET/POST | Ordenes del tenant |
| `/api/[slug]/orders/[id]` | GET/PUT/DELETE | CRUD orden |
| `/api/[slug]/extras` | GET | Extras del tenant |
| `/api/[slug]/dashboard` | GET | Estadisticas del tenant |
| `/api/[slug]/business` | GET/PUT | Config del negocio |
| `/api/[slug]/tables` | GET/POST | Mesas del tenant |
| `/api/[slug]/users` | GET/POST | Usuarios del tenant |
| `/api/[slug]/reservations` | GET/POST | Reservaciones |
| `/api/[slug]/delivery-zones` | GET | Zonas de entrega |
| `/api/payments/create-preference` | POST | Crear preferencia MP |
| `/api/payments/webhook` | POST | Webhook de MercadoPago |
| `/api/payments/success` | GET | Pagos exitosos |
| `/api/auth` | GET | Verificar sesion |
| `/api/auth` | POST | Login |

---

## Comandos Utiles

```bash
# Desarrollo local
bun run dev              # Inicia Next.js en puerto 3000
bun run db:push          # Actualiza esquema de BD
bun run db:seed          # Carga datos iniciales (2 tenants + superadmin)
bun run db:setup         # Push + Seed en un solo comando
bun run db:generate      # Genera cliente Prisma
bun run lint             # Verifica codigo

# Produccion
bun run build            # Compila para produccion
bun run start            # Inicia en modo produccion

# PM2
pm2 status               # Ver procesos
pm2 logs synkdata        # Ver logs
pm2 restart synkdata     # Reiniciar
pm2 stop synkdata        # Detener
pm2 monit                # Monitor en tiempo real

# Prisma
npx prisma studio        # Visor visual de la base de datos
npx prisma db push       # Sincroniza esquema sin migraciones
npx prisma migrate dev   # Crea migracion SQL
npx prisma migrate reset # Borra y recrea la BD
```

---

## Configuracion de Subdominios (Opcional - Avanzado)

El sistema actual usa rutas por path (`/nitos-pizza/menu`). Si prefieres subdominios (`nitos-pizza.synkdata.online/menu`), se requiere configuracion adicional:

### 1. DNS wildcard

Agregar un registro DNS wildcard:
```
*.synkdata.online  CNAME  synkdata.online
```

### 2. Modificar middleware.ts

Cambiar la resolucion de tenant de path a subdominio:

```typescript
// En middleware.ts, cambiar:
// const tenantSlug = segments[0]
// Por:
const host = request.headers.get('host') || ''
const subdomain = host.replace('.synkdata.online', '').replace('.www.synkdata.online', '')
const tenantSlug = subdomain !== host ? subdomain : null
```

### 3. SSL wildcard

```bash
sudo certbot certonly --dns-cloudflare --dns-cloudflare-credentials ~/.secrets/cloudflare.ini -d '*.synkdata.online' -d synkdata.online
```

---

## Monitoreo y Mantenimiento

### Verificar estado de la plataforma

```bash
# Verificar que el servidor responde
curl -s https://synkdata.online/ | head -5

# Verificar API de tenants
curl -s https://synkdata.online/api/tenants | head -20

# Verificar un tenant especifico
curl -s https://synkdata.online/nitos-pizza/menu | head -5

# Ver logs del servidor
pm2 logs synkdata --lines 100

# Ver uso de memoria
pm2 monit
```

### Backup de la base de datos

```bash
# Crear backup
pg_dump -U synkdata -d synkdata -F c -f /opt/backups/synkdata_$(date +%Y%m%d).backup

# Restaurar backup
pg_restore -U synkdata -d synkdata -c /opt/backups/synkdata_20260611.backup

# Backup automatico con cron (todos los dias a las 3am)
crontab -e
# Agregar:
0 3 * * * pg_dump -U synkdata -d synkdata -F c -f /opt/backups/synkdata_$(date +\%Y\%m\%d).backup
```

### Actualizar la plataforma

```bash
cd /opt/synkdata
git pull origin main
bun install
npx prisma generate
npx prisma db push
bun run build
pm2 restart synkdata
```

---

## Solucion de Problemas

### La pagina no carga / CSS no aparece

```bash
# Verificar que los estaticos se copiaron correctamente
ls -la .next/standalone/.next/static/
ls -la .next/standalone/public/

# Si faltan, copiar manualmente
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
pm2 restart synkdata
```

### La base de datos no conecta

```bash
# Verificar que PostgreSQL esta corriendo
sudo systemctl status postgresql

# Verificar conexion
psql -U synkdata -d synkdata -c "SELECT 1"

# Verificar que DATABASE_URL es correcta
echo $DATABASE_URL
```

### El login no funciona

```bash
# Verificar que el seed se ejecuto correctamente
npx prisma studio  # Abrir visor y verificar tabla users

# Re-ejecutar seed
npx tsx prisma/seed.ts

# Verificar que NEXTAUTH_SECRET esta configurado
echo $NEXTAUTH_SECRET
```

### Un tenant no carga

```bash
# Verificar que el tenant existe y esta activo
psql -U synkdata -d synkdata -c "SELECT slug, active, plan, plan_status FROM tenants"

# Reactivar un tenant suspendido
psql -U synkdata -d synkdata -c "UPDATE tenants SET active=true, plan_status='ACTIVE' WHERE slug='nitos-pizza'"
```

### Error de memoria

```bash
# Aumentar limite de memoria de Node
export NODE_OPTIONS="--max-old-space-size=4096"
pm2 restart synkdata

# O en PM2
pm2 delete synkdata
pm2 start "NODE_OPTIONS='--max-old-space-size=4096' bun run start" --name synkdata --max-memory-restart 2G
```

---

## Stack Tecnologico

| Tecnologia | Version | Uso |
|-----------|---------|-----|
| Next.js | 16.x | Framework React con App Router |
| React | 19.x | UI library |
| Prisma | 6.x | ORM para PostgreSQL |
| NextAuth | 4.x | Autenticacion con JWT |
| TailwindCSS | 4.x | Estilos CSS |
| shadcn/ui | latest | Componentes UI |
| Framer Motion | 12.x | Animaciones |
| TanStack Query | 5.x | Data fetching |
| MercadoPago | 3.x | Pagos online por restaurante |
| Socket.io | 4.x | Notificaciones en tiempo real |
| Zustand | 5.x | Estado global del cliente |
| Bun | 1.x | Runtime y package manager |

---

## Datos del Proyecto

- **Marca:** SynkData.online
- **Tipo:** Plataforma SaaS Multi-Tenant
- **Logo:** Sparkles icon + "SYNKDATA" en Bebas Neue
- **Colores:** Rojo #E31E24, Crema #FFF8F0, Dorado #F5A623, Negro #111111
- **Fuentes:** Bebas Neue (titulos) + Nunito (cuerpo)
- **Dominio:** synkdata.online

---

## Soporte

Desarrollado por [SynkData](https://synkdata.online)

2026 SynkData. Todos los derechos reservados.
