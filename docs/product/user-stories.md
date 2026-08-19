# Historias de Usuario — PRO GATEWAY POS

## Épica 1: Autenticación

### HU-001: Iniciar sesión
**Como** usuario del sistema,
**Quiero** iniciar sesión con mi email y password,
**Para** acceder al sistema de forma segura.

**Criterios de aceptación:**
- [ ] Campo email y password obligatorios
- [ ] Validación en backend
- [ ] Si es correcto: redirigir al dashboard
- [ ] Si es incorrecto: mostrar mensaje de error
- [ ] Token de Sanctum generado exitosamente
- [ ] Sesión persistente (recordar)

---

### HU-002: Cerrar sesión
**Como** usuario autenticado,
**Quiero** cerrar sesión,
**Para** proteger mi cuenta cuando termine de trabajar.

**Criterios de aceptación:**
- [ ] Botón de cerrar sesión visible
- [ ] Token invalidado en backend
- [ ] Datos locales conservados
- [ ] Redirigir a login

---

## Épica 2: Productos

### HU-010: Crear producto
**Como** administrador,
**Quiero** registrar un nuevo producto,
**Para** que esté disponible para venta.

**Criterios de aceptación:**
- [ ] SKU único obligatorio
- [ ] Nombre obligatorio
- [ ] Precio de compra obligatorio
- [ ] Precio de venta obligatorio
- [ ] Categoría obligatoria
- [ ] Marca opcional
- [ ] Unidad por defecto: "pieza"
- [ ] Stock inicial por defecto: 0
- [ ] Stock mínimo por defecto: 5
- [ ] Producto activo por defecto
- [ ] Guardar en backend Y local
- [ ] Si offline: guardar local con UUID, sincronizar después

---

### HU-011: Asociar código de barras
**Como** administrador,
**Quiero** asociar uno o más códigos de barras a un producto,
**Para** que pueda escanearse en el POS.

**Criterios de aceptación:**
- [ ] Soporte: EAN-13, EAN-8, UPC-A, UPC-E, Code 128
- [ ] Un código puede pertenecer a un solo producto
- [ ] Código duplicado: mostrar error
- [ ] Permitir múltiples códigos por producto
- [ ] Código principal (primero) se usa para escaneo

---

### HU-012: Editar producto
**Como** administrador,
**Quiero** modificar un producto existente,
**Para** actualizar precios, stock o información.

**Criterios de aceptación:**
- [ ] Todos los campos editables excepto SKU
- [ ] Cambio de precio: afecta ventas futuras, no históricas
- [ ] Cambio de stock: solo vía movimiento de inventario
- [ ] Cambios offline: guardar local, sincronizar después

---

### HU-013: Desactivar producto
**Como** administrador,
**Quiero** desactivar un producto,
**Para** que no aparezca para venta pero conserve su historial.

**Criterios de aceptación:**
- [ ] Producto desactivado no aparece en POS
- [ ] Si se escanea: mostrar "Producto no disponible"
- [ ] Historial de ventas conservado
- [ ] Se puede reactivar

---

### HU-014: Buscar producto
**Como** cajero o administrador,
**Quiero** buscar productos por nombre, SKU o código,
**Para** encontrar rápidamente lo que necesito.

**Criterios de aceptación:**
- [ ] Búsqueda en tiempo real (offline)
- [ ] Resultados filtrados por texto
- [ ] Mostrar: nombre, precio, stock
- [ ] Si no hay resultados: mostrar "No encontrado"

---

### HU-015: Producto rápido
**Como** cajero,
**Quiero** acceso rápido a los productos más vendidos,
**Para** agregarlos sin escanear ni buscar.

**Criterios de aceptación:**
- [ ] Sección de "Productos Rápidos" visible en POS
- [ ] Un toque agrega al carrito
- [ ] Administrador puede configurar qué productos son rápidos
- [ ] Guardado en backend y local

---

## Épica 3: Punto de Venta

### HU-020: Escanear producto
**Como** cajero,
**Quiero** escanear el código de barras con la cámara,
**Para** agregar el producto al carrito rápidamente.

**Criterios de aceptación:**
- [ ] Botón "Escanear" en POS
- [ ] Solicitar permiso de cámara
- [ ] Abrir cámara tras pulsar
- [ ] Detectar código automáticamente
- [ ] Buscar producto localmente
- [ ] Si encontrado: agregar al carrito
- [ ] Si no encontrado: mostrar opciones (buscar, crear, cancelar)
- [ ] Si desactivado: mostrar "No disponible"
- [ ] Protección contra lecturas duplicadas (debounce 2s)
- [ ] Cámara se cierra o queda lista para siguiente lectura

---

### HU-021: Agregar al carrito
**Como** cajero,
**Quiero** agregar productos al carrito,
**Para** construir la venta.

**Criterios de aceptación:**
- [ ] Producto se agrega con cantidad 1
- [ ] Si ya existe: incrementar cantidad
- [ ] Mostrar: nombre, cantidad, precio, descuento, subtotal
- [ ] Total se actualiza automáticamente
- [ ] Operación instantánea (offline)

---

### HU-022: Modificar cantidad
**Como** cajero,
**Quiero** cambiar la cantidad de un producto en el carrito,
**Para** registrar ventas de múltiples unidades.

**Criterios de aceptación:**
- [ ] Botones + y -
- [ ] Permitir cantidad manual
- [ ] Cantidad mínima: 1
- [ ] Si cantidad = 1 y presiona -: eliminar del carrito
- [ ] Total se recalcula automáticamente

---

### HU-023: Eliminar del carrito
**Como** cajero,
**Quiero** eliminar un producto del carrito,
**Para** corregir errores de escaneo.

**Criterios de aceptación:**
- [ ] Botón de eliminar visible por línea
- [ ] Confirmación opcional
- [ ] Total se recalcula

---

### HU-024: Aplicar descuento
**Como** cajero (limitado) o administrador (completo),
**Quiero** aplicar descuento a un producto o al total,
**Para** ofrecer promociones o corregir precios.

**Criterios de aceptación:**
- [ ] Descuento por línea (monto fijo o porcentaje)
- [ ] Cajero: limitado a N% configurable
- [ ] Administrador: sin límite
- [ ] Registrar: usuario, monto, motivo
- [ ] Total se recalcula

---

## Épica 4: Pagos

### HU-030: Cobrar en efectivo
**Como** cajero,
**Quiero** registrar un pago en efectivo,
**Para** completar una venta.

**Criterios de aceptación:**
- [ ] Mostrar total a pagar
- [ ] Campo "Efectivo recibido"
- [ ] Calcular cambio automáticamente
- [ ] Si recibido < total: no permitir cerrar
- [ ] Si recibido = total: cambio $0
- [ ] Si recibido > total: mostrar cambio

---

### HU-031: Cobrar con tarjeta
**Como** cajero,
**Quiero** registrar un pago con tarjeta,
**Para** aceptar este método de pago.

**Criterios de aceptación:**
- [ ] Seleccionar "Tarjeta"
- [ ] Registrar monto
- [ ] NO procesar la tarjeta (terminal externa)
- [ ] Registrar en venta

---

### HU-032: Cobrar con transferencia
**Como** cajero,
**Quiero** registrar un pago por transferencia,
**Para** aceptar transferencias bancarias.

**Criterios de aceptación:**
- [ ] Seleccionar "Transferencia"
- [ ] Campo: monto
- [ ] Campo: referencia (opcional)
- [ ] Campo: banco (opcional)
- [ ] Registrar en venta

---

### HU-033: Pago mixto
**Como** cajero,
**Quiero** combinar métodos de pago,
**Para** cuando el cliente paga con efectivo y tarjeta, por ejemplo.

**Criterios de aceptación:**
- [ ] Permitir múltiples métodos de pago
- [ ] Suma de pagos = total
- [ ] No cerrar venta si suman ≠ total
- [ ] Mostrar desglose

---

### HU-034: Finalizar venta
**Como** cajero,
**Quiero** finalizar la venta y generar el ticket,
**Para** entregar comprobante al cliente.

**Criterios de aceptación:**
- [ ] Venta guardada (local y/o remoto)
- [ ] Inventario actualizado
- [ ] Ticket generado con: negocio, fecha, hora, folio, productos, total, pago, cambio
- [ ] Ticket: visualizar, imprimir, compartir
- [ ] Carrito limpio para siguiente venta
- [ ] Offline: venta en cola de sync

---

## Épica 5: Caja

### HU-040: Abrir caja
**Como** cajero o administrador,
**Quiero** abrir la caja con un fondo inicial,
**Para** comenzar a operar.

**Criterios de aceptación:**
- [ ] Solo una caja abierta por vez
- [ ] Registrar: usuario, fecha, hora, fondo inicial
- [ ] Validar fondo inicial >= 0
- [ ] Guardar en backend y local

---

### HU-041: Cerrar caja
**Como** cajero o administrador,
**Quiero** cerrar la caja al terminar el día,
**Para** conciliar efectivo y movimientos.

**Criterios de aceptación:**
- [ ] Mostrar resumen: ventas, efectivo, tarjeta, transferencia
- [ ] Mostrar: retiros, entradas, devoluciones
- [ ] Calcular: efectivo esperado
- [ ] Campo: efectivo contado
- [ ] Mostrar: diferencia
- [ ] Registrar cierre
- [ ] Caja queda cerrada

---

### HU-042: Retiro de caja
**Como** administrador,
**Quiero** registrar un retiro de efectivo,
**Para** sacar dinero de la caja con registro.

**Criterios de aceptación:**
- [ ] Monto del retiro
- [ ] Motivo
- [ ] Autorización (admin)
- [ ] Actualizar movimientos de caja

---

## Épica 6: Inventario

### HU-050: Ver kardex
**Como** administrador,
**Quiero** ver el historial de movimientos de un producto,
**Para** entender cómo ha cambiado el stock.

**Criterios de aceptación:**
- [ ] Listar movimientos: fecha, tipo, cantidad, motivo, referencia
- [ ] Stock resultante en cada movimiento
- [ ] Filtrar por fecha

---

### HU-051: Ajuste de inventario
**Como** administrador,
**Quiero** ajustar el stock de un producto,
**Para** corregir diferencias físicas.

**Criterios de aceptación:**
- [ ] Nuevo stock
- [ ] Motivo obligatorio
- [ ] Registrar movimiento tipo AJUSTE
- [ ] Actualizar stock

---

### HU-052: Alertas de stock
**Como** administrador,
**Quiero** ver alertas de bajo stock y agotados,
**Para** saber cuándo reabastecer.

**Criterios de aceptación:**
- [ ] Alerta si stock < stock_mínimo
- [ ] Alerta si stock = 0
- [ ] Visible en dashboard e inventario

---

## Épica 7: Compras

### HU-060: Registrar compra
**Como** administrador,
**Quiero** registrar una compra a proveedor,
**Para** actualizar inventario con la mercancía recibida.

**Criterios de aceptación:**
- [ ] Seleccionar proveedor
- [ ] Agregar productos con cantidad y precio compra
- [ ] Descuento por línea (opcional)
- [ ] Total calculado
- [ ] Al confirmar: crear entrada de inventario
- [ ] Registrar movimiento de inventario tipo COMPRA

---

## Épica 8: Reportes

### HU-070: Ver reporte de ventas
**Como** administrador,
**Quiero** consultar ventas por día o rango de fechas,
**Para** saber cuánto se ha vendido.

**Criterios de aceptación:**
- [ ] Filtro por fecha
- [ ] Total de ventas
- [ ] Número de tickets
- [ ] Ticket promedio
- [ ] Desglose por método de pago
- [ ] Exportar a CSV

---

### HU-071: Ver productos más vendidos
**Como** administrador,
**Quiero** ver qué productos se más se venden,
**Para** tomar decisiones de compra.

**Criterios de aceptación:**
- [ ] Top N productos por cantidad vendida
- [ ] Filtrar por rango de fechas
- [ ] Mostrar: producto, cantidad, monto total

---

## Épica 9: Offline / Sync

### HU-080: Trabajar sin Internet
**Como** cajero,
**Quiero** vender sin conexión a Internet,
**Para** no perder ventas cuando se va el Internet.

**Criterios de aceptación:**
- [ ] Indicador visible: ONLINE / OFFLINE / SINCRONIZANDO
- [ ] Escaneo funciona offline
- [ ] Búsqueda funciona offline
- [ ] Venta se guarda local
- [ ] Inventario local se actualiza
- [ ] Cola de sync recibe la venta

---

### HU-081: Sincronizar automáticamente
**Como** sistema,
**Quiero** sincronizar ventas pendientes cuando regresa Internet,
**Para** que los datos estén en el servidor.

**Criterios de aceptación:**
- [ ] Detección automática de conexión (health check)
- [ ] Sync automático de cola pendiente
- [ ] Indicador: SINCRONIZANDO
- [ ] No duplicar ventas (idempotencia con UUID)
- [ ] Reintentos con backoff exponencial
- [ ] Log de resultados

---

### HU-082: Recuperar datos tras reinicio
**Como** cajero,
**Quiero** que mis datos locales persistan tras reiniciar,
**Para** no perder ventas pendientes.

**Criterios de aceptación:**
- [ ] Datos locales se conservan tras cierre de navegador
- [ ] Datos locales se conservan tras reinicio de dispositivo
- [ ] Al abrir la app: recuperar estado
- [ ] Cola de sync se restaura

---

## Épica 10: Usuarios

### HU-090: Crear usuario
**Como** administrador,
**Quiero** crear un nuevo usuario con rol,
**Para** que pueda acceder al sistema.

**Criterios de aceptación:**
- [ ] Nombre obligatorio
- [ ] Email único
- [ ] Password obligatorio (mínimo 8 caracteres)
- [ ] Rol: ADMINISTRADOR o CAJERO
- [ ] Password hasheado con bcrypt
- [ ] Email único validado en backend

---

### HU-091: Gestionar usuarios
**Como** administrador,
**Quiero** listar, editar y desactivar usuarios,
**Para** mantener el acceso controlado.

**Criterios de aceptación:**
- [ ] Listar usuarios con rol y estado
- [ ] Editar nombre, email, rol
- [ ] Desactivar (no eliminar)
- [ ] No desactivar a sí mismo
