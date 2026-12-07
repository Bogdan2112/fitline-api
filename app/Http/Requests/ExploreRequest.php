<?php

namespace App\Http\Requests;

class ExploreRequest extends PaginationRequest
{
    /** @return array<string, array<int, string>> */
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'q' => ['sometimes', 'nullable', 'string', 'max:100'],
            'areas' => ['sometimes', 'array', 'max:20'],
            'areas.*' => ['string', 'max:100', 'distinct'],
            'facilities' => ['sometimes', 'array', 'max:20'],
            'facilities.*' => ['string', 'max:100', 'distinct'],
            'gym_ids' => ['sometimes', 'array', 'max:20'],
            'gym_ids.*' => ['integer', 'min:1', 'distinct'],
            'categories' => ['sometimes', 'array', 'max:4'],
            'categories.*' => ['in:full_access,part_time,student,weekend', 'distinct'],
            'duration_days' => ['sometimes', 'integer', 'in:30,90,180,360'],
            'min_price' => ['sometimes', 'nullable', 'numeric', 'between:0,1000000'],
            'max_price' => ['sometimes', 'nullable', 'numeric', 'between:0,1000000', ...($this->filled('min_price') ? ['gte:min_price'] : [])],
            'access' => ['sometimes', 'array', 'max:4'],
            'access.*' => ['in:morning,daytime,evening,nonstop', 'distinct'],
            'group_classes' => ['sometimes', 'boolean'],
            'currency' => ['sometimes', 'in:MDL,EUR,RON,USD'],
            'sort' => ['sometimes', 'in:name,price_asc,price_desc'],
        ];
    }
}
