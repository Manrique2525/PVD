# ADR-003: Storage Local — SQLite WASM + OPFS

## Estado: Aceptado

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
- OPFS no soportado en Safari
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

### Estrategia de Fallback

```
1. Al iniciar la app, detectar capabilities del navegador
2. Si OPFS disponible: usar SQLite WASM + OPFS
3. Si OPFS no disponible: usar IndexedDB con Dexie.js
4. Misma abstracción (interface) para ambos engines
5. La lógica de negocio no cambia, solo el storage engine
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
  transaction(fn: () => Promise<void>): Promise<void>
}
```

## Consecuencias

### Positivas
- SQL completo para búsquedas complejas de productos
- Performance excelente para el POS
- Persistencia robusta tras reinicios
- Transacciones ACID para ventas

### Negativas
- Safari iOS no soporta OPFS: degradación a IndexedDB
- Dependencia de un archivo WASM (~1MB)
- Necesidad de mantener dos implementaciones

### Riesgos
- Safari iOS: degradación puede tener menor performance
- OPFS es relativamente nuevo
- Concurrencia: dos pestañas pueden tener conflictos

### Mitigaciones
- Fallback automático a IndexedDB
- Service Worker cachea el WASM
- Una sola pestaña activa (recomendado)
- Logs de performance para monitorear

## Referencias

- sql.js: https://github.com/sql-js/sql.js
- Dexie.js: https://dexie.org
- OPFS MDN: https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system
- Compatibility: https://caniuse.com/native-filesystem-api
