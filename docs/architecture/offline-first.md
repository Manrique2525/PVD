# Estrategia Offline-First — PRO GATEWAY POS

## Principio Fundamental

**El POS DEBE funcionar sin Internet.** Esta es la funcionalidad más crítica del sistema.

Si Internet desaparece:
- El cajero sigue vendiendo
- El escáner sigue funcionando
- El inventario se actualiza localmente
- Las ventas se guardan localmente
- Cuando Internet regrese, todo se sincroniza

## Almacenamiento Local

### Tecnología: SQLite WebAssembly + OPFS

**Por qué SQLite:**
- Consultas SQL completas en el navegador
- Transacciones ACID
- Persiste en OPFS (reinicia del navegador/dispositivo)
- Maneja bien concurrentes
- Performance comparable a base de datos nativa

**Por qué OPFS:**
- Acceso directo al sistema de archivos del dispositivo
- Persiste tras reinicio del navegador
- Mejor rendimiento que IndexedDB para operaciones frecuentes
- Soportado en Chrome, Edge, Firefox modernos

**Fallback:**
Si OPFS no está disponible (Safari viejo, navegadores antiguos):
- Degradar a IndexedDB
- Misma abstracción, diferente storage engine
- Logging de advertencia

### Datos que se Almacenan Localmente

```
┌─────────────────────────────────────────────┐
│              STORAGE LOCAL                    │
├─────────────────────────────────────────────┤
│                                              │
│  CATÁLOGO (descargado del servidor):         │
│  ┌──────────────────────────────────────┐   │
│  │  products          (SKU, precio, etc)│   │
│  │  product_barcodes  (códigos)         │   │
│  │  categories        (nombres)         │   │
│  │  brands            (nombres)         │   │
│  │  units             (nombres)         │   │
│  │  suppliers         (datos básicos)   │   │
│  │  quick_products    (accesos)         │   │
│  └──────────────────────────────────────┘   │
│                                              │
│  OPERACIONES LOCALES (generadas offline):    │
│  ┌──────────────────────────────────────┐   │
│  │  sales             (venta)           │   │
│  │  sale_items        (productos)       │   │
│  │  payments          (pagos)           │   │
│  │  inventory_moves   (movimientos)     │   │
│  │  cash_movements    (caja)            │   │
│  └──────────────────────────────────────┘   │
│                                              │
│  COLA DE SINCRONIZACIÓN:                     │
│  ┌──────────────────────────────────────┐   │
│  │  sync_queue                           │   │
│  │    id (UUID local)                    │   │
│  │    entity_type (sale, product, etc)   │   │
│  │    entity_id (UUID de la entidad)     │   │
│  │    operation (create, update)         │   │
│  │    payload (JSON completo)            │   │
│  │    status (PENDING, SYNCING, etc)     │   │
│  │    attempts (contador)                │   │
│  │    last_attempt_at                    │   │
│  │    created_at                         │   │
│  └──────────────────────────────────────┘   │
│                                              │
│  ESTADO:                                     │
│  ┌──────────────────────────────────────┐   │
│  │  app_state                           │   │
│  │    sync_cursor (último sync)         │   │
│  │    last_health_check                 │   │
│  │    current_status                    │   │
│  └──────────────────────────────────────┘   │
│                                              │
└─────────────────────────────────────────────┘
```

## Flujo Offline Detallado

### 1. Aplicación Abre (online o offline)

```
1. Detectar estado de conexión
2. Si online: health check contra API
3. Si autenticado: cargar token de caché
4. Cargar catálogo local
5. Mostrar estado: ONLINE / OFFLINE
6. Si hay cola pendiente: mostrar badge
```

### 2. Escaneo Offline

```
1. Usuario pulsa "Escanear"
2. Cámara se abre
3. Detecta código de barras
4. Busca en catálogo LOCAL (SQLite)
5. Si encontrado: mostrar producto, agregar al carrito
6. Si no encontrado: mostrar "Producto no encontrado"
7. Todo ocurre en < 2 segundos
```

### 3. Venta Offline

```
1. Productos en carrito
2. Usuario pulsa "Cobrar"
3. Selecciona método de pago
4. Sistema genera UUID para la venta
5. Guarda en SQLite:
   - sale (UUID, fecha, total, estado, usuario)
   - sale_items (producto, cantidad, precio, descuento)
   - payments (método, monto)
   - inventory_movements (producto, cantidad, tipo VENTA)
6. Actualiza stock local
7. Agrega a sync_queue con status PENDING
8. Muestra ticket
9. Inventario local ya está actualizado
```

### 4. Recuperación tras Reinicio

```
1. Usuario abre la app
2. Service Worker restaura estado
3. SQLite se carga desde OPFS
4. Datos anteriores siguen ahí
5. Cola de sync se restaura
6. Si online: iniciar sync automático
7. Si offline: continuar operando
```

### 5. Sincronización

```
1. Service Worker detecta conexión estable
2. Health check: GET /api/v1/sync/status
3. Si API responde: iniciar sync
4. Para cada item en cola (orden FIFO):
   a. Marcar como SYNCING
   b. POST /api/v1/sync/push con payload
   c. Si OK: marcar como SYNCED
   d. Si error 409 (conflicto): marcar como CONFLICT
   e. Si error de red: reintentar con backoff
   f. Marcar timestamp de intento
5. Actualizar sync_cursor
6. Notificar al usuario del resultado
```

## Estrategia de Conflictos

### Contexto
Una tienda pequeña con pocos usuarios reduces la probabilidad de conflictos, pero debemos manejarlos.

### Estrategia: Última Escritura Gana (con registro)

```
┌─────────────────────────────────────────────────┐
│            RESOLUCIÓN DE CONFLICTOS              │
├─────────────────────────────────────────────────┤
│                                                  │
│  CASO 1: Venta offline (el más común)            │
│  Local: venta creada offline                     │
│  Servidor: no tiene la venta                     │
│  Resolución: push exitoso, venta creada          │
│                                                  │
│  CASO 2: Producto editado simultáneamente        │
│  Local: cajero cambió precio offline             │
│  Servidor: admin cambió precio online            │
│  Resolución: última escritura gana               │
│  Registro: log con ambas versiones               │
│                                                  │
│  CASO 3: Stock insuficiente                      │
│  Local: venta con stock = 5                      │
│  Servidor: stock = 2 (otra venta previa)         │
│  Resolución: rechazar sync, marcar CONFLICT      │
│  Acción: notificar admin para resolución manual  │
│                                                  │
│  CASO 4: Duplicado detectado                     │
│  Local: venta UUID xyz enviada dos veces          │
│  Servidor: ya tiene venta UUID xyz                │
│  Resolución: ignorar segundo envío (idempotencia)│
│                                                  │
└─────────────────────────────────────────────────┘
```

### Reglas de Resolución

1. **Ventas**: Nunca se pierden. Si hay conflicto, se conserva la venta local.
2. **Productos**: Última escritura gana. Se registra el cambio anterior.
3. **Stock**: Nunca bajar de cero. Si hay conflicto, notificar al admin.
4. **Caja**: Si hay conflicto en caja, notificar al admin.

## Indicador de Estado

```
┌─────────────────────────────────────────────┐
│  HEADER DE LA APLICACIÓN                     │
│                                              │
│  [🟢 ONLINE]  - Todo sincronizado            │
│  [🔴 OFFLINE] - Trabajando localmente       │
│  [🔄 SYNCING] - Sincronizando datos         │
│  [⚠️ ERROR]   - Error en sync (reintentando)│
│                                              │
│  Si hay cola pendiente:                      │
│  [🔄 SYNCING] 5 ventas pendientes           │
│                                              │
└─────────────────────────────────────────────┘
```

## Health Check

No confiar solo en `navigator.onLine`. Realizar:

```
GET /api/v1/sync/status
Headers: Authorization: Bearer {token}

Response 200:
{
  "status": "ok",
  "server_time": "2025-01-15T10:30:00Z",
  "pending_sync": 0
}

Response 401:
{
  "message": "Unauthenticated"
}
→ Token expirado, solicitar re-login
```

**Frecuencia de health check:**
- Al abrir la app: inmediato
- Cada 30 segundos cuando está ONLINE
- Al detectar cambio de `navigator.onLine`
- Antes de cada sync

## Límites del Storage Local

### Capacidad Estimada

- 10,000 productos ≈ 5 MB
- 100,000 ventas (1 año) ≈ 50 MB
- Cola de sync: variable

### Gestión de Espacio

- Cuando el storage esté > 80%: notificar al admin
- Sincronizar y limpiar ventas antiguas ya sync'd
- Nunca eliminar datos pendientes de sync
