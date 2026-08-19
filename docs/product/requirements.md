# Requisitos — PRO GATEWAY POS

## Requisitos Funcionales

### RF-AUTH: Autenticación

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-AUTH-01 | El usuario debe poder iniciar sesión con email y password | Alta |
| RF-AUTH-02 | El sistema debe validar credenciales en backend | Alta |
| RF-AUTH-03 | El sistema debe generar tokens con Sanctum | Alta |
| RF-AUTH-04 | El token debe expirar después de inactividad configurable | Alta |
| RF-AUTH-05 | El usuario debe poder cerrar sesión | Media |
| RF-AUTH-06 | El sistema debe registrar intentos fallidos | Media |
| RF-AUTH-07 | Bloquear cuenta después de N intentos fallidos | Media |
| RF-AUTH-08 | Los tokens deben ser válidos offline (caché local) | Alta |

### RF-PROD: Productos

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-PROD-01 | Crear producto con: SKU, nombre, precio compra, precio venta | Alta |
| RF-PROD-02 | Asociar código de barras (EAN-13, EAN-8, UPC-A, UPC-E, Code 128) | Alta |
| RF-PROD-03 | Asignar categoría, marca, unidad | Alta |
| RF-PROD-04 | Establecer stock y stock mínimo | Alta |
| RF-PROD-05 | Subir imagen opcional | Baja |
| RF-PROD-06 | Activar/desactivar producto | Alta |
| RF-PROD-07 | Editar producto existente | Alta |
| RF-PROD-08 | Eliminar producto (soft delete) | Media |
| RF-PROD-09 | Búsqueda por nombre, SKU, código de barras | Alta |
| RF-PROD-10 | Filtrar por categoría | Alta |
| RF-PROD-11 | Marcar productos como "rápidos" (accesos frecuentes) | Alta |
| RF-PROD-12 | SKU debe ser único | Alta |
| RF-PROD-13 | Producto desactivado no se vende | Alta |
| RF-PROD-14 | Importar productos desde CSV/Excel | Media |
| RF-PROD-15 | Exportar productos a CSV/Excel | Media |

### RF-CAT: Categorías

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-CAT-01 | Crear categoría con nombre | Alta |
| RF-CAT-02 | Editar categoría | Alta |
| RF-CAT-03 | Desactivar categoría | Media |
| RF-CAT-04 | Listar categorías | Alta |

### RF-BRAND: Marcas

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-BRAND-01 | Crear marca con nombre | Alta |
| RF-BRAND-02 | Editar marca | Alta |
| RF-BRAND-03 | Desactivar marca | Media |
| RF-BRAND-04 | Listar marcas | Alta |

### RF-POS: Punto de Venta

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-POS-01 | Escanear código de barras con cámara | Alta |
| RF-POS-02 | Buscar producto por nombre/SKU | Alta |
| RF-POS-03 | Agregar producto al carrito | Alta |
| RF-POS-04 | Modificar cantidad (+/-) | Alta |
| RF-POS-05 | Eliminar producto del carrito | Alta |
| RF-POS-06 | Aplicar descuento por línea | Alta |
| RF-POS-07 | Calcular subtotal y total automáticamente | Alta |
| RF-POS-08 | Seleccionar método de pago | Alta |
| RF-POS-09 | Registrar pago mixto | Alta |
| RF-POS-10 | Calcular cambio (efectivo) | Alta |
| RF-POS-11 | Finalizar venta | Alta |
| RF-POS-12 | Generar ticket digital | Alta |
| RF-POS-13 | Protector contra lecturas duplicadas | Alta |
| RF-POS-14 | Funcionar 100% offline | Alta |
| RF-POS-15 | Productos rápidos accesibles | Alta |
| RF-POS-16 | Alertar si producto no encontrado | Alta |
| RF-POS-17 | Alertar si producto desactivado | Alta |

### RF-PAGO: Pagos

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-PAGO-01 | Efectivo: calcular cambio automáticamente | Alta |
| RF-PAGO-02 | Tarjeta: registrar monto (procesamiento externo) | Alta |
| RF-PAGO-03 | Transferencia: registrar monto + referencia | Alta |
| RF-PAGO-04 | Otro: registrar monto + observación | Media |
| RF-PAGO-05 | Pago mixto: combinar métodos hasta cubrir total | Alta |
| RF-PAGO-06 | No cerrar venta si pagos ≠ total | Alta |

### RF-CAJA: Caja

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-CAJA-01 | Abrir caja con fondo inicial | Alta |
| RF-CAJA-02 | Registrar ventas durante el día | Alta |
| RF-CAJA-03 | Registrar retiros | Media |
| RF-CAJA-04 | Registrar entradas | Media |
| RF-CAJA-05 | Registrar devoluciones | Media |
| RF-CAJA-06 | Cerrar caja con conteo | Alta |
| RF-CAJA-07 | Mostrar efectivo esperado vs contado | Alta |
| RF-CAJA-08 | Mostrar diferencia | Alta |
| RF-CAJA-09 | Solo una caja abierta por vez | Alta |

### RF-INV: Inventario

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-INV-01 | Stock se actualiza con cada venta | Alta |
| RF-INV-02 | Stock se actualiza con cada compra | Alta |
| RF-INV-03 | Todo cambio genera movimiento de inventario | Alta |
| RF-INV-04 | Kardex por producto (historial de movimientos) | Alta |
| RF-INV-05 | Alertas de stock bajo | Alta |
| RF-INV-06 | Alertas de producto agotado | Alta |
| RF-INV-07 | Ajustes de inventario con motivo | Media |
| RF-INV-08 | Merma con registro | Media |

### RF-COMP: Compras

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-COMP-01 | Registrar compra con proveedor | Alta |
| RF-COMP-02 | Agregar productos con cantidad y precio | Alta |
| RF-COMP-03 | Aplicar descuento por línea | Media |
| RF-COMP-04 | Calcular total | Alta |
| RF-COMP-05 | Al confirmar: crear entrada de inventario | Alta |
| RF-COMP-06 | Registrar estado: pendiente, recibida, cancelada | Media |

### RF-PROV: Proveedores

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-PROV-01 | Crear proveedor con: nombre, teléfono, email | Alta |
| RF-PROV-02 | Agregar WhatsApp, RFC, dirección, notas | Media |
| RF-PROV-03 | Editar proveedor | Alta |
| RF-PROV-04 | Desactivar proveedor | Media |
| RF-PROV-05 | Listar proveedores | Alta |

### RF-USER: Usuarios

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-USER-01 | Crear usuario con nombre, email, password | Alta |
| RF-USER-02 | Asignar rol: ADMINISTRADOR o CAJERO | Alta |
| RF-USER-03 | Editar usuario | Alta |
| RF-USER-04 | Desactivar usuario | Media |
| RF-USER-05 | Listar usuarios | Alta |
| RF-USER-06 | Password hasheado (bcrypt) | Alta |

### RF-RPT: Reportes

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-RPT-01 | Ventas del día | Alta |
| RF-RPT-02 | Ventas por rango de fechas | Alta |
| RF-RPT-03 | Número de tickets | Alta |
| RF-RPT-04 | Ticket promedio | Alta |
| RF-RPT-05 | Ventas por método de pago | Alta |
| RF-RPT-06 | Productos más vendidos | Alta |
| RF-RPT-07 | Inventario actual | Alta |
| RF-RPT-08 | Productos bajo stock | Alta |
| RF-RPT-09 | Productos agotados | Alta |

### RF-DASH: Dashboard

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-DASH-01 | Ventas del día | Alta |
| RF-DASH-02 | Número de ventas | Alta |
| RF-DASH-03 | Ticket promedio | Alta |
| RF-DASH-04 | Total por método de pago | Alta |
| RF-DASH-05 | Productos bajo stock | Media |
| RF-DASH-06 | Últimas ventas | Media |

### RF-OFF: Offline

| ID | Requisito | Prioridad |
|----|-----------|-----------|
| RF-OFF-01 | Guardar ventas localmente | Crítica |
| RF-OFF-02 | Actualizar inventario local | Crítica |
| RF-OFF-03 | Cola de sincronización | Crítica |
| RF-OFF-04 | Sincronización automática al recuperar conexión | Crítica |
| RF-OFF-05 | No duplicar ventas en sync | Crítica |
| RF-OFF-06 | Indicador de estado (ONLINE/OFFLINE/SINCRONIZANDO) | Alta |
| RF-OFF-07 | Recuperar datos tras reinicio | Crítica |
| RF-OFF-08 | Health check contra API (no solo navigator.onLine) | Alta |

---

## Requisitos No Funcionales

### RNF-01: Performance

- Escaneo de código de barras: < 2 segundos
- Búsqueda de productos offline: < 500ms
- Apertura del POS: < 3 segundos
- Carga de página inicial: < 5 segundos

### RNF-02: Disponibilidad

- Disponibilidad offline: 100%
- Disponibilidad online: dependerá del hosting

### RNF-03: Seguridad

- Password hashing con bcrypt
- Tokens con Sanctum
- Validación server-side SIEMPRE
- Rate limiting en endpoints públicos
- Protección CSRF, XSS, SQL injection

### RNF-04: Compatibilidad

- Navegadores modernos (Chrome, Firefox, Safari, Edge)
- Android (Chrome)
- iOS (Safari) — limitaciones con PWA
- Desktop (Windows, macOS, Linux)

### RNF-05: Usabilidad

- Mobile First
- Interfaz intuitiva sin entrenamiento extenso
- Acciones principales en máximo 3 taps/clicks
- Feedback visual en cada acción

### RNF-06: Mantenibilidad

- Código modular y organizado
- Documentación completa
- Tests automatizados
- Separación clara de responsabilidades

### RNF-07: Almacenamiento Local

- Persistencia tras reinicio del dispositivo
- Suficiente espacio para catálogo completo de abarrotera (~10,000 productos)
- Manejo de espacio limitado

### RNF-08: Sincronización

- Resolución de conflictos simple (última escritura gana, con registro)
- No pérdida de datos durante sync
- Reintentos automáticos con backoff exponencial
- Idempotencia en todas las operaciones
