# Guía de Implementación - Sistema POS Multi-Tenant

## 📋 Estado Actual del Proyecto

### ✅ Completado

1. **Estructura Base del Backend**
   - ✅ package.json con todas las dependencias
   - ✅ tsconfig.json configurado
   - ✅ nest-cli.json
   - ✅ .env.example
   - ✅ .gitignore
   - ✅ main.ts (punto de entrada)
   - ✅ app.module.ts (módulo principal)

2. **Schemas de MongoDB** (Todos creados en `/backend/src/schemas/`)
   - ✅ tenant.schema.ts
   - ✅ user.schema.ts
   - ✅ store.schema.ts
   - ✅ terminal.schema.ts
   - ✅ category.schema.ts
   - ✅ product.schema.ts
   - ✅ modifier.schema.ts
   - ✅ table.schema.ts
   - ✅ order.schema.ts
   - ✅ printer-channel.schema.ts
   - ✅ receipt.schema.ts

3. **Sistema de Autenticación**
   - ✅ auth.module.ts
   - ✅ auth.service.ts
   - ✅ auth.controller.ts
   - ✅ jwt.strategy.ts
   - ✅ google.strategy.ts

4. **Decoradores y Guards**
   - ✅ current-user.decorator.ts
   - ✅ current-tenant.decorator.ts
   - ✅ public.decorator.ts
   - ✅ jwt-auth.guard.ts

### 🔨 Pendiente de Implementar

## Paso 1: Completar Backend - Módulos Restantes

### A. Módulo de Tenants
Crear en `/backend/src/modules/tenants/`:

**tenants.module.ts**
```typescript
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TenantsController } from './tenants.controller';
import { TenantsService } from './tenants.service';
import { Tenant, TenantSchema } from '../../schemas/tenant.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Tenant.name, schema: TenantSchema }]),
  ],
  controllers: [TenantsController],
  providers: [TenantsService],
  exports: [TenantsService],
})
export class TenantsModule {}
```

**tenants.service.ts**
```typescript
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Tenant, TenantDocument } from '../../schemas/tenant.schema';

@Injectable()
export class TenantsService {
  constructor(
    @InjectModel(Tenant.name) private tenantModel: Model<TenantDocument>,
  ) {}

  async create(createTenantDto: any): Promise<Tenant> {
    const tenant = new this.tenantModel(createTenantDto);
    return tenant.save();
  }

  async findById(id: string): Promise<Tenant> {
    return this.tenantModel.findById(id);
  }

  async update(id: string, updateTenantDto: any): Promise<Tenant> {
    return this.tenantModel.findByIdAndUpdate(id, updateTenantDto, { new: true });
  }
}
```

**tenants.controller.ts**
```typescript
import { Controller, Get, Post, Body, Patch, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantsService } from './tenants.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('tenants')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Post()
  create(@Body() createTenantDto: any) {
    return this.tenantsService.create(createTenantDto);
  }

  @Get()
  findCurrent(@CurrentTenant() tenantId: string) {
    return this.tenantsService.findById(tenantId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTenantDto: any) {
    return this.tenantsService.update(id, updateTenantDto);
  }
}
```

### B. Módulo de Stores (Similar estructura)
Crear en `/backend/src/modules/stores/`:
- stores.module.ts
- stores.service.ts (con filtrado por tenantId)
- stores.controller.ts
- DTOs: create-store.dto.ts, update-store.dto.ts

### C. Módulo de Terminals
Crear en `/backend/src/modules/terminals/`:
- terminals.module.ts
- terminals.service.ts
- terminals.controller.ts
- Endpoint especial: `GET /terminals/store/:storeId`

### D. Módulo de Products
Crear en `/backend/src/modules/products/`:
- products.module.ts
- products.service.ts (CRUD con filtrado por tenantId)
- products.controller.ts
- DTOs con validaciones

### E. Módulos Restantes (Misma estructura)
- categories/
- modifiers/
- printer-channels/
- tables/
- orders/
- receipts/
- users/
- dashboard/

## Paso 2: Middleware Multi-Tenant

Crear `/backend/src/common/middleware/tenant.middleware.ts`:

```typescript
import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private jwtService: JwtService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (token) {
      try {
        const payload = this.jwtService.verify(token);
        req['tenantId'] = payload.tenantId;
        req['user'] = payload;
      } catch (error) {
        // Token inválido, pero dejamos que el guard lo maneje
      }
    }
    
    next();
  }
}
```

Registrar en `app.module.ts`:
```typescript
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantMiddleware)
      .forRoutes('*');
  }
}
```

## Paso 3: Seeder para Datos de Prueba

Crear `/backend/src/seeders/seed.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  // Obtener modelos
  const tenantModel = app.get(getModelToken('Tenant'));
  const userModel = app.get(getModelToken('User'));
  const storeModel = app.get(getModelToken('Store'));
  const terminalModel = app.get(getModelToken('Terminal'));
  const categoryModel = app.get(getModelToken('Category'));
  const productModel = app.get(getModelToken('Product'));

  // Crear tenant de prueba
  const tenant = await tenantModel.create({
    name: 'Restaurante Demo',
    businessName: 'Demo Restaurant LLC',
    email: 'demo@restaurant.com',
    currency: 'USD',
    timezone: 'America/New_York',
  });

  console.log('✅ Tenant creado:', tenant.name);

  // Crear usuario owner
  const user = await userModel.create({
    tenantId: tenant._id,
    email: 'owner@restaurant.com',
    name: 'Owner Demo',
    googleId: 'demo-google-id',
    role: 'owner',
  });

  console.log('✅ Usuario creado:', user.email);

  // Crear tienda
  const store = await storeModel.create({
    tenantId: tenant._id,
    name: 'Sucursal Principal',
    address: '123 Main St',
    city: 'New York',
    country: 'USA',
  });

  console.log('✅ Tienda creada:', store.name);

  // Crear terminal POS
  const terminal = await terminalModel.create({
    tenantId: tenant._id,
    storeId: store._id,
    name: 'POS Principal',
    code: 'POS-001',
  });

  console.log('✅ Terminal creado:', terminal.name);

  // Crear categorías
  const categories = await categoryModel.insertMany([
    { tenantId: tenant._id, name: 'Entradas', sortOrder: 1 },
    { tenantId: tenant._id, name: 'Platos Principales', sortOrder: 2 },
    { tenantId: tenant._id, name: 'Postres', sortOrder: 3 },
    { tenantId: tenant._id, name: 'Bebidas', sortOrder: 4 },
  ]);

  console.log('✅ Categorías creadas:', categories.length);

  // Crear productos
  const products = await productModel.insertMany([
    {
      tenantId: tenant._id,
      categoryId: categories[0]._id,
      name: 'Ensalada César',
      price: 8.99,
      cost: 3.50,
    },
    {
      tenantId: tenant._id,
      categoryId: categories[1]._id,
      name: 'Hamburguesa Clásica',
      price: 12.99,
      cost: 5.00,
    },
    {
      tenantId: tenant._id,
      categoryId: categories[2]._id,
      name: 'Cheesecake',
      price: 6.99,
      cost: 2.50,
    },
    {
      tenantId: tenant._id,
      categoryId: categories[3]._id,
      name: 'Coca Cola',
      price: 2.99,
      cost: 0.50,
    },
  ]);

  console.log('✅ Productos creados:', products.length);

  console.log('\n🎉 Seeder completado exitosamente!');
  console.log('\n📧 Credenciales de prueba:');
  console.log('Email:', user.email);
  console.log('Tenant ID:', tenant._id);

  await app.close();
}

bootstrap();
```

## Paso 4: Frontend Next.js

### Estructura de Carpetas
```
frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   ├── (admin)/
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/
│   │   │   ├── products/
│   │   │   ├── stores/
│   │   │   ├── terminals/
│   │   │   └── users/
│   │   └── (pos)/
│   │       ├── pos/
│   │       │   ├── select-store/
│   │       │   ├── select-terminal/
│   │       │   └── tables/
│   │       ├── kitchen/
│   │       └── bar/
│   ├── components/
│   │   ├── ui/ (shadcn/ui)
│   │   ├── admin/
│   │   └── pos/
│   ├── lib/
│   │   ├── api.ts
│   │   └── auth.ts
│   └── types/
│       └── index.ts
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

### package.json del Frontend
```json
{
  "name": "pos-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.0.4",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@tanstack/react-query": "^5.17.0",
    "axios": "^1.6.5",
    "zustand": "^4.4.7",
    "lucide-react": "^0.303.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0",
    "date-fns": "^3.0.6",
    "recharts": "^2.10.3"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "autoprefixer": "^10.0.1",
    "postcss": "^8",
    "tailwindcss": "^3.3.0",
    "typescript": "^5"
  }
}
```

### Cliente API (`/frontend/src/lib/api.ts`)
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
          { refreshToken }
        );

        const { accessToken } = response.data;
        localStorage.setItem('accessToken', accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
```

### Página de Login (`/frontend/src/app/(auth)/login/page.tsx`)
```typescript
'use client';

export default function LoginPage() {
  const handleGoogleLogin = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
      <div className="bg-white p-8 rounded-lg shadow-2xl w-96">
        <h1 className="text-3xl font-bold text-center mb-8">Sistema POS</h1>
        <button
          onClick={handleGoogleLogin}
          className="w-full bg-white border-2 border-gray-300 rounded-lg py-3 px-4 flex items-center justify-center gap-3 hover:bg-gray-50 transition"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24">
            {/* Google icon SVG */}
          </svg>
          Iniciar sesión con Google
        </button>
      </div>
    </div>
  );
}
```

## Paso 5: Instalación y Ejecución

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Editar .env con tus credenciales
npm run start:dev
```

### Ejecutar Seeder
```bash
cd backend
npm run seed
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
# Editar .env.local
npm run dev
```

## Paso 6: Configurar Google OAuth

1. Ir a [Google Cloud Console](https://console.cloud.google.com/)
2. Crear proyecto
3. Habilitar Google+ API
4. Crear credenciales OAuth 2.0
5. URIs autorizados:
   - `http://localhost:3001/api/v1/auth/google/callback`
6. Copiar Client ID y Secret al .env

## 🎯 Próximos Pasos Recomendados

1. **Completar todos los módulos del backend** siguiendo el patrón mostrado
2. **Implementar componentes UI del frontend** usando shadcn/ui
3. **Crear páginas de administración** (productos, categorías, etc.)
4. **Implementar interfaz POS** con selección de tienda/terminal
5. **Agregar pantallas de cocina/bar** con WebSockets para tiempo real
6. **Testing** (unit tests y e2e tests)
7. **Deployment** (Railway/Render para backend, Vercel para frontend)

## 📚 Recursos Adicionales

- [NestJS Docs](https://docs.nestjs.com/)
- [Next.js Docs](https://nextjs.org/docs)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [shadcn/ui](https://ui.shadcn.com/)
- [TailwindCSS](https://tailwindcss.com/)

## ⚠️ Notas Importantes

- **Todos los errores de TypeScript actuales** se resolverán al ejecutar `npm install` en el backend
- El sistema está diseñado para **aislamiento completo por tenant**
- Cada query debe incluir filtro por `tenantId`
- Los tokens JWT incluyen el `tenantId` en el payload
- El middleware de tenant lo extrae automáticamente

## 🔒 Seguridad

- Nunca commitear archivos `.env`
- Usar variables de entorno para secretos
- Implementar rate limiting (ya incluido con Throttler)
- Validar todos los inputs con class-validator
- Sanitizar datos antes de guardar en DB

---

**¡El proyecto está listo para continuar el desarrollo!** 🚀

Todos los archivos base están creados. Solo falta:
1. Instalar dependencias
2. Completar módulos restantes (siguiendo el patrón mostrado)
3. Crear frontend
4. Configurar Google OAuth
5. Ejecutar y probar
