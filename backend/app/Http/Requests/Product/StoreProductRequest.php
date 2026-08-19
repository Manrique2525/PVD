<?php

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'category_id' => 'required|exists:categories,id',
            'brand_id' => 'nullable|exists:brands,id',
            'unit_id' => 'required|exists:units,id',
            'sku' => 'nullable|string|max:50|unique:products,sku',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'purchase_price' => 'required|numeric|min:0',
            'sale_price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'min_stock' => 'required|integer|min:0',
            'is_active' => 'boolean',
            'is_quick' => 'boolean',
            'barcodes' => 'nullable|array',
            'barcodes.*.code' => 'required_with:barcodes|string|max:50',
            'barcodes.*.type' => 'nullable|string|in:EAN-13,EAN-8,UPC-A,UPC-E,CODE-128,UNKNOWN',
            'barcodes.*.is_primary' => 'nullable|boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'category_id.required' => 'La categoría es obligatoria.',
            'category_id.exists' => 'La categoría seleccionada no existe.',
            'brand_id.exists' => 'La marca seleccionada no existe.',
            'unit_id.required' => 'La unidad es obligatoria.',
            'unit_id.exists' => 'La unidad seleccionada no existe.',
            'sku.unique' => 'El SKU ya está en uso.',
            'name.required' => 'El nombre es obligatorio.',
            'purchase_price.required' => 'El precio de compra es obligatorio.',
            'purchase_price.min' => 'El precio de compra no puede ser negativo.',
            'sale_price.required' => 'El precio de venta es obligatorio.',
            'sale_price.min' => 'El precio de venta no puede ser negativo.',
            'stock.min' => 'El stock no puede ser negativo.',
            'min_stock.min' => 'El stock mínimo no puede ser negativo.',
            'barcodes.*.code.required_with' => 'El código de barras es obligatorio.',
        ];
    }
}
