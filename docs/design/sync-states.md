# Offline Indicator — PRO GATEWAY POS

## 1. Estados

### ONLINE

```
🟢 En línea

Indicador: punto verde
Posición: header, derecha
Significado: conexión activa, todo sincronizado
```

### OFFLINE

```
🟠 Sin conexión

Indicador: punto naranja + texto
Posición: header + banner superior
Significado: sin Internet, operando offline
Acciones:
  - Solo efectivo para pagos
  - Ventas se guardan localmente
  - Sync pendiente
```

### SYNCING

```
🔄 Sincronizando

Indicador: punto azul pulsante + barra de progreso
Posición: header + banner
Significado: enviando/recibiendo datos
Detalles:
  - "3 de 5 ventas enviadas"
  - Barra de progreso
  - POS sigue funcionando
```

### SYNCED

```
✅ Sincronizado

Indicador: punto verde
Posición: header (temporal, vuelve a ONLINE)
Significado: sync completada exitosamente
Duración: 3 segundos antes de volver a ONLINE
```

### SYNC ERROR

```
🔴 Error de sync

Indicador: punto rojo + texto
Posición: header + banner
Significado: error en la sincronización
Detalles:
  - Motivo del error
  - Botón "Reintentar"
  - POS sigue funcionando
```

## 2. Implementación

### Detección

```
NO depender solo de navigator.onLine.

Estrategia:
1. navigator.onLine como hint inicial
2. Health check real: GET /api/v1/sync/status
3. Si health check OK → ONLINE
4. Si health check falla → OFFLINE
5. Si navigator.onLine = false → OFFLINE inmediato
6. Si navigator.onLine cambia → re-check health

Frecuencia:
- Al abrir app: inmediato
- Cada 30 segundos: health check
- Al cambio de navigator.onLine: inmediato
- Antes de cada sync push: inmediato
```

### UI Placement

```
┌─────────────────────────────────────────────────────────────┐
│ 🟢 En línea          PRO GATEWAY POS         María 💳 Caja │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ [Contenido principal]                                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Banner (cuando offline/syncing/error)

```
┌─────────────────────────────────────────────────────────────┐
│ 🟠 Sin conexión — trabajando offline                        │
│ Las ventas se sincronizarán cuando haya Internet            │
└─────────────────────────────────────────────────────────────┘
```

### Detalle (click en indicador)

```
┌─────────────────────────────────────────────────────────────┐
│  ESTADO DE SINCRONIZACIÓN                                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Estado: 🟢 En línea                                        │
│  Última sync: hace 2 minutos                                │
│                                                              │
│  Pendientes: 0 operaciones                                  │
│  Sincronizadas hoy: 47                                      │
│  Conflictos: 0                                              │
│                                                              │
│  [Cerrar]  [Sincronizar ahora]                              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 3. Animaciones

```
Online:
  Punto verde estático

Offline:
  Punto naranja estático

Syncing:
  Punto azul pulsante (animate-pulse)
  Barra de progreso animada

Error:
  Punto rojo estático
  Shake animation (sutil)

Synced:
  Check verde aparece (animate-in)
  Desaparece después de 3 segundos
```

## 4. Toast Notifications

```
Sync completada:
  Toast verde: "✅ 5 ventas sincronizadas"

Sync fallida:
  Toast rojo: "❌ Error al sincronizar — toca para ver detalles"

Conflicto detectado:
  Toast amarillo: "⚠️ Conflicto de stock detectado"

Token expirado:
  Toast rojo: "🔒 Sesión expirada — reconéctese"
```
