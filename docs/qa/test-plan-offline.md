# Test Plan — Offline Scenarios — PRO GATEWAY POS

## 1. Offline Sale

```
Scenario: Venta completa offline
Precondición: App abierta, offline, carrito con productos
Steps:
  1. Agregar 3 productos al carrito
  2. Presionar "Cobrar"
  3. Seleccionar "Efectivo"
  4. Ingresar monto recibido
  5. Confirmar pago
Expected:
  - Venta guardada en SQLite con sync_status = 'pending'
  - Stock actualizado localmente
  - Movimiento de inventario registrado
  - Sync queue tiene la operación
  - Ticket muestra aviso offline
  - Toast: "✅ Venta completada offline"
```

## 2. Offline Cash Payment

```
Scenario: Pago en efectivo offline
Precondición: Offline, venta de $56
Steps:
  1. Seleccionar "Efectivo"
  2. Ingresar $100
  3. Verificar cambio: $44
  4. Confirmar
Expected:
  - Pago registrado con method = 'cash'
  - amount = 100.00
  - cambio calculado correctamente
  - Venta completada
```

## 3. Offline Card Blocked

```
Scenario: Tarjeta deshabilitada offline
Precondición: Offline
Steps:
  1. Intentar seleccionar "Tarjeta"
Expected:
  - Botón deshabilitado (gris)
  - Tooltip: "Solo disponible con Internet"
  - Click no tiene efecto
  - No se puede proceder con pago con tarjeta
```

## 4. Duplicate Sale Prevention

```
Scenario: Venta duplicada por retry
Precondición: Venta enviada, timeout, cliente reenvía
Steps:
  1. Venta UUID "abc-123" enviada al servidor
  2. Servidor procesa exitosamente
  3. Respuesta se pierde (timeout)
  4. Cliente reenvía la misma operación
Expected:
  - Servidor detecta UUID duplicado
  - Retorna "already processed"
  - NO crea segunda venta
  - Cliente marca como SYNCED
```

## 5. Sync Retry

```
Scenario: Reintentos con backoff
Precondición: 5 ventas pendientes, servidor caído
Steps:
  1. Intento 1: falla (esperar 1s)
  2. Intento 2: falla (esperar 2s)
  3. Intento 3: falla (esperar 4s)
  4. Servidor responde OK
Expected:
  - Backoff exponencial respetado
  - 3 ventas enviadas exitosamente
  - 2 ventas pendientes
  - Intentos registrados en sync_queue
```

## 6. Crash Recovery

```
Scenario: Recuperación post-crash
Precondición: Venta completada, antes de sync
Steps:
  1. Completar venta offline
  2. Forzar crash del navegador
  3. Reabrir la app
Expected:
  - SQLite restaurada desde OPFS
  - Venta sigue existiendo con sync_status = 'pending'
  - Sync queue restaurada
  - Cuando online: sync procesa la venta
```

## 7. Inventory Conflict

```
Scenario: Conflicto de stock
Precondición: Server stock = 5, offline vende 3, otro movimiento consume 4
Steps:
  1. Dispositivo offline: vende 3 (stock local = 7 → 4)
  2. Servidor: stock = 5, otro movimiento consume 4 → stock = 1
  3. Sync push: venta de 3
Expected:
  - Servidor detecta: stock = 1 < quantity = 3
  - Responde: "conflict" + "insufficient_stock"
  - Venta local se conserva
  - sync_status = 'conflict'
  - Notificación al admin
  - Admin decide: ajustar stock o cancelar
```

## 8. Session Expiration

```
Scenario: Token expirado offline
Precondición: Token tiene 8 días sin validación
Steps:
  1. Abrir la app
  2. Token existe pero > 7 días
Expected:
  - Detectar expiración
  - Cerrar sesión automáticamente
  - Mostrar: "Sesión expirada — reconéctese"
  - Mostrar formulario de login
  - Catálogo local persiste (read-only)
```

## 9. Token Revocation

```
Scenario: Token revocado por admin
Precondición: Admin desactiva usuario o revoca token
Steps:
  1. Cajero operando offline
  2. Internet regresa
  3. Health check: GET /api/v1/sync/status
  4. Responde: 401 Unauthorized
Expected:
  - Detectar 401
  - Cerrar sesión inmediatamente
  - Mostrar: "Sesión revocada"
  - Mostrar formulario de login
  - Datos locales persisten
```

## 10. Device Loss

```
Scenario: Dispositivo perdido
Precondición: Dispositivo con ventas offline no sincronizadas
Steps:
  1. Dispositivo se pierde
  2. Admin verifica en servidor
Expected:
  - Ventas ya sincronizadas: seguras en servidor
  - Ventas NO sincronizadas: se pierden (no hay backup local)
  - Admin puede ver qué ventas faltan (device_id en audit)
  - Nuevo dispositivo: full resync descarga catálogo
```

## 11. Full Resync

```
Scenario: Resync completo
Precondición: SQLite corrupta o cursor inválido
Steps:
  1. Detectar problema
  2. Confirmar con usuario
  3. Eliminar datos locales
  4. Descargar catálogo completo
  5. Recrear SQLite
Expected:
  - Schema recreado
  - Catálogo descargado
  - sync_cursor = 0
  - App funcional
  - Ventas no sincronizadas se pierden
```

## 12. Scanner Offline

```
Scenario: Escaneo offline
Precondición: Offline, cámara disponible
Steps:
  1. Abrir escáner
  2. Escanear código de barras
  3. Producto encontrado en SQLite
Expected:
  - Lookup en SQLite local (no servidor)
  - Producto encontrado
  - Agregado al carrito
  - Funciona igual que online
```

## 13. Sync Failure

```
Scenario: Sync falla intermitente
Precondición: Conexión inestable
Steps:
  1. Enviar batch de 5 operaciones
  2. 3 exitosas, 2 fallan
  3. Reconexión
  4. Reenviar las 2 fallidas
Expected:
  - 3 operaciones marcadas SYNCED
  - 2 operaciones marcadas FAILED
  - Reintento automático
  - Las 2 se sincronizan al reconectar
```

## 14. Data Persistence

```
Scenario: Persistencia tras reinicio
Precondición: Ventas offline, sync pendiente
Steps:
  1. Completar 3 ventas offline
  2. Cerrar navegador
  3. Reabrir la app
Expected:
  - SQLite restaurada desde OPFS
  - 3 ventas siguen existiendo
  - sync_queue restaurada
  - Catálogo disponible
  - App funcional
```

## 15. Multi-Tab

```
Scenario: Múltiples pestañas
Precondición: POS abierto en 2 pestañas
Steps:
  1. Tab 1: POS activo
  2. Tab 2: intentar abrir POS
Expected:
  - Tab 2 detecta lock activo
  - Mostrar: "POS ya abierto en otra pestaña"
  - Tab 2 en modo solo lectura
  - No hay conflictos de SQLite
```
