# ADR-004: Protocolo de Sincronización — Push/Pull con Cola Local

## Estado: Aceptado

## Contexto

El POS funciona offline y sincroniza cuando hay Internet. Las operaciones locales (ventas) deben subirse al servidor, y el catálogo del servidor debe descargarse al dispositivo.

## Problema

¿Qué protocolo de sincronización usar?

## Alternativas Evaluadas

### 1. Solo Push ( Cliente → Servidor)

| Aspecto | Evaluación |
|---------|------------|
| Complejidad | Baja |
| Catálogo offline | No actualizado |
| Conflictos | No detectados |
| Performance | Buena |

**Ventaja:** Simple.
**Desventaja:** El catálogo local queda desactualizado. No hay mecanismo de pull.

### 2. Solo Pull (Servidor → Cliente)

| Aspecto | Evaluación |
|---------|------------|
| Complejidad | Baja |
| Catálogo offline | Actualizado |
| Ventas offline | No se sincronizan |
| Conflictos | No detectados |

**Ventaja:** Catálogo siempre fresco.
**Desventaja:** Las ventas offline nunca llegan al servidor.

### 3. Bidireccional Sync

| Aspecto | Evaluación |
|---------|------------|
| Complejidad | Alta |
| Catálogo offline | Actualizado |
| Ventas offline | Sincronizadas |
| Conflictos | Detectados y resueltos |

**Ventaja:** Todo sincronizado.
**Desventaja:** Compleja de implementar y debuggear.

### 4. Push de Operaciones + Pull de Catálogo

| Aspecto | Evaluación |
|---------|------------|
| Complejidad | Media |
| Catálogo offline | Actualizado via pull |
| Ventas offline | Sincronizadas via push |
| Conflictos | Detectados en push |
| Separación | Clara: push = operaciones, pull = datos |

**Ventaja:** Separación clara de responsabilidades.
**Desventaja:** Más endpoints que solo push.

## Decisión

**Push de Operaciones + Pull de Catálogo.**

### Push (Local → Server)

- El cliente envía operaciones pendientes (ventas, ajustes)
- El servidor valida y procesa
- Idempotencia via UUID
- Conflictos detectados y notificados

### Pull (Server → Local)

- El cliente descarga cambios del catálogo
- Usa monotonic sequence como cursor
- Cambios aplicados al SQLite local
- Catálogo siempre fresco

### Por qué NO Bidireccional Sync Completo

- Complejidad innecesaria para una abarrotera
- El catálogo NO se edita offline frecuentemente
- Las ventas son el único caso crítico de offline write
- Pull simple es suficiente para mantener catálogo fresco

## Consecuencias

### Positivas
- Separación clara: push = operaciones, pull = datos
- Idempotencia garantizada para ventas
- Catálogo siempre actualizado
- Fácil de debuggear

### Negativas
- Dos protocolos separados (push y pull)
- Pull requiere cursor management
- Push requiere cola local

### Riesgos
- Cursor inválido → full resync
- Cola local crece si offline mucho tiempo
- Conflictos de stock entre dispositivos

### Mitigaciones
- Full resync como fallback
- Límites de cola (1000 operaciones)
- Un solo dispositivo POS reduce conflictos

## Referencias

- Offline-first patterns: https://offlinefirst.org
- CRDTs: https://crdt.tech
- Idempotency: https://Stripe.com/blog/idempotency
