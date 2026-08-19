# Decisiones Pendientes — PRO GATEWAY POS

## Decisiones Requieren Input del Usuario

### DEC-001: Nombre del Negocio
**Estado:** Pendiente
**Impacto:** Alto
**Detalle:** ¿Cómo se llama la abarrotera? Se usará en:
- Tickets
- Login
- Dashboard
- Configuración del sistema

**Opciones:**
- El usuario indica el nombre
- Usar "Mi Abarrotera" como placeholder

**Recomendación:** Preguntar al usuario

---

### DEC-002: Logo / Iconos
**Estado:** Pendiente
**Impacto:** Medio
**Detalle:** ¿Se cuenta con material gráfico (logo, iconos)?

**Opciones:**
- Usuario provee logo
- Crear iconos simples con iniciales
- Usar iconos genéricos

**Recomendación:** Usar iniciales del negocio como placeholder

---

### DEC-003: Categorías Iniciales
**Estado:** Pendiente
**Impacto:** Medio
**Detalle:** ¿Qué categorías usa la tienda?

**Categorías sugeridas:**
- Bebidas
- Botanas
- Abarrotes
- Limpieza
- Higiene
- Lácteos
- Dulces
- Enlatados
- Pan
- Carnes
- Frutas y Verduras
- Electrodomésticos

**Recomendación:** Preguntar al usuario si quiere agregar/quitar

---

### DEC-004: Productos Rápidos Iniciales
**Estado:** Pendiente
**Impacto:** Bajo
**Detalle:** ¿Cuáles son los productos más vendidos para la sección de "rápidos"?

**Sugeridos:**
- Coca-Cola 600ml
- Agua Ciel 600ml
- Sabritas original
- Pan Bimbo blanco
- Huevo Morelos
- Leche Lala
- Cerveza Corona
- Papel B厚al

**Recomendación:** Preguntar al usuario

---

### DEC-005: Impuestos
**Estado:** Pendiente
**Impacto:** Alto
**Detalle:** El IVA en México es 16%. ¿El POS debe calcular IVA?

**Opciones:**
1. IVA incluido en precio (no calcular extra) — COMÚN en abarroteras
2. IVA aparte (calcular sobre subtotal)
3. Configurable por producto

**Recomendación:** IVA incluido en precio. Las abarroteras casi siempre venden con IVA incluido. El precio que ve el cliente es el que paga.

---

### DEC-006: Impresión de Tickets
**Estado:** Pendiente
**Impacto:** Medio
**Detalle:** ¿Cómo se maneja la impresión?

**Opciones:**
1. Solo ticket digital (mostrar en pantalla) — SIMPLE
2. Ticket digital + imprimir desde navegador — MÁS FLEXIBLE
3. Soporte para impresora térmica (future) — COMPLEJO

**Recomendación:** Opción 2. Digital + imprimir desde navegador. El navegador maneja la impresión, el sistema solo genera el HTML del ticket.

---

### DEC-007: Descuentos - Límite del Cajero
**Estado:** Pendiente
**Impacto:** Medio
**Detalle:** ¿Cuánto puede descontar un cajero sin autorización?

**Opciones:**
1. Sin descuento (solo admin)
2. Hasta 10%
3. Hasta $50 pesos
4. Configurable

**Recomendación:** Configurable, default 10%. El admin puede cambiar en settings.

---

### DEC-008: Fondo Inicial Mínimo
**Estado:** Pendiente
**Impacto:** Bajo
**Detalle:** ¿El fondo inicial de caja debe tener mínimo?

**Opciones:**
1. Sin mínimo
2. Mínimo configurable
3. Sin fondo inicial (abrir en $0)

**Recomendación:** Sin mínimo. El usuario decide cuánto poner.

---

### DEC-009: Cancelación de Ventas
**Estado:** Pendiente
**Impacto:** Medio
**Detalle:** ¿Quién puede cancelar ventas?

**Opciones:**
1. Solo administrador
2. Cajero puede cancelar las suyas
3. Cajero puede cancelar con autorización

**Recomendación:** Opción 1. Solo admin puede cancelar. Evita problemas.

---

### DEC-010: Base de Datos Local - Estrategia
**Estado:** Pendiente
**Impacto:** Alto
**Detalle:** SQLite WASM + OPFS es la preferencia, pero:

**Consideraciones:**
- OPFS no soportado en Safari iOS (limitaciones)
- IndexedDB es más universal pero menos potente
- ¿Qué hacer si OPFS no está disponible?

**Recomendación:**
- Intentar SQLite WASM + OPFS primero
- Si no disponible: degradar a IndexedDB
- Misma abstracción, diferente implementación
- Detectar y loggear capabilities del navegador

---

### DEC-011: Hosting
**Estado:** Pendiente
**Impacto:** Alto
**Detalle:** ¿Dónde se desplegará el backend?

**Opciones:**
1. VPS (DigitalOcean, Linode, Vultr) — $5-10/mes
2. Shared hosting con soporte Laravel — $3-5/mes
3. Railway / Render — $5-7/mes
4. Servidor local (la abarrotera tiene un servidor) — $0

**Recomendación:** VPS básico. Reliable, barato, control total.

---

### DEC-012: Dominio
**Estado:** Pendiente
**Impacto:** Medio
**Detalle:** ¿Qué dominio se usará?

**Opciones:**
- progatewaypos.com
- progateway.mx
- Personalizado

**Recomendación:** Preguntar al usuario

---

## Decisiones Técnicas (Ya Tomadas)

| ID | Decisión | Alternativas Descartadas | Razón |
|----|----------|-------------------------|-------|
| ADR-001 | Monolito modular | Microservicios | Simpleza, mantenimiento |
| ADR-002 | REST API | GraphQL, gRPC | Estándar, simple |
| ADR-003 | PWA | App nativa | Costo, mantenimiento |
| ADR-004 | SQLite WASM | Solo IndexedDB | SQL completo, transacciones |
| ADR-005 | Vue 3 | React, Angular | TypeScript first, simple |
| ADR-006 | Laravel 12 | Node.js, Django | Ecosistema PHP maduro |
| ADR-007 | PostgreSQL | MySQL, SQLite server | Robustez, JSONB |
| ADR-008 | Tailwind CSS | Bootstrap, CSS modules | Mobile first, utilidades |
| ADR-009 | Sanctum | JWT manual, Passport | Nativo Laravel, simple |
| ADR-010 | UUID/ULID | Auto-increment | Offline-first, idempotencia |
