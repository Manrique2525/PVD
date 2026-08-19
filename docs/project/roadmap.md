# Roadmap — PRO GATEWAY POS

## Vista General

```
Sprint 0   Discovery                   ✅ COMPLETADO
Sprint 1   Foundation                  ✅ COMPLETADO
Sprint 1.1 Architecture Review        ✅ COMPLETADO
Sprint 1.2 Foundation Hardening       ✅ COMPLETADO
Sprint 2   Productos                  ✅ COMPLETADO
Sprint 2.1 Productos Hardening        ✅ COMPLETADO
Sprint 3   Offline Architecture        ✅ DISCOVERY COMPLETED
Sprint 3.1 Architecture Hardening    ✅ COMPLETED
Sprint 3.2 Storage Offline            ✅ COMPLETED
Sprint 4   Scanner
Sprint 5   POS
Sprint 6   Pagos
Sprint 7   Caja
Sprint 8   Inventario
Sprint 9   Compras
Sprint 10  Sincronización
Sprint 11  Reportes
Sprint 12  Importación/Exportación
Sprint 13  Seguridad/Auditoría
Sprint 14  E2E/QA
Sprint 15  Producción
```

## Detalle por Sprint

### Sprint 0 — Discovery
**Estado:** ✅ COMPLETADO
**Código:** NO

**Entregables:**
- [x] Visión del producto
- [x] Requisitos funcionales y no funcionales
- [x] Historias de usuario
- [x] Alcance
- [x] Modelo de datos
- [x] Arquitectura
- [x] Estrategia offline
- [x] Protocolo de sync
- [x] Seguridad
- [x] Roadmap
- [x] Backlog
- [x] Decisiones pendientes

---

### Sprint 1 — Foundation
**Estado:** ✅ COMPLETADO
**Objetivo:** Tener el proyecto corriendo con autenticación básica.

**Entregables:**
- [x] Laravel 12 instalado y configurado
- [x] Vue 3 + Vite + TypeScript + Tailwind configurado
- [x] PostgreSQL configurado
- [x] Migraciones iniciales
- [x] Modelo User con roles
- [x] Auth API (login, logout, me)
- [x] Login View en frontend
- [x] Router con guardias
- [x] Layout base (header, sidebar)
- [x] PWA manifest básico
- [x] Rate limiting en login
- [x] Frontend tests (Vitest)
- [x] Documentación actualizada

---

### Sprint 2 — Productos
**Estado:** ✅ COMPLETADO (aprobado + hardening completado)
**Objetivo:** CRUD completo de productos con categorías y marcas.

**Entregables:**
- [x] CRUD Categorías
- [x] CRUD Marcas
- [x] CRUD Productos
- [x] Códigos de barras (asociar múltiples)
- [x] Búsqueda de productos
- [x] Vistas: lista, formulario
- [x] Validación backend completa
- [x] Policies (admin puede todo, cajero solo ver)
- [x] Seeders con datos de prueba
- [x] Backend tests (25 tests)
- [x] Frontend tests (28 tests)

### Sprint 2.1 — Productos Hardening
**Estado:** ✅ COMPLETADO
**Objetivo:** Endurecer restricciones de integridad, permisos y compatibilidad.

**Entregables:**
- [x] Unicidad global de código de barras (constraint `code` UNIQUE)
- [x] Índice parcial: un barcode principal por producto (`WHERE is_primary = 1`)
- [x] SKU: `lockForUpdate()` para concurrencia segura
- [x] Confirmado patrón `is_active` (no `deleted_at`) para desactivación
- [x] Búsqueda con `LOWER() LIKE` para compatibilidad SQLite/PostgreSQL
- [x] `AddBarcodeRequest` con autorización solo admin
- [x] Endpoint `removeBarcode` requiere rol admin (403 para cajero)
- [x] `getPrimaryBarcodeAttribute` previene N+1
- [x] `UpdateCategoryRequest` y `UpdateBrandRequest` ya existentes
- [x] ProductForm muestra gestión de barcodes en modo edición
- [x] Limpieza de debounce timer en unmount del componente
- [x] Preview de margen muestra "—" cuando `purchase_price` es 0
- [x] Tests: `category.service.test.ts` y `brand.service.test.ts`

---

### Sprint 3 — Offline Architecture Discovery
**Estado:** ✅ DISCOVERY COMPLETADO
**Objetivo:** Diseñar la arquitectura completa offline-first.

**Entregables:**
- [x] Arquitectura offline-first documentada
- [x] Source of truth definida
- [x] Entidades locales definidas
- [x] Matriz de capacidades online/offline
- [x] Autenticación offline diseñada
- [x] Initial sync diseñado
- [x] Incremental sync diseñado
- [x] Push diseñado
- [x] Pull diseñado
- [x] Cursor/versión definido
- [x] Idempotency definida
- [x] Sync queue diseñada
- [x] Retry strategy diseñada
- [x] Conflict strategy definida
- [x] Stock strategy definida
- [x] Device identity definida
- [x] Crash recovery definida
- [x] PWA strategy definida
- [x] OPFS strategy definida
- [x] Multi-tab strategy definida
- [x] Security definida
- [x] Local schema versioning definido
- [x] Full resync definido
- [x] Mermaid diagrams creados
- [x] ADRs creadas (ADR-003, ADR-004, ADR-005)
- [x] Riesgos documentados
- [x] Performance limits definidos
- [x] Browser compatibility definida

---

### Sprint 3.1 — Architecture Hardening
**Estado:** ✅ COMPLETADO
**Objetivo:** Cerrar decisiones pendientes y actualizar documentación antes de implementación.

**Entregables:**
- [x] DEC-OFF-001: Pagos offline cerrados (solo efectivo)
- [x] DEC-OFF-002: Autenticación offline cerrada (token + 7 días)
- [x] DEC-OFF-003: Conflict resolution por entidad (NO LWW global)
- [x] DEC-OFF-004: Inventory conflict cerrado (un solo POS)
- [x] DEC-OFF-005: Admin offline scope cerrado (admin online only)
- [x] DEC-OFF-006: Inventory ledger confirmado (append-only)
- [x] Design system documentado
- [x] POS UX (14 pantallas)
- [x] Responsive strategy (desktop + mobile)
- [x] Scanner UX (8 flujos)
- [x] Offline indicator states
- [x] Keyboard shortcuts documentados
- [x] Test plan conceptual (15 escenarios)
- [x] ADR-005 actualizado
- [x] Open decisions revisadas

---

### Sprint 3.2 — Storage Offline
**Estado:** ✅ COMPLETADO
**Objetivo:** Almacenamiento local funcional con SQLite WASM.

**Entregables:**
- [x] SQLite WASM + OPFS configurado
- [x] IndexedDB fallback engine
- [x] Memory engine for testing
- [x] Migraciones locales con schema versioning
- [x] Repositorios locales (CRUD via LocalDatabase interface)
- [x] TypeScript types for all offline entities
- [x] Tests: 15 offline tests
- [x] TypeScript: zero errors
- [x] Build: successful

---

### Sprint 4 — Scanner
**Estado:** ✅ COMPLETADO
**Objetivo:** Escanear productos con la cámara del teléfono.

**Entregables:**
- [x] Integración cámara (getUserMedia via html5-qrcode)
- [x] Decodificación de códigos de barras (EAN-13, UPC-A, EAN-8, UPC-E, Code 128, Code 39)
- [x] Búsqueda local del código escaneado (SQLite, sin HTTP)
- [x] Protección contra lecturas duplicadas (cooldown configurable 800ms)
- [x] Producto encontrado → agregar al carrito (via cart store)
- [x] Producto no encontrado → opciones (Buscar/Cancelar)
- [x] Producto desactivado → alerta
- [x] UX en mobile (fullscreen) y desktop (modal)
- [x] Torch/linterna cuando disponible
- [x] Camera permission handling (6 estados)
- [x] Camera cleanup (stop, destroy, tracks stopped)
- [x] Barcode normalization (trim, string, sin conversión a number)
- [x] Haptic feedback cuando disponible
- [x] Cart store mínimo para integración
- [x] PosView integrada con scanner
- [x] Tests: 45 nuevos
- [x] TypeScript: zero errors
- [x] Build: successful

---

### Sprint 5 — POS
**Objetivo:** Pantalla de venta funcional con carrito.

**Entregables:**
- [ ] Vista POS principal
- [ ] Carrito de compras
- [ ] Agregar producto (escáner + búsqueda + rápido)
- [ ] Modificar cantidad (+/-)
- [ ] Eliminar del carrito
- [ ] Descuento por línea
- [ ] Cálculo automático (subtotal, total)
- [ ] Resumen del carrito
- [ ] Mobile-first responsive

---

### Sprint 6 — Pagos
**Objetivo:** Finalizar ventas con diferentes métodos de pago.

**Entregables:**
- [ ] Modal de pago
- [ ] Efectivo (calcular cambio)
- [ ] Tarjeta (registro)
- [ ] Transferencia (registro + referencia)
- [ ] Pago mixto
- [ ] Validación: pagos = total
- [ ] Ticket digital
- [ ] Guardar venta (offline + online)
- [ ] Actualizar inventario

---

### Sprint 7 — Caja
**Objetivo:** Control de caja diario.

**Entregables:**
- [ ] Apertura de caja (fondo inicial)
- [ ] Movimientos de caja (ventas, retiros, entradas)
- [ ] Cierre de caja
- [ ] Resumen de cierre
- [ ] Solo una caja abierta
- [ ] Historial de sesiones
- [ ] Offline: caja local

---

### Sprint 8 — Inventario
**Objetivo:** Control completo de inventario con kardex.

**Entregables:**
- [ ] Kardex por producto
- [ ] Movimientos de inventario
- [ ] Ajustes manuales
- [ ] Alertas de bajo stock
- [ ] Alertas de agotado
- [ ] Vista de inventario
- [ ] Dashboard: indicadores

---

### Sprint 9 — Compras
**Objetivo:** Registrar compras a proveedores.

**Entregables:**
- [ ] CRUD Proveedores
- [ ] Registro de compra
- [ ] Items de compra (producto, cantidad, precio)
- [ ] Al confirmar: entrada de inventario
- [ ] Estados: pendiente, recibida, cancelada
- [ ] Historial de compras

---

### Sprint 10 — Sincronización
**Objetivo:** Sync automático local ↔ servidor.

**Entregables:**
- [ ] Cola de sync (local)
- [ ] Push al servidor
- [ ] Pull del servidor
- [ ] Health check
- [ ] Reintentos con backoff
- [ ] Idempotencia
- [ ] Manejo de conflictos
- [ ] Indicador de sync
- [ ] Tests de offline → sync

---

### Sprint 11 — Reportes
**Objetivo:** Reportes de ventas e inventario.

**Entregables:**
- [ ] Ventas del día
- [ ] Ventas por rango
- [ ] Ticket promedio
- [ ] Métodos de pago
- [ ] Productos más vendidos
- [ ] Inventario actual
- [ ] Bajo stock
- [ ] Exportar a CSV

---

### Sprint 12 — Importación/Exportación
**Objetivo:** Importar y exportar datos.

**Entregables:**
- [ ] Importar productos (CSV/Excel)
- [ ] Validar datos importados
- [ ] Mostrar errores antes de guardar
- [ ] Exportar productos
- [ ] Exportar ventas
- [ ] Exportar inventario

---

### Sprint 13 — Seguridad/Auditoría
**Objetivo:** Reforzar seguridad y registrar auditoría.

**Entregables:**
- [ ] Audit logs completos
- [ ] Rate limiting
- [ ] Headers de seguridad
- [ ] Bloqueo por intentos fallidos
- [ ] Revocación de tokens
- [ ] Variables de entorno seguras
- [ ] Revisión de código

---

### Sprint 14 — E2E/QA
**Objetivo:** Pruebas end-to-end y quality assurance.

**Entregables:**
- [ ] Tests E2E: Login, Venta, Scanner, Pago
- [ ] Tests offline: venta sin Internet
- [ ] Tests de sync
- [ ] Tests de recuperación
- [ ] Tests de duplicación
- [ ] Performance testing
- [ ] Security review
- [ ] Bug fixes

---

### Sprint 15 — Producción
**Objetivo:** Preparar y desplegar en producción.

**Entregables:**
- [ ] Deployment documentado
- [ ] Nginx configurado
- [ ] HTTPS habilitado
- [ ] PostgreSQL production
- [ ] Backups configurados
- [ ] Variables de entorno
- [ ] Monitoreo básico
- [ ] Documentación final
- [ ] Changelog
- [ ] Release v1.0
