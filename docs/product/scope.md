# Alcance — PRO GATEWAY POS

## Alcance Inicial (MVP)

### Tienda
- UNA tienda
- UNA sucursal
- UNA caja lógica

### Roles
- ADMINISTRADOR
- CAJERO

### Módulos

| # | Módulo | Descripción |
|---|--------|-------------|
| 1 | Autenticación | Login, sesión, roles |
| 2 | Productos | CRUD productos, códigos de barras, categorías, marcas |
| 3 | Punto de Venta | Escaneo, búsqueda, carrito, cobro |
| 4 | Pagos | Efectivo, tarjeta, transferencia, mixto |
| 5 | Caja | Apertura, movimientos, cierre |
| 6 | Inventario | Stock, movimientos, kardex, alertas |
| 7 | Compras | Registro de compras a proveedores |
| 8 | Proveedores | CRUD proveedores |
| 9 | Usuarios | CRUD usuarios, roles, permisos |
| 10 | Reportes | Ventas, inventario, caja |
| 11 | Dashboard | Resumen del día |
| 12 | Offline | Storage local, cola de sync |
| 13 | Sincronización | Push/Pull con servidor |
| 14 | PWA | Instalable, offline, cache |

## Fuera de Alcance (inicialmente)

| Categoría | Elemento | Razón |
|-----------|----------|-------|
| Multi-tienda | Multisucursal | Complejidad innecesaria ahora |
| Multi-empresa | Multiempresa | No aplica |
| Contabilidad | Contabilidad | Hay software especializado |
| ERP | ERP completo | El POS no es un ERP |
| CRM | CRM | No aplica para abarrotera |
| Facturación | CFDI | Requiere Integración SAT |
| Crédito | Fiado | Riesgo financiero, agregar después |
| Promociones | Sistema complejo | Agregar después si se necesita |
| Bancario | Integración directa | La terminal externa maneja esto |
| Hardware | Impresora, lector, cajón | El sistema no lo requiere |
| Apps nativas | Android/iOS | PWA es suficiente |

## Decisiones Pendientes

1. **Nombre del negocio**: ¿Cómo se llama la abarrotera?
2. **Logo e iconos**: ¿Se cuenta con material gráfico?
3. **Categorías iniciales**: ¿Qué categorías usa la tienda?
4. **Productos rápidos**: ¿Cuáles son los más vendidos?
5. **Precio del producto**: ¿Quién define el precio de venta?

## Regla

Si algo no está definido en este documento, **NO asumirlo**. Detectar, explicar, proponer y preguntar.

## Crecimiento Futuro

La arquitectura debe permitir añadir posteriormente:

- Multisucursal
- Facturación CFDI
- Fiado / Crédito
- CRM básico
- Promociones
- Integración bancaria
- Reportes avanzados
- App nativa (si la PWA no es suficiente)
