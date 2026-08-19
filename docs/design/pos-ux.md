# POS UX — PRO GATEWAY POS

## 1. POS Principal

```
┌─────────────────────────────────────────────────────────────┐
│ 🟢 En línea          PRO GATEWAY POS         María 💳 Caja │
├──────────────────────────────────────┬──────────────────────┤
│                                      │                      │
│  [🔍 Buscar producto...      ] [📷]  │   CARRITO            │
│                                      │                      │
│  ┌──────────┐ ┌──────────┐ ┌──────┐ │   Coca-Cola 600ml    │
│  │ Coca-Cola│ │ Sabritas │ │ More │ │   x2    $36.00      │
│  │ $18.00   │ │ $20.00   │ │      │ │   [-] [+] [🗑]      │
│  └──────────┘ └──────────┘ └──────┘ │                      │
│  ┌──────────┐ ┌──────────┐ ┌──────┐ │   Sabritas 45g       │
│  │ Galletas │ │ Leche    │ │ Agua │ │   x1    $20.00      │
│  │ $15.00   │ │ $25.00   │ │ $12  │ │   [-] [+] [🗑]      │
│  └──────────┘ └──────────┘ └──────┘ │                      │
│                                      │──────────────────────│
│  Productos rápidos:                  │   Subtotal:  $56.00  │
│  [Coca-Cola] [Sabritas] [Pepsi]     │   Descuento:  $0.00  │
│                                      │   TOTAL:     $56.00  │
│                                      │                      │
│                                      │  [ 💵 COBRAR ]       │
│                                      │                      │
└──────────────────────────────────────┴──────────────────────┘
```

**Elementos clave:**
- Barra de búsqueda prominente (arriba)
- Botón de escáner visible
- Grid de productos (touch-friendly)
- Productos rápidos (accesos frecuentes)
- Carrito siempre visible (desktop: lado derecho)
- Botón COBRAR grande y visible
- Indicador de estado arriba-derecha

## 2. Product Search

```
┌─────────────────────────────────────────────────────────────┐
│  [🔍 Buscar por nombre, SKU o código de barras...    ] [X]  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Coca-Cola 600ml                              $18.00  [AGREGAR]│
│  SKU: 000123 | Bar: 7501234567890                           │
│                                                              │
│  Coca-Cola 2L                                $35.00  [AGREGAR]│
│  SKU: 000124 | Bar: 7501234567891                           │
│                                                              │
│  Coca-Cola Zero 600ml                       $18.00  [AGREGAR]│
│  SKU: 000125 | Bar: 7501234567892                           │
│                                                              │
│  Sin resultados para "coca lite"                             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Comportamiento:**
- Búsqueda en tiempo real (debounce 300ms)
- Muestra: nombre, precio, SKU, barcode
- Botón AGREGAR directo
- Enter agrega el primer resultado
- Escape cierra la búsqueda
- Off-line: búsqueda en SQLite local

## 3. Barcode Scanner

```
┌─────────────────────────────────────────────────────────────┐
│  📷 ESCANEAR CÓDIGO DE BARRAS                    [Cerrar X] │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                                                      │   │
│  │              [Cámara en vivo]                         │   │
│  │                                                      │   │
│  │         ┌──────────────────────────┐                 │   │
│  │         │  ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄  │                 │   │
│  │         │  █                    █  │                 │   │
│  │         │  █  ← Escanear aquí  █  │                 │   │
│  │         │  █                    █  │                 │   │
│  │         │  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  │                 │   │
│  │         └──────────────────────────┘                 │   │
│  │                                                      │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  Código detectado: 7501234567890                             │
│  ✅ Coca-Cola 600ml — $18.00                                │
│                                                              │
│  [Escribir código manualmente]                               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Comportamiento:**
- Abre cámara del dispositivo
- Decodificación en tiempo real
- Vibra al detectar código
- Muestra producto encontrado
- Agrega automáticamente al carrito
- Timeout: 30 segundos sin detectar → mostrar opción manual
- Off-line: lookup en SQLite

## 4. Cart (Carrito)

```
┌─────────────────────────────────────────────────────────────┐
│  CARRITO (2 productos)                     [Limpiar carrito]│
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Coca-Cola 600ml                                             │
│  $18.00 x 2 = $36.00                                        │
│  [-] [2] [+] [🗑]                                           │
│                                                              │
│  Sabritas 45g                                                │
│  $20.00 x 1 = $20.00                                        │
│  [-] [1] [+] [🗑]                                           │
│                                                              │
│──────────────────────────────────────────────────────────────│
│  Subtotal:                              $56.00              │
│  Descuento:                             $0.00               │
│  TOTAL:                                 $56.00              │
│                                                              │
│  [ 💵 COBRAR $56.00 ]                                       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Comportamiento:**
- +/- para cantidad
- X para eliminar
- Cálculo automático
- Descuento por línea (admin)
- Carrito persiste durante la sesión

## 5. Checkout (Modal de Pago)

```
┌─────────────────────────────────────────────────────────────┐
│  COBRAR                                    [Cerrar X]       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Total a cobrar:                              $56.00        │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  💵 Efectivo                                        │    │
│  │  [    $56.00    ]                                   │    │
│  │  Cambio: $0.00                                      │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  💳 Tarjeta (solo con Internet)                     │    │
│  │  [Deshabilitado offline]                            │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  📱 Transferencia (solo con Internet)               │    │
│  │  [Deshabilitado offline]                            │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  [ CONFIRMAR PAGO ]                                          │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Comportamiento:**
- Solo efectivo offline
- Tarjeta/transferencia deshabilitadas offline (gris, tooltip)
- Campo de monto confocus automático
- Calcular cambio en tiempo real
- Enter confirma el pago

## 6. Cash Payment

```
┌─────────────────────────────────────────────────────────────┐
│  PAGO EN EFECTIVO                           [Cerrar X]      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Total: $56.00                                               │
│                                                              │
│  Monto recibido:                                             │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  $ [  100.00  ]                                     │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  Cambio: $44.00                                              │
│                                                              │
│  Botones rápidos:                                            │
│  [$56] [$60] [$100] [$200] [Exacto]                         │
│                                                              │
│  [ CONFIRMAR PAGO DE $100.00 ]                               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Comportamiento:**
- Focus automático en campo de monto
- Cambio calculado en tiempo real
- Botones de monto rápido
- "Exacto" = monto exacto del total
- Enter confirma

## 7. Sale Completed

```
┌─────────────────────────────────────────────────────────────┐
│  ✅ VENTA COMPLETADA                                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  # Venta: abc-123                                            │
│  Fecha: 2025-01-15 10:30                                    │
│  Cajero: María                                               │
│                                                              │
│  Coca-Cola 600ml  x2              $36.00                    │
│  Sabritas 45g     x1              $20.00                    │
│                                                              │
│  Total:                              $56.00                  │
│  Pago: Efectivo                       $100.00                │
│  Cambio:                              $44.00                 │
│                                                              │
│  ─────────────────────────────────────────────────────────  │
│                                                              │
│  ⚠️ Venta offline — se sincronizará cuando haya Internet    │
│                                                              │
│  [ 🖨️ Imprimir ]  [ ✅ Nueva venta ]                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Comportamiento:**
- Resumen de la venta
- Aviso offline si aplica
- Botón imprimir (navegador)
- Botón nueva venta (vuelve al POS)

## 8. Offline State

```
┌─────────────────────────────────────────────────────────────┐
│ 🟠 Sin conexión         PRO GATEWAY POS       María 💳 Caja│
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ⚠️ Sin conexión — trabajando offline                        │
│  Las ventas se sincronizarán cuando haya Internet            │
│                                                              │
│  [Resto del POS funciona normalmente]                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Comportamiento:**
- Banner naranja/ámbar en la parte superior
- POS funciona normalmente
- Solo efectivo disponible para pagos
- Ventas se guardan localmente

## 9. Sync State

```
┌─────────────────────────────────────────────────────────────┐
│ 🔄 Sincronizando       PRO GATEWAY POS       María 💳 Caja│
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  🔄 Sincronizando... 3 de 5 ventas enviadas                 │
│  [████████░░] 60%                                            │
│                                                              │
│  [Resto del POS funciona normalmente]                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Comportamiento:**
- Barra de progreso
- Conteo de operaciones
- POS sigue funcionando durante sync

## 10. Sync Error

```
┌─────────────────────────────────────────────────────────────┐
│ 🔴 Error de sync      PRO GATEWAY POS       María 💳 Caja │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  🔴 Error al sincronizar 1 venta                             │
│  Motivo: Stock insuficiente para Coca-Cola                   │
│                                                              │
│  [Ver detalles]  [Reintentar]                                │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Comportamiento:**
- Banner rojo
- Detalle del error
- Botón reintentar
- POS sigue funcionando

## 11. Empty Cart

```
┌─────────────────────────────────────────────────────────────┐
│  CARRITO                                    [Limpiar carrito]│
├─────────────────────────────────────────────────────────────┤
│                                                              │
│           🛒                                                 │
│     Carrito vacío                                            │
│                                                              │
│  Escanea un producto o busca en la barra                      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 12. Product Not Found

```
┌─────────────────────────────────────────────────────────────┐
│  ❌ PRODUCTO NO ENCONTRADO                                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Código: 9999999999999                                       │
│                                                              │
│  No se encontró producto con ese código.                     │
│                                                              │
│  [🔍 Buscar manualmente]  [📷 Escanear de nuevo]            │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 13. Insufficient Stock

```
┌─────────────────────────────────────────────────────────────┐
│  ⚠️ STOCK INSUFICIENTE                                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Coca-Cola 600ml                                             │
│  Solicitado: 5    Disponible: 2                              │
│                                                              │
│  No hay suficiente inventario.                               │
│                                                              │
│  [Aceptar]                                                   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 14. Admin Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│ 🟢 En línea          PRO GATEWAY POS         Admin 💳 Admin│
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐       │
│  │  Ventas  │  │ Productos│  │Inventario│  │ Reportes│       │
│  │  hoy: 23 │  │  total:  │  │ bajo: 5  │  │  ver →  │       │
│  │ $1,234   │  │  234     │  │          │  │         │       │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘       │
│                                                              │
│  Últimas ventas:                                             │
│  10:30  María    $56.00   ✅ sync'd                         │
│  10:25  María    $23.00   🔄 syncing                        │
│  10:20  Carlos   $89.00   ✅ sync'd                         │
│                                                              │
│  Estado sync: 🟢 Todo sincronizado                          │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```
