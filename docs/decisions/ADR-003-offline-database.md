# ADR-003: Storage Local — SQLite WASM + OPFS

## Estado: Aceptado (actualizado Sprint 3.2 Hardening)

## Contexto

El POS debe funcionar completamente sin Internet. Los datos (productos, ventas, inventario, cola de sync) deben persistir localmente en el navegador y sobrevivir reinicios del dispositivo.

## Problema

¿Qué tecnología usar para almacenamiento persistente en el navegador?

## Alternativas Evaluadas

### 1. LocalStorage

| Aspecto | Evaluación |
|---------|------------|
| Capacidad | 5MB límite — Insuficiente |
| API | Síncrona, bloqueante |
| SQL | No soportado |
| Transacciones | No |
| Persistencia | Sí, pero limitada |
| Rendimiento | Lento con muchos datos |

**Veredicto:** DESCARTADO. No es viable como base de datos principal.

### 2. IndexedDB

| Aspecto | Evaluación |
|---------|------------|
| Capacidad | ~50% del espacio disponible |
| API | Asíncrona, basada en eventos |
| SQL | No nativo (requiere Dexie.js) |
| Transacciones | Sí, ACID |
| Persistencia | Sí, sobrevive reinicios |
| Rendimiento | Bueno para lecturas |
| Compatibilidad | Universal (incluyendo Safari iOS) |

**Ventajas:**
- Universal: funciona en todos los navegadores
- Sin dependencias externas pesadas
- API nativa del navegador

**Desventajas:**
- API verbosa y basada en eventos
- Sin SQL: requiere abstracciones para queries complejas
- Más difícil de debuggear

### 3. SQLite WebAssembly + OPFS

| Aspecto | Evaluación |
|---------|------------|
| Capacidad | Limitada por OPFS |
| API | SQL nativo |
| SQL | Completo: JOINs, índices, triggers |
| Transacciones | ACID completas |
| Persistencia | Sí, OPFS persiste tras reinicios |
| Rendimiento | Excelente: comparable a nativa |
| Compatibilidad | Chrome 102+, Edge 102+, Firefox 111+ |
| Tamaño | ~1MB (sql-wasm.wasm) |

**Ventajas:**
- SQL completo: queries complejas, JOINs, índices
- Performance excelente para búsquedas
- Transacciones ACID nativas
- Persistencia en OPFS

**Desventajas:**
- OPFS no soportado en Safari iOS
- Archivo WASM de ~1MB
- Requiere concurrencia cuidadosa

## Análisis Comparativo

| Criterio | Peso | IndexedDB | SQLite+OPFS | Ganador |
|----------|------|-----------|-------------|---------|
| Compatibilidad | 25% | 10/10 | 7/10 | IndexedDB |
| Performance | 20% | 7/10 | 10/10 | SQLite |
| SQL/Queries | 20% | 4/10 | 10/10 | SQLite |
| Persistencia | 15% | 9/10 | 9/10 | Empate |
| Facilidad | 10% | 6/10 | 8/10 | SQLite |
| Tamaño | 5% | 10/10 | 8/10 | IndexedDB |
| Mantenimiento | 5% | 8/10 | 7/10 | IndexedDB |

**Puntuación:**
- IndexedDB: 7.35
- SQLite WASM + OPFS: **8.45**

## Decisión

**SQLite WebAssembly + OPFS** como almacenamiento principal.

**Fallback a IndexedDB** cuando OPFS no esté disponible (Safari iOS, navegadores antiguos).

**Memory** exclusivamente para testing.

### Estrategia de Persistencia

```
sql.js ejecuta SQLite en memoria (WASM)
         ↓
Después de cada transaction COMMIT:
  db.export() → Uint8Array
         ↓
File System Access API → OPFS:
  1. Escribir a db.sqlite.tmp (temporal)
  2. Escribir a db.sqlite (principal)
  3. Eliminar temporal
         ↓
Garantía: DB antigua O DB completa nueva
Nunca: DB corrupta a medias
```

### Atomicidad de Persistencia

```
TRANSACCIÓN:
  BEGIN TRANSACTION
    INSERT product
    INSERT barcode
    INSERT inventory_movement
  COMMIT
    ↓
  persist() → export + write OPFS
    ↓
  SUCCESS
```

Si persist() falla después del COMMIT:
  - La operación se considera NO CONFIRMADA
  - Se propaga error al caller

### Single-Tab Lock

```
navigator.locks API (principal)
  → Lock exclusive: 'pro-gateway-pos-lock'

Fallback: localStorage-based lock
  → Timestamp + lockKey para detección de conflictos
```

### Abstracción

```typescript
interface LocalDatabase {
  init(): Promise<void>
  getAll<T>(table: string, filters?: object): Promise<T[]>
  getById<T>(table: string, id: string): Promise<T | null>
  insert<T>(table: string, data: T): Promise<T>
  update<T>(table: string, id: string, data: Partial<T>): Promise<T>
  delete(table: string, id: string): Promise<void>
  execute(sql: string, params?: any[]): Promise<any>
  transaction<T>(fn: () => Promise<T>): Promise<T>  // Real atomicity
  close(): Promise<void>
}
```

### Schema Versioning

```
schema_version table rastrea version actual
Migraciones secuenciales: v1 → v2 → v3
Si DB version > App version → error controlado
Si DB version < App version → migraciones incrementales
Si DB version = 0 → creación inicial completa
```

## Consecuencias

### Positivas
- SQL completo para búsquedas complejas de productos
- Performance excelente para el POS
- Persistencia robusta tras reinicios
- Transacciones ACID para ventas
- Atomicidad real con persistencia post-COMMIT

### Negativas
- Safari iOS no soporta OPFS: degradación a IndexedDB
- Dependencia de un archivo WASM (~1MB)
- Necesidad de mantener dos implementaciones
- export() puede ser costoso con DBs grandes

### Riesgos
- Safari iOS: degradación puede tener menor performance
- OPFS es relativamente nuevo
- Dos pestañas pueden tener conflictos (mitigado con single-tab lock)
- Crash durante persist: posible pérdida de datos no persistidos

### Mitigaciones
- Fallback automático a IndexedDB
- Service Worker cachea el WASM
- Una sola pestaña activa (enforced por navigator.locks)
- Atomic persistence: temp file + replace
- Logs de performance para monitorear

## Referencias

- sql.js: https://github.com/sql-js/sql.js
- OPFS MDN: https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system
- Navigator Locks: https://developer.mozilla.org/en-US/docs/Web/API/Locks_API
