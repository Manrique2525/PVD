<?php

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;

class AddBarcodeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'code' => 'required|string|max:50',
            'type' => 'nullable|string|in:EAN-13,EAN-8,UPC-A,UPC-E,CODE-128,UNKNOWN',
            'is_primary' => 'nullable|boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'code.required' => 'El código de barras es obligatorio.',
            'code.max' => 'El código de barras no debe exceder 50 caracteres.',
            'type.in' => 'El tipo de código de barras no es válido.',
        ];
    }
}
