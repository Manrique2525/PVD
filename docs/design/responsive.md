# Responsive Design — PRO GATEWAY POS

## 1. Breakpoints

```
Mobile:   < 640px   (sm)
Tablet:   640-1024px (md)
Desktop:  > 1024px   (lg)
```

## 2. Prioridad

1. **Desktop POS** — pantalla completa, carrito lateral
2. **Mobile POS/Scanner** — pantalla completa, carrito como sheet
3. **Tablet** — híbrido entre desktop y mobile

## 3. Desktop POS (> 1024px)

```
┌─────────────────────────────────────────────────────────────┐
│ Header (60px)                                               │
├──────────────────────────────────────┬──────────────────────┤
│ Productos (flex-1)                   │ Carrito (380px)      │
│                                      │                      │
│ [Busqueda] [Scanner]                │ [Items]              │
│ [Grid de productos]                  │ [Totales]            │
│ [Productos rapidos]                  │ [Boton Cobrar]       │
│                                      │                      │
└──────────────────────────────────────┴──────────────────────┘
```

- Carrito siempre visible a la derecha
- Grid de productos: 3-4 columnas
- Búsqueda en la parte superior
- Sidebar colapsable en pantallas pequeñas

## 4. Tablet (640-1024px)

```
┌─────────────────────────────────────┐
│ Header (60px)                       │
├─────────────────────────────────────┤
│ [Busqueda] [Scanner]               │
├─────────────────────────────────────┤
│ Productos (grid 2-3 columnas)       │
│ [Grid de productos]                 │
├─────────────────────────────────────┤
│ Carrito (colapsable)                │
│ [Toggle: Ver carrito (2)]           │
└─────────────────────────────────────┘
```

- Carrito colapsable (toggle button)
- Grid: 2-3 columnas
- Carrito como bottom sheet al tocar "Cobrar"

## 5. Mobile (< 640px)

```
┌─────────────────────┐
│ Header (56px)       │
├─────────────────────┤
│ [🔍 Buscar] [📷]   │
├─────────────────────┤
│ Productos           │
│ (grid 2 columnas)   │
│ [Prod] [Prod]       │
│ [Prod] [Prod]       │
│                     │
│ [Ver carrito (2)]   │  ← FAB bottom-right
└─────────────────────┘
```

- Grid: 2 columnas
- Carrito: bottom sheet (滑动上来)
- FAB para ver carrito con badge de cantidad
- Botón escáner prominente
- Touch targets: mínimo 44x44px

## 6. Carrito en Mobile

```
┌─────────────────────────────────────┐
│ CARRITO (2)                    [X]  │
├─────────────────────────────────────┤
│                                     │
│ Coca-Cola 600ml                     │
│ x2  $36.00  [-][+][🗑]             │
│                                     │
│ Sabritas 45g                        │
│ x1  $20.00  [-][+][🗑]             │
│                                     │
│─────────────────────────────────────│
│ Total: $56.00                       │
│                                     │
│ [ 💵 COBRAR ]                       │
│                                     │
└─────────────────────────────────────┘
```

- Bottom sheet (desliza desde abajo)
- Overlay oscuro detrás
- Swipe down para cerrar
- Botón COBRAR fijo abajo

## 7. Modal de Pago en Mobile

```
┌─────────────────────────────────────┐
│ COBRAR                         [X]  │
├─────────────────────────────────────┤
│                                     │
│ Total: $56.00                       │
│                                     │
│ [💵 Efectivo]                       │
│ [💳 Tarjeta -]                      │
│ [📱 Transferencia -]                │
│                                     │
│ Monto: [$ 56.00]                   │
│ Cambio: $0.00                       │
│                                     │
│ [CONFIRMAR PAGO]                    │
│                                     │
└─────────────────────────────────────┘
```

- Full screen en mobile
- Teclado numérico nativo
- Botones de monto rápido en fila

## 8. Scanner en Mobile

```
┌─────────────────────────────────────┐
│ 📷 Escanear                    [X]  │
├─────────────────────────────────────┤
│                                     │
│  ┌─────────────────────────────┐   │
│  │                             │   │
│  │     [Cámara en vivo]        │   │
│  │                             │   │
│  │     ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄       │   │
│  │     █  Escanear aquí  █    │   │
│  │     ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀       │   │
│  │                             │   │
│  └─────────────────────────────┘   │
│                                     │
│  [Escribir código manualmente]      │
│                                     │
└─────────────────────────────────────┘
```

- Full screen con cámara
- Overlay con guía visual
- Botón para escribir manualmente
- Vibra al detectar

## 9. Sidebar en Desktop

```
┌──────┬──────────────────────────────────────────────────────┐
│      │ Header                                               │
│  S   ├──────────────────────────────────────────────────────┤
│  I   │ Contenido                                            │
│  D   │                                                      │
│  E   │                                                      │
│  B   │                                                      │
│  A   │                                                      │
│  R   │                                                      │
│      │                                                      │
├──────┴──────────────────────────────────────────────────────┤
```

- Sidebar fijo en desktop (240px)
- Colapsable en tablet (iconos)
- Oculto en mobile (hamburger menu)

## 10. Touch Considerations

```
Touch targets: 44x44px mínimo
Spacing between targets: 8px mínimo
Gestures:
  - Swipe down: cerrar bottom sheet
  - Tap outside: cerrar modal
  - Pull to refresh: sync manual
```

## 11. Keyboard Shortcuts (Desktop)

```
F2:     Buscar producto
F4:     Abrir escáner
F8:     Abrir checkout / cobrar
ESC:    Cerrar modal / cancelar
Enter:  Confirmar acción
+/-:    Modificar cantidad en carrito
Delete: Eliminar del carrito
```

## 12. Orientación

```
Mobile: portrait preferido
Tablet: landscape preferido para POS
Desktop: landscape (default)
```
