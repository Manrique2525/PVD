<template>
  <div class="fixed inset-0 z-50 overflow-y-auto">
    <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75" @click="$emit('close')" />
      <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl sm:my-8 sm:w-full sm:max-w-2xl">
        <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
          <h3 class="text-lg font-semibold leading-6 text-gray-900 mb-4">
            {{ product ? 'Editar Producto' : 'Nuevo Producto' }}
          </h3>

          <form @submit.prevent="handleSubmit" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- SKU -->
              <div>
                <label for="sku" class="block text-sm font-medium text-gray-700">SKU</label>
                <input
                  id="sku"
                  v-model="form.sku"
                  type="text"
                  class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                  placeholder="Vacío = auto-generar"
                />
              </div>

              <!-- Name -->
              <div>
                <label for="name" class="block text-sm font-medium text-gray-700">Nombre *</label>
                <input
                  id="name"
                  v-model="form.name"
                  type="text"
                  required
                  class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                />
              </div>

              <!-- Description -->
              <div class="sm:col-span-2">
                <label for="description" class="block text-sm font-medium text-gray-700">Descripción</label>
                <textarea
                  id="description"
                  v-model="form.description"
                  rows="2"
                  class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                />
              </div>

              <!-- Category -->
              <div>
                <label for="category" class="block text-sm font-medium text-gray-700">Categoría</label>
                <select
                  id="category"
                  v-model="form.category_id"
                  class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                >
                  <option :value="null">Sin categoría</option>
                  <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                </select>
              </div>

              <!-- Brand -->
              <div>
                <label for="brand" class="block text-sm font-medium text-gray-700">Marca</label>
                <select
                  id="brand"
                  v-model="form.brand_id"
                  class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                >
                  <option :value="null">Sin marca</option>
                  <option v-for="brand in brands" :key="brand.id" :value="brand.id">{{ brand.name }}</option>
                </select>
              </div>

              <!-- Unit -->
              <div>
                <label for="unit" class="block text-sm font-medium text-gray-700">Unidad *</label>
                <select
                  id="unit"
                  v-model="form.unit_id"
                  required
                  class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                >
                  <option v-for="unit in units" :key="unit.id" :value="unit.id">{{ unit.name }} ({{ unit.short_name }})</option>
                </select>
              </div>

              <!-- Purchase Price -->
              <div>
                <label for="purchase_price" class="block text-sm font-medium text-gray-700">Precio de Compra</label>
                <div class="relative mt-1 rounded-md shadow-sm">
                  <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <span class="text-gray-500 sm:text-sm">$</span>
                  </div>
                  <input
                    id="purchase_price"
                    v-model.number="form.purchase_price"
                    type="number"
                    step="0.01"
                    min="0"
                    class="block w-full rounded-md border-0 py-1.5 pl-7 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                  />
                </div>
              </div>

              <!-- Sale Price -->
              <div>
                <label for="sale_price" class="block text-sm font-medium text-gray-700">Precio de Venta *</label>
                <div class="relative mt-1 rounded-md shadow-sm">
                  <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <span class="text-gray-500 sm:text-sm">$</span>
                  </div>
                  <input
                    id="sale_price"
                    v-model.number="form.sale_price"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    class="block w-full rounded-md border-0 py-1.5 pl-7 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                  />
                </div>
              </div>

              <!-- Stock -->
              <div>
                <label for="stock" class="block text-sm font-medium text-gray-700">Stock Actual</label>
                <input
                  id="stock"
                  v-model.number="form.stock"
                  type="number"
                  min="0"
                  class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                />
              </div>

              <!-- Min Stock -->
              <div>
                <label for="min_stock" class="block text-sm font-medium text-gray-700">Stock Mínimo</label>
                <input
                  id="min_stock"
                  v-model.number="form.min_stock"
                  type="number"
                  min="0"
                  class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                />
              </div>

              <!-- Barcode (create) -->
              <div class="sm:col-span-2" v-if="!product">
                <label for="barcode" class="block text-sm font-medium text-gray-700">Código de Barras</label>
                <input
                  id="barcode"
                  v-model="form.barcode"
                  type="text"
                  class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                  placeholder="Escanear o digitar código"
                />
              </div>

              <!-- Barcodes (edit) -->
              <div class="sm:col-span-2" v-if="product">
                <label class="block text-sm font-medium text-gray-700 mb-2">Códigos de Barras</label>
                <div v-if="barcodes.length > 0" class="space-y-2 mb-3">
                  <div v-for="bc in barcodes" :key="bc.id" class="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-mono text-gray-900">{{ bc.code }}</span>
                      <span class="text-xs text-gray-500">{{ bc.type }}</span>
                      <span v-if="bc.is_primary" class="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-medium">Principal</span>
                    </div>
                    <div class="flex items-center gap-2" v-if="auth.user?.role === 'admin'">
                      <button
                        v-if="!bc.is_primary"
                        @click="setPrimaryBarcode(bc)"
                        type="button"
                        class="text-xs text-blue-600 hover:text-blue-800"
                      >Principal</button>
                      <button
                        @click="removeBarcode(bc)"
                        type="button"
                        class="text-xs text-red-600 hover:text-red-800"
                      >Eliminar</button>
                    </div>
                  </div>
                </div>
                <p v-else class="text-sm text-gray-500 mb-3">Sin códigos de barras.</p>
                <div v-if="auth.user?.role === 'admin'" class="flex gap-2">
                  <input
                    v-model="newBarcode"
                    type="text"
                    placeholder="Nuevo código de barras"
                    class="block flex-1 rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
                  />
                  <button
                    type="button"
                    @click="addNewBarcode"
                    :disabled="!newBarcode || savingBarcode"
                    class="rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {{ savingBarcode ? 'Agregando...' : 'Agregar' }}
                  </button>
                </div>
                <p v-if="barcodeError" class="mt-1 text-sm text-red-600">{{ barcodeError }}</p>
              </div>

              <!-- Active -->
              <div class="sm:col-span-2">
                <label class="flex items-center gap-2">
                  <input
                    v-model="form.is_active"
                    type="checkbox"
                    class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span class="text-sm text-gray-700">Producto activo</span>
                </label>
              </div>
            </div>

            <!-- Margin Preview -->
            <div v-if="form.sale_price > 0 && form.purchase_price > 0" class="rounded-md bg-gray-50 p-3">
              <p class="text-sm text-gray-600">
                Margen: <span class="font-semibold">${{ (form.sale_price - form.purchase_price).toFixed(2) }}</span>
                <span class="text-gray-500">
                  ({{ (((form.sale_price - form.purchase_price) / form.purchase_price) * 100).toFixed(1) }}%)
                </span>
              </p>
            </div>
            <div v-else-if="form.sale_price > 0 && (!form.purchase_price || form.purchase_price <= 0)" class="rounded-md bg-gray-50 p-3">
              <p class="text-sm text-gray-600">
                Margen: <span class="text-gray-400">—</span>
                <span class="text-gray-500">(definir precio de compra)</span>
              </p>
            </div>

            <!-- Error -->
            <div v-if="error" class="rounded-md bg-red-50 p-3">
              <p class="text-sm text-red-600">{{ error }}</p>
            </div>

            <!-- Actions -->
            <div class="flex justify-end gap-3">
              <button
                type="button"
                @click="$emit('close')"
                class="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                :disabled="saving"
                class="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50"
              >
                {{ saving ? 'Guardando...' : (product ? 'Actualizar' : 'Crear') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { productService, type Product, type Category, type Brand, type Unit, type ProductBarcode } from '@/services/product'

const auth = useAuthStore()

const props = defineProps<{
  product: Product | null
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const categories = ref<Category[]>([])
const brands = ref<Brand[]>([])
const units = ref<Unit[]>([])
const barcodes = ref<ProductBarcode[]>([])

const saving = ref(false)
const error = ref('')
const newBarcode = ref('')
const savingBarcode = ref(false)
const barcodeError = ref('')

const form = ref({
  sku: props.product?.sku || '',
  name: props.product?.name || '',
  description: props.product?.description || '',
  category_id: props.product?.category?.id || null as number | null,
  brand_id: props.product?.brand?.id || null as number | null,
  unit_id: props.product?.unit?.id || null as number | null,
  purchase_price: props.product?.purchase_price || 0,
  sale_price: props.product?.sale_price || 0,
  stock: props.product?.stock || 0,
  min_stock: props.product?.min_stock || 5,
  is_active: props.product?.is_active ?? true,
  barcode: '',
})

onMounted(async () => {
  try {
    const [catRes, brandRes, unitRes] = await Promise.all([
      productService.getCategories(),
      productService.getBrands(),
      productService.getUnits(),
    ])
    categories.value = catRes.data
    brands.value = brandRes.data
    units.value = unitRes.data

    if (props.product) {
      barcodes.value = props.product.barcodes || []
    }
  } catch (err) {
    console.error('Error loading form data:', err)
  }
})

async function handleSubmit() {
  error.value = ''
  saving.value = true

  try {
    const payload: Record<string, unknown> = {
      sku: form.value.sku || undefined,
      name: form.value.name,
      description: form.value.description || null,
      category_id: form.value.category_id,
      brand_id: form.value.brand_id,
      unit_id: form.value.unit_id,
      purchase_price: form.value.purchase_price,
      sale_price: form.value.sale_price,
      stock: form.value.stock,
      min_stock: form.value.min_stock,
      is_active: form.value.is_active,
    }

    if (!props.product && form.value.barcode) {
      payload.barcodes = [{ code: form.value.barcode, type: 'UNKNOWN', is_primary: true }]
    }

    if (props.product) {
      await productService.update(props.product.id, payload)
    } else {
      await productService.create(payload)
    }

    emit('saved')
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'response' in err) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      error.value = axiosErr.response?.data?.message || 'Error al guardar el producto.'
    } else {
      error.value = 'Error al guardar el producto.'
    }
  } finally {
    saving.value = false
  }
}

async function addNewBarcode() {
  if (!props.product || !newBarcode.value) return
  barcodeError.value = ''
  savingBarcode.value = true
  try {
    const res = await productService.addBarcode(props.product.id, {
      code: newBarcode.value,
      type: 'UNKNOWN',
      is_primary: barcodes.value.length === 0,
    })
    barcodes.value.push(res.data)
    newBarcode.value = ''
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'response' in err) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      barcodeError.value = axiosErr.response?.data?.message || 'Error al agregar código.'
    } else {
      barcodeError.value = 'Error al agregar código.'
    }
  } finally {
    savingBarcode.value = false
  }
}

async function removeBarcode(bc: ProductBarcode) {
  if (!props.product) return
  try {
    await productService.removeBarcode(props.product.id, bc.id)
    barcodes.value = barcodes.value.filter(b => b.id !== bc.id)
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'response' in err) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      barcodeError.value = axiosErr.response?.data?.message || 'Error al eliminar código.'
    } else {
      barcodeError.value = 'Error al eliminar código.'
    }
  }
}

async function setPrimaryBarcode(bc: ProductBarcode) {
  if (!props.product) return
  try {
    await productService.addBarcode(props.product.id, {
      code: bc.code,
      type: bc.type,
      is_primary: true,
    })
    barcodes.value = barcodes.value.map(b => ({
      ...b,
      is_primary: b.id === bc.id,
    }))
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'response' in err) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      barcodeError.value = axiosErr.response?.data?.message || 'Error al cambiar principal.'
    } else {
      barcodeError.value = 'Error al cambiar principal.'
    }
  }
}
</script>
