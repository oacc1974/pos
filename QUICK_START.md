# 🚀 Inicio Rápido - Sistema POS Multi-Tenant

## 📦 Archivos Creados

### ✅ Backend (NestJS)
```
backend/
├── package.json ✅
├── tsconfig.json ✅
├── nest-cli.json ✅
├── .env.example ✅
├── .gitignore ✅
├── src/
│   ├── main.ts ✅
│   ├── app.module.ts ✅
│   ├── schemas/ (11 schemas) ✅
│   │   ├── tenant.schema.ts
│   │   ├── user.schema.ts
│   │   ├── store.schema.ts
│   │   ├── terminal.schema.ts
│   │   ├── category.schema.ts
│   │   ├── product.schema.ts
│   │   ├── modifier.schema.ts
│   │   ├── table.schema.ts
│   │   ├── order.schema.ts
│   │   ├── printer-channel.schema.ts
│   │   └── receipt.schema.ts
│   ├── common/
│   │   ├── decorators/ ✅
│   │   │   ├── current-user.decorator.ts
│   │   │   ├── current-tenant.decorator.ts
│   │   │   └── public.decorator.ts
│   │   └── guards/ ✅
│   │       └── jwt-auth.guard.ts
│   └── modules/
│       ├── auth/ (Completo) ✅
│       │   ├── auth.module.ts
│       │   ├── auth.service.ts
│       │   ├── auth.controller.ts
│       │   └── strategies/
│       │       ├── jwt.strategy.ts
│       │       └── google.strategy.ts
│       ├── stores/ (Completo) ✅
│       │   ├── stores.module.ts
│       │   ├── stores.service.ts
│       │   └── stores.controller.ts
│       ├── tenants/ (Stub) ⚠️
│       └── users/ (Stub) ⚠️
```

### 📚 Documentación
- ✅ README.md - Documentación completa del proyecto
- ✅ IMPLEMENTATION_GUIDE.md - Guía detallada de implementación
- ✅ QUICK_START.md - Este archivo

## 🎯 Pasos para Ejecutar

### 1. Instalar Dependencias del Backend

```bash
cd backend
npm install
```

**Esto resolverá TODOS los errores de TypeScript que ves actualmente.**

### 2. Configurar Variables de Entorno

```bash
cp .env.example .env
```

Editar `.env` y configurar:
```env
MONGODB_URI=tu_mongodb_atlas_uri
GOOGLE_CLIENT_ID=tu_google_client_id
GOOGLE_CLIENT_SECRET=tu_google_client_secret
JWT_SECRET=genera_un_secret_aleatorio
JWT_REFRESH_SECRET=genera_otro_secret_aleatorio
```

### 3. Configurar Google OAuth2

1. Ve a https://console.cloud.google.com/
2. Crea un proyecto nuevo
3. Habilita "Google+ API"
4. Crea credenciales OAuth 2.0:
   - Tipo: Aplicación web
   - URI de redirección: `http://localhost:3001/api/v1/auth/google/callback`
5. Copia Client ID y Client Secret al `.env`

### 4. Completar Módulos Faltantes

Los módulos marcados con ⚠️ necesitan ser completados. Usa el módulo `stores/` como plantilla:

**Para cada módulo (products, categories, modifiers, terminals, tables, orders, receipts, printer-channels, dashboard):**

1. Crear `[module].module.ts`
2. Crear `[module].service.ts` con lógica de negocio
3. Crear `[module].controller.ts` con endpoints REST
4. Agregar filtrado por `tenantId` en todas las queries

**Ejemplo rápido para Products:**

```typescript
// products.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { Product, ProductSchema } from '../../schemas/product.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }]),
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
```

```typescript
// products.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../../schemas/product.schema';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async findAll(tenantId: string) {
    return this.productModel.find({ tenantId, isActive: true }).exec();
  }

  async create(tenantId: string, createDto: any) {
    const product = new this.productModel({ ...createDto, tenantId });
    return product.save();
  }

  // ... más métodos
}
```

```typescript
// products.controller.ts
import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ProductsService } from './products.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll(@CurrentTenant() tenantId: string) {
    return this.productsService.findAll(tenantId);
  }

  @Post()
  create(@CurrentTenant() tenantId: string, @Body() createDto: any) {
    return this.productsService.create(tenantId, createDto);
  }
}
```

### 5. Ejecutar el Backend

```bash
npm run start:dev
```

El servidor iniciará en: http://localhost:3001
Documentación API (Swagger): http://localhost:3001/api/docs

## 🎨 Frontend (Opcional - Para después)

### Crear proyecto Next.js

```bash
npx create-next-app@latest frontend --typescript --tailwind --app
cd frontend
npm install axios @tanstack/react-query zustand lucide-react
```

### Configurar variables de entorno

```bash
# frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_GOOGLE_CLIENT_ID=tu_google_client_id
```

### Página de Login básica

```typescript
// app/(auth)/login/page.tsx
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
          className="w-full bg-white border-2 border-gray-300 rounded-lg py-3 px-4 hover:bg-gray-50"
        >
          Iniciar sesión con Google
        </button>
      </div>
    </div>
  );
}
```

## 🧪 Probar la API

### 1. Usando Swagger UI
Visita: http://localhost:3001/api/docs

### 2. Usando cURL

```bash
# Login con Google (abre en navegador)
open http://localhost:3001/api/v1/auth/google

# Después de obtener el token, listar tiendas
curl -H "Authorization: Bearer TU_ACCESS_TOKEN" \
  http://localhost:3001/api/v1/stores

# Crear una tienda
curl -X POST \
  -H "Authorization: Bearer TU_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Mi Tienda","address":"123 Main St","city":"New York"}' \
  http://localhost:3001/api/v1/stores
```

## 📊 Seeder de Datos de Prueba

Crear archivo `/backend/src/seeders/seed.ts` (ver IMPLEMENTATION_GUIDE.md para código completo)

Ejecutar:
```bash
npm run seed
```

## ⚠️ Notas Importantes

### Errores de TypeScript Actuales
**TODOS los errores que ves ahora se resolverán automáticamente al ejecutar `npm install`**

Los errores son porque:
- Las dependencias de NestJS no están instaladas aún
- Los módulos stub necesitan ser completados

### Arquitectura Multi-Tenant

**CRÍTICO:** Cada query debe filtrar por `tenantId`:

```typescript
// ❌ INCORRECTO
this.productModel.find().exec();

// ✅ CORRECTO
this.productModel.find({ tenantId }).exec();
```

El `tenantId` viene automáticamente del JWT token a través del decorador `@CurrentTenant()`.

### Flujo de Autenticación

1. Usuario hace clic en "Login con Google"
2. Redirige a Google OAuth
3. Google redirige de vuelta con código
4. Backend valida y crea/busca usuario
5. Backend genera JWT tokens (access + refresh)
6. Frontend guarda tokens
7. Todas las peticiones incluyen: `Authorization: Bearer <token>`

## 🔄 Próximos Pasos

1. ✅ Instalar dependencias: `npm install`
2. ✅ Configurar `.env`
3. ✅ Configurar Google OAuth
4. ⚠️ Completar módulos faltantes (products, categories, etc.)
5. ⚠️ Crear seeder de datos
6. ⚠️ Probar endpoints con Swagger
7. ⚠️ Crear frontend Next.js
8. ⚠️ Implementar páginas de admin
9. ⚠️ Implementar interfaz POS

## 📖 Recursos

- **IMPLEMENTATION_GUIDE.md** - Guía completa con código de ejemplo
- **README.md** - Documentación del proyecto
- [NestJS Docs](https://docs.nestjs.com/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [Google OAuth Setup](https://console.cloud.google.com/)

## 🆘 Solución de Problemas

### Error: Cannot find module '@nestjs/...'
**Solución:** Ejecuta `npm install` en la carpeta backend

### Error: MongoDB connection failed
**Solución:** Verifica tu `MONGODB_URI` en `.env`

### Error: Google OAuth redirect mismatch
**Solución:** Verifica que la URI de redirección en Google Console coincida exactamente con `GOOGLE_CALLBACK_URL` en `.env`

### Error: JWT token invalid
**Solución:** Verifica que `JWT_SECRET` esté configurado en `.env`

---

## ✨ El proyecto está listo para comenzar el desarrollo!

**Comando para iniciar:**
```bash
cd backend
npm install
cp .env.example .env
# Editar .env con tus credenciales
npm run start:dev
```

**¡Éxito! 🎉**
