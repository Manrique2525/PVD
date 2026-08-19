# Arquitectura General — PRO GATEWAY POS

## Diagrama Conceptual

```
┌─────────────────────────────────────────────────────────────┐
│                    DISPOSITIVO DEL USUARIO                   │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │                  Vue 3 PWA (Vite)                     │  │
│  │                                                        │  │
│  │  ┌──────────┐  ┌──────────┐  ┌─────────────────────┐ │  │
│  │  │   POS    │  │ Inventario│  │    Dashboard        │ │  │
│  │  └────┬─────┘  └────┬──────┘  └─────────────────────┘ │  │
│  │       │              │                                  │  │
│  │  ┌────┴──────────────┴──────────────────────────────┐  │  │
│  │  │              Service Worker                       │  │  │
│  │  │    Cache + Offline Support + Sync Background      │  │  │
│  │  └──────────────────────┬───────────────────────────┘  │  │
│  │                         │                               │  │
│  │  ┌──────────────────────┴───────────────────────────┐  │  │
│  │  │              Storage Local                        │  │  │
│  │  │   SQLite WASM + OPFS  (o IndexedDB)              │  │  │
│  │  │                                                   │  │  │
│  │  │  ┌─────────┐ ┌─────────┐ ┌──────────────────┐   │  │  │
│  │  │  │Productos│ │  Ventas │ │ Cola Sync        │   │  │  │
│  │  │  │ Stock   │ │ Detalle │ │ (PENDING/SYNCING │   │  │  │
│  │  │  │ Precios │ │ Pagos  │ │  /SYNCED/FAILED) │   │  │  │
│  │  │  └─────────┘ └─────────┘ └──────────────────┘   │  │  │
│  │  └──────────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS (cuando online)
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    SERVIDOR                                   │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │               Nginx / Apache                           │  │
│  └────────────────────────┬───────────────────────────────┘  │
│                           │                                  │
│  ┌────────────────────────┴───────────────────────────────┐  │
│  │              Laravel 12 (PHP 8.3+)                     │  │
│  │                                                         │  │
│  │  ┌──────────┐  ┌──────────┐  ┌─────────────────────┐  │  │
│  │  │   Auth   │  │   API    │  │    Sync Engine      │  │  │
│  │  │ Sanctum  │  │  REST    │  │  Push / Pull        │  │  │
│  │  └──────────┘  └──────────┘  └─────────────────────┘  │  │
│  │                                                         │  │
│  │  ┌──────────────────────────────────────────────────┐  │  │
│  │  │   Controllers → Services → Repositories           │  │  │
│  │  │   Requests → Resources → Policies                 │  │  │
│  │  └──────────────────────────────────────────────────┘  │  │
│  └────────────────────────┬───────────────────────────────┘  │
│                           │                                  │
│  ┌────────────────────────┴───────────────────────────────┐  │
│  │              PostgreSQL                                 │  │
│  │                                                         │  │
│  │  users, products, sales, inventory_movements,          │  │
│  │  sync_operations, audit_logs, ...                      │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Flujo de Datos

### Online (flujo normal)

```
Usuario → Vue PWA → API REST → Laravel → PostgreSQL
                                          ↓
                              Inventario actualizado
                              Venta registrada
                              Audit log
```

### Offline (flujo crítico)

```
Usuario → Vue PWA → Storage Local (SQLite/IndexedDB)
                      ↓
              Venta guardada con UUID
              Inventario local actualizado
              Movimiento en cola de sync
                      ↓
              Service Worker detecta reconexión
              Health check contra API
                      ↓
              Sync Engine: push ventas pendientes
              API: recibir, validar, guardar
              PostgreSQL: venta registrada
                      ↓
              Local: marcar como SYNCED
```

## Decisiones Arquitectónicas Clave

### 1. Monolito Modular

**Decisión**: Laravel monolítico con módulos organizados.

**Razón**: Equipo pequeño, mantenimiento simple, deployment sencillo.

**Alternativas descartadas**: Microservicios (complejidad innecesaria), ModularDDD (prematuro).

### 2. REST API

**Decisión**: API REST simple con prefijo `/api/v1/`.

**Razón**: Estándar, bien soportado, fácil de consumir desde cualquier cliente.

### 3. PWA con Offline-First

**Decisión**: Vue 3 PWA con storage local persistente.

**Razón**: El usuario debe poder vender sin Internet. Es el requisito #1.

### 4. Storage Local

**Decisión**: SQLite WebAssembly + OPFS como almacenamiento principal local.

**Razón**: Permite consultas SQL complejas en el navegador, persiste tras reinicio, soporta transacciones.

**Fallback**: Si OPFS no está disponible, degradar a IndexedDB con abstracción.

### 5. Sync Engine

**Decisión**: Cola local → Push a API → Confirmación.

**Razón**: Control total sobre el flujo, idempotencia garantizada, trazabilidad.

### 6. No Hardware Especializado

**Decisión**: Cámara del teléfono como escáner, navegador como impresora.

**Razón**: Costo cero en hardware. La abarrotera ya tiene un teléfono.

## Módulos del Sistema

```
┌─────────────────────────────────────────────┐
│              PRO GATEWAY POS                 │
├─────────────────────────────────────────────┤
│                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │   AUTH   │  │ PRODUCTS │  │   POS    │  │
│  └──────────┘  └──────────┘  └──────────┘  │
│                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  CASH    │  │INVENTORY │  │ PURCHASE │  │
│  └──────────┘  └──────────┘  └──────────┘  │
│                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ SUPPLIER │  │  USERS   │  │ REPORTS  │  │
│  └──────────┘  └──────────┘  └──────────┘  │
│                                              │
│  ┌──────────┐  ┌──────────┐                 │
│  │ OFFLINE  │  │   SYNC   │                 │
│  └──────────┘  └──────────┘                 │
│                                              │
└─────────────────────────────────────────────┘
```

## Stack Resumido

| Capa | Tecnología | Justificación |
|------|-----------|---------------|
| Frontend | Vue 3 + TypeScript | Type safety, composables, mejor DX |
| Styling | Tailwind CSS | Utilidades, mobile first, rápido |
| Build | Vite | Rápido, HMR, soporte moderno |
| PWA | Service Worker + Manifest | Offline, instalable |
| State | Pinia | Simple, TypeScript first |
| Backend | Laravel 12 + PHP 8.3+ | Ecosistema maduro, rápido, seguro |
| API | REST + Sanctum | Estándar, autenticación robusta |
| DB | PostgreSQL | Robusto, confiable, escalable |
| Local Storage | SQLite WASM + OPFS | SQL en navegador, persistente |
| Testing | PHPUnit + Vitest | Backend y frontend |
| CI/CD | GitHub Actions | Automatización simple |
