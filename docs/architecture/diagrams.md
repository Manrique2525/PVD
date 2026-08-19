# Diagramas Mermaid — PRO GATEWAY POS

## 1. Offline Architecture

```mermaid
graph TB
    subgraph "DISPOSITIVO DEL USUARIO"
        subgraph "Vue 3 PWA"
            UI[Vista POS]
            SW[Service Worker]
            STORE[Pinia Store]
        end

        subgraph "Storage Local"
            SQL[(SQLite WASM + OPFS)]
            SYNC_Q[sync_queue]
            APP_STATE[app_state]
        end

        UI --> STORE
        STORE --> SQL
        SW --> SQL
        SQL --> SYNC_Q
        SQL --> APP_STATE
    end

    subgraph "SERVIDOR"
        API[Laravel 12 API]
        PG[(PostgreSQL)]
        SYNC_E[Sync Engine]
        AUTH[Sanctum Auth]

        API --> PG
        API --> SYNC_E
        API --> AUTH
    end

    SYNC_Q -->|PUSH| API
    API -->|PULL| SQL
    SW -->|Health Check| API
    AUTH -->|Token Validation| STORE
```

## 2. Initial Sync

```mermaid
sequenceDiagram
    participant U as Usuario
    participant PWA as Vue PWA
    participant API as Laravel API
    participant DB as PostgreSQL
    participant SQLite as SQLite Local

    U->>PWA: Login (email + password)
    PWA->>API: POST /api/v1/auth/login
    API-->>PWA: Sanctum token
    PWA->>PWA: Guardar token en localStorage

    PWA->>SQLite: Verificar si catálogo existe
    SQLite-->>PWA: Catálogo NO existe

    PWA->>API: GET /api/v1/sync/pull?cursor=0
    API->>DB: Obtener todos los cambios
    DB-->>API: categories, brands, units, products
    API-->>PWA: Cambios + next_cursor

    PWA->>SQLite: INSERT/UPDATE categorías
    PWA->>SQLite: INSERT/UPDATE marcas
    PWA->>SQLite: INSERT/UPDATE unidades
    PWA->>SQLite: INSERT/UPDATE productos
    PWA->>SQLite: Guardar sync_cursor

    PWA->>PWA: catalog_synced = true
    PWA-->>U: ✅ Catálogo listo para offline
```

## 3. Incremental Sync

```mermaid
sequenceDiagram
    participant SW as Service Worker
    participant API as Laravel API
    participant DB as PostgreSQL
    participant SQLite as SQLite Local
    participant UI as Vue UI

    loop Cada 5 minutos (online)
        SW->>API: GET /api/v1/sync/status
        API-->>SW: server_time, catalog_version

        SW->>SQLite: Obtener sync_cursor
        SQLite-->>SW: cursor = 1234

        SW->>API: GET /api/v1/sync/pull?cursor=1234
        API->>DB: SELECT WHERE sync_version > 1234
        DB-->>API: Cambios
        API-->>SW: changes + next_cursor

        loop Para cada cambio
            SW->>SQLite: UPDATE/INSERT entity
        end

        SW->>SQLite: Actualizar cursor = 1235
        SW->>UI: Notificar cambios
    end
```

## 4. Offline Sale Lifecycle

```mermaid
sequenceDiagram
    participant C as Cajero
    participant POS as POS View
    participant SQLite as SQLite Local
    participant SQ as sync_queue
    participant API as Laravel API
    participant DB as PostgreSQL

    Note over C,DB: Internet = OFFLINE

    C->>POS: Escanear código de barras
    POS->>SQLite: SELECT product WHERE code = ?
    SQLite-->>POS: Producto encontrado

    C->>POS: Agregar al carrito
    POS->>POS: Calcular total

    C->>POS: Presionar "Cobrar"
    POS->>SQLite: Generar UUID para venta

    POS->>SQLite: INSERT sale (sync_status = 'pending')
    POS->>SQLite: INSERT sale_items
    POS->>SQLite: INSERT payments
    POS->>SQLite: UPDATE products SET stock = stock - N
    POS->>SQLite: INSERT inventory_movements
    POS->>SQ: INSERT (entity_type='sale', status='pending')

    POS-->>C: ✅ Venta completada offline
    POS-->>C: Ticket (con aviso offline)

    Note over C,DB: Internet = ONLINE (después)

    SQ->>API: POST /api/v1/sync/push
    API->>DB: Verificar stock, crear venta
    DB-->>API: Venta creada (server_id = 1234)
    API-->>SQ: { status: 'synced', server_id: 1234 }

    SQ->>SQLite: UPDATE sync_status = 'synced'
    SQLite->>SQLite: UPDATE products SET stock = server_stock
```

## 5. Sync Retry

```mermaid
stateDiagram-v2
    [*] --> PENDING: Operación creada

    PENDING --> SYNCING: Push al servidor
    SYNCING --> SYNCED: Respuesta 200 OK
    SYNCING --> FAILED: Error de red / 500
    SYNCING --> CONFLICT: Error 409

    FAILED --> SYNCING: Reintentar (backoff)
    FAILED --> DEAD: 10 intentos fallidos

    DEAD --> PENDING: Reintentar manual (reset)

    CONFLICT --> [*]: Requiere intervención admin

    SYNCED --> [*]: Completado (conservar 7 días)

    note right of PENDING
        Estado inicial
        Esperando sync
    end note

    note right of SYNCING
        Timeout: 30 segundos
    end note

    note right of FAILED
        Backoff: 1s, 2s, 4s, 8s...
        Max: 60s
    end note

    note right of DEAD
        >10 intentos
        Requiere botón "Reintentar"
    end note
```

## 6. Conflict Resolution

```mermaid
flowchart TD
    A[Push al servidor] --> B{¿Tipo de operación?}
    B -->|Venta| C{¿Stock suficiente?}
    B -->|Producto| D{¿sync_version coincide?}
    B -->|Caja| E{¿Sesión abierta?}

    C -->|Sí| F[Procesar venta ✅]
    C -->|No| G[CONFLICT: Stock insuficiente]
    G --> H[Notificar admin]
    G --> I[Mantener venta local]

    D -->|Sí| J[Actualizar producto ✅]
    D -->|No| K[Última escritura gana ✅]
    K --> L[Aplicar cambios del servidor]

    E -->|Sí| M[Procesar movimiento ✅]
    E -->|No| N[CONFLICT: Caja cerrada]
    N --> O[Notificar admin]
    N --> P[Mantener movimiento local]

    F --> Q[Marcar SYNCED]
    J --> Q
    K --> Q
    M --> Q

    H --> R[Admin resuelve]
    O --> R
    R -->|Ajustar stock| S[Re-sincronizar]
    R -->|Cancelar venta| T[Marcar cancelada]
    R -->|Reasignar sesión| S
```

## 7. Authentication Flow

```mermaid
flowchart TD
    A[Abrir POS] --> B{¿Token en localStorage?}
    B -->|No| C[Mostrar login]
    B -->|Sí| D{¿Internet disponible?}

    D -->|Sí| E[Health check: GET /api/v1/sync/status]
    D -->|No| F{¿Token < 7 días?}

    E -->|200 OK| G[AUTHENTICATED_ONLINE ✅]
    E -->|401 Unauthorized| H[Token revocado → Cerrar sesión]
    E -->|Error de red| I{¿Token < 7 días?}

    I -->|Sí| J[AUTHENTICATED_OFFLINE ⚠️]
    I -->|No| K[SESSION_EXPIRED → Re-login]

    F -->|Sí| J
    F -->|No| K

    C --> L[Email + Password]
    L -->|Online| M[POST /api/v1/auth/login]
    M -->|200| N[Guardar token + user]
    M -->|401| O[Credenciales incorrectas]
    N --> G

    C -->|Offline| P[Mostrar: "Se requiere Internet"]

    J --> Q[Operar con restricciones]
    Q --> R[Vender ✅]
    Q --> S[Consultar ✅]
    Q --> T[Crear producto ⚠️]
    Q --> U[Config ❌]
```
