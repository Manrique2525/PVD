# Resolución de Conflictos — PRO GATEWAY POS

## 1. Visión General

Conflictos ocurren cuando datos se modifican en el dispositivo offline Y en el servidor simultáneamente. Para una pequeña abarrotera con un solo dispositivo POS, los conflictos son raros pero deben manejarse.

## 2. Tipos de Conflicto

### Venta Duplicada

```
Situación:
  - Venta UUID "abc-123" enviada dos veces
  - Timeout en la primera, cliente reenvía

Detección:
  - Servidor verifica: ¿ya existe sync_operation con local_id = "abc-123"?

Resolución:
  - AUTOMÁTICA: ignorar segundo envío
  - Retornar: "already processed"
  - SIN intervención humana

Resultado: La venta existe exactamente una vez en el servidor.
```

### Stock Insuficiente

```
Situación:
  - Servidor: stock = 2
  - Dispositivo offline: vende 5 (stock local parecía 7)
  - Cuando sincroniza: servidor tiene solo 2

Detección:
  - Servidor verifica: ¿stock suficiente para la venta?
  - stock_actual < quantity_requested → CONFLICT

Resolución:
  - REQUIERE INTERVENCIÓN
  - Venta local se CONSERVA (no se borra)
  - sync_status = 'conflict'
  - Admin decide:
    a. Ajustar stock en servidor
    b. Cancelar venta
    c. Dividir en dos ventas

Notificación:
  - Toast: "⚠️ Conflicto de stock — venta pendiente de resolución"
  - Badge: "1 venta con conflicto"
```

### Producto Editado Simultáneamente

```
Situación:
  - Admin edita precio de Coca-Cola online: $18 → $20
  - Cajero offline vendió a $18
  - Cuando sincroniza: servidor ya tiene $20

Detección:
  - sync_version del producto diffiere

Resolución:
  - AUTOMÁTICA: última escritura gana
  - El precio de la venta se CONSERVA ($18)
  - El precio del producto en el servidor se actualiza ($20)
  - La venta no se modifica (precio histórico)

Resultado: Venta a $18, producto ahora vale $20.
```

### Precio Modificado

```
Situación:
  - Cajero offline cambia precio de producto
  - Admin online cambia precio del mismo producto

Detección:
  - sync_version conflict

Resolución:
  - ÚLTIMA ESCRITURA GANA para el producto
  - La venta conserva su precio histórico
  - El producto toma el último precio

Resultado: Producto actualizado, ventas históricas intactas.
```

### Producto Desactivado

```
Situación:
  - Admin desactiva producto online
  - Cajero offline lo vendió antes de la desactivación

Detección:
  - is_active = 0 en servidor, venta lo incluye

Resolución:
  - AUTOMÁTICA: venta se procesa normalmente
  - El producto estaba activo cuando se vendió
  - La venta es válida

Resultado: Venta procesada, producto desactivado para futuras ventas.
```

### Barcode Cambiado

```
Situación:
  - Admin cambia barcode principal online
  - Dispositivo offline tiene barcode antiguo

Detección:
  - sync_version del barcode diffiere

Resolución:
  - ÚLTIMA VERSIÓN GANA
  - El barcode del servidor reemplaza al local
  - Si la venta usó el barcode antiguo: se conserva

Resultado: Barcode actualizado en catálogo local.
```

### Categoría Eliminada

```
Situación:
  - Admin elimina categoría online
  - Dispositivo offline tiene productos en esa categoría

Detección:
  - FK check falla al sync

Resolución:
  - REQUIERE INTERVENCIÓN
  - Los productos mantienen la categoría local
  - Admin debe reasignar categoría antes de sync

Notificación:
  - "Categoría eliminada tiene productos asociados"
```

### Caja Cerrada

```
Situación:
  - Cajero cierra caja online
  - Dispositivo offline intenta agregar venta a esa caja

Detección:
  - cash_session.status = 'closed' en servidor

Resolución:
  - REQUIERE INTERVENCIÓN
  - Venta se mantiene local
  - Admin reasigna a nueva sesión o crea nueva

Notificación:
  - "Sesión de caja cerrada — venta pendiente"
```

## 3. Matriz de Resolución

| Conflicto | Detección | Resolución | Intervención |
|-----------|-----------|------------|--------------|
| Venta duplicada | UUID idempotency | Ignorar duplicado | Ninguna |
| Stock insuficiente | Stock check | Rechazar, notificar | Admin |
| Producto editado | sync_version | Última escritura gana | Ninguna |
| Precio modificado | sync_version | Producto gana, venta conserva precio | Ninguna |
| Producto desactivado | is_active check | Venta se procesa | Ninguna |
| Barcode cambiado | sync_version | Última versión gana | Ninguna |
| Categoría eliminada | FK check | Rechazar, notificar | Admin |
| Caja cerrada | status check | Rechazar, notificar | Admin |

## 4. Niveles de Resolución

### Nivel 1: Automático (sin intervención)

- Venta duplicada → ignorar
- Producto actualizado → última versión gana
- Precio modificado → producto gana, venta conserva precio
- Barcode cambiado → usar最新 versión
- Producto desactivado → venta se procesa

### Nivel 2: Notificación (admin revisa)

- Stock insuficiente → venta preserved, notificar
- Caja cerrada → reasignar o rechazar
- Categoría eliminada → admin decide

### Nivel 3: Bloqueo (requiere intervención)

- Token revocado → cerrar sesión
- Datos corruptos → full resync
- Schema incompatible → migración forzada

## 5. UI de Conflictos

### Indicador en la App

```
┌───────────────────────────────────────────┐
│  HEADER                                   │
│                                           │
│  [🟢 ONLINE]  [⚠️ 1 conflicto]          │
│                                           │
└───────────────────────────────────────────┘
```

### Lista de Conflictos

```
┌───────────────────────────────────────────┐
│  CONFLICTOS PENDIENTES                    │
├───────────────────────────────────────────┤
│                                           │
│  ⚠️ Stock insuficiente                   │
│  Venta #abc-123                           │
│  Coca-Cola x5 (stock disponible: 2)      │
│  [Reasignar] [Cancelar venta]            │
│                                           │
│  ⚠️ Caja cerrada                         │
│  Venta #def-456                           │
│  Sesión #7 cerrada                        │
│  [Reasignar sesión]                       │
│                                           │
└───────────────────────────────────────────┘
```

## 6. Para una Pequeña Abarrotera

### Probabilidad de Conflicto

| Conflicto | Probabilidad | Razón |
|-----------|-------------|-------|
| Venta duplicada | Media | Timeouts de red comunes |
| Stock insuficiente | Baja | Un solo dispositivo POS |
| Producto editado | Baja | Catálogo cambia poco |
| Precio modificado | Baja | Pocos cambios de precio |
| Producto desactivado | Muy baja | Raro que se desactive algo |
| Barcode cambiado | Muy baja | Casi nunca cambia |
| Categoría eliminada | Muy baja | Casi nunca se elimina |
| Caja cerrada | Baja | Un cajero por turno |

### Estrategia Recomendada

1. **Un solo dispositivo POS** — reduce conflictos de stock a casi cero
2. **Sync frecuente** — cada 5 minutos reduce la ventana de conflicto
3. **Ventas siempre online si es posible** — offline es fallback
4. **Efectivo solo offline** — tarjeta requiere Internet
5. **Admin puede resolver conflictos** al inicio del turno

### Flujo Diario Típico

```
08:00 - Cajero abre POS
        → Login online
        → Initial/incremental sync
        → Catálogo actualizado

08:05 - Internet se cae
        → Cajero sigue vendiendo
        → Ventas offline

10:30 - Internet regresa
        → Sync automática
        → Ventas enviadas al servidor
        → Sin conflictos (un solo dispositivo)

11:00 - Todo sincronizado
        → Reportes disponibles
        → Inventario actualizado
```

## 7. Prevención

### Reglas que Previenen Conflictos

1. **Un solo dispositivo POS** — elimina conflicto de stock
2. **Sync cada 5 minutos** — reduce ventana de conflicto
3. **Un solo turno por cajero** — reduce edit simultáneo
4. **Efectivo offline, tarjeta online** — simplifica pagos
5. **Producto desactivado = no vende** — previene venta de inactivo

### Monitoreo

```
Dashboard del admin:
  - Conflictos hoy: 0
  - Último conflicto: hace 3 días
  - Ventas pendientes de sync: 0
  - Estado: 🟢 Todo sincronizado
```
