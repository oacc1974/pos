# Sistema POS Multi-Tenant para Restaurantes

## 🏗️ Arquitectura General

### Estrategia Multi-Tenant
**Base de datos única con aislamiento por tenantId**
- Todas las colecciones incluyen campo `tenantId`
- Índices compuestos aseguran rendimiento
- Middleware de tenant fuerza aislamiento a nivel de API
- Costo-efectivo y fácil de administrar

### Stack Tecnológico
- **Backend:** NestJS + TypeScript + MongoDB + Mongoose
- **Frontend:** Next.js 14 (App Router) + React + TypeScript + Tailwind CSS + shadcn/ui
- **Auth:** Google OAuth2 + JWT (Access + Refresh tokens)
- **Base de Datos:** MongoDB Atlas
- **Listo para Deploy:** Soporte Docker incluido

## 📁 Estructura del Proyecto

```
POS/
├── backend/                    # API NestJS
│   ├── src/
│   │   ├── common/            # Utilidades compartidas
│   │   │   ├── decorators/    # Decoradores personalizados
│   │   │   ├── guards/        # Guards de auth & tenant
│   │   │   ├── interceptors/  # Interceptor de tenant
│   │   │   └── middleware/    # Middleware de tenant
│   │   ├── modules/
│   │   │   ├── auth/          # Google OAuth + JWT
│   │   │   ├── tenants/       # Gestión de tenants
│   │   │   ├── users/         # Gestión de usuarios
│   │   │   ├── stores/        # Gestión de tiendas/locales
│   │   │   ├── terminals/     # Gestión de terminales POS
│   │   │   ├── products/      # Catálogo de productos
│   │   │   ├── categories/    # Categorías de productos
│   │   │   ├── modifiers/     # Modificadores de productos
│   │   │   ├── printer-channels/ # Impresoras cocina/bar
│   │   │   ├── tables/        # Gestión de mesas
│   │   │   ├── orders/        # Procesamiento de órdenes
│   │   │   ├── receipts/      # Gestión de recibos
│   │   │   └── dashboard/     # Analytics
│   │   ├── schemas/           # Schemas de MongoDB
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                   # App Next.js
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   └── login/     # Página de login
│   │   │   ├── (admin)/
│   │   │   │   ├── dashboard/ # Dashboard admin
│   │   │   │   ├── products/  # Gestión de productos
│   │   │   │   ├── categories/
│   │   │   │   ├── modifiers/
│   │   │   │   ├── stores/    # Gestión de tiendas
│   │   │   │   ├── terminals/ # Gestión de terminales
│   │   │   │   └── users/     # Gestión de usuarios
│   │   │   └── (pos)/
│   │   │       ├── pos/
│   │   │       │   ├── select-store/
│   │   │       │   ├── select-terminal/
│   │   │       │   ├── tables/
│   │   │       │   └── order/[tableId]/
│   │   │       ├── kitchen/   # Pantalla de cocina
│   │   │       └── bar/       # Pantalla de bar
│   │   ├── components/
│   │   │   ├── ui/            # Componentes shadcn/ui
│   │   │   ├── admin/         # Componentes admin
│   │   │   └── pos/           # Componentes POS
│   │   ├── lib/
│   │   │   ├── api.ts         # Cliente API
│   │   │   └── auth.ts        # Utilidades de auth
│   │   └── types/             # Tipos TypeScript
│   ├── package.json
│   └── tsconfig.json
│
└── docker-compose.yml          # Setup desarrollo local
```

## 🚀 Inicio Rápido

### Prerequisitos
- Node.js 18+ y npm/yarn
- Cuenta MongoDB Atlas (o MongoDB local)
- Proyecto Google Cloud Console con credenciales OAuth2

### 1. Clonar e Instalar

```bash
# Instalar dependencias backend
cd backend
npm install

# Instalar dependencias frontend
cd ../frontend
npm install
```

### 2. Configurar Variables de Entorno

**Backend (.env):**
```env
# Servidor
PORT=3001
NODE_ENV=development

# Base de Datos
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pos-system?retryWrites=true&w=majority

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Google OAuth2
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3001/api/v1/auth/google/callback

# URL Frontend
FRONTEND_URL=http://localhost:3000

# Super Admin
SUPER_ADMIN_EMAIL=admin@yourdomain.com
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

### 3. Configurar Google OAuth2

1. Ir a [Google Cloud Console](https://console.cloud.google.com/)
2. Crear nuevo proyecto o seleccionar existente
3. Habilitar Google+ API
4. Crear credenciales OAuth 2.0:
   - Tipo de aplicación: Aplicación web
   - URIs de redirección autorizados: `http://localhost:3001/api/v1/auth/google/callback`
5. Copiar Client ID y Client Secret a archivos `.env`

### 4. Ejecutar la Aplicación

```bash
# Terminal 1 - Backend
cd backend
npm run start:dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 5. Acceder a la Aplicación

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001/api/v1
- **Documentación API:** http://localhost:3001/api/docs (Swagger)

### 6. Poblar Datos de Prueba

```bash
cd backend
npm run seed
```

Esto crea:
- 2 tenants de prueba (restaurantes)
- Múltiples tiendas por tenant
- Terminales POS por tienda
- Productos, categorías, modificadores de ejemplo
- Usuarios de prueba

## 🔐 Flujo de Autenticación

1. Usuario hace clic en "Login con Google"
2. Redirección a pantalla de consentimiento de Google OAuth
3. Después de aprobación, backend recibe info del usuario
4. Sistema verifica si usuario existe:
   - **Usuario nuevo:** Solicita crear restaurante o unirse vía invitación
   - **Usuario existente:** Emite tokens JWT y redirige a dashboard
5. Tokens JWT almacenados en cookies httpOnly
6. Todas las peticiones API incluyen JWT en header Authorization

## 🏢 Aislamiento de Datos Multi-Tenant

### Middleware de Tenant
- Extrae `tenantId` del token JWT
- Lo adjunta al objeto request
- Todas las consultas se filtran automáticamente por `tenantId`

### Índices de Base de Datos
```javascript
// Todas las colecciones tienen índices compuestos
{ tenantId: 1, _id: 1 }
{ tenantId: 1, createdAt: -1 }
```

## 🏪 Arquitectura Multi-Tienda

### Flujo de Selección de Tienda (POS)
1. Usuario inicia sesión
2. Sistema muestra tiendas disponibles para su tenant
3. Usuario selecciona tienda
4. Sistema muestra terminales POS para esa tienda
5. Usuario selecciona terminal
6. Sesión POS inicia con contexto `storeId` + `terminalId`

### Jerarquía de Datos
```
Tenant (Negocio Restaurante)
  └── Stores (Locales)
      ├── Terminales POS
      ├── Mesas
      ├── Canales de Impresión
      └── Órdenes
```

## 📱 Características Principales

### Consola de Administración
- **Dashboard:** Analytics de ventas, gráficos de ingresos, productos top
- **Productos:** CRUD completo con imágenes, categorías, modificadores, precios
- **Categorías:** Organizar productos
- **Modificadores:** Crear grupos de modificadores (tamaño, extras, etc.)
- **Tiendas:** Gestionar múltiples locales
- **Terminales:** Registrar y configurar dispositivos POS
- **Usuarios:** Invitar, gestionar roles (dueño/gerente/mesero/cocina/bar)
- **Canales de Impresión:** Rutear órdenes a estaciones cocina/bar/postres

### Interfaz POS
- **Gestión de Mesas:** Abrir, unir, dividir mesas
- **Toma de Órdenes:** Agregar items, aplicar modificadores, instrucciones especiales
- **Ruteo de Órdenes:** Auto-envío al canal de impresión apropiado
- **División de Cuenta:** Por item, por persona, por monto
- **Procesamiento de Pagos:** Múltiples métodos de pago
- **Modo Offline:** Encolar órdenes cuando offline (mejora futura)

### Pantallas Cocina/Bar
- Tickets de órdenes en tiempo real
- Marcar items como preparando/listo
- Priorización de órdenes
- Seguimiento de tiempo por orden

## 🔒 Características de Seguridad

- **Google OAuth2:** Autenticación segura
- **Tokens JWT:** Access (15min) + Refresh (7 días)
- **Aislamiento de Tenant:** Middleware fuerza separación de datos
- **Control de Acceso Basado en Roles (RBAC):** Dueño, Gerente, Mesero, Cocina, Bar
- **Rate Limiting de API:** Prevenir abuso
- **Validación de Entrada:** Class-validator en todos los DTOs
- **CORS:** Configurado solo para dominio frontend

## 🧪 Testing

```bash
# Tests unitarios backend
cd backend
npm run test

# Tests e2e backend
npm run test:e2e

# Tests frontend
cd frontend
npm run test
```

## 🚢 Despliegue

### Backend (Railway/Render/Heroku)
1. Configurar variables de entorno
2. Desplegar desde repositorio Git
3. Actualizar `GOOGLE_CALLBACK_URL` a URL de producción

### Frontend (Vercel/Netlify)
1. Conectar repositorio Git
2. Configurar `NEXT_PUBLIC_API_URL` a URL backend de producción
3. Desplegar

### Base de Datos (MongoDB Atlas)
1. Crear cluster de producción
2. Configurar whitelist de IPs
3. Habilitar autenticación
4. Actualizar connection string

## 📚 Documentación API

Una vez el backend esté corriendo, visitar:
- **Swagger UI:** http://localhost:3001/api/docs

### Endpoints Principales

```
POST   /api/v1/auth/google              # Iniciar Google OAuth
GET    /api/v1/auth/google/callback     # Callback OAuth
POST   /api/v1/auth/refresh              # Refrescar access token
POST   /api/v1/auth/logout               # Cerrar sesión

GET    /api/v1/tenants                   # Obtener tenant actual
POST   /api/v1/tenants                   # Crear tenant
PATCH  /api/v1/tenants/:id               # Actualizar tenant

GET    /api/v1/stores                    # Listar tiendas
POST   /api/v1/stores                    # Crear tienda
GET    /api/v1/stores/:id                # Obtener tienda
PATCH  /api/v1/stores/:id                # Actualizar tienda
DELETE /api/v1/stores/:id                # Eliminar tienda

GET    /api/v1/terminals                 # Listar terminales
POST   /api/v1/terminals                 # Registrar terminal
GET    /api/v1/terminals/store/:storeId  # Obtener terminales por tienda

GET    /api/v1/products                  # Listar productos
POST   /api/v1/products                  # Crear producto
GET    /api/v1/products/:id              # Obtener producto
PATCH  /api/v1/products/:id              # Actualizar producto
DELETE /api/v1/products/:id              # Eliminar producto

GET    /api/v1/orders                    # Listar órdenes
POST   /api/v1/orders                    # Crear orden
GET    /api/v1/orders/:id                # Obtener orden
PATCH  /api/v1/orders/:id                # Actualizar orden
POST   /api/v1/orders/:id/items          # Agregar items a orden
POST   /api/v1/orders/:id/send           # Enviar a cocina

GET    /api/v1/tables                    # Listar mesas
POST   /api/v1/tables                    # Crear mesa
POST   /api/v1/tables/:id/merge          # Unir mesas
POST   /api/v1/tables/:id/split          # Dividir mesa

GET    /api/v1/users                     # Listar usuarios
POST   /api/v1/users/invite              # Invitar usuario
PATCH  /api/v1/users/:id/role            # Actualizar rol de usuario
```

## 🤝 Contribuir

1. Fork el repositorio
2. Crear rama de feature (`git checkout -b feature/amazing-feature`)
3. Commit cambios (`git commit -m 'Add amazing feature'`)
4. Push a la rama (`git push origin feature/amazing-feature`)
5. Abrir Pull Request

## 📄 Licencia

Licencia MIT - libre para usar en proyectos comerciales

## 🆘 Soporte

Para problemas y preguntas:
- Crear un issue en GitHub
- Email: support@yourpos.com

## 🗺️ Roadmap

- [ ] Modo offline con sincronización
- [ ] App móvil (React Native)
- [ ] Integración pasarela de pagos (Stripe, Square)
- [ ] Gestión de inventario
- [ ] Control de tiempo de empleados
- [ ] Programa de lealtad de clientes
- [ ] Analytics y reportes avanzados
- [ ] Soporte multi-idioma
- [ ] Integración impresora de recibos (ESC/POS)
- [ ] Integración hardware KDS (Kitchen Display System)
