# Chepe Trips

Aplicación web para descubrir tours, destinos y eventos locales en San José, Costa Rica. Migrada desde HTML/CSS/JavaScript vanilla a **React 18 + JavaScript (ES6+) + JSX + Vite**, manteniendo el diseño visual original, integrando **Firebase modular v13** y preparada para despliegue en **Vercel**.

## Requisitos

- Node.js 18+ (probado con Node.js `v22.13.0`)
- npm 9+ (probado con npm `10.9.2`)
- Navegador Chromium (para pruebas E2E con Playwright)

## Instalación

```bash
npm install
```

## Variables de Entorno

Copia `.env.example` a `.env.local` y completa los valores de tu proyecto:

```bash
cp .env.example .env.local
```

Variables requeridas:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID`
- `VITE_STRIPE_PUBLIC_KEY` *(clave publicable `pk_*` únicamente)*
- `VITE_EMAILJS_PUBLIC_KEY`
- `VITE_EMAILJS_SERVICE_ID`
- `VITE_EMAILJS_TEMPLATE_ID`
- `VITE_ADMIN_EMAILS` *(lista separada por comas de correos con acceso al portal admin)*

> **Importante:** Nunca coloques claves secretas (`sk_live_*`, `sk_test_*`, service accounts de Firebase) en variables `VITE_*`, ya que Vite las incluye en el bundle del navegador.

## Configuración de Google Sign-In (Firebase Console)

La aplicación admite inicio de sesión con **Google Sign-In** (popup con fallback automático a redirect), además de correo/contraseña local con persistencia (`Remember me`) y mostrar/ocultar contraseña:

1. Abre **Firebase Console → Authentication → Sign-in method**.
2. Habilita el proveedor **Google**, elige un correo de soporte y guarda los cambios.
3. En **Authentication → Settings → Authorized domains**, confirma que estén agregados `localhost`, `127.0.0.1` y tu dominio de producción/preview en Vercel.

## Scripts Disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor local de desarrollo de Vite |
| `npm run build` | Compila la aplicación para producción en `dist/` |
| `npm run preview` | Sirve localmente el build de producción `dist/` |
| `npm run test` | Ejecuta Vitest en modo watch |
| `npm run test:run` | Ejecuta todas las pruebas unitarias y de componentes una vez |
| `npm run test:coverage` | Ejecuta Vitest y genera reporte de cobertura en `coverage/` |
| `npm run test:e2e` | Ejecuta pruebas end-to-end con Playwright contra `vite preview` |

## Pruebas

Para ejecutar las pruebas E2E por primera vez, asegúrate de instalar Chromium y compilar el proyecto:

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```

Consulta [TESTING.md](TESTING.md) para ver el detalle completo de casos cubiertos y resultados.

## Despliegue en Vercel

1. Importa el repositorio en Vercel.
2. Verifica que el preset detectado sea **Vite** (también definido explícitamente en `vercel.json`):
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Configura todas las variables `VITE_*` en **Project Settings → Environment Variables**.
4. Despliega. Las reescrituras SPA en `vercel.json` garantizan que las rutas internas de React Router funcionen correctamente al recargar la página.

## Documentación Adicional

- [MIGRATION_REPORT.md](MIGRATION_REPORT.md) — Reporte técnico de migración, seguridad y cambios realizados.
- [ARCHITECTURE.md](ARCHITECTURE.md) — Estructura del proyecto, rutas, estado, Firebase y Vercel.
- [TESTING.md](TESTING.md) — Estrategia de pruebas, comandos, cobertura y resultados.
