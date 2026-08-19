# Decisiones — PRO GATEWAY POS

## Decisiones Cerradas (Sprint 3 Hardening)

### DEC-OFF-001: Pagos Offline

**Estado:** CERRADO ✅

**Decisión:** Solo efectivo offline. Tarjeta y transferencia bloqueadas offline.

**Rationale:** Tarjeta y transferencia requieren confirmación de proveedor de pagos en tiempo real. Sin Internet, no hay confirmación. Permitir pagos sin confirmación crearía riesgo de fraude y pérdida financiera.

**Implementación:**
- Botón de tarjeta deshabilitado (gris) offline
- Tooltip: "Solo disponible con Internet"
- Solo `payment_method = 'cash'` permitido offline
- Backend valida: si sync_status = offline, solo acepta cash

---

### DEC-OFF-002: Autenticación Offline

**Estado:** CERRADO ✅

**Decisión:** Token Sanctum persistente en localStorage. Sesión offline válida hasta 7 días. Health check cada 30 segundos online.

**Rationale:** Login offline requiere Internet (no se guarda password). Token persistente permite operar sin conexión. 7 días es ventana razonable para una abarrotera con Internet inestable.

**Seguridad:**
- Password NUNCA guardado localmente
- Token se valida periódicamente (health check)
- Token revocado → cerrar sesión inmediatamente
- session_granted_at registra cuándo se otorgó
- device_id para auditoría

**Implementación:**
```
localStorage:
  auth_token: "1|abc..."
  auth_user: { id, name, email, role }
  device_id: "uuid-device"
  session_granted_at: "2025-01-15T10:30:00Z"
```

---

### DEC-OFF-003: Conflict Resolution por Entidad

**Estado:** CERRADO ✅

**Decisión:** NO se usa "Last Write Wins" globalmente. Cada entidad tiene su propia estrategia.

**Reglas:**
- **Inmutables (NEVER overwrite):** sales, sale_items, payments, inventory_movements, cash_movements
- **Server authority:** is_active, status, roles, unique constraints
- **Last Write Wins (limitado):** name, description, min_stock, is_quick
- **Append-only:** inventory movements, cash movements, audit logs

---

### DEC-OFF-004: Inventory Conflict

**Estado:** CERRADO ✅

**Decisión:** Un solo dispositivo POS reduce el riesgo de conflicto de stock a casi cero. Cuando ocurre: venta se conserva, admin notificado.

**Rationale:** Con un solo POS, el único conflicto posible es si el admin modifica stock mientras el POS está offline. Esto es raro y manejable.

**Implementación:**
- Servidor verifica stock al procesar push
- Si insuficiente: retorna "conflict" + "insufficient_stock"
- Venta local se conserva (no se borra)
- sync_status = 'conflict'
- Admin notificado para resolución

---

### DEC-OFF-005: Admin Offline Scope

**Estado:** CERRADO ✅

**Decisión:** Solo cajero opera offline. Admin opera online.

**Offline (cajero):**
- Consultar productos
- Buscar productos
- Barcode scanning
- Crear venta
- Pago en efectivo
- Consultar ventas locales
- Consultar estado de sync

**Online solamente (admin):**
- Crear/editar productos
- Precios
- Categorías
- Marcas
- Inventario administrativo
- Compras
- Usuarios
- Reportes globales

**Rationale:** Simplifica MVP. Las operaciones administrativas requieren datos frescos del servidor. No sobrearquitecturar.

---

### DEC-OFF-006: Inventory Ledger

**Estado:** CERRADO ✅

**Decisión:** inventory_movements es append-only. Nunca se modifica ni elimina.

**Tipos:** purchase, sale, return, damage, adjustment, entry, exit

**Reconciliación:**
```sql
-- Stock computado vs snapshot
SELECT product_id, SUM(quantity) as computed_stock
FROM inventory_movements
GROUP BY product_id;
-- Debe coincidir con products.stock
```

**Offline:**
- Venta offline genera movement type='sale', quantity=-N
- Movement se registra localmente
- Cuando sync: movement se envía al servidor
- Movement NUNCA se modifica post-creación

---

## Decisiones Pendientes (Requieren Input del Usuario)

### DEC-001: Nombre del Negocio

**Estado:** PENDIENTE

**Opciones:**
- "Mi Abarrotera"
- "Abarrotería [Nombre]"
- Otro

---

### DEC-002: Categorías Iniciales

**Estado:** PENDIENTE

**Ejemplo:**
- Bebidas
- Snacks
- Abarrotes
- Lácteos
- Panadería
- Limpieza
- Otros

---

### DEC-003: IVA

**Estado:** PENDIENTE

**Pregunta:** ¿Los precios incluyen IVA?

**Opciones:**
- Sí, precios con IVA incluido (recomendado para abarrotera)
- No, IVA se calcula aparte

---

### DEC-004: Ticket

**Estado:** PENDIENTE

**Pregunta:** ¿Formato del ticket?

**Opciones:**
- Ticket digital (en pantalla)
- Ticket para impresora térmica (58mm/80mm)
- Ambos

---

### DEC-005: Límite de Descuento del Cajero

**Estado:** PENDIENTE

**Pregunta:** ¿El cajero puede dar descuentos?

**Opciones:**
- No, sin descuentos
- Sí, hasta X%
- Sí, sin límite (solo admin aprueba)

---

### DEC-006: Fondo Inicial de Caja

**Estado:** PENDIENTE

**Pregunta:** ¿Cuánto fondo inicial?

**Opciones:**
- $500
- $1,000
- Configurable por el admin

---

### DEC-007: Cancelación de Ventas

**Estado:** PENDIENTE

**Pregunta:** ¿Quién puede cancelar ventas?

**Opciones:
- Solo admin
- Cajero puede cancelar las propias
- Ambos

---

### DEC-008: Hosting

**Estado:** PENDIENTE

**Opciones:**
- VPS básico (DigitalOcean, Linode)
- Shared hosting con PHP
- Cloud (AWS, GCP)

---

### DEC-009: Dominio

**Estado:** PENDIENTE

**Ejemplo:**
- progateway.mx
- pos.abarrotera.mx
- Otro

---

### DEC-010: Productos Rápidos

**Estado:** PENDIENTE

**Pregunta:** ¿Cuántos productos rápidos?

**Opciones:**
- 6 (2x3 grid)
- 8 (2x4 grid)
- 12 (3x4 grid)
- Configurable

---

## Decisiones Técnicas (ADR)

### ADR-001: Monolito Modular ✅
### ADR-002: SQLite WASM + OPFS ✅
### ADR-003: UUID como ID Principal ✅
### ADR-004: Offline-First con Sync Engine ✅
### ADR-005: Push/Pull Sync Protocol ✅
### ADR-006: Offline Authentication ✅
