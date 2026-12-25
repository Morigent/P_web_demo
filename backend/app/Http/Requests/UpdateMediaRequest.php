<?php

namespace App\Http\Requests;

use App\Models\Media;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMediaRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * PATCH boleh mengirim sebagian field, sehingga setiap aturan memakai
     * "sometimes": field yang tidak dikirim tidak dianggap error.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('media', 'title')->ignore($this->route('media')),
            ],
            'type' => ['sometimes', 'required', 'string', Rule::in(Media::TYPES)],
            'genre' => ['sometimes', 'required', 'string', 'max:100'],
            'synopsis' => ['sometimes', 'nullable', 'string'],
            'release_year' => ['sometimes', 'nullable', 'integer', 'between:1900,2100'],
            'thumbnail' => ['sometimes', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi.',
            'title.unique' => 'Judul media sudah terdaftar.',
            'title.max' => 'Judul media maksimal 255 karakter.',
            'type.required' => 'Jenis media wajib diisi.',
            'type.in' => 'Jenis media harus salah satu dari: anime, manga, drama, donghua.',
            'genre.required' => 'Genre media wajib diisi.',
            'genre.max' => 'Genre media maksimal 100 karakter.',
            'release_year.integer' => 'Tahun rilis harus berupa angka.',
            'release_year.between' => 'Tahun rilis harus di antara 1900 dan 2100.',
            'thumbnail.image' => 'Thumbnail harus berupa gambar.',
            'thumbnail.mimes' => 'Thumbnail harus berformat jpg, jpeg, png, atau webp.',
            'thumbnail.max' => 'Ukuran thumbnail maksimal 2 MB.',
        ];
    }
}
