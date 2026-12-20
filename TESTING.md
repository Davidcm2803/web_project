# Estrategia y Resultados de Testing — Chepe Trips

## 1. Stack de Testing

- **Vitest (`^2.1.8`)** — runner de pruebas unitarias y de componentes con soporte nativo para Vite/ESM.
- **React Testing Library (`^16.1.0`)** + **`@testing-library/user-event`** + **`@testing-library/jest-dom`** — pruebas de comportamiento real e interacciones de usuario.
- **`@vitest/coverage-v8`** — reporte de cobertura de código.
- **Playwright (`^1.49.1`)** — pruebas end-to-end en Chromium real contra el build de producción (`vite preview`).

## 2. Cómo Ejecutar las Pruebas

```bash
# Pruebas unitarias y de componentes en modo watch
npm run test

# Ejecución única de Vitest
npm run test:run

# Ejecución con reporte de cobertura (genera carpeta coverage/)
npm run test:coverage

# Compilar y ejecutar pruebas end-to-end con Playwright
npm run build
npm run test:e2e
```

> Nota: Para ejecutar `npm run test:e2e` la primera vez en un equipo nuevo, instala Chromium con `npx playwright install chromium`.

## 3. Casos Cubiertos

### Pruebas Unitarias (`tests/unit/`)

| Archivo | Tests | Qué verifica |
| --- | :---: | --- |
| `validators.test.js` | 12 | Validación de correo, bloqueo de protocolos peligrosos (`javascript:`, `data:`, `vbscript:`) en `isSafeHttpUrl`/`sanitizeUrl`, longitud de contraseña, allowlist `isAdminEmail`, formularios de tour, evento local, contacto, reseña y perfil |
| `formatters.test.js` | 10 | `parsePrice` (números y strings con `$`/`,`), `formatCurrency`, `formatColonesInput`, `getTodayDateString`, `parseListField` (array, `\n`, comas), `generateStars` con clamp 0–5, `getRandomItems` sin mutación, filtros de tours (`belong`, `discount`, `destination`, `public`), búsqueda local insensible a mayúsculas/acentos y `slugifyDestination` |
| `tripsService.test.js` | 7 | CRUD en `viajes` (`getAllTrips`, `getTripById` existente/inexistente, `addTrip`, `updateTrip`, `deleteTrip`) y `searchTripsByQuery` con mock controlado de `firebase/firestore` |
| `imageResolver.test.js` | 7 | Validación de rutas locales y URLs `http(s)` en `isSafeImageSrc`, fallbacks por título/categoría, reemplazo automático de URLs rotas/rate-limited (404/429) de Firestore y eliminación del placeholder meme `xd.png` |
| `authErrors.test.js` | 3 | Mapeo de códigos de error Firebase Auth a mensajes claros en español y detección de cierres silenciosos de popup (`popup-closed-by-user` / `cancelled-popup-request`) |

### Pruebas de Componentes (`tests/components/`)

| Archivo | Tests | Qué verifica |
| --- | :---: | --- |
| `Navbar.test.jsx` | 7 | Clase activa según ruta, apertura/cierre de menú hamburguesa, cierre con `Escape` y al navegar, toggle del submenú `Destinations`, alerta de búsqueda vacía y navegación por búsqueda válida, flujo de login, avatar de Google y dropdown/badge/logout autenticado |
| `AuthModal.test.jsx` | 8 | No renderiza cerrado, login válido con `rememberMe` activo por defecto, toggle de mostrar/ocultar contraseña, botón Google Sign-In, cancelación silenciosa de popup, error de contraseñas no coincidentes en registro, cambio a Reset Password y cierre con `Escape`/botón |
| `SafeImage.test.jsx` | 2 | `referrerPolicy="no-referrer"` para URLs externas, fallback progresivo sin bucle infinito en `onError` y reemplazo inmediato de URLs rotas conocidas |
| `ToursPage.test.jsx` | 2 | Exclusión de `categoria === "Destino"`, filtrado interactivo por categoría (`Comida`, `Cine` sin resultados) y banner de error |
| `ContactsPage.test.jsx` | 3 | Validación sin llamar a EmailJS, envío exitoso con alerta `MESSAGE_SENT`, manejo de fallo con alerta `ERROR` |
| `EventDetailPage.test.jsx` | 3 | Renderizado de detalles y ocultamiento de enlaces `javascript:` inseguros, bloqueo de `Order` sin sesión y agregado al carrito autenticado, envío de reseña válida |
| `PaymentPage.test.jsx` | 2 | Carrito vacío con totales `$0.00`, cálculo de subtotal + `$10.00` servicio = total, ordenamiento asc/desc por precio y eliminación de artículo |
| `ProtectedRoute.test.jsx` | 4 | Redirección de no autenticados en `ProtectedRoute`, acceso autenticado, redirección de usuario regular a `/admin/login` en `AdminRoute`, acceso de admin autorizado |

### Pruebas End-to-End (`tests/e2e/`)

| Archivo | Tests | Qué verifica |
| --- | :---: | --- |
| `navigation.spec.js` | 3 | Navegación entre Home, Destinations, Tours, Contact y Admin Login; **recarga directa (`page.reload()`) en rutas internas sin 404**; página 404 para rutas inexistentes; redirección de rutas legacy `.html`; menú hamburguesa móvil y cierre tras navegar; búsqueda desde el navbar; ausencia de `pageerror` |
| `forms-and-flows.spec.js` | 4 | El modal de autenticación **no** se abre automáticamente al cargar Home, muestra **"Continue with Google"** y toggle de contraseña; alternancia Login/Register/Reset y validación; validación del formulario Contact; protección de `/admin` y presencia de **"Sign in with Google"** en `/admin/login`; protección de `/user` |
| `images.spec.js` | 2 | Verifica que las fotos locales de tours en `public/asset/tours/` respondan HTTP 200 y que las imágenes visibles en `/tours` y `/destinations` carguen sin `naturalWidth === 0` |
| `responsive.spec.js` | 4 | Sin overflow horizontal (`scrollWidth <= innerWidth + 1`) en `375x667`, `667x375`, `768x1024` y `1280x800` sobre `/`, `/destinations`, `/tours`, `/contacts`, `/payment` y `/admin/login` |

## 4. Resultados Reales de Ejecución

Última ejecución verificada en la rama `feat/react-jsx-migration` (con Google Sign-In, `SafeImage` y fotos locales en `public/asset/tours/`):

- **Vitest (`npm run test:run`)**: **13/13 archivos aprobados — 70/70 pruebas PASSED** (duración: `20.38s`). Sin warnings de React Router.
- **Playwright (`npm run test:e2e`)**: **13/13 pruebas PASSED** en Chromium con 2 workers (duración: `27.0s`).
- **Build (`npm run build`)**: **OK** (`204` módulos transformados en `9.02s`, salida en `dist/`).
- **Auditoría de producción (`npm audit --omit=dev`)**: **`found 0 vulnerabilities`**.

### Cobertura (`npm run test:coverage`)

| Ámbito / Archivo | % Stmts | % Branch | % Funcs | % Lines |
| --- | :---: | :---: | :---: | :---: |
| **Global (`src/`)** | **31.82%** | **65.05%** | **58.38%** | **31.82%** |
| `src/utils/validators.js` | 98.51% | 66.66% | 100% | 98.51% |
| `src/utils/formatters.js` | 91.80% | 78.78% | 100% | 91.80% |
| `src/services/firebase/tripsService.js` | 78.26% | 88.88% | 87.50% | 78.26% |
| `src/components/navigation/Navbar.jsx` | 96.81% | 91.66% | 77.77% | 96.81% |
| `src/components/navigation/AuthModal.jsx` | 83.55% | 72.09% | 77.77% | 83.55% |
| `src/components/common/ProtectedRoute.jsx` | 82.60% | 66.66% | 100% | 82.60% |
| `src/pages/ContactsPage.jsx` | 100% | 100% | 100% | 100% |
| `src/pages/ToursPage.jsx` | 100% | 92.85% | 100% | 100% |
| `src/pages/EventDetailPage.jsx` | 77.25% | 45.65% | 85.71% | 77.25% |
| `src/pages/PaymentPage.jsx` | 56.94% | 63.33% | 57.14% | 56.94% |

*(Las páginas de administración y perfil de usuario tienen pruebas pendientes de integración con emulador de Firebase para cubrir flujos CRUD reales sin tocar producción.)*

## 5. Pruebas Pendientes y Limitaciones del Entorno

- **Operaciones de escritura en Firebase y Stripe**: No se ejecutaron compras reales ni mutaciones destructivas en E2E para proteger la base de datos de producción. Se recomienda configurar **Firebase Local Emulator Suite** para probar en CI flujos completos de registro, carrito, checkout, perfil y CRUD admin.
- **Envío real de EmailJS**: Validado mediante mocks en Vitest; la entrega real de correos requiere verificación manual con las credenciales configuradas en el entorno desplegado.
- **Imágenes estáticas pesadas**: En la primera ejecución E2E con `waitUntil: 'load'`, 4 pruebas excedieron 30s debido a imágenes grandes heredadas (`/asset/main.png` 7.5 MB, `/asset/Resenas2.jpg` 2.8 MB) y fuentes CDN externas en paralelo; se ajustó la estrategia de navegación E2E a `domcontentloaded`. Se recomienda optimizar los assets a WebP/AVIF en una iteración futura.
- **Cobertura adicional**: Se pueden agregar pruebas de componentes para `DestinationsPage`, `SearchResultsPage`, `UserProfilePage`, `UserHistoryPage` y páginas de `Admin` en una siguiente iteración.
