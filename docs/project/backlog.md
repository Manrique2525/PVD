# Backlog — PRO GATEWAY POS

## Priorización

**P0 — Crítica:** Sin esto no funciona el sistema
**P1 — Alta:** Muy importante, ASAP
**P2 — Media:** Importante pero puede esperar
**P3 — Baja:** Nice to have

---

## Sprint 0 — Discovery ✅ COMPLETADO

| # | Tarea | Prioridad | Estado |
|---|-------|-----------|--------|
| 0.1 | Documento de visión | P0 | ✅ Completado |
| 0.2 | Alcance y fuera de alcance | P0 | ✅ Completado |
| 0.3 | Requisitos funcionales | P0 | ✅ Completado |
| 0.4 | Requisitos no funcionales | P0 | ✅ Completado |
| 0.5 | Historias de usuario | P0 | ✅ Completado |
| 0.6 | Arquitectura general | P0 | ✅ Completado |
| 0.7 | Arquitectura backend | P1 | ✅ Completado |
| 0.8 | Arquitectura frontend | P1 | ✅ Completado |
| 0.9 | Estrategia offline-first | P0 | ✅ Completado |
| 0.10 | Protocolo de sincronización | P0 | ✅ Completado |
| 0.11 | Seguridad | P1 | ✅ Completado |
| 0.12 | Modelo de datos | P0 | ✅ Completado |
| 0.13 | Relaciones | P1 | ✅ Completado |
| 0.14 | API overview | P1 | ✅ Completado |
| 0.15 | Roadmap | P1 | ✅ Completado |
| 0.16 | Backlog | P1 | ✅ Completado |
| 0.17 | Decisiones pendientes | P1 | ✅ Completado |
| 0.18 | Plan de testing | P1 | ✅ Completado |
| 0.19 | ADRs iniciales | P1 | ✅ Completado |
| 0.20 | Confirmar con usuario | P0 | ✅ Completado |

---

## Sprint 1 — Foundation ✅ COMPLETADO

| # | Tarea | Prioridad | Estado |
|---|-------|-----------|--------|
| 1.1 | Instalar Laravel 12 | P0 | ✅ Completado |
| 1.2 | Configurar PostgreSQL | P0 | ✅ Completado |
| 1.3 | Crear migraciones iniciales | P0 | ✅ Completado |
| 1.4 | Modelo User + roles | P0 | ✅ Completado |
| 1.5 | Auth API (login, logout, me) | P0 | ✅ Completado |
| 1.6 | Instalar Vue 3 + Vite + TS + Tailwind | P0 | ✅ Completado |
| 1.7 | Login View | P0 | ✅ Completado |
| 1.8 | Router con guardias | P0 | ✅ Completado |
| 1.9 | Layout base (header, sidebar) | P1 | ✅ Completado |
| 1.10 | PWA manifest básico | P1 | ✅ Completado |
| 1.11 | Seeders iniciales | P1 | ✅ Completado |
| 1.12 | Tests: Auth | P1 | ✅ Completado |
| 1.13 | Rate limiting login | P1 | ✅ Completado |
| 1.14 | Frontend tests (Vitest) | P1 | ✅ Completado |
| 1.15 | Documentación actualizada | P1 | ✅ Completado |

---

## Sprint 2 — Productos ✅ COMPLETADO

| # | Tarea | Prioridad | Dependencia | Estado |
|---|-------|-----------|-------------|--------|
| 2.1 | CRUD Categorías (API) | P0 | Sprint 1 | ✅ Completado |
| 2.2 | CRUD Marcas (API) | P0 | Sprint 1 | ✅ Completado |
| 2.3 | CRUD Productos (API) | P0 | 2.1, 2.2 | ✅ Completado |
| 2.4 | Códigos de barras (API) | P0 | 2.3 | ✅ Completado |
| 2.5 | Productos rápidos (API) | P1 | 2.3 | ✅ Completado |
| 2.6 | Búsqueda de productos (API) | P0 | 2.3 | ✅ Completado |
| 2.7 | Policies: productos | P0 | 2.3 | ✅ Completado |
| 2.8 | Vistas: lista de productos | P0 | 2.3 | ✅ Completado |
| 2.9 | Vistas: formulario producto | P0 | 2.3 | ✅ Completado |
| 2.10 | Vistas: categorías | P1 | 2.1 | ✅ Completado |
| 2.11 | Vistas: marcas | P1 | 2.2 | ✅ Completado |
| 2.12 | Tests: productos | P1 | 2.3 | ✅ Completado |

---

## Sprint 2.1 — Productos Hardening ✅ COMPLETADO

| # | Tarea | Prioridad | Estado |
|---|-------|-----------|--------|
| C1 | Unicidad global de código de barras | P0 | ✅ Completado |
| C2 | Índice parcial: un barcode principal por producto | P0 | ✅ Completado |
| C3 | SKU: lockForUpdate() para concurrencia | P0 | ✅ Completado |
| H1 | Confirmar patrón is_active (no deleted_at) | P1 | ✅ Completado |
| H2 | Búsqueda: LOWER() LIKE para compatibilidad SQLite/PostgreSQL | P1 | ✅ Completado |
| H3 | Extraer AddBarcodeRequest con autorización admin | P1 | ✅ Completado |
| H4 | Endpoint removeBarcode requiere rol admin (403) | P1 | ✅ Completado |
| M1 | getPrimaryBarcodeAttribute previene N+1 | P2 | ✅ Completado |
| M3 | UpdateCategoryRequest y UpdateBrandRequest existentes | P2 | ✅ Completado |
| L1 | ProductForm muestra barcode management en edición | P3 | ✅ Completado |
| L2 | Limpieza de debounce timer en unmount | P3 | ✅ Completado |
| L3 | Preview de margen muestra "—" cuando purchase_price = 0 | P3 | ✅ Completado |
| L4 | Tests: category.service.test.ts y brand.service.test.ts | P3 | ✅ Completado |

---

## Sprint 3 — Offline Architecture Discovery ✅ DISCOVERY COMPLETADO

| # | Tarea | Prioridad | Estado |
|---|-------|-----------|--------|
| 3.0.1 | Arquitectura offline-first documentada | P0 | ✅ Completado |
| 3.0.2 | Source of truth definida | P0 | ✅ Completado |
| 3.0.3 | Entidades locales definidas | P0 | ✅ Completado |
| 3.0.4 | Matriz de capacidades online/offline | P0 | ✅ Completado |
| 3.0.5 | Autenticación offline diseñada | P0 | ✅ Completado |
| 3.0.6 | Initial sync diseñado | P0 | ✅ Completado |
| 3.0.7 | Incremental sync diseñado | P0 | ✅ Completado |
| 3.0.8 | Push diseñado | P0 | ✅ Completado |
| 3.0.9 | Pull diseñado | P0 | ✅ Completado |
| 3.0.10 | Cursor/versión definido | P0 | ✅ Completado |
| 3.0.11 | Idempotency definida | P0 | ✅ Completado |
| 3.0.12 | Sync queue diseñada | P0 | ✅ Completado |
| 3.0.13 | Retry strategy diseñada | P0 | ✅ Completado |
| 3.0.14 | Conflict strategy definida | P0 | ✅ Completado |
| 3.0.15 | Stock strategy definida | P0 | ✅ Completado |
| 3.0.16 | Device identity definida | P0 | ✅ Completado |
| 3.0.17 | Crash recovery definida | P0 | ✅ Completado |
| 3.0.18 | PWA strategy definida | P0 | ✅ Completado |
| 3.0.19 | OPFS strategy definida | P0 | ✅ Completado |
| 3.0.20 | Multi-tab strategy definida | P0 | ✅ Completado |
| 3.0.21 | Security definida | P0 | ✅ Completado |
| 3.0.22 | Local schema versioning definido | P0 | ✅ Completado |
| 3.0.23 | Full resync definido | P0 | ✅ Completado |
| 3.0.24 | Mermaid diagrams creados | P1 | ✅ Completado |
| 3.0.25 | ADRs creadas | P1 | ✅ Completado |
| 3.0.26 | Riesgos documentados | P1 | ✅ Completado |
| 3.0.27 | Performance limits definidos | P1 | ✅ Completado |
| 3.0.28 | Browser compatibility definida | P1 | ✅ Completado |

---

## Sprint 3.2 — Storage Offline ✅ COMPLETED

| # | Tarea | Prioridad | Dependencia | Estado |
|---|-------|-----------|-------------|--------|
| 3.1 | SQLite WASM + OPFS configurado | P0 | — | ✅ Completado |
| 3.2 | Migraciones locales con schema versioning | P0 | 3.1 | ✅ Completado |
| 3.3 | Repositorios locales (CRUD via LocalDatabase) | P0 | 3.2 | ✅ Completado |
| 3.4 | IndexedDB fallback engine | P0 | 3.1 | ✅ Completado |
| 3.5 | Memory engine for testing | P1 | — | ✅ Completado |
| 3.6 | TypeScript types for offline entities | P0 | — | ✅ Completado |
| 3.7 | Tests: offline storage (15 tests) | P1 | 3.3 | ✅ Completado |

---

## Sprint 4 — Scanner ✅ COMPLETED

| # | Tarea | Prioridad | Dependencia | Estado |
|---|-------|-----------|-------------|--------|
| 4.1 | Integración cámara (getUserMedia via html5-qrcode) | P0 | — | ✅ Completado |
| 4.2 | Decodificación códigos de barras (EAN-13, UPC-A, etc.) | P0 | 4.1 | ✅ Completado |
| 4.3 | Búsqueda local por código (SQLite, sin HTTP) | P0 | 4.2, Sprint 3 | ✅ Completado |
| 4.4 | Protección lecturas duplicadas (cooldown 800ms) | P0 | 4.3 | ✅ Completado |
| 4.5 | Producto encontrado → carrito (cart store) | P0 | 4.3 | ✅ Completado |
| 4.6 | Producto no encontrado → opciones | P1 | 4.3 | ✅ Completado |
| 4.7 | Producto desactivado → alerta | P1 | 4.3 | ✅ Completado |
| 4.8 | UX mobile scanner (fullscreen) y desktop (modal) | P0 | 4.1 | ✅ Completado |

---

## Sprint 5 — POS

| # | Tarea | Prioridad | Dependencia |
|---|-------|-----------|-------------|
| 5.1 | Vista POS principal | P0 | Sprint 4 |
| 5.2 | Componente carrito | P0 | 5.1 |
| 5.3 | Agregar producto (múltiples vías) | P0 | 5.2 |
| 5.4 | Modificar cantidad | P0 | 5.2 |
| 5.5 | Eliminar del carrito | P0 | 5.2 |
| 5.6 | Descuento por línea | P1 | 5.2 |
| 5.7 | Cálculo automático | P0 | 5.2 |
| 5.8 | Resumen del carrito | P0 | 5.7 |
| 5.9 | Mobile-first responsive | P0 | 5.1 |

---

## Sprint 6 — Pagos

| # | Tarea | Prioridad | Dependencia |
|---|-------|-----------|-------------|
| 6.1 | Modal de pago | P0 | Sprint 5 |
| 6.2 | Efectivo (cambio) | P0 | 6.1 |
| 6.3 | Tarjeta | P0 | 6.1 |
| 6.4 | Transferencia | P0 | 6.1 |
| 6.5 | Pago mixto | P1 | 6.2, 6.3, 6.4 |
| 6.6 | Validación: pagos = total | P0 | 6.1 |
| 6.7 | Ticket digital | P0 | — |
| 6.8 | Guardar venta (offline) | P0 | Sprint 3 |
| 6.9 | Actualizar inventario | P0 | 6.8 |

---

## Backlog General (Sprints 7-15)

*Ver roadmap.md para detalles de cada sprint.*
