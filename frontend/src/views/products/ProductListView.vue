<template>
  <div>
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold text-gray-900">Productos</h1>
        <p class="mt-1 text-sm text-gray-500">{{ totalProducts }} productos registrados</p>
      </div>
      <button
        v-if="auth.user?.role === 'admin'"
        @click="showForm = true"
        class="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        <svg class="-ml-0.5 mr-1.5 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
        </svg>
        Nuevo Producto
      </button>
    </div>

    <!-- Search -->
    <div class="mt-6">
      <div class="relative">
        <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <svg class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clip-rule="evenodd" />
          </svg>
        </div>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar por nombre, SKU o código de barras..."
          class="block w-full rounded-md border-0 py-1.5 pl-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6"
          @input="debouncedSearch"
        />
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="mt-6 flex justify-center">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Products Table -->
    <div v-else-if="products.length > 0" class="mt-6 flow-root">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-300">
          <thead>
            <tr>
              <th scope="col" class="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-0">SKU</th>
              <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Nombre</th>
              <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Categoría</th>
              <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Marca</th>
              <th scope="col" class="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Precio</th>
              <th scope="col" class="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Stock</th>
              <th scope="col" class="relative py-3.5 pl-3 pr-4 sm:pr-0">
                <span class="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 bg-white">
            <tr v-for="product in products" :key="product.id" class="hover:bg-gray-50">
              <td class="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-0">{{ product.sku }}</td>
              <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-900">{{ product.name }}</td>
              <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{{ product.category?.name || '-' }}</td>
              <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{{ product.brand?.name || '-' }}</td>
              <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-900 text-right">${{ product.sale_price.toFixed(2) }}</td>
              <td class="whitespace-nowrap px-3 py-4 text-sm text-right">
                <span :class="product.is_low_stock ? 'text-red-600 font-semibold' : 'text-gray-900'">
                  {{ product.stock }}
                </span>
              </td>
              <td class="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-0">
                <button
                  v-if="auth.user?.role === 'admin'"
                  @click="editProduct(product)"
                  class="text-blue-600 hover:text-blue-900 mr-3"
                >
                  Editar
                </button>
                <button
                  v-if="auth.user?.role === 'admin'"
                  @click="confirmDelete(product)"
                  class="text-red-600 hover:text-red-900"
                >
                  Desactivar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="mt-6 text-center py-12">
      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
      </svg>
      <h3 class="mt-2 text-sm font-semibold text-gray-900">No hay productos</h3>
      <p class="mt-1 text-sm text-gray-500">{{ searchQuery ? 'No se encontraron productos con esa búsqueda.' : 'Comienza agregando un producto.' }}</p>
      <div class="mt-6" v-if="auth.user?.role === 'admin' && !searchQuery">
        <button
          @click="showForm = true"
          class="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
        >
          <svg class="-ml-0.5 mr-1.5 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
          </svg>
          Nuevo Producto
        </button>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="mt-6 flex items-center justify-between">
      <p class="text-sm text-gray-700">
        Mostrando <span class="font-medium">{{ (currentPage - 1) * perPage + 1 }}</span>
        a <span class="font-medium">{{ Math.min(currentPage * perPage, totalProducts) }}</span>
        de <span class="font-medium">{{ totalProducts }}</span> productos
      </p>
      <div class="flex gap-1">
        <button
          @click="currentPage--"
          :disabled="currentPage === 1"
          class="px-3 py-1 text-sm rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          Anterior
        </button>
        <button
          v-for="page in displayedPages"
          :key="page"
          @click="currentPage = page"
          :class="[
            'px-3 py-1 text-sm rounded-md border',
            page === currentPage ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 hover:bg-gray-50'
          ]"
        >
          {{ page }}
        </button>
        <button
          @click="currentPage++"
          :disabled="currentPage === totalPages"
          class="px-3 py-1 text-sm rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          Siguiente
        </button>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75" @click="showDeleteModal = false" />
        <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl sm:my-8 sm:w-full sm:max-w-lg">
          <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="mx-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                <h3 class="text-base font-semibold leading-6 text-gray-900">Desactivar Producto</h3>
                <div class="mt-2">
                  <p class="text-sm text-gray-500">
                    ¿Estás seguro de desactivar <strong>{{ productToDelete?.name }}</strong>? El producto no aparecerá en el POS.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
            <button
              @click="handleDelete"
              :disabled="deleting"
              class="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto disabled:opacity-50"
            >
              {{ deleting ? 'Desactivando...' : 'Desactivar' }}
            </button>
            <button
              @click="showDeleteModal = false"
              class="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Product Form Modal -->
    <ProductForm
      v-if="showForm"
      :product="productToEdit"
      @close="closeForm"
      @saved="handleSaved"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { productService, type Product, type ProductFilters } from '@/services/product'
import ProductForm from './ProductForm.vue'

const auth = useAuthStore()

const products = ref<Product[]>([])
const loading = ref(true)
const searchQuery = ref('')
const currentPage = ref(1)
const perPage = ref(20)
const totalProducts = ref(0)
const totalPages = computed(() => Math.ceil(totalProducts.value / perPage.value))

const showForm = ref(false)
const productToEdit = ref<Product | null>(null)
const showDeleteModal = ref(false)
const productToDelete = ref<Product | null>(null)
const deleting = ref(false)

const displayedPages = computed(() => {
  const pages: number[] = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, start + 4)
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

let searchTimeout: ReturnType<typeof setTimeout>

function debouncedSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    loadProducts()
  }, 300)
}

async function loadProducts() {
  loading.value = true
  try {
    const filters: ProductFilters = {
      search: searchQuery.value || undefined,
      page: currentPage.value,
      per_page: perPage.value,
    }
    const response = await productService.getAll(filters)
    products.value = response.data
    totalProducts.value = response.meta.total
  } catch (error) {
    console.error('Error loading products:', error)
  } finally {
    loading.value = false
  }
}

function editProduct(product: Product) {
  productToEdit.value = product
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  productToEdit.value = null
}

function handleSaved() {
  closeForm()
  loadProducts()
}

function confirmDelete(product: Product) {
  productToDelete.value = product
  showDeleteModal.value = true
}

async function handleDelete() {
  if (!productToDelete.value) return
  deleting.value = true
  try {
    await productService.delete(productToDelete.value.id)
    showDeleteModal.value = false
    productToDelete.value = null
    loadProducts()
  } catch (error) {
    console.error('Error deleting product:', error)
  } finally {
    deleting.value = false
  }
}

watch(currentPage, () => {
  loadProducts()
})

onMounted(() => {
  loadProducts()
})

onUnmounted(() => {
  clearTimeout(searchTimeout)
})
</script>
