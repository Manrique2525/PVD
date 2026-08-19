# AGENTS.md — PRO GATEWAY POS

## Qué es PRO GATEWAY POS

Sistema de Punto de Venta (POS) diseñado para una **pequeña abarrotera en México**.

NO es un supermercado. NO es un ERP. NO es una empresa grande.

Es un sistema **profesional, rápido, sencillo, confiable, económico de mantener** y principalmente **OFFLINE-FIRST**.

## Objetivo

Que el dueño de una pequeña abarrotera pueda:

- Registrar productos y códigos de barras
- Gestionar precios e inventario
- Escanear productos con la cámara del teléfono
- Vender y cobrar (efectivo, tarjeta, transferencia, mixto)
- Abrir y cerrar caja
- Registrar compras y proveedores
- Consultar reportes
- **Trabajar sin Internet**
- **Sincronizar cuando Internet regrese**

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Backend | PHP 8.3+, Laravel 12, REST API |
| Database | PostgreSQL |
| Auth | Laravel Sanctum |
| Frontend | Vue 3, TypeScript, Vite, Tailwind CSS |
| PWA | Service Worker, Web App Manifest |
| Offline Storage | SQLite WebAssembly + OPFS (o IndexedDB) |
| State | Pinia (cuando sea necesario) |

## Arquitectura

**MONOLITO MODULAR + REST API + VUE PWA + OFFLINE-FIRST**

No microservicios. No Kubernetes. No Kafka. No RabbitMQ.

La solución debe ser mantenible por un equipo pequeño.

## Alcance Inicial

- UNA tienda
- UNA sucursal
- UNA caja lógica
- DOS roles: ADMINISTRADOR y CAJERO

## Fuera de Alcance (inicialmente)

- Multisucursal
- Multiempresa
- Contabilidad
- ERP / CRM
- Facturación CFDI
- Fiado
- Promociones complejas
- Integración bancaria directa
- Aplicaciones nativas
- Hardware especializado

## Repositorio

**GitHub:** https://github.com/Manrique2525/PVD.git

**Rama principal:** `main`

## Convenciones

### Git

**Branch strategy:**
- `main` — rama estable, siempre funcional
- `feature/<nombre>` — funcionalidades grandes
- `fix/<nombre>` — correcciones
- `docs/<nombre>` — documentación

**Flujo:**
1. Crear rama desde `main`
2. Desarrollar y commitear
3. Push a la rama feature
4. Merge a `main` (después de revisión)

**Commits pequeños con formato Conventional Commits:**

```
feat(pos): add barcode scanner
feat(sync): add offline queue
fix(sync): prevent duplicate sales
test(pos): add offline checkout test
docs(sync): document synchronization protocol
docs(discovery): complete sprint 0 documentation
chore(repo): configure project repository
feat(auth): implement authentication
feat(products): implement product catalog
feat(pos): implement checkout
feat(scanner): implement barcode scanner
feat(offline): implement local database
feat(sync): implement synchronization engine
```

**Reglas:**
- SIEMPRE revisar `git status` antes de commit
- NUNCA commitear: .env, secrets, passwords, tokens, API keys
- NUNCA hacer force push sin autorización explícita
- Commits pequeños y descriptivos
- Un commit por cambio lógico

### Backend

- Controllers, Services, Requests, Resources, Policies, Models, Jobs
- NO God Controllers ni God Services
- Validaciones en backend SIEMPRE
- Nunca confiar en el frontend

### Frontend

- Views, Components, Composables, Stores, Services, Types, Offline, Sync, Scanner, Utils
- Mobile First
- Responsive

### Testing

- Backend: Unit, Feature, API
- Frontend: Unit, Component
- E2E: Login, Venta, Scanner, Pago, Caja, Inventario
- Offline: Venta offline, Reinicio, Sync, Retry, Duplicate prevention, Conflict

## Reglas de Negocio Importantes

### Productos
- SKU único
- Código de barras soportado: EAN-13, EAN-8, UPC-A, UPC-E, Code 128
- Producto desactivado: no se vende
- Producto sin código: búsqueda manual

### Inventario
- Stock NO se modifica arbitrariamente
- Todo cambio genera movimiento (compra, venta, devolución, merma, ajuste, entrada, salida)
- Kardex por producto

### Ventas
- Pago mixto permitido (ej: $200 efectivo + $300 tarjeta = $500 total)
- Venta cancelada: NO se elimina, se registra con motivo
- Devolución: total o parcial, nunca más de lo vendido
- Ticket digital (no depende de impresora)

### Caja
- Apertura con fondo inicial
- Cierre con efectivo esperado vs contado
- Movimientos: ventas, retiros, entradas, devoluciones

### Offline-First
- El POS DEBE vender sin Internet
- Los datos se guardan localmente
- La cola de sincronización gestiona la subida
- UUID/ULID para idempotencia
- No duplicar ventas bajo ninguna circunstancia
- Indicador de estado: ONLINE / OFFLINE / SINCRONIZANDO / ERROR
- Health check contra API (no solo navigator.onLine)

### Precios
- Precio guardado en la venta histórica
- Si el precio cambia después, la venta anterior conserva su precio

## Seguridad

- Password hashing
- Sanctum tokens
- Policies y Gates
- Validación server-side
- Rate limiting
- Protección SQL injection, XSS, CSRF
- Auditoría de acciones críticas

## Estructura del Proyecto

```
pro-gateway-pos/
├── backend/          # Laravel 12
├── frontend/         # Vue 3 + Vite
├── docs/             # Documentación
├── AGENTS.md
├── README.md
└── .gitignore
```

## Estructura Actual

```
PVD/
├── .gitignore
├── AGENTS.md
└── docs/
    ├── product/        # vision, requirements, scope, user-stories
    ├── architecture/   # overview, backend, frontend, offline-first, sync, security
    ├── database/       # schema, relationships
    ├── api/            # overview
    ├── project/        # roadmap, backlog, decisions
    ├── qa/             # test-plan
    └── decisions/      # ADR-001
```

## Comandos (cuando exista código)

```bash
# Backend
php artisan serve
php artisan migrate
php artisan test

# Frontend
npm run dev
npm run build
npm run test

# Tests
php artisan test --coverage
npm run test:coverage
```

## Reglas para Agentes

1. **ANTES** de cualquier cambio significativo:
   - Leer AGENTS.md
   - Revisar documentación relacionada
   - Revisar ADRs
   - Revisar código existente
   - Revisar tests existentes

2. **DESPUÉS** de cada cambio importante:
   - Actualizar código
   - Crear/actualizar tests
   - Actualizar documentación
   - Crear ADR si la decisión es arquitectónica

3. **NUNCA**:
   - Modificar funcionalidades críticas sin contexto
   - Confiar solo en el frontend para seguridad
   - Eliminar ventas físicamente
   - Modificar stock sin generar movimiento
   - Duplicar ventas en sync

## Definition of Done

Una tarea está terminada cuando:

- [ ] Funciona correctamente
- [ ] Cumple requisitos
- [ ] Tiene validaciones
- [ ] Tiene manejo de errores
- [ ] Tiene permisos/autorización
- [ ] Tiene tests
- [ ] Tiene documentación actualizada
- [ ] Cumple criterios de aceptación
- [ ] Funciona offline (cuando corresponde)
- [ ] Sincroniza correctamente
- [ ] No introduce regresiones

## Filosofía

**SIMPLE. RÁPIDO. CONFIABLE. OFFLINE-FIRST. FÁCIL DE MANTENER.**

La prioridad absoluta es: **QUE LA ABARROTERA PUEDA VENDER.**
