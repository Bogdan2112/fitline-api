<?php

namespace App\Http\Requests;

class JournalRequest extends PaginationRequest
{
    /** @return array<string, array<int, string>> */
    public function rules(): array
    {
        return [...parent::rules(), 'year' => ['sometimes', 'integer', 'between:2000,2100']];
    }
}
