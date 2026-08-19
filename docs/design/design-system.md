# Design System — PRO GATEWAY POS

## 1. Principio de Diseño

**Moderno. Limpio. Profesional. Rápido. Minimalista.**

No es un ERP. No es una aplicación empresarial compleja.

Es una herramienta de trabajo para una abarrotera.

**Velocidad > Estética. Funcionalidad > Decoración.**

## 2. Visual Style

### Paleta de Colores

```
Primarios:
  Blue 600:   #2563EB  (acciones principales)
  Blue 700:   #1D4ED8  (hover)
  Blue 50:    #EFF6FF  (fondos sutiles)

Neutros:
  Gray 50:    #F9FAFB  (fondo principal)
  Gray 100:   #F3F4F6  (fondos de tarjetas)
  Gray 200:   #E5E7EB  (bordes)
  Gray 500:   #6B7280  (texto secundario)
  Gray 900:   #111827  (texto principal)

Estados:
  Green 600:  #16A34A  (éxito, online, sync'd)
  Yellow 600: #CA8A04  (advertencia, pendiente)
  Red 600:    #DC2626  (error, offline, conflicto)
  Orange 600: #EA580C  (sin conexión)
```

### Tipografía

```
Font Family: Inter (system fallback: -apple-system, sans-serif)

H1: 24px / bold / gray-900
H2: 20px / semibold / gray-900
H3: 16px / semibold / gray-900
Body: 14px / regular / gray-900
Small: 12px / regular / gray-500
Mono: 14px / monospace (precios, SKU)

Prices: font-mono, bold, text-lg
SKU: font-mono, text-sm
```

### Espaciado

```
Base unit: 4px

xs: 4px
sm: 8px
md: 12px
lg: 16px
xl: 24px
2xl: 32px
3xl: 48px
```

### Bordes

```
Border radius:
  sm: 4px   (botones pequeños)
  md: 6px   (inputs, tarjetas)
  lg: 8px   (modals)
  xl: 12px  (cards grandes)

Border color:
  Default: gray-200
  Focus: blue-500
  Error: red-500
```

### Sombras

```
sm: 0 1px 2px rgba(0,0,0,0.05)     (tarjetas)
md: 0 4px 6px rgba(0,0,0,0.1)      (modals)
lg: 0 10px 15px rgba(0,0,0,0.1)    (dropdowns)
```

## 3. Componentes

### Botones

```
Primary:
  bg-blue-600 text-white
  hover:bg-blue-700
  active:bg-blue-800
  px-4 py-2 rounded-md text-sm font-semibold

Secondary:
  bg-white text-gray-900
  border border-gray-300
  hover:bg-gray-50
  px-4 py-2 rounded-md text-sm font-semibold

Danger:
  bg-red-600 text-white
  hover:bg-red-700
  px-4 py-2 rounded-md text-sm font-semibold

Ghost:
  bg-transparent text-gray-600
  hover:bg-gray-100
  px-3 py-1.5 rounded-md text-sm

Icon-only:
  p-2 rounded-md
  hover:bg-gray-100
```

### Inputs

```
Default:
  block w-full rounded-md border-0 py-1.5
  text-gray-900 ring-1 ring-inset ring-gray-300
  placeholder:text-gray-400
  focus:ring-2 focus:ring-inset focus:ring-blue-600
  sm:text-sm sm:leading-6

Error:
  ring-red-300 focus:ring-red-600

With icon:
  pl-10 (left icon)
  pr-10 (right icon)
```

### Cards

```
Default:
  bg-white rounded-lg shadow-sm
  p-6

Compact:
  bg-white rounded-lg shadow-sm
  p-4

Interactive:
  bg-white rounded-lg shadow-sm
  hover:shadow-md transition-shadow
  cursor-pointer
```

### Tables

```
Header:
  bg-gray-50
  text-left text-sm font-semibold text-gray-900

Row:
  divide-y divide-gray-200
  hover:bg-gray-50

Cell:
  py-4 px-3 text-sm
```

### Modals

```
Overlay:
  fixed inset-0 bg-gray-500 bg-opacity-75

Content:
  bg-white rounded-lg shadow-xl
  max-w-lg (sm) / max-w-2xl (md) / max-w-4xl (lg)

Header:
  px-6 py-4 border-b border-gray-200

Body:
  px-6 py-4

Footer:
  px-6 py-4 border-t border-gray-200
  flex justify-end gap-3
```

### Badges/Tags

```
Default:
  inline-flex items-center rounded-full px-2.5 py-0.5
  text-xs font-medium

Online:   bg-green-100 text-green-800
Offline:  bg-orange-100 text-orange-800
Syncing:  bg-blue-100 text-blue-800
Error:    bg-red-100 text-red-800
Pending:  bg-yellow-100 text-yellow-800
```

### Toast/Notification

```
Position: bottom-right
Duration: 5 seconds (auto-dismiss)

Success: bg-green-600 text-white
Warning: bg-yellow-600 text-white
Error:   bg-red-600 text-white
Info:    bg-blue-600 text-white
```

## 4. Iconografía

```
Usar heroicons (https://heroicons.com)

Outline icons para UI general
Solid icons para estados activos

Tamaño:
  xs: 16x16
  sm: 20x20
  md: 24x24
  lg: 32x32
```

## 5. Animaciones

```
Transiciones:
  transition-all duration-150 ease-in-out

Loading spinner:
  animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600

Fade in:
  transition-opacity duration-200

Slide up (modals):
  transition-transform duration-200
```

## 6. Accesibilidad

```
- Color contrast: WCAG AA minimum
- Focus visible: ring-2 ring-blue-600
- Keyboard navigation: todos los elementos interactivos
- Screen reader: labels en inputs, alt en imágenes
- Touch targets: mínimo 44x44px en mobile
```
