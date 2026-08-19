# Scanner UX — PRO GATEWAY POS

## 1. Tecnología

**Cámara del teléfono (getUserMedia API).**
NO hardware externo.

## 2. Flujos

### Flujo Principal: Scan Exitoso

```
1. Usuario toca botón 📷
2. Se solicita permiso de cámara
3. Permiso concedido → cámara se abre
4. Cámara enfoca código de barras
5. Decodificación en tiempo real
6. Código detectado → vibra dispositivo
7. Lookup en SQLite local
8. Producto encontrado → agregar al carrito
9. Mostrar: "✅ [Producto] agregado"
10. Cámara permanece abierta (para siguiente scan)
11. Usuario cierra o escanea otro código
```

### Flujo: Permission Denied

```
1. Usuario toca botón 📷
2. Se solicita permiso de cámara
3. Permiso denegado
4. Mostrar: "Permiso de cámara denegado"
5. Mostrar: "Ve a Configuración > Permisos para habilitar"
6. Mostrar botón: "Escribir código manualmente"
```

### Flujo: Camera Unavailable

```
1. Usuario toca botón 📷
2. No hay cámara disponible (desktop sin cámara)
3. Mostrar: "Cámara no disponible"
4. Mostrar: "Escribe el código de barras manualmente"
5. Mostrar input de texto
```

### Flujo: Barcode Not Found

```
1. Código escaneado: 9999999999999
2. Lookup en SQLite: sin resultados
3. Mostrar: "❌ Producto no encontrado"
4. Mostrar: "Código: 9999999999999"
5. Opciones:
   a. "Escribir otro código"
   b. "Buscar producto por nombre"
   c. "Cerrar"
```

### Flujo: Duplicate Scan

```
1. Código escaneado: 7501234567890
2. Lookup: Coca-Cola 600ml
3. Agregar al carrito: x1
4. Mostrar: "✅ Coca-Cola 600ml agregado"

5. Mismo código escaneado inmediatamente
6. Protección contra duplicado: ignorar si < 2 segundos
7. Si > 2 segundos: agregar otra unidad
8. Mostrar: "✅ Coca-Cola 600ml agregado (x2)"
```

### Flujo: Insufficient Stock

```
1. Código escaneado: Coca-Cola 600ml
2. Stock actual: 1
3. Ya hay 1 en el carrito
4. Al intentar agregar otro:
5. Mostrar: "⚠️ Stock insuficiente"
6. "Disponible: 1 | En carrito: 1"
7. No agregar al carrito
```

### Flujo: Product Desactivated

```
1. Código escaneado: 7501234567890
2. Producto existe pero is_active = 0
3. Mostrar: "❌ Producto desactivado"
4. "Coca-Cola 600ml — no disponible para venta"
5. No agregar al carrito
```

### Flujo: Scan Error

```
1. Cámara abierta
2. Error de decodificación (código borroso, parcial)
3. No mostrar nada (esperar siguiente frame)
4. Si persiste > 10 segundos:
5. Mostrar: "No se pudo leer el código"
6. Sugerir: "Intenta acercar o alejar la cámara"
7. Botón: "Escribir código manualmente"
```

## 3. Manual Entry

```
┌─────────────────────────────────────┐
│  Ingresar código manualmente        │
├─────────────────────────────────────┤
│                                     │
│  Código: [________________] [OK]    │
│                                     │
│  Sugerencias:                       │
│  - Coca-Cola 600ml (7501234567890)  │
│  - Coca-Cola 2L (7501234567891)     │
│                                     │
└─────────────────────────────────────┘
```

**Comportamiento:**
- Input con autocomplete
- Muestra sugerencias mientras se escribe
- Enter confirma
- Escape cancela

## 4. Offline Scanner

```
Flujo idéntico al online:
1. Cámara detecta código
2. Lookup en SQLite local (NO servidor)
3. Producto encontrado → agregar al carrito
4. Venta se guarda localmente
5. Cuando online: sync la venta

NO hay diferencia visible para el usuario.
La única diferencia es interna (lookup local vs API).
```

## 5. Camera Guidelines

```
Para mejor decodificación:
- Buena iluminación
- Código centrado en la guía
- Distancia: 10-30 cm
- Enfocar el código, no el fondo
- Evitar reflejos
```

## 6. Performance

```
Decodificación:
- Target: < 500ms por código
- Library: ZXing o similar
- Fallback: input manual

Cierre automático:
- Si no hay actividad en 30 segundos
- Mostrar: "¿Cerrar escáner?"
```
