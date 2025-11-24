# 🚀 Instrucciones de Instalación

## ⚡ Instalación Rápida (5 minutos)

### 1️⃣ Instalar Dependencias del Backend

```bash
cd backend
npm install
```

**Esto instalará:**
- NestJS framework
- MongoDB + Mongoose
- Passport (Google OAuth2 + JWT)
- Swagger para documentación
- Y todas las demás dependencias

**⏱️ Tiempo estimado:** 2-3 minutos

---

### 2️⃣ Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar con tu editor favorito
code .env
# o
notepad .env
```

**Configurar las siguientes variables:**

```env
# MongoDB Atlas (crear cuenta gratis en mongodb.com/cloud/atlas)
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/pos-system

# JWT Secrets (generar strings aleatorios)
JWT_SECRET=tu_secret_super_seguro_aqui_cambiar_en_produccion
JWT_REFRESH_SECRET=otro_secret_diferente_para_refresh_tokens

# Google OAuth (obtener de console.cloud.google.com)
GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnop
GOOGLE_CALLBACK_URL=http://localhost:3001/api/v1/auth/google/callback

# URLs
FRONTEND_URL=http://localhost:3000

# Super Admin
SUPER_ADMIN_EMAIL=tu_email@gmail.com
```

---

### 3️⃣ Configurar Google OAuth2 (5 minutos)

#### Paso a paso:

1. **Ir a Google Cloud Console:**
   - https://console.cloud.google.com/

2. **Crear Proyecto:**
   - Click en "Select a project" → "New Project"
   - Nombre: "POS System" (o el que prefieras)
   - Click "Create"

3. **Habilitar Google+ API:**
   - En el menú lateral: "APIs & Services" → "Library"
   - Buscar: "Google+ API"
   - Click "Enable"

4. **Crear Credenciales OAuth:**
   - "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - Application type: "Web application"
   - Name: "POS Backend"
   
   **Authorized redirect URIs:**
   ```
   http://localhost:3001/api/v1/auth/google/callback
   ```
   
   - Click "Create"

5. **Copiar Credenciales:**
   - Copiar "Client ID" al `.env` como `GOOGLE_CLIENT_ID`
   - Copiar "Client secret" al `.env` como `GOOGLE_CLIENT_SECRET`

---

### 4️⃣ Configurar MongoDB Atlas (Gratis)

#### Opción A: MongoDB Atlas (Recomendado - Gratis)

1. **Crear cuenta:**
   - https://www.mongodb.com/cloud/atlas/register

2. **Crear Cluster:**
   - Seleccionar "Free Shared" (M0)
   - Región: Elegir la más cercana
   - Click "Create Cluster"

3. **Configurar Acceso:**
   - "Database Access" → "Add New Database User"
   - Username: `posuser`
   - Password: Generar automático (copiar!)
   - Database User Privileges: "Read and write to any database"
   - Click "Add User"

4. **Configurar Red:**
   - "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

5. **Obtener Connection String:**
   - "Database" → "Connect" → "Connect your application"
   - Copiar el string (se ve así):
   ```
   mongodb+srv://posuser:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
   - Reemplazar `<password>` con tu password
   - Agregar nombre de base de datos: `/pos-system`
   - Copiar al `.env` como `MONGODB_URI`

#### Opción B: MongoDB Local

```bash
# Instalar MongoDB Community Edition
# Windows: https://www.mongodb.com/try/download/community
# Mac: brew install mongodb-community
# Linux: sudo apt-get install mongodb

# En .env usar:
MONGODB_URI=mongodb://localhost:27017/pos-system
```

---

### 5️⃣ Ejecutar el Backend

```bash
# Desde la carpeta backend
npm run start:dev
```

**Deberías ver:**
```
[Nest] 12345  - 11/20/2024, 2:30:00 PM     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 11/20/2024, 2:30:01 PM     LOG [InstanceLoader] AppModule dependencies initialized
...
🚀 Servidor corriendo en: http://localhost:3001
📚 Documentación API: http://localhost:3001/api/docs
```

---

### 6️⃣ Verificar Instalación

#### Probar API:

1. **Abrir navegador:**
   ```
   http://localhost:3001/api/docs
   ```
   Deberías ver la documentación Swagger

2. **Probar Google OAuth:**
   ```
   http://localhost:3001/api/v1/auth/google
   ```
   Deberías ser redirigido a Google login

---

## 🎯 Siguiente Paso: Crear Datos de Prueba

### Crear Seeder (Opcional pero Recomendado)

Crear archivo: `backend/src/seeders/seed.ts`

```typescript
// Ver IMPLEMENTATION_GUIDE.md para código completo del seeder
```

Ejecutar:
```bash
npm run seed
```

---

## 🐛 Solución de Problemas

### Error: "Cannot find module '@nestjs/...'"
**Causa:** Dependencias no instaladas
**Solución:**
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Error: "MongoServerError: bad auth"
**Causa:** Credenciales incorrectas de MongoDB
**Solución:**
- Verificar username y password en MongoDB Atlas
- Verificar que el password no tenga caracteres especiales sin encodear
- Usar: https://www.urlencoder.org/ para encodear el password

### Error: "Google OAuth redirect URI mismatch"
**Causa:** URI de redirección no coincide
**Solución:**
- En Google Console, verificar que la URI sea exactamente:
  ```
  http://localhost:3001/api/v1/auth/google/callback
  ```
- Verificar que `GOOGLE_CALLBACK_URL` en `.env` sea la misma

### Error: "Port 3001 is already in use"
**Causa:** Otro proceso usando el puerto
**Solución:**
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3001 | xargs kill -9
```

### Error: TypeScript compilation errors
**Causa:** Módulos incompletos (normal en esta etapa)
**Solución:**
- Los módulos stub necesitan ser completados
- Ver `IMPLEMENTATION_GUIDE.md` para ejemplos
- O comentar temporalmente los imports en `app.module.ts`

---

## ✅ Checklist de Instalación

- [ ] Node.js 18+ instalado
- [ ] npm o yarn instalado
- [ ] `cd backend && npm install` ejecutado exitosamente
- [ ] Archivo `.env` creado y configurado
- [ ] MongoDB Atlas cluster creado (o MongoDB local instalado)
- [ ] Google OAuth2 credenciales obtenidas
- [ ] Variables de entorno configuradas en `.env`
- [ ] `npm run start:dev` ejecutado sin errores
- [ ] http://localhost:3001/api/docs accesible
- [ ] Google OAuth login funciona

---

## 📞 Comandos Útiles

```bash
# Desarrollo
npm run start:dev        # Modo desarrollo con hot-reload

# Producción
npm run build           # Compilar TypeScript
npm run start:prod      # Ejecutar en producción

# Testing
npm run test            # Tests unitarios
npm run test:e2e        # Tests end-to-end
npm run test:cov        # Coverage

# Linting
npm run lint            # Verificar código
npm run format          # Formatear código

# Base de datos
npm run seed            # Poblar datos de prueba (cuando esté creado)
```

---

## 🎓 Recursos Adicionales

- **NestJS Docs:** https://docs.nestjs.com/
- **MongoDB Atlas Tutorial:** https://www.mongodb.com/docs/atlas/getting-started/
- **Google OAuth Setup:** https://developers.google.com/identity/protocols/oauth2
- **Passport.js:** http://www.passportjs.org/

---

## 🎉 ¡Instalación Completada!

Si llegaste hasta aquí y todo funciona:

✅ Backend corriendo en http://localhost:3001
✅ Swagger docs en http://localhost:3001/api/docs
✅ Google OAuth configurado
✅ MongoDB conectado

**Próximo paso:** Ver `IMPLEMENTATION_GUIDE.md` para completar los módulos restantes.

---

*¿Problemas? Revisa `PROJECT_SUMMARY.md` o `QUICK_START.md` para más información.*
