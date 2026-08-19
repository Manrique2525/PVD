# Arquitectura Frontend — PRO GATEWAY POS

## Stack

- Vue 3 (Composition API + `<script setup>`)
- TypeScript
- Vite
- Tailwind CSS
- Pinia
- Vue Router

## Estructura de Directorios

```
frontend/
├── public/
│   ├── manifest.json
│   ├── sw.js
│   ├── icons/
│   └── favicon.ico
├── src/
│   ├── assets/
│   │   ├── css/
│   │   │   └── app.css
│   │   └── images/
│   ├── components/
│   │   ├── common/
│   │   │   ├── AppHeader.vue
│   │   │   ├── AppSidebar.vue
│   │   │   ├── AppStatus.vue
│   │   │   ├── LoadingSpinner.vue
│   │   │   ├── ConfirmDialog.vue
│   │   │   └── EmptyState.vue
│   │   ├── pos/
│   │   │   ├── PosScreen.vue
│   │   │   ├── CartItem.vue
│   │   │   ├── CartSummary.vue
│   │   │   ├── QuickProducts.vue
│   │   │   ├── ProductSearch.vue
│   │   │   ├── BarcodeScanner.vue
│   │   │   ├── PaymentModal.vue
│   │   │   └── TicketModal.vue
│   │   ├── products/
│   │   │   ├── ProductForm.vue
│   │   │   ├── ProductList.vue
│   │   │   ├── ProductCard.vue
│   │   │   └── BarcodeInput.vue
│   │   ├── inventory/
│   │   │   ├── KardexTable.vue
│   │   │   ├── StockAlert.vue
│   │   │   └── AdjustForm.vue
│   │   ├── cash/
│   │   │   ├── CashOpenForm.vue
│   │   │   ├── CashCloseForm.vue
│   │   │   └── CashMovementForm.vue
│   │   └── reports/
│   │       ├── SalesReport.vue
│   │       ├── InventoryReport.vue
│   │       └── CashReport.vue
│   ├── composables/
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   ├── useOffline.ts
│   │   ├── useSync.ts
│   │   ├── useScanner.ts
│   │   ├── useProducts.ts
│   │   └── useToast.ts
│   ├── stores/
│   │   ├── auth.ts
│   │   ├── products.ts
│   │   ├── cart.ts
│   │   ├── cash.ts
│   │   └── sync.ts
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.service.ts
│   │   ├── product.service.ts
│   │   ├── sale.service.ts
│   │   ├── cash.service.ts
│   │   ├── inventory.service.ts
│   │   ├── purchase.service.ts
│   │   ├── report.service.ts
│   │   └── sync.service.ts
│   ├── offline/
│   │   ├── database.ts
│   │   ├── migrations.ts
│   │   ├── repositories/
│   │   │   ├── product.repository.ts
│   │   │   ├── sale.repository.ts
│   │   │   ├── cash.repository.ts
│   │   │   └── sync.repository.ts
│   │   └── seed.ts
│   ├── sync/
│   │   ├── engine.ts
│   │   ├── queue.ts
│   │   ├── conflict.ts
│   │   └── health.ts
│   ├── router/
│   │   └── index.ts
│   ├── types/
│   │   ├── models.ts
│   │   ├── api.ts
│   │   └── sync.ts
│   ├── views/
│   │   ├── auth/
│   │   │   └── LoginView.vue
│   │   ├── pos/
│   │   │   └── PosView.vue
│   │   ├── products/
│   │   │   ├── ProductListView.vue
│   │   │   └── ProductFormView.vue
│   │   ├── inventory/
│   │   │   ├── InventoryView.vue
│   │   │   └── KardexView.vue
│   │   ├── cash/
│   │   │   ├── CashOpenView.vue
│   │   │   └── CashCloseView.vue
│   │   ├── purchases/
│   │   │   ├── PurchaseListView.vue
│   │   │   └── PurchaseFormView.vue
│   │   ├── suppliers/
│   │   │   ├── SupplierListView.vue
│   │   │   └── SupplierFormView.vue
│   │   ├── reports/
│   │   │   ├── ReportsView.vue
│   │   │   └── CashReportView.vue
│   │   ├── users/
│   │   │   ├── UserListView.vue
│   │   │   └── UserFormView.vue
│   │   └── DashboardView.vue
│   ├── App.vue
│   └── main.ts
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── package.json
└── .env
```

## Convenciones Vue

### Componentes

```vue
<script setup lang="ts">
// Imports
import { ref, computed, onMounted } from 'vue'
import { useCart } from '@/composables/useCart'

// Props
const props = defineProps<{
  productId: string
  name: string
}>()

// Emits
const emit = defineEmits<{
  add: [productId: string, quantity: number]
}>()

// Composables
const { items, addItem } = useCart()

// State
const quantity = ref(1)

// Computed
const canAdd = computed(() => quantity.value > 0)

// Methods
function handleAdd() {
  emit('add', props.productId, quantity.value)
  quantity.value = 1
}
</script>

<template>
  <div class="flex items-center gap-2">
    <span>{{ name }}</span>
    <input v-model="quantity" type="number" min="1" class="..." />
    <button @click="handleAdd" :disabled="!canAdd" class="...">
      Agregar
    </button>
  </div>
</template>
```

### Composables

```typescript
// useCart.ts
import { ref, computed } from 'vue'
import type { CartItem } from '@/types/models'

const items = ref<CartItem[]>([])

export function useCart() {
  function addItem(productId: string, name: string, price: number, quantity: number = 1) {
    const existing = items.value.find(i => i.productId === productId)
    if (existing) {
      existing.quantity += quantity
    } else {
      items.value.push({ productId, name, price, quantity, discount: 0 })
    }
  }

  function removeItem(productId: string) {
    items.value = items.value.filter(i => i.productId !== productId)
  }

  function updateQuantity(productId: string, quantity: number) {
    const item = items.value.find(i => i.productId === productId)
    if (item) {
      if (quantity <= 0) {
        removeItem(productId)
      } else {
        item.quantity = quantity
      }
    }
  }

  const total = computed(() =>
    items.value.reduce((sum, item) =>
      sum + (item.price * item.quantity - item.discount), 0)
  )

  const isEmpty = computed(() => items.value.length === 0)

  function clear() {
    items.value = []
  }

  return { items, addItem, removeItem, updateQuantity, total, isEmpty, clear }
}
```

### Stores (Pinia)

```typescript
// stores/auth.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from '@/types/models'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)

  function setAuth(userData: User, tokenValue: string) {
    user.value = userData
    token.value = tokenValue
    localStorage.setItem('token', tokenValue)
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
  }

  return { user, token, setAuth, logout }
})
```

## Router

```typescript
// router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/components/common/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue')
      },
      {
        path: 'pos',
        name: 'pos',
        component: () => import('@/views/pos/PosView.vue')
      },
      {
        path: 'products',
        name: 'products',
        component: () => import('@/views/products/ProductListView.vue')
      },
      {
        path: 'products/create',
        name: 'products.create',
        component: () => import('@/views/products/ProductFormView.vue')
      },
      {
        path: 'products/:id/edit',
        name: 'products.edit',
        component: () => import('@/views/products/ProductFormView.vue')
      },
      {
        path: 'inventory',
        name: 'inventory',
        component: () => import('@/views/inventory/InventoryView.vue')
      },
      {
        path: 'inventory/:id/kardex',
        name: 'inventory.kardex',
        component: () => import('@/views/inventory/KardexView.vue')
      },
      {
        path: 'cash/open',
        name: 'cash.open',
        component: () => import('@/views/cash/CashOpenView.vue')
      },
      {
        path: 'cash/close',
        name: 'cash.close',
        component: () => import('@/views/cash/CashCloseView.vue')
      },
      {
        path: 'purchases',
        name: 'purchases',
        component: () => import('@/views/purchases/PurchaseListView.vue')
      },
      {
        path: 'purchases/create',
        name: 'purchases.create',
        component: () => import('@/views/purchases/PurchaseFormView.vue')
      },
      {
        path: 'suppliers',
        name: 'suppliers',
        component: () => import('@/views/suppliers/SupplierListView.vue')
      },
      {
        path: 'reports',
        name: 'reports',
        component: () => import('@/views/reports/ReportsView.vue')
      },
      {
        path: 'users',
        name: 'users',
        component: () => import('@/views/users/UserListView.vue'),
        meta: { requiresAdmin: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.token) {
    next({ name: 'login' })
  } else if (to.meta.requiresAdmin && auth.user?.role !== 'admin') {
    next({ name: 'dashboard' })
  } else {
    next()
  }
})

export default router
```

## Estilos Tailwind

### Configuración

```javascript
// tailwind.config.js
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        }
      }
    }
  },
  plugins: []
}
```

### Enfoque Mobile First

```css
/* PosView.vue */
.pos-layout {
  @apply flex flex-col h-screen;

  @media (min-width: 768px) {
    @apply flex-row;
  }
}

.pos-cart {
  @apply h-1/3 md:h-auto md:w-1/3;
}

.pos-products {
  @apply h-2/3 md:h-auto md:w-2/3;
}
```

## Offline Storage

### database.ts

```typescript
// offline/database.ts
import initSqlJs, { Database } from 'sql.js'

let db: Database | null = null

export async function initDatabase(): Promise<Database> {
  if (db) return db

  const SQL = await initSqlJs({
    locateFile: file => `/sql-wasm.wasm`
  })

  db = new SQL.Database()

  // Crear tablas
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sku TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      price_sale REAL NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      min_stock INTEGER NOT NULL DEFAULT 5,
      category_id INTEGER,
      is_active INTEGER DEFAULT 1,
      is_quick INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS product_barcodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id)
    );

    CREATE TABLE IF NOT EXISTS sales (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      subtotal REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'completed',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      total REAL NOT NULL,
      FOREIGN KEY (sale_id) REFERENCES sales(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id TEXT NOT NULL,
      method TEXT NOT NULL,
      amount REAL NOT NULL,
      reference TEXT,
      FOREIGN KEY (sale_id) REFERENCES sales(id)
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      operation TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      attempts INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `)

  return db
}

export function getDatabase(): Database {
  if (!db) throw new Error('Database not initialized')
  return db
}
```

## Performance

### Lazy Loading

```typescript
// Cargar componentes bajo demanda
const PosView = () => import('@/views/pos/PosView.vue')
const ProductListView = () => import('@/views/products/ProductListView.vue')
```

### Búsqueda Offline

```typescript
// Búsqueda en SQLite (offline)
function searchProducts(query: string) {
  const db = getDatabase()
  const results = db.exec(`
    SELECT * FROM products
    WHERE is_active = 1
    AND (name LIKE ? OR sku LIKE ?)
    ORDER BY name
    LIMIT 20
  `, [`%${query}%`, `%${query}%`])
  return results[0]?.values || []
}
```

### Debounce en Búsqueda

```typescript
// Composable useDebounce
import { ref, watch } from 'vue'

export function useDebounce<T>(value: T, delay: number = 300) {
  const debouncedValue = ref(value)

  watch(value, (newVal) => {
    setTimeout(() => {
      debouncedValue.value = newVal
    }, delay)
  })

  return debouncedValue
}
```

## PWA

### manifest.json

```json
{
  "name": "PRO GATEWAY POS",
  "short_name": "PG POS",
  "description": "Punto de Venta para abarroteras",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#2563eb",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### Service Worker

Registrar en main.ts:

```typescript
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
  })
}
```
