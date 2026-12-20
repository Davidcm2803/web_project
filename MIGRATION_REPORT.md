# Reporte de Migración Técnica — Chepe Trips

## 1. Resumen Ejecutivo

Se completó la migración integral del proyecto **Chepe Trips** desde HTML, CSS y JavaScript vanilla hacia una aplicación **React 18 + JavaScript (ES6+) + JSX + Vite**, manteniendo la identidad visual original, unificando Firebase a su SDK modular moderno y dejando la configuración lista para producción en **Vercel**.

- **Rama de trabajo:** `feat/react-jsx-migration` (creada desde `b155f9c`; ramas `main` y `test` sin modificar, sin merge ni push).
- **Restricciones cumplidas:**
  - 0 archivos TypeScript/TSX.
  - 0 frameworks CSS (Bootstrap CSS/JS y jQuery/Slick eliminados; CSS tradicional modular en `src/styles/`).
  - Sin backend Node.js innecesario (frontend-only + Firebase + EmailJS + Stripe Elements cliente).
  - `npm audit --omit=dev`: **0 vulnerabilidades**.

## 2. Tabla de Archivos Migrados

### Páginas HTML → Componentes React (`src/pages/`)

| Archivo original | Componente / Ruta nueva | Estado |
| --- | --- | --- |
| `index.html` | `src/pages/HomePage.jsx` (`/`) | Migrada |
| `Views/destinations.html` | `src/pages/DestinationsPage.jsx` (`/destinations`) | Migrada |
| `Views/tours.html` | `src/pages/ToursPage.jsx` (`/tours`) | Migrada |
| `Views/eventDetail.html` | `src/pages/EventDetailPage.jsx` (`/event-detail`, `/event-detail/:id`) | Migrada |
| `Views/contacts.html` | `src/pages/ContactsPage.jsx` (`/contacts`) | Migrada |
| `Views/searchResult.html` | `src/pages/SearchResultsPage.jsx` (`/search`) | Migrada |
| `Views/payment.html` | `src/pages/PaymentPage.jsx` (`/payment`) | Migrada |
| `User/userHome.html` | `src/pages/user/UserProfilePage.jsx` (`/user`) | Migrada (protegida) |
| `User/userRegistro.html` | `src/pages/user/UserHistoryPage.jsx` (`/user/history`) | Migrada (protegida) |
| `Admin/adminLogin.html` | `src/pages/admin/AdminLoginPage.jsx` (`/admin/login`) | Migrada |
| `Admin/adminRegister.html` | `src/pages/admin/AdminRegisterPage.jsx` (`/admin/register`) | Migrada |
| `Admin/homeAdmin.html` | `src/pages/admin/AdminDashboardPage.jsx` (`/admin`) | Migrada (protegida admin) |
| `Admin/adminDestination.html` | `src/pages/admin/AdminNewTourPage.jsx` (`/admin/new-tour`) | Migrada (crear + editar `?edit=id`) |
| `Admin/adminEventLocal.html` | `src/pages/admin/AdminNewLocalEventPage.jsx` (`/admin/new-local-event`) | Migrada (protegida admin) |
| `Admin/adminTours.html` | `src/pages/admin/AdminToursPage.jsx` (`/admin/tours`) | Migrada (editar + eliminar) |
| *(Nueva)* | `src/pages/NotFoundPage.jsx` (`*`) | Creada |

### Scripts Vanilla → Servicios, Contextos y Utilidades

| Archivo original | Destino nuevo |
| --- | --- |
| `firebaseConfig.js` (y 5 copias inline) | `src/config/env.js` + `src/services/firebase/config.js` |
| `script.js` | `src/hooks/useTrips.js`, `src/components/home/*`, `src/utils/formatters.js`, `src/components/navigation/Navbar.jsx` |
| `register.js` | `src/services/firebase/authService.js`, `src/context/AuthContext.jsx`, `src/components/navigation/AuthModal.jsx` |
| `eventdetail.js` | `src/pages/EventDetailPage.jsx`, `src/services/firebase/cartService.js` |
| `ScriptRV.js` | `src/services/firebase/reviewsService.js` + formulario en `EventDetailPage.jsx` |
| `cart.js` | `src/context/CartContext.jsx`, `src/services/firebase/cartService.js`, `src/pages/PaymentPage.jsx` |
| `stripe.js` | `src/services/stripeService.js`, `src/pages/PaymentPage.jsx` |
| `profileSave.js` | `src/services/firebase/userService.js`, `src/pages/user/UserProfilePage.jsx` |
| `User/user.js` | `src/pages/user/UserHistoryPage.jsx` |
| `Admin/adminLogin.js` | `src/pages/admin/AdminLoginPage.jsx`, `ProtectedRoute.jsx` (`AdminRoute`) |
| `Admin/adminScript.js` | `src/pages/admin/AdminNewTourPage.jsx`, `src/services/firebase/tripsService.js` |
| `Admin/eventlocal.js` | `src/pages/admin/AdminNewLocalEventPage.jsx`, `src/services/firebase/eventsService.js` |
| `Admin/toursScripts.js` | `src/pages/admin/AdminToursPage.jsx`, `src/services/firebase/tripsService.js` |
| `Admin/dashboard.js` | `src/components/admin/TripsStatsChart.jsx`, `src/components/admin/EarningsWidget.jsx` |
| Script inline en `Views/contacts.html` | `src/services/emailService.js`, `src/pages/ContactsPage.jsx` |

### Estilos y Recursos Estáticos

- `styles/*.css` y `Admin/adminStyle.css` → reorganizados y limpiados en `src/styles/*.css` (CSS puro sin Bootstrap).
- `icon.png` → `public/icon.png`
- `asset/` (33 archivos, incluyendo `MemeAlerts/`) → `public/asset/`
- `Admin/admin1.jpg`–`admin4.jpg` → `public/admin-images/`

## 3. Funcionalidades Conservadas

- Hero banner principal, galería bento `BELONG` (7 tours aleatorios), carrusel `HOT DEALS` con Swiper, calendario interactivo de eventos locales con FullCalendar y modal de detalles, banner de reseñas con carrusel automático.
- Catálogo de destinos con efecto 3D y soporte de anchors (`#carpio`, `#hatillo`, `#leonXIII`, `#desampa`).
- Catálogo de tours con filtro dinámico por categoría.
- Detalle de tour con actividades, selector de fecha, enlace a Google Maps, botón `Order` al carrito y formulario de reseñas.
- Búsqueda desde navbar hacia resultados de búsqueda.
- Formulario de contacto con EmailJS.
- Carrito de compras con ordenamiento asc/desc por precio, eliminación, cálculo de subtotal + `$10.00` servicio = total, integración Stripe Elements e historial de compra.
- Portal de usuario (edición de perfil, formato de presupuesto en colones, cambio de contraseña con reautenticación, historial de compras).
- Portal de administración (login con carrusel, verificación de admin, dashboard de ganancias + gráfico pastel Chart.js por categoría, creación/edición/eliminación en tiempo real de tours y creación de eventos locales).
- Alertas con memes originales (`MemeAlerts`).

## 4. Problemas Encontrados en el Código Original y Corregidos

1. **Modal de login se abría solo al visitar la página** (`register.js` ejecutaba `toggleModal(true)` para no autenticados). → Corregido: `authModalOpen` inicia siempre en `false`.
2. **Navbar roto y no responsive** (`margin-left: 200px`/`500px` rígidos, sin menú hamburguesa, `userDropdown` solo por `mouseover` y `pointer-events: none !important` en `#profileLink`). → Corregido con Flexbox responsive, botón hamburguesa accesible, dropdowns por clic/teclado/táctil, cierre con `Escape` y al navegar.
3. **Enlaces rotos a `http://127.0.0.1:3000/Admin/adminLogin.html`** en varias vistas. → Reemplazados por `<Link to="/admin/login">`.
4. **Incompatibilidad de versiones Firebase** (v8, v9 compat, v10.3.1, v10.14.0 por CDN y 6 configuraciones duplicadas). → Unificado en un único módulo `firebase@^13.5.1`.
5. **CSS defectuoso**:
   - `styles/event.css`: `.container { max-width: 00px; }` y `h1 { position: absolute; }` solapando párrafos.
   - `styles/style.css`: `.container.swiper { width: 1500px; }`, `.Destination img { min-width: 300px; }`, `.search h1 { margin-left: 300px; }`, `.reviews-overlay { top: 500px; }` con 12 `<br>`.
   - `Admin/homeAdmin.html`: `.dashboard { left: 60%; bottom: 34%; }` e IDs `#refreshButton` duplicados + `window.onload` sobrescrito.
   - `styles/contacts.css`: selector global `section` afectaba otras páginas.
   - `styles/payment.css` y `Admin/adminStyle.css`: `overflow: hidden` en `body/html`.
6. **Bug `split('\n')` vs `join(', ')`** entre `script.js` y `eventdetail.js` al pasar actividades. → Unificado con `parseListField()`.
7. **IDs duplicados** (`id="Password"`) en `Admin/adminRegister.html` y fecha máxima vencida (`max="2025-06-30"`) en `Views/eventDetail.html`. → Corregidos.
8. **Registro de usuario no guardaba `displayName`** en Firebase Auth ni creaba el documento inicial en Firestore. → Corregido en `authService.registerUser`.
9. **Formulario de Reset Password** estaba en el HTML sin ningún manejador JS. → Implementado con `sendPasswordResetEmail`.
10. **Inexistencia de `window.deleteViaje` en `adminScript.js`** cuando se usaba fuera de `adminTours.html`. → Centralizado en `tripsService.deleteTrip`.

## 5. Auditoría de Seguridad

### Vulnerabilidades Identificadas y Corregidas

| Vulnerabilidad | Ubicación original | Corrección aplicada |
| --- | --- | --- |
| **XSS reflejado y almacenado** | `Views/searchResult.html` (`innerHTML` con `searchQuery`), `script.js`, `cart.js`, `stripe.js`, `User/user.js`, `Admin/adminScript.js`, `Admin/toursScripts.js` | Todo el renderizado pasó a JSX escapado automáticamente por React; 0 usos de `innerHTML` o `dangerouslySetInnerHTML`. |
| **URLs peligrosas (`javascript:` / `data:`)** | Enlaces de ubicación y `src` de imágenes desde Firestore / query params | Validación estricta con `isSafeHttpUrl()` y `sanitizeUrl()` exigiendo protocolo `http:` o `https:`. |
| **Reautenticación con `window.prompt()`** | `profileSave.js` pedía contraseña actual en texto plano visible | Reemplazado por `<Modal>` accesible con `<input type="password">`. |
| **Acceso no restringido en rutas admin** | Páginas admin no cerraban sesión si entraba un usuario regular ni bloqueaban el render antes de verificar | `AdminRoute` exige sesión + allowlist `VITE_ADMIN_EMAILS`; `AdminLoginPage` cierra sesión inmediatamente si el correo no está autorizado. |
| **Registro admin abierto** | `Admin/adminRegister.html` sin control de privilegios | Muestra aviso claro indicando que el alta requiere aprobación manual en Firebase. |
| **Cabeceras HTTP de seguridad faltantes** | Sin `vercel.json` | Configuradas `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` y `Permissions-Policy` en `vercel.json`. |
| **Variables de configuración dispersas** | Configs duplicadas en 6 archivos JS/HTML | Centralizadas en `src/config/env.js` con `.env.example` y `.env.local` excluido en `.gitignore`. |
| **Enlaces externos sin `rel="noopener noreferrer"`** | Footer, EventDetail, AdminTours, Home | Añadido `rel="noopener noreferrer"` en todos los enlaces `target="_blank"`. |
| **Dependencias vulnerables** | `npm audit --omit=dev` inicial reportó 14 vulnerabilidades (1 crítica en `swiper@11`, 6 altas en `react-router-dom@6` y transitivas de `firebase@10`) | Actualizadas a `firebase@^13.5.1`, `react-router-dom@^7.18.8` y `swiper@^14.5.0`. Resultado final: **`0 vulnerabilities`** en producción. |

### Acciones Externas Recomendadas (Firebase y Stripe)

> **Importante:** La clave `apiKey` de Firebase y `pk_test_*` de Stripe son identificadores públicos del cliente web. La seguridad real **no** depende de ocultarlos, sino de las reglas y verificaciones del lado servidor/servicio.

1. **Firestore Security Rules (configurar en Firebase Console → Firestore → Rules):**
   - El código original solo restringía el acceso admin por correo en el frontend. Deben aplicarse reglas explícitas en Firestore (idealmente con **Custom Claims** `admin: true`):
     ```javascript
     rules_version = '2';
     service cloud.firestore {
       match /databases/{database}/documents {
         function isSignedIn() {
           return request.auth != null;
         }
         function isAdmin() {
           return isSignedIn() && request.auth.token.email in [
             'admin@chepeadmin.com',
             'davidcm2803@gmail.com'
           ];
         }
         match /viajes/{tripId} {
           allow read: if true;
           allow write: if isAdmin();
         }
         match /eventoLocal/{eventId} {
           allow read: if true;
           allow write: if isAdmin();
         }
         match /reseñas/{reviewId} {
           allow read: if true;
           allow create: if isSignedIn();
           allow update, delete: if isAdmin();
         }
         match /users/{userId} {
           allow read, write: if isSignedIn() && request.auth.uid == userId;
         }
         match /carrito/{userId}/tours/{itemId} {
           allow read, write: if isSignedIn() && request.auth.uid == userId;
         }
         match /compras/{userId}/comprados/{itemId} {
           allow read, create: if isSignedIn() && request.auth.uid == userId;
           allow update, delete: if isAdmin();
         }
       }
     }
     ```
2. **Stripe en producción:**
   - Actualmente el proyecto es frontend-only y **simula** el cobro tras crear un token cliente (`stripe.createToken`). Para procesar pagos reales con dinero en producción se requerirá crear **PaymentIntents** en un servidor/función segura (por ejemplo, una Serverless Function o Firebase Cloud Function) con la clave secreta de Stripe (`sk_live_*`), que **nunca** debe colocarse en el frontend.
3. **Configurar variables `VITE_*` en Vercel** antes de desplegar a producción.
4. **Restricciones de API key de Firebase:** limitar la clave en Google Cloud Console a los dominios autorizados de producción y preview de Vercel.

## 6. Resultados de Testing y Build

| Verificación | Comando | Resultado |
| --- | --- | --- |
| Pruebas unitarias y de componentes | `npm run test:run` | **13/13 archivos — 70/70 PASSED** (`20.38s`) |
| Cobertura de código | `npm run test:coverage` | `31.82%` Stmts / `65.05%` Branch / `58.38%` Funcs *(medición base previa a los 3 archivos nuevos de tests de imagen/auth)* |
| Build de producción | `npm run build` | **OK** (`204` módulos transformados en `9.02s`) |
| Pruebas end-to-end (Chromium) | `npm run test:e2e` | **13/13 PASSED** (`27.0s`, incluye verificación de fotos sin `naturalWidth === 0`) |
| Auditoría dependencias producción | `npm audit --omit=dev` | **`found 0 vulnerabilities`** |

## 6.1 Mejoras Posteriores: Google Sign-In, Login Local y Reparación de Fotos

- **Autenticación mejorada (`authService.js`, `AuthContext.jsx`, `AuthModal.jsx`, `AdminLoginPage.jsx`, `Navbar.jsx`, `PaymentPage.jsx`, `UserProfilePage.jsx`)**:
  - Inicio de sesión con **Google Sign-In** (`signInWithPopup` con `prompt: 'select_account'` y fallback automático a `signInWithRedirect` si el navegador bloquea el popup).
  - Persistencia real controlada por `Remember me` (`browserLocalPersistence` / `browserSessionPersistence`), activada por defecto.
  - Botones accesibles de mostrar/ocultar contraseña en login, registro y login admin.
  - Atributos `autoComplete` y mensajes amigables en español mediante `src/utils/authErrors.js`.
  - Sincronización automática del perfil `users/{uid}` al entrar con Google, avatar circular en el `Navbar`, botón rápido **"Iniciar sesión / Google"** en `PaymentPage` y aviso en `UserProfilePage` cuando la cuenta usa Google Sign-In.
  - Nota externa: habilitar el proveedor **Google** en **Firebase Console → Authentication → Sign-in method** y confirmar `localhost`, `127.0.0.1` y los dominios de Vercel en **Authorized domains**.
- **Fotos reparadas (`src/utils/imageResolver.js`, `src/components/common/SafeImage.jsx`, `public/asset/tours/`)**:
  - Se detectaron URLs externas rotas o con rate-limit (404 en `amprensa.com` y `crhoy.com`; 429 en `upload.wikimedia.org`) y se reemplazó el placeholder meme `/asset/xd.png` por fotografías locales de San José (`teatro-nacional.jpg`, `calle-amargura.jpg`, `catedral-metropolitana.jpg`, `parque-metropolitano.jpg`).
  - Se agregó `SafeImage` con `referrerPolicy="no-referrer"` para URLs externas y fallback progresivo sin bucles infinitos.
  - Se añadieron miniaturas con `SafeImage` en `SearchResultsPage`.

## 7. Problemas Pendientes y Mejoras Futuras

- **Optimización de imágenes:** `public/asset/main.png` (~7.5 MB), `public/asset/Resenas2.jpg` (~2.8 MB) y `public/admin-images/*.jpg` (2.6–7.6 MB c/u) deberían comprimirse y convertirse a WebP/AVIF para mejorar tiempos de carga (LCP).
- **Motor de Node.js:** `firebase@13` declara `engines: node >= 24.12.0` (warnings `EBADENGINE` al instalar en Node `v22.13.0`). El build y las pruebas funcionan correctamente en navegador/Node 22; considerar actualizar Node.js a 24+ en CI/Vercel.
- **Chunking de Firebase:** `dist/assets/firebase-*.js` pesa `731.18 kB` (`184.26 kB` gzip). Puede reducirse usando importaciones dinámicas por ruta si se desea.
- **Vulnerabilidades dev-only:** `npm audit` reporta avisos en dependencias de desarrollo (`vitest`/`vite`); no se incluyen en el bundle de producción.
- **Emulador de Firebase:** Agregar pruebas de integración contra Firebase Emulator Suite para cubrir CRUD admin y edición de perfil de usuario.
