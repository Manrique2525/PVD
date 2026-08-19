import { chromium, type Browser, type Page } from 'playwright'
import { createServer, type ViteDevServer } from 'vite'
import { readFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import http from 'node:http'

const RESULTS: Record<string, string> = {}
const TIMINGS: Record<string, number> = {}

function log(msg: string) {
  console.log(`  ${msg}`)
}

function pass(test: string, detail?: string) {
  RESULTS[test] = 'PASS'
  log(`✅ ${test}${detail ? ` — ${detail}` : ''}`)
}

function fail(test: string, reason: string) {
  RESULTS[test] = `FAIL: ${reason}`
  log(`❌ ${test} — ${reason}`)
}

async function measure<T>(name: string, fn: () => Promise<T>): Promise<T> {
  const start = performance.now()
  const result = await fn()
  TIMINGS[name] = performance.now() - start
  return result
}

async function waitForStablePage(page: Page, maxWait = 15000): Promise<void> {
  const start = Date.now()
  let lastUrl = ''
  while (Date.now() - start < maxWait) {
    await page.waitForTimeout(1000)
    const currentUrl = page.url()
    if (currentUrl === lastUrl) return
    lastUrl = currentUrl
  }
}

async function main() {
  console.log('\n=== SPRINT 3.2 — REAL BROWSER VALIDATION ===\n')

  // 0. Start a tiny WASM file server
  const WASM_PATH = join(resolve('/Users/josemanrique/Desktop/PVD Abarroteras/frontend/public'), 'wasm', 'sql-wasm.wasm')
  const WASM_PORT = 5198
  const wasmServer = http.createServer((req, res) => {
    if (req.url === '/sql-wasm.wasm' && existsSync(WASM_PATH)) {
      res.setHeader('Content-Type', 'application/wasm')
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.end(readFileSync(WASM_PATH))
    } else {
      res.writeHead(404)
      res.end()
    }
  })
  await new Promise<void>(resolve => wasmServer.listen(WASM_PORT, resolve))
  log(`WASM server on http://localhost:${WASM_PORT}`)

  // 1. Start Vite dev server — proxy /wasm/ to standalone WASM server
  let vite: ViteDevServer
  try {
    vite = await measure('vite_start', async () => {
      const server = await createServer({
        root: '/Users/josemanrique/Desktop/PVD Abarroteras/frontend',
        server: {
          port: 5199,
          strictPort: true,
          fs: { allow: ['.'] },
          proxy: {
            '/wasm/sql-wasm.wasm': {
              target: `http://localhost:${WASM_PORT}`,
              rewrite: () => '/sql-wasm.wasm',
            },
          },
        },
        publicDir: 'public',
      })
      await server.listen()
      return server
    })
    log(`Vite dev server on http://localhost:5199 (${TIMINGS.vite_start.toFixed(0)}ms)`)
  } catch (e) {
    console.error('Failed to start Vite:', e)
    process.exit(1)
  }

  // 2. Launch Chrome
  let browser: Browser
  try {
    browser = await chromium.launch({
      channel: 'chrome',
      headless: true,
      args: [
        '--enable-features=FileSystemAccessOriginPrivateFileSystem',
        '--disable-web-security',
        '--allow-file-access-from-files',
      ],
    })
    log('Chrome launched')
  } catch (e) {
    console.error('Failed to launch Chrome:', e)
    await vite.close()
    process.exit(1)
  }

  const context = await browser.newContext()
  let page: Page

  try {
    // ============================================================
    // TEST 1: OPFS Engine Detection
    // ============================================================
    console.log('\n--- Test 1: OPFS Engine Detection ---')

    // Intercept WASM at context level — survives Vite's dep-reload page refresh
    await context.route('**/*sql-wasm*', async route => {
      const response = await fetch(`http://localhost:${WASM_PORT}/sql-wasm.wasm`)
      const buffer = await response.arrayBuffer()
      await route.fulfill({
        status: 200,
        headers: { 'Content-Type': 'application/wasm' },
        body: Buffer.from(buffer),
      })
    })

    page = await context.newPage()
    await page.goto('http://localhost:5199')
    await waitForStablePage(page)

    const engineInfo = await measure('detect_engine', async () => {
      return await page!.evaluate(async () => {
        const { detectStorageEngine } = await import('/src/offline/detector.ts')
        const engine = await detectStorageEngine()
        const opfsAvailable = !!navigator.storage?.getDirectory
        const indexedDBAvailable = typeof indexedDB !== 'undefined'
        return { engine, opfsAvailable, indexedDBAvailable }
      })
    })

    if (engineInfo.engine === 'opfs') {
      pass('engine_detection', `engine=${engineInfo.engine}, OPFS=${engineInfo.opfsAvailable}, IDB=${engineInfo.indexedDBAvailable}`)
    } else {
      fail('engine_detection', `Expected opfs, got ${engineInfo.engine}`)
    }

    // ============================================================
    // TEST 2: Database Initialization + WASM Load
    // ============================================================
    console.log('\n--- Test 2: Database Initialization ---')

    const initResult = await measure('db_init', async () => {
      return await page!.evaluate(async () => {
        try {
          const { createDatabase } = await import('/src/offline/database.ts')
          const db = await createDatabase()
          await db.init()

          const tables = await db.getAll('schema_version')
          const version = tables.length > 0 ? (tables[0] as Record<string, unknown>).version : 0

          ;(window as Record<string, unknown>).__testDb = db
          ;(window as Record<string, unknown>).__testDbVersion = version

          return { initialized: true, version: version as number, error: null }
        } catch (e: unknown) {
          const err = e as Error
          return { initialized: false, version: 0, error: err.message }
        }
      })
    })

    if (initResult.initialized && initResult.version === 1) {
      pass('db_init', `schema_version=${initResult.version}`)
    } else {
      fail('db_init', `version=${initResult.version}, error=${initResult.error}`)
    }

    // ============================================================
    // TEST 3: Insert + Persist
    // ============================================================
    console.log('\n--- Test 3: Insert + Persist ---')
    const insertResult = await measure('insert_persist', async () => {
      return await page!.evaluate(async () => {
        const db = (window as Record<string, unknown>).__testDb as {
          insert: (table: string, data: Record<string, unknown>) => Promise<Record<string, unknown>>
          getAll: (table: string, filters?: Record<string, unknown>) => Promise<Record<string, unknown>[]>
        }

        await db.insert('products', {
          id: 'e2e-persistence-test',
          sku: 'E2E-000001',
          name: 'E2E Persistence Test',
          sale_price: 99.99,
          stock: 10,
          is_active: 1,
          is_quick: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })

        const results = await db.getAll('products', { id: 'e2e-persistence-test' })
        return { inserted: results.length > 0, name: results[0]?.name }
      })
    })

    if (insertResult.inserted) {
      pass('insert_persist', `name="${insertResult.name}"`)
    } else {
      fail('insert_persist', 'Record not found after insert')
    }

    // ============================================================
    // TEST 4: Reload Persistence
    // ============================================================
    console.log('\n--- Test 4: Reload Persistence ---')

    await page.evaluate(async () => {
      const db = (window as Record<string, unknown>).__testDb as { close: () => Promise<void> }
      await db.close()
    })

    await measure('reload', async () => {
      await page!.reload()
      await waitForStablePage(page!)
    })

    const reloadResult = await measure('reload_persist', async () => {
      return await page!.evaluate(async () => {
        try {
          const { createDatabase } = await import('/src/offline/database.ts')
          const db = await createDatabase()
          await db.init()

          const results = await db.getAll('products', { id: 'e2e-persistence-test' })
          const found = results.length > 0
          const name = found ? results[0].name : null

          ;(window as Record<string, unknown>).__testDb = db

          return { found, name, error: null }
        } catch (e: unknown) {
          const err = e as Error
          return { found: false, name: null, error: err.message }
        }
      })
    })

    if (reloadResult.found) {
      pass('reload_persist', `name="${reloadResult.name}"`)
    } else {
      fail('reload_persist', `NOT found after reload — PERSISTENCE FAILED (${reloadResult.error})`)
    }

    // ============================================================
    // TEST 5: Multiple Writes in Transaction
    // ============================================================
    console.log('\n--- Test 5: Multiple Writes in Transaction ---')
    const multiResult = await measure('multi_write', async () => {
      return await page!.evaluate(async () => {
        const db = (window as Record<string, unknown>).__testDb as {
          transaction: <T>(fn: () => Promise<T>) => Promise<T>
          insert: (table: string, data: Record<string, unknown>) => Promise<Record<string, unknown>>
          getAll: (table: string) => Promise<Record<string, unknown>[]>
        }

        await db.transaction(async () => {
          await db.insert('products', {
            id: 'e2e-multi-1',
            sku: 'E2E-MULTI-001',
            name: 'Multi Product 1',
            sale_price: 10,
            stock: 5,
            is_active: 1,
            is_quick: 0,
          })
          await db.insert('products', {
            id: 'e2e-multi-2',
            sku: 'E2E-MULTI-002',
            name: 'Multi Product 2',
            sale_price: 20,
            stock: 3,
            is_active: 1,
            is_quick: 0,
          })
          await db.insert('product_barcodes', {
            product_id: 'e2e-multi-1',
            code: '1234567890123',
            type: 'EAN13',
            is_active: 1,
          })
        })

        const products = await db.getAll('products')
        const e2eProducts = products.filter((p: Record<string, unknown>) =>
          typeof p.id === 'string' && p.id.toString().startsWith('e2e-multi')
        )
        return { count: e2eProducts.length }
      })
    })

    if (multiResult.count === 2) {
      pass('multi_write', `${multiResult.count} products in transaction`)
    } else {
      fail('multi_write', `Expected 2, got ${multiResult.count}`)
    }

    // Reload and verify
    await page.evaluate(async () => {
      const db = (window as Record<string, unknown>).__testDb as { close: () => Promise<void> }
      await db.close()
    })
    await page.reload()
    await waitForStablePage(page)

    const multiReloadResult = await measure('multi_reload', async () => {
      return await page!.evaluate(async () => {
        const { createDatabase } = await import('/src/offline/database.ts')
        const db = await createDatabase()
        await db.init()

        const products = await db.getAll('products')
        const e2eProducts = products.filter((p: Record<string, unknown>) =>
          typeof p.id === 'string' && p.id.toString().startsWith('e2e-multi')
        )
        const barcodes = await db.getAll('product_barcodes', { product_id: 'e2e-multi-1' })

        ;(window as Record<string, unknown>).__testDb = db

        return { products: e2eProducts.length, barcodes: barcodes.length }
      })
    })

    if (multiReloadResult.products === 2 && multiReloadResult.barcodes === 1) {
      pass('multi_reload', `products=${multiReloadResult.products}, barcodes=${multiReloadResult.barcodes}`)
    } else {
      fail('multi_reload', `products=${multiReloadResult.products}, barcodes=${multiReloadResult.barcodes}`)
    }

    // ============================================================
    // TEST 6: Transaction Rollback
    // ============================================================
    console.log('\n--- Test 6: Transaction Rollback ---')
    const rollbackResult = await measure('rollback', async () => {
      return await page!.evaluate(async () => {
        const db = (window as Record<string, unknown>).__testDb as {
          transaction: <T>(fn: () => Promise<T>) => Promise<T>
          insert: (table: string, data: Record<string, unknown>) => Promise<Record<string, unknown>>
          getAll: (table: string) => Promise<Record<string, unknown>[]>
        }

        try {
          await db.transaction(async () => {
            await db.insert('products', {
              id: 'e2e-rollback-a',
              sku: 'E2E-ROLL-A',
              name: 'Rollback A',
              sale_price: 1,
              stock: 1,
              is_active: 1,
              is_quick: 0,
            })
            await db.insert('products', {
              id: 'e2e-rollback-b',
              sku: 'E2E-ROLL-B',
              name: 'Rollback B',
              sale_price: 2,
              stock: 2,
              is_active: 1,
              is_quick: 0,
            })
            throw new Error('Intentional rollback test')
          })
        } catch {
          // expected
        }

        const allProducts = await db.getAll('products', {})
        const rollbackA = allProducts.find((p: Record<string, unknown>) => p.id === 'e2e-rollback-a')
        const rollbackB = allProducts.find((p: Record<string, unknown>) => p.id === 'e2e-rollback-b')

        return { aExists: !!rollbackA, bExists: !!rollbackB }
      })
    })

    if (!rollbackResult.aExists && !rollbackResult.bExists) {
      pass('rollback', 'Neither A nor B exists after rollback')
    } else {
      fail('rollback', `A exists=${rollbackResult.aExists}, B exists=${rollbackResult.bExists}`)
    }

    // Reload and verify rollback persisted
    await page.evaluate(async () => {
      const db = (window as Record<string, unknown>).__testDb as { close: () => Promise<void> }
      await db.close()
    })
    await page.reload()
    await waitForStablePage(page)

    const rollbackReloadResult = await measure('rollback_reload', async () => {
      return await page!.evaluate(async () => {
        const { createDatabase } = await import('/src/offline/database.ts')
        const db = await createDatabase()
        await db.init()

        const allProducts = await db.getAll('products', {})
        const rollbackA = allProducts.find((p: Record<string, unknown>) => p.id === 'e2e-rollback-a')
        const rollbackB = allProducts.find((p: Record<string, unknown>) => p.id === 'e2e-rollback-b')

        ;(window as Record<string, unknown>).__testDb = db

        return { aExists: !!rollbackA, bExists: !!rollbackB }
      })
    })

    if (!rollbackReloadResult.aExists && !rollbackReloadResult.bExists) {
      pass('rollback_reload', 'Rollback persisted after reload')
    } else {
      fail('rollback_reload', `A exists=${rollbackReloadResult.aExists}, B exists=${rollbackReloadResult.bExists}`)
    }

    // ============================================================
    // TEST 7: Close / Reopen (New Page, Same Context)
    // ============================================================
    console.log('\n--- Test 7: Close / Reopen (New Page) ---')

    await page.evaluate(async () => {
      const db = (window as Record<string, unknown>).__testDb as { close: () => Promise<void> }
      await db.close()
    })

    // New page simulates closing a tab and opening a new one (same browser session = same OPFS origin)
    const page3 = await context.newPage()
    await page3.goto('http://localhost:5199')
    await waitForStablePage(page3)

    const reopenResult = await measure('close_reopen', async () => {
      return await page3!.evaluate(async () => {
        const { createDatabase } = await import('/src/offline/database.ts')
        const db = await createDatabase()
        await db.init()

        const testProducts = await db.getAll('products', {})
        const e2eAll = testProducts.filter((p: Record<string, unknown>) =>
          typeof p.id === 'string' && p.id.toString().startsWith('e2e-')
        )
        const names = e2eAll.map((p: Record<string, unknown>) => p.name as string)

        return { count: e2eAll.length, names }
      })
    })

    if (reopenResult.count >= 3) {
      pass('close_reopen', `Found ${reopenResult.count} records: [${reopenResult.names.join(', ')}]`)
    } else {
      fail('close_reopen', `Expected ≥3, found ${reopenResult.count}: [${reopenResult.names.join(', ')}]`)
    }

    // ============================================================
    // TEST 8: Single Tab Lock
    // ============================================================
    console.log('\n--- Test 8: Single Tab Lock ---')
    const lockResult = await measure('single_tab', async () => {
      return await page3!.evaluate(async () => {
        const { acquireTabLock, releaseTabLock } = await import('/src/offline/tab-lock.ts')
        const first = await acquireTabLock()
        const second = await acquireTabLock()
        releaseTabLock()
        return { first, second }
      })
    })

    if (lockResult.first) {
      pass('single_tab', `first=${lockResult.first}, second=${lockResult.second}`)
    } else {
      fail('single_tab', `first=${lockResult.first}`)
    }

    // ============================================================
    // TEST 9: Cleanup
    // ============================================================
    console.log('\n--- Cleanup ---')
    await page3.evaluate(async () => {
      const { createDatabase } = await import('/src/offline/database.ts')
      const db = await createDatabase()
      await db.init()

      const allProducts = await db.getAll('products', {})
      const testProducts = allProducts.filter((p: Record<string, unknown>) =>
        typeof p.id === 'string' && p.id.toString().startsWith('e2e-')
      )
      for (const p of testProducts) {
        await db.delete('products', p.id as string)
      }

      const allBarcodes = await db.getAll('product_barcodes', {})
      const testBarcodes = allBarcodes.filter((b: Record<string, unknown>) =>
        typeof b.product_id === 'string' && b.product_id.toString().startsWith('e2e-')
      )
      for (const b of testBarcodes) {
        await db.delete('product_barcodes', b.id as number)
      }

      await db.close()
    })
    await page3.close()
    log('Test records cleaned up')

    // ============================================================
    // RESULTS
    // ============================================================
    console.log('\n\n=== VALIDATION RESULTS ===\n')

    const allPass = Object.values(RESULTS).every(v => v === 'PASS')
    const passCount = Object.values(RESULTS).filter(v => v === 'PASS').length
    const failCount = Object.values(RESULTS).filter(v => v !== 'PASS').length

    for (const [test, result] of Object.entries(RESULTS)) {
      console.log(`  ${result === 'PASS' ? '✅' : '❌'} ${test}: ${result}`)
    }

    console.log(`\n  Total: ${passCount} passed, ${failCount} failed`)
    console.log('\n  Performance:')
    for (const [name, ms] of Object.entries(TIMINGS)) {
      if (!name.startsWith('vite_')) {
        console.log(`    ${name}: ${ms.toFixed(0)}ms`)
      }
    }

    const browserVersion = browser.version()
    const os = process.platform
    console.log(`\n  Browser: Chrome ${browserVersion}`)
    console.log(`  OS: ${os}`)
    console.log(`  Storage Engine: ${engineInfo?.engine || 'unknown'}`)
    console.log(`  OPFS Available: ${engineInfo?.opfsAvailable}`)
    console.log(`  IndexedDB Available: ${engineInfo?.indexedDBAvailable}`)

    console.log(`\n  VERDICT: ${allPass ? '✅ BROWSER VALIDATED' : '❌ NEEDS FIXES'}`)
    console.log('')

    await browser.close()
    await vite.close()
    wasmServer.close()

    process.exit(allPass ? 0 : 1)
  } catch (e) {
    console.error('Test error:', e)
    await browser?.close()
    await vite?.close()
    wasmServer.close()
    process.exit(1)
  }
}

main()
