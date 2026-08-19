<?php

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        $productId = $this->route('product')?->id ?? $this->route('product');

        return [
            'category_id' => 'sometimes|exists:categories,id',
            'brand_id' => 'nullable|exists:brands,id',
            'unit_id' => 'sometimes|exists:units,id',
            'sku' => ['nullable', 'string', 'max:50', Rule::unique('products', 'sku')->ignore($productId)],
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string|max:1000',
            'purchase_price' => 'sometimes|numeric|min:0',
            'sale_price' => 'sometimes|numeric|min:0',
            'stock' => 'sometimes|integer|min:0',
            'min_stock' => 'sometimes|integer|min:0',
            'is_active' => 'boolean',
            'is_quick' => 'boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'category_id.exists' => 'La categoría seleccionada no existe.',
            'unit_id.exists' => 'La unidad seleccionada no existe.',
            'sku.unique' => 'El SKU ya está en uso.',
            'name.string' => 'El nombre debe ser una cadena de texto.',
            'purchase_price.min' => 'El precio de compra no puede ser negativo.',
            'sale_price.min' => 'El precio de venta no puede ser negativo.',
            'stock.min' => 'El stock no puede ser negativo.',
            'min_stock.min' => 'El stock mínimo no puede ser negativo.',
        ];
    }
}
