# Plan de Testing — PRO GATEWAY POS

## Estrategia General

| Nivel | Herramienta | Cobertura |
|-------|-------------|-----------|
| Unit | PHPUnit (backend) + Vitest (frontend) | Funciones aisladas |
| Feature | PHPUnit | Endpoints API |
| API | PHPUnit | Flujos completos |
| Component | Vitest + Vue Test Utils | Componentes Vue |
| E2E | Playwright o Cypress | Flujo completo usuario |
| Offline | Custom scripts | Venta sin Internet |

---

## Backend Tests

### Unit Tests

```
tests/Unit/
├── Models/
│   ├── ProductTest.php
│   ├── SaleTest.php
│   ├── CashSessionTest.php
│   └── InventoryMovementTest.php
├── Services/
│   ├── PosServiceTest.php
│   ├── CashServiceTest.php
│   ├── InventoryServiceTest.php
│   └── SyncServiceTest.php
└── Helpers/
    └── BarcodeHelperTest.php
```

### Feature Tests

```
tests/Feature/
├── Auth/
│   ├── LoginTest.php
│   └── LogoutTest.php
├── Products/
│   ├── CreateProductTest.php
│   ├── UpdateProductTest.php
│   ├── DeleteProductTest.php
│   └── SearchProductTest.php
├── Sales/
│   ├── CreateSaleTest.php
│   ├── CancelSaleTest.php
│   └── ReturnSaleTest.php
├── Cash/
│   ├── OpenCashTest.php
│   ├── CloseCashTest.php
│   └── CashMovementsTest.php
├── Inventory/
│   ├── StockMovementTest.php
│   └── AdjustInventoryTest.php
├── Purchases/
│   ├── CreatePurchaseTest.php
│   └── ReceivePurchaseTest.php
└── Sync/
    ├── PushTest.php
    └── PullTest.php
```

### API Tests

```
tests/Api/
├── ProductApiTest.php
├── SaleApiTest.php
├── CashApiTest.php
├── InventoryApiTest.php
└── SyncApiTest.php
```

---

## Frontend Tests

### Component Tests

```
tests/components/
├── pos/
│   ├── CartItem.test.ts
│   ├── CartSummary.test.ts
│   ├── ProductSearch.test.ts
│   └── QuickProducts.test.ts
├── products/
│   ├── ProductForm.test.ts
│   └── ProductList.test.ts
└── common/
    ├── AppHeader.test.ts
    └── ConfirmDialog.test.ts
```

### Composable Tests

```
tests/composables/
├── useCart.test.ts
├── useOffline.test.ts
├── useSync.test.ts
└── useScanner.test.ts
```

---

## Casos de Prueba Críticos

### AUTH-001: Login exitoso
```
Given: usuario registrado con email y password
When: envía POST /api/v1/auth/login con credenciales correctas
Then: retorna token 200
And: token es válido
```

### AUTH-002: Login fallido
```
Given: usuario con password incorrecto
When: envía POST /api/v1/auth/login
Then: retorna 401
And: no genera token
```

### POS-001: Venta con efectivo
```
Given: caja abierta, producto con stock > 0
When: escanea producto, cantidad 2, paga con efectivo $100
Then: venta creada con total = precio * 2
And: cambio calculado correctamente
And: stock decrementado
And: movimiento de inventario registrado
And: movimiento de caja registrado
```

### POS-002: Venta sin stock
```
Given: producto con stock = 0
When: intenta vender
Then: muestra error "Sin stock"
And: no crea la venta
```

### OFF-001: Venta offline
```
Given: aplicación offline, catálogo sincronizado
When: escanea producto, cobra, finaliza
Then: venta guardada localmente con UUID
And: stock local actualizado
And: en cola de sync con status PENDING
```

### OFF-002: Recuperación tras reinicio
```
Given: venta offline pendiente de sync
When: cierra navegador y reabre
Then: venta sigue en cola
And: stock local correcto
And: aplicación funcional
```

### SYNC-001: Sync exitoso
```
Given: cola con ventas pendientes, Internet activo
When: sync engine ejecuta push
Then: ventas subidas al servidor
And: status cambia a SYNCED
And: inventario servidor actualizado
```

### SYNC-002: Idempotencia
```
Given: venta ya sincronizada (SYNCED)
When: se reintenta enviar (por error)
Then: servidor detecta UUID duplicado
And: no crea venta duplicada
And: retorna resultado anterior
```

### SYNC-003: Conflicto de stock
```
Given: venta offline con producto X cantidad 5
When: servidor tiene stock = 2 (otra venta)
Then: sync retorna conflicto
And: venta se marca como CONFLICT
And: admin recibe notificación
```

---

## Prueba Crítica Offline (Obligatoria)

```
1.  Abrir aplicación
2.  Sincronizar catálogo
3.  Desactivar Internet
4.  Escanear producto
5.  Agregar al carrito
6.  Cobrar en efectivo
7.  Finalizar venta
8.  Cerrar navegador
9.  Reiniciar dispositivo
10. Abrir aplicación
11. Verificar venta en cola
12. Verificar inventario local
13. Activar Internet
14. Sincronizar
15. Revisar servidor
16. Confirmar UNA sola venta
17. Confirmar inventario correcto
```

---

## Comandos de Testing

```bash
# Backend
php artisan test                    # Todos
php artisan test --unit             # Solo unit
php artisan test --feature          # Solo feature
php artisan test --coverage         # Con cobertura
php artisan test --filter=Product   # Filtrar

# Frontend
npm run test                        # Todos
npm run test:coverage               # Con cobertura
npm run test:watch                  # Watch mode
```

---

## Métricas de Cobertura

| Nivel | Objetivo |
|-------|----------|
| Unit (backend) | > 80% |
| Feature (backend) | > 70% |
| Component (frontend) | > 70% |
| E2E | Flujo principal 100% |
| Offline | Todos los escenarios críticos |

---

## Criterios de Aceptación para Release

- [ ] Todos los tests unitarios pasan
- [ ] Todos los tests feature pasan
- [ ] Cobertura backend > 70%
- [ ] Cobertura frontend > 60%
- [ ] E2E: Login, Venta, Pago, Caja — pasan
- [ ] E2E: Offline → Sync — pasa
- [ ] No hay errores de consola en frontend
- [ ] Responsive funciona en 320px - 1920px
- [ ] Performance: carga < 5s, escaneo < 2s
- [ ] Security review completado
