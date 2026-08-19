# Roadmap — PRO GATEWAY POS

## Vista General

```
Sprint 0  Discovery                    ← ESTAMOS AQUÍ
Sprint 1  Foundation                   ← SIGUIENTE
Sprint 2  Productos
Sprint 3  Storage Offline
Sprint 4  Scanner
Sprint 5  POS
Sprint 6  Pagos
Sprint 7  Caja
Sprint 8  Inventario
Sprint 9  Compras
Sprint 10 Sincronización
Sprint 11 Reportes
Sprint 12 Importación/Exportación
Sprint 13 Seguridad/Auditoría
Sprint 14 E2E/QA
Sprint 15 Producción
```

## Detalle por Sprint

### Sprint 0 — Discovery
**Estado:** EN PROGRESO
**Código:** NO

**Entregables:**
- [ ] Visión del producto
- [ ] Requisitos funcionales y no funcionales
- [ ] Historias de usuario
- [ ] Alcance
- [ ] Modelo de datos
- [ ] Arquitectura
- [ ] Estrategia offline
- [ ] Protocolo de sync
- [ ] Seguridad
- [ ] Roadmap
- [ ] Backlog
- [ ] Decisiones pendientes

---

### Sprint 1 — Foundation
**Objetivo:** Tener el proyecto corriendo con autenticación básica.

**Entregables:**
- [ ] Laravel 12 instalado y configurado
- [ ] Vue 3 + Vite + TypeScript + Tailwind configurado
- [ ] PostgreSQL configurado
- [ ] Migraciones iniciales
- [ ] Modelo User con roles
- [ ] Auth API (login, logout, me)
- [ ] Login View en frontend
- [ ] Router con guardias
- [ ] Layout base (header, sidebar)
- [ ] PWA manifest básico

---

### Sprint 2 — Productos
**Objetivo:** CRUD completo de productos con categorías y marcas.

**Entregables:**
- [ ] CRUD Categorías
- [ ] CRUD Marcas
- [ ] CRUD Productos
- [ ] Códigos de barras (asociar múltiples)
- [ ] Productos rápidos
- [ ] Búsqueda de productos
- [ ] Vistas: lista, formulario, detalle
- [ ] Validación backend completa
- [ ] Policies (admin puede todo, cajero solo ver)

---

### Sprint 3 — Storage Offline
**Objetivo:** Almacenamiento local funcional con SQLite WASM.

**Entregables:**
- [ ] SQLite WASM + OPFS configurado
- [ ] Migraciones locales
- [ ] Repositorios locales (CRUD)
- [ ] Seed: descargar catálogo del servidor
- [ ] Detección de estado (online/offline)
- [ ] Indicador visual de estado
- [ ] Datos persisten tras reinicio

---

### Sprint 4 — Scanner
**Objetivo:** Escanear productos con la cámara del teléfono.

**Entregables:**
- [ ] Integración cámara (getUserMedia)
- [ ] Decodificación de códigos de barras
- [ ] Búsqueda local del código escaneado
- [ ] Protección contra lecturas duplicadas
- [ ] Producto encontrado → agregar al carrito
- [ ] Producto no encontrado → opciones
- [ ] Producto desactivado → alerta
- [ ] UX en mobile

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
