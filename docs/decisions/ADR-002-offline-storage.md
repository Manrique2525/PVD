# ADR-002: Almacenamiento Offline — SQLite WASM vs IndexedDB

## Estado: Aceptado

## Contexto

El POS debe funcionar completamente sin Internet. Los datos (productos, ventas, inventario, cola de sync) deben persistir localmente en el navegador y sobrevivir reinicios del dispositivo.

Se evaluaron tres alternativas principales para el almacenamiento offline.

## Alternativas Evaluadas

### 1. LocalStorage

| Aspecto | Evaluación |
|---------|------------|
| Capacidad | 5MB límite — Insuficiente para catálogo + ventas |
| API | Síncrona, bloqueante |
| SQL | No soportado |
| Transacciones | No |
| Persistencia | Sí, pero limitada |
| Rendimiento | Lento con muchos datos |

**Veredicto:** DESCARTADO. No es viable como base de datos principal.

### 2. IndexedDB

| Aspecto | Evaluación |
|---------|------------|
| Capacidad | ~50% del espacio disponible en disco |
| API | Asíncrona, basada en eventos |
| SQL | No nativo (requiere librería como Dexie.js) |
| Transacciones | Sí, ACID |
| Persistencia | Sí, sobrevive reinicios |
| Rendimiento | Bueno para lecturas, lento para muchas operaciones |
| Compatibilidad | Chrome, Firefox, Safari, Edge — universal |
| Tamaño | Sin dependencias externas |
| Concurrencia | Maneja bien con transacciones |

**Ventajas:**
- Universal: funciona en todos los navegadores incluyendo Safari iOS
- Sin dependencias externas pesadas
- API nativa del navegador

**Desventajas:**
- API verbosa y basada en eventos
- Sin SQL: requiere abstracciones para queries complejas
- Más difícil de debuggear
- Dexie.js mejora la API pero agrega dependencia

### 3. SQLite WebAssembly + OPFS

| Aspecto | Evaluación |
|---------|------------|
| Capacidad | Limitada por OPFS (varía por navegador) |
| API | SQL nativo |
| SQL | Completo: JOINs, índices, triggers |
| Transacciones | ACID completas |
| Persistencia | Sí, OPFS persiste tras reinicios |
| Rendimiento | Excelente: comparable a base de datos nativa |
| Compatibilidad | Chrome 102+, Edge 102+, Firefox 111+ (sin OPFS en Safari) |
| Tamaño | ~1MB (sql-wasm.wasm) |
| Concurrencia | SQL nativo con bloqueo |

**Ventajas:**
- SQL completo: queries complejas, JOINs, índices
- Performance excelente para búsquedas y reportes
- Transacciones ACID nativas
- Persistencia en OPFS (reinicios del navegador)
- Fácil de usar con queries SQL familiares

**Desventajas:**
- OPFS no soportado en Safari (incluyendo iOS) — limitación significativa
- Archivo WASM de ~1MB que se descarga la primera vez
- Requiere manejo cuidadoso de concurrencia ( locks de archivo )
- Menor soporte comunitario que IndexedDB

## Análisis Comparativo

| Criterio | Peso | IndexedDB | SQLite+OPFS | Ganador |
|----------|------|-----------|-------------|---------|
| Compatibilidad navegadores | 25% | 10/10 | 7/10 | IndexedDB |
| Performance | 20% | 7/10 | 10/10 | SQLite |
| SQL/Queries | 20% | 4/10 | 10/10 | SQLite |
| Persistencia | 15% | 9/10 | 9/10 | Empate |
| Facilidad de uso | 10% | 6/10 | 8/10 | SQLite |
| Tamaño | 5% | 10/10 | 8/10 | IndexedDB |
| Mantenimiento | 5% | 8/10 | 7/10 | IndexedDB |

**Puntuación:**
- IndexedDB: 7.35
- SQLite WASM + OPFS: 8.45

## Decisión

**SQLite WebAssembly + OPFS** como almacenamiento principal.

**Fallback a IndexedDB** cuando OPFS no esté disponible (Safari iOS, navegadores antiguos).

### Estrategia de Fallback

```
1. Al iniciar la app, detectar capabilities del navegador
2. Si OPFS disponible: usar SQLite WASM + OPFS
3. Si OPFS no disponible: usar IndexedDB con Dexie.js
4. Misma abstracción (interface) para ambos engines
5. La lógica de negocio no cambia, solo el storage engine
```

### Abstracción Propuesta

```typescript
interface LocalDatabase {
  init(): Promise<void>
  getAll<T>(table: string, filters?: object): Promise<T[]>
  getById<T>(table: string, id: string): Promise<T | null>
  insert<T>(table: string, data: T): Promise<T>
  update<T>(table: string, id: string, data: Partial<T>): Promise<T>
  delete(table: string, id: string): Promise<void>
  execute(sql: string, params?: any[]): Promise<any>
  transaction(fn: () => Promise<void>): Promise<void>
}
```

## Consecuencias

### Positivas
- SQL completo para búsquedas complejas de productos
- Performance excelente para el POS ( miles de queries por día)
- Persistencia robusta tras reinicios
- Transacciones ACID para ventas (crítico)

### Negativas
- Safari iOS no soporta OPFS: degradación a IndexedDB
- Dependencia de un archivo WASM (~1MB) que se cachea
- Necesidad de mantener dos implementaciones del storage engine

### Riesgos
- Safari iOS: la degradación a IndexedDB puede tener performance menor
- OPFS es relativamente nuevo: posibles bugs en navegadores antiguos
- Concurrencia: si dos pestañas abren la app, pueden haber conflictos

### Mitigaciones
- Fallback automático a IndexedDB
- Service Worker cachea el WASM
- Una sola pestaña activa (recomendado, no obligatorio)
- Logs de performance para monitorear

## Investigación de Mercado (2025)

- sql.js (SQLite WASM): 9.8k stars en GitHub, activamente mantenido
- Dexie.js (IndexedDB wrapper): 13.8k stars, muy maduro
- OPFS: soportado por Chrome 102+ (Junio 2022), Firefox 111+ (Marzo 2023)
- Safari: sin soporte OPFS a la fecha. IndexedDB como fallback es necesario.

## Referencias

- sql.js: https://github.com/sql-js/sql.js
- Dexie.js: https://dexie.org
- OPFS MDN: https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system
- Compatibility: https://caniuse.com/native-filesystem-api

---

# ADR-003: UUID como ID Principal

## Estado: Aceptado (reconfirmado)

*Ver ADR-001.md sección original. Reconfirmado para Sprint 1.*

**Decisión:** UUID/ULID para entidades principales. Auto-increment para entidades internas de venta.

---

# ADR-004: Offline-First con Sync Engine

## Estado: Aceptado (reconfirmado)

*Ver ADR-001.md sección original. Reconfirmado para Sprint 1.*

**Decisión:** Offline-First con sync automática, cola local, health check, idempotencia.
