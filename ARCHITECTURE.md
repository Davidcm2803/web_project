# Arquitectura — Chepe Trips (React + JSX + Vite + Firebase + Vercel)

## 1. Visión General

Chepe Trips es una **Single Page Application (SPA)** frontend-only construida con **React 18 + JavaScript (ES6+) + JSX** sobre **Vite 6**, estilizada exclusivamente con **CSS tradicional modular** (sin Bootstrap, Tailwind ni frameworks CSS) y conectada directamente a **Firebase modular v13** (Authentication y Cloud Firestore), **EmailJS** y **Stripe Elements** en cliente.

No existe un backend propio ni servidor Node.js en producción. Node.js se utiliza únicamente para desarrollo, empaquetado (`vite build`), scripts y testing.

## 2. Estructura del Proyecto

```text
web_project/
├── public/                     # Archivos estáticos servidos tal cual por Vite/Vercel
│   ├── icon.png                # Favicon y logotipo pequeño
│   ├── admin-images/           # Imágenes del carrusel de login/registro admin
│   └── asset/                  # Imágenes públicas y MemeAlerts/
│       └── MemeAlerts/
├── src/
│   ├── config/
│   │   └── env.js              # Lectura centralizada de variables VITE_*
│   ├── constants/
│   │   ├── categories.js       # Categorías de tours, colores Chart.js, modos de viaje, destinos
│   │   ├── memeAlerts.js       # Mapa de rutas hacia /asset/MemeAlerts/*
│   │   └── routes.js           # Rutas SPA y redirecciones legacy (.html)
│   ├── context/
│   │   ├── AuthContext.jsx     # Sesión Firebase Auth, flag isAdmin y estado del modal auth
│   │   └── CartContext.jsx     # Carrito sincronizado con Firestore por usuario
│   ├── hooks/
│   │   ├── useAuth.js          # Acceso seguro a AuthContext
│   │   ├── useClickOutside.js  # Cierre de dropdowns/menús al hacer clic fuera
│   │   └── useTrips.js         # Carga de tours con estados loading/error/reload
│   ├── services/
│   │   ├── firebase/
│   │   │   ├── config.js       # Instancia singleton de app, auth y db
│   │   │   ├── authService.js  # Login, registro, logout, reset password, perfil Auth
│   │   │   ├── tripsService.js # CRUD y suscripción en tiempo real a "viajes"
│   │   │   ├── eventsService.js# Lectura y creación en "eventoLocal"
│   │   │   ├── reviewsService.js# Lectura y creación en "reseñas"
│   │   │   ├── cartService.js  # Carrito ("carrito/{uid}/tours") y compras ("compras/{uid}/comprados")
│   │   │   └── userService.js  # Perfil extendido en "users/{uid}"
│   │   ├── emailService.js     # Envío de mensajes con @emailjs/browser
│   │   └── stripeService.js    # Carga diferida de @stripe/stripe-js
│   ├── utils/
│   │   ├── alerts.js           # SweetAlert2 + MemeAlerts + diálogos de confirmación
│   │   ├── formatters.js       # Precios, colones, listas, estrellas, filtros y búsqueda local
│   │   └── validators.js       # Validaciones de formularios y sanitización de URLs http(s)
│   ├── components/
│   │   ├── common/             # SectionTitle, TourCard, Modal, LoadingSpinner, ProtectedRoute
│   │   ├── layout/             # PublicLayout, UserLayout, AdminLayout, Footer
│   │   ├── navigation/         # Navbar, AuthModal
│   │   ├── home/               # HeroSection, BelongGallery, HotDealsCarousel, LocalEventsCalendar, ReviewsBanner
│   │   └── admin/              # AdminAuthCarousel, EarningsWidget, TripsStatsChart
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── DestinationsPage.jsx
│   │   ├── ToursPage.jsx
│   │   ├── EventDetailPage.jsx
│   │   ├── ContactsPage.jsx
│   │   ├── SearchResultsPage.jsx
│   │   ├── PaymentPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── user/               # UserProfilePage, UserHistoryPage
│   │   └── admin/              # AdminLoginPage, AdminRegisterPage, AdminDashboardPage,
│   │                           # AdminNewTourPage, AdminNewLocalEventPage, AdminToursPage
│   ├── styles/                 # CSS tradicional modular por dominio
│   │   ├── global.css
│   │   ├── navbar.css
│   │   ├── authModal.css
│   │   ├── footer.css
│   │   ├── home.css
│   │   ├── destinations.css
│   │   ├── tours.css
│   │   ├── eventDetail.css
│   │   ├── contacts.css
│   │   ├── search.css
│   │   ├── payment.css
│   │   └── dashboard.css
│   ├── App.jsx                 # Proveedores de contexto + definición de rutas
│   └── main.jsx                # Punto de entrada React e importación de estilos
├── tests/
│   ├── setup.js                # Configuración de Vitest + jest-dom + cleanup
│   ├── unit/                   # Pruebas unitarias (validators, formatters, tripsService)
│   ├── components/             # Pruebas de integración con React Testing Library
│   └── e2e/                    # Pruebas end-to-end con Playwright
├── .env.example                # Plantilla de variables de entorno VITE_*
├── index.html                  # Documento raíz de la SPA (Vite)
├── playwright.config.js        # Configuración E2E con webServer (vite preview)
├── vercel.json                 # Build, reescrituras SPA y cabeceras HTTP en Vercel
├── vite.config.js              # Build con manualChunks y configuración Vitest
└── package.json
```

## 3. Arquitectura de Rutas

| Ruta | Layout | Acceso | Componente |
| --- | --- | --- | --- |
| `/` | `PublicLayout` | Público | `HomePage` |
| `/destinations` | `PublicLayout` | Público | `DestinationsPage` |
| `/tours` | `PublicLayout` | Público | `ToursPage` |
| `/event-detail`, `/event-detail/:id` | `PublicLayout` | Público | `EventDetailPage` |
| `/contacts` | `PublicLayout` | Público | `ContactsPage` |
| `/search` | `PublicLayout` | Público | `SearchResultsPage` |
| `/payment` | Standalone | Público (requiere sesión para pagar) | `PaymentPage` |
| `/user` | `UserLayout` | `ProtectedRoute` | `UserProfilePage` |
| `/user/history` | `UserLayout` | `ProtectedRoute` | `UserHistoryPage` |
| `/admin/login` | Standalone | Público | `AdminLoginPage` |
| `/admin/register` | Standalone | Público | `AdminRegisterPage` |
| `/admin` | `AdminLayout` | `AdminRoute` | `AdminDashboardPage` |
| `/admin/new-tour` | `AdminLayout` | `AdminRoute` | `AdminNewTourPage` |
| `/admin/new-local-event` | `AdminLayout` | `AdminRoute` | `AdminNewLocalEventPage` |
| `/admin/tours` | `AdminLayout` | `AdminRoute` | `AdminToursPage` |
| `*` | `PublicLayout` | Público | `NotFoundPage` |

Además, las 15 rutas legacy `.html` (`/index.html`, `/Views/*.html`, `/User/*.html`, `/Admin/*.html`) redirigen mediante `<Navigate replace />` hacia su nueva ruta SPA equivalente.

## 4. Gestión de Estado

- **`AuthContext` (`src/context/AuthContext.jsx`)**:
  - Se suscribe a `onAuthStateChanged` mediante `authService.subscribeToAuthState`.
  - Mantiene `user`, `loading`, `isAdmin` (evaluado contra `VITE_ADMIN_EMAILS`), `authModalOpen` (inicia siempre en `false`), y `authModalMode` (`'login' | 'signup' | 'reset'`).
  - Expone `login`, `register`, `logout`, `resetPassword`, `openAuthModal`, `closeAuthModal`, `setAuthModalMode`.
- **`CartContext` (`src/context/CartContext.jsx`)**:
  - Se sincroniza automáticamente con Firestore (`carrito/{uid}/tours`) cuando cambia `user.uid`.
  - Expone `cartItems`, `cartCount`, `cartLoading`, `refreshCart`, `addItem`, `removeItem`, `clearLocalCart`.
- **Estado local**:
  - Filtros de categoría, formularios, visibilidad de menús móviles/dropdowns, estado de modales y carruseles se manejan localmente en cada componente mediante `useState`, `useMemo` y `useRef`.

## 5. Integración con Firebase

Todas las integraciones legacy (v8, v9 compat, v10.3.1 y v10.14.0 por CDN) fueron unificadas a un único **Firebase modular v13** instalado por npm.

Colecciones de Cloud Firestore utilizadas:
- `viajes`: catálogo de tours, ofertas (`categoria === "Descuento"`) y destinos (`categoria === "Destino"`).
- `eventoLocal`: eventos locales mostrados en FullCalendar en Home.
- `reseñas`: reseñas enviadas desde `EventDetailPage` y mostradas en el banner de `HomePage`.
- `users/{uid}`: preferencias de perfil del usuario.
- `carrito/{uid}/tours`: artículos agregados al carrito.
- `compras/{uid}/comprados`: historial de compras tras checkout.

## 6. Configuración de Vercel

El archivo [vercel.json](file:///vercel.json) define:
- **`buildCommand`**: `npm run build`
- **`outputDirectory`**: `dist`
- **`framework`**: `vite`
- **`rewrites`**: redirige todas las rutas (`/(.*)`) a `/index.html` para que las recargas directas en rutas internas de React Router no devuelvan HTTP 404.
- **`headers`**:
  - Caché inmutable (`max-age=31536000, immutable`) para bundles con hash en `/assets/*`.
  - Caché de 1 día con `stale-while-revalidate` para recursos estáticos en `/asset/*` y `/admin-images/*`.
  - Cabeceras de seguridad básicas: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.

Las variables de entorno `VITE_*` definidas en `.env.example` deben configurarse en **Vercel Project Settings → Environment Variables**.
