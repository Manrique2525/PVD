# Componentes UI — PRO GATEWAY POS

## 1. Componentes Core

### AppHeader

```
Props:
  - status: 'online' | 'offline' | 'syncing' | 'error'
  - pendingSync: number
  - user: { name, role }

Comportamiento:
  - Muestra indicador de estado (colored dot)
  - Muestra nombre del usuario
  - Muestra rol
  - Si hay sync pendiente: badge con cantidad
  - Click en estado: detalle de sync
```

### StatusBadge

```
Props:
  - status: 'online' | 'offline' | 'syncing' | 'error' | 'synced'
  - size: 'sm' | 'md'

Estados:
  online:   🟢 "En línea"    bg-green-100 text-green-800
  offline:  🟠 "Sin conexión" bg-orange-100 text-orange-800
  syncing:  🔄 "Sincronizando" bg-blue-100 text-blue-800
  error:    🔴 "Error"        bg-red-100 text-red-800
  synced:   ✅ "Sincronizado" bg-green-100 text-green-800
```

### ProductCard

```
Props:
  - product: { id, name, sale_price, stock, image_path, is_low_stock }
  - onClick: () => void

Comportamiento:
  - Muestra imagen (placeholder si no hay)
  - Nombre del producto
  - Precio en mono font
  - Stock (rojo si bajo)
  - Click: agrega al carrito
  - Touch: 44x44px target
```

### CartItem

```
Props:
  - item: { product, quantity, unit_price, total }
  - onIncrement: () => void
  - onDecrement: () => void
  - onRemove: () => void

Comportamiento:
  - Nombre del producto
  - Precio unitario x cantidad = total
  - Botones +/- para cantidad
  - Botón X para eliminar
  - Swipe to delete (mobile)
```

### SearchBar

```
Props:
  - modelValue: string
  - placeholder: string
  - autofocus: boolean

Emits:
  - update:modelValue
  - search

Comportamiento:
  - Input con icono de búsqueda
  - Debounce 300ms
  - Escape para limpiar
  - Enter para buscar inmediatamente
  - Autofocus en desktop
```

### Modal

```
Props:
  - show: boolean
  - size: 'sm' | 'md' | 'lg' | 'xl'
  - closable: boolean

Slots:
  - header
  - default
  - footer

Comportamiento:
  - Overlay oscuro
  - Click outside para cerrar (si closable)
  - Escape para cerrar (si closable)
  - Focus trap
  - Animate in/out
```

### Toast

```
Props:
  - type: 'success' | 'warning' | 'error' | 'info'
  - message: string
  - duration: number (default 5000)

Comportamiento:
  - Posición: bottom-right
  - Auto-dismiss
  - Click para cerrar
  - Stack de toasts
```

## 2. Componentes POS

### PosView

```
Layout principal del POS.

Desktop:
  [Productos | Carrito]

Mobile:
  [Productos]
  [FAB: Ver carrito]
  [Bottom sheet: Carrito]
```

### ProductGrid

```
Grid de productos para el POS.

Props:
  - products: Product[]
  - loading: boolean

Comportamiento:
  - Desktop: 3-4 columnas
  - Tablet: 2-3 columnas
  - Mobile: 2 columnas
  - Click en producto: agregar al carrito
  - Loading skeleton
```

### CartSummary

```
Resumen del carrito.

Props:
  - items: CartItem[]
  - total: number
  - discount: number

Comportamiento:
  - Lista de items
  - Subtotal, descuento, total
  - Botón COBRAR
  - Empty state
```

### PaymentModal

```
Modal de pago.

Props:
  - total: number
  - isOffline: boolean

Comportamiento:
  - Solo efectivo offline
  - Tarjeta/transferencia deshabilitadas offline
  - Campo de monto con cálculo de cambio
  - Botones de monto rápido
  - Confirmar pago
```

### ScannerModal

```
Modal de escáner.

Props:
  - show: boolean

Comportamiento:
  - Abre cámara
  - Decodificación en tiempo real
  - Muestra resultado
  - Cierra al detectar código
  - Fallback a输入 manual
```

### OfflineBanner

```
Banner cuando está offline.

Props:
  - status: 'offline' | 'syncing' | 'error'
  - pendingCount: number

Comportamiento:
  - Muestra en la parte superior
  - Color según estado
  - Conteo de pendientes
  - Click para ver detalle
```

## 3. Componentes Comunes

### Button

```
Variants: primary, secondary, danger, ghost
Sizes: sm, md, lg
States: default, loading, disabled
Icon: left, right
```

### Input

```
Types: text, number, email, password
States: default, error, disabled
Icons: left, right
Label: optional
Error message: optional
```

### Select

```
Options: { value, label }[]
States: default, error, disabled
Searchable: optional
```

### Table

```
Columns: { key, label, sortable, width }[]
Data: Record<string, any>[]
Sortable: optional
Pagination: optional
Empty state: optional
```

### Badge

```
Variants: default, success, warning, danger, info
Sizes: sm, md
```

### Spinner

```
Sizes: sm, md, lg
Color: inherits from parent
```
