<template>
  <div>
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold text-gray-900">Categorías</h1>
        <p class="mt-1 text-sm text-gray-500">{{ categories.length }} categorías registradas</p>
      </div>
      <button
        v-if="auth.user?.role === 'admin'"
        @click="showForm = true; editingCategory = null"
        class="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
      >
        <svg class="-ml-0.5 mr-1.5 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
        </svg>
        Nueva Categoría
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="mt-6 flex justify-center">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Table -->
    <div v-else-if="categories.length > 0" class="mt-6 flow-root">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-300">
          <thead>
            <tr>
              <th scope="col" class="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-0">Nombre</th>
              <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Descripción</th>
              <th scope="col" class="px-3 py-3.5 text-right text-sm font-semibold text-gray-900">Productos</th>
              <th scope="col" class="px-3 py-3.5 text-center text-sm font-semibold text-gray-900">Estado</th>
              <th scope="col" class="relative py-3.5 pl-3 pr-4 sm:pr-0">
                <span class="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 bg-white">
            <tr v-for="category in categories" :key="category.id" class="hover:bg-gray-50">
              <td class="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-0">{{ category.name }}</td>
              <td class="px-3 py-4 text-sm text-gray-500 max-w-xs truncate">{{ category.description || '-' }}</td>
              <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500 text-right">{{ category.products_count }}</td>
              <td class="whitespace-nowrap px-3 py-4 text-sm text-center">
                <span :class="category.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium">
                  {{ category.is_active ? 'Activa' : 'Inactiva' }}
                </span>
              </td>
              <td class="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-0">
                <button v-if="auth.user?.role === 'admin'" @click="editCategory(category)" class="text-blue-600 hover:text-blue-900 mr-3">Editar</button>
                <button v-if="auth.user?.role === 'admin'" @click="confirmDelete(category)" class="text-red-600 hover:text-red-900">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Empty -->
    <div v-else class="mt-6 text-center py-12">
      <h3 class="mt-2 text-sm font-semibold text-gray-900">No hay categorías</h3>
      <p class="mt-1 text-sm text-gray-500">Crea categorías para organizar tus productos.</p>
      <div class="mt-6" v-if="auth.user?.role === 'admin'">
        <button @click="showForm = true; editingCategory = null" class="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500">
          Nueva Categoría
        </button>
      </div>
    </div>

    <!-- Form Modal -->
    <div v-if="showForm" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75" @click="showForm = false" />
        <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl sm:my-8 sm:w-full sm:max-w-lg">
          <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
            <h3 class="text-lg font-semibold leading-6 text-gray-900 mb-4">
              {{ editingCategory ? 'Editar Categoría' : 'Nueva Categoría' }}
            </h3>
            <form @submit.prevent="handleSave" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700">Nombre *</label>
                <input v-model="formName" type="text" required class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Descripción</label>
                <textarea v-model="formDescription" rows="2" class="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6" />
              </div>
              <div v-if="formError" class="rounded-md bg-red-50 p-3"><p class="text-sm text-red-600">{{ formError }}</p></div>
              <div class="flex justify-end gap-3">
                <button type="button" @click="showForm = false" class="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">Cancelar</button>
                <button type="submit" :disabled="saving" class="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50">
                  {{ saving ? 'Guardando...' : 'Guardar' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75" @click="showDeleteModal = false" />
        <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl sm:my-8 sm:w-full sm:max-w-lg">
          <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
            <h3 class="text-lg font-semibold leading-6 text-gray-900 mb-2">Eliminar Categoría</h3>
            <p class="text-sm text-gray-500">¿Eliminar <strong>{{ categoryToDelete?.name }}</strong>? {{ categoryToDelete?.products_count ? 'Tiene productos asociados y no se puede eliminar.' : '' }}</p>
            <div v-if="formError" class="mt-2 rounded-md bg-red-50 p-3"><p class="text-sm text-red-600">{{ formError }}</p></div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
            <button v-if="!categoryToDelete?.products_count" @click="handleDelete" :disabled="saving" class="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto disabled:opacity-50">
              {{ saving ? 'Eliminando...' : 'Eliminar' }}
            </button>
            <button @click="showDeleteModal = false" class="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto">Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { productService, type Category } from '@/services/product'

const auth = useAuthStore()

const categories = ref<Category[]>([])
const loading = ref(true)
const showForm = ref(false)
const editingCategory = ref<Category | null>(null)
const showDeleteModal = ref(false)
const categoryToDelete = ref<Category | null>(null)
const saving = ref(false)
const formError = ref('')
const formName = ref('')
const formDescription = ref('')

async function loadCategories() {
  loading.value = true
  try {
    const response = await productService.getCategories()
    categories.value = response.data
  } catch (error) {
    console.error('Error loading categories:', error)
  } finally {
    loading.value = false
  }
}

function editCategory(category: Category) {
  editingCategory.value = category
  formName.value = category.name
  formDescription.value = category.description || ''
  showForm.value = true
}

async function handleSave() {
  formError.value = ''
  saving.value = true
  try {
    const data = { name: formName.value, description: formDescription.value || null }
    if (editingCategory.value) {
      await productService.updateCategory(editingCategory.value.id, data)
    } else {
      await productService.createCategory(data)
    }
    showForm.value = false
    await loadCategories()
  } catch (err: unknown) {
    const axiosErr = err as { response?: { data?: { message?: string } } }
    formError.value = axiosErr.response?.data?.message || 'Error al guardar.'
  } finally {
    saving.value = false
  }
}

function confirmDelete(category: Category) {
  categoryToDelete.value = category
  formError.value = ''
  showDeleteModal.value = true
}

async function handleDelete() {
  if (!categoryToDelete.value) return
  saving.value = true
  try {
    await productService.deleteCategory(categoryToDelete.value.id)
    showDeleteModal.value = false
    await loadCategories()
  } catch (err: unknown) {
    const axiosErr = err as { response?: { data?: { message?: string } } }
    formError.value = axiosErr.response?.data?.message || 'Error al eliminar.'
  } finally {
    saving.value = false
  }
}

onMounted(loadCategories)
</script>
