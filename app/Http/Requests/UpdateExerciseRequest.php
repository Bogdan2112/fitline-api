<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateExerciseRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $exercise = $this->route('exercise');
        $kind = $this->input('kind', $exercise->kind);
        $this->merge(['kind' => $kind]);
        if ($kind === 'cardio' && ! $this->exists('duration_seconds')) {
            $this->merge(['duration_seconds' => $exercise->duration_seconds]);
        }
    }

    /** @return array<\Closure(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($this->input('kind') === 'cardio' && $this->route('exercise')->sets()->exists()) {
                $validator->errors()->add('kind', 'Un exercițiu cu seturi de forță nu poate fi transformat în cardio.');
            }
        }];
    }

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('exercise')) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'kind' => 'required|in:strength,cardio',
            'duration_seconds' => 'nullable|required_if:kind,cardio|prohibited_unless:kind,cardio|integer|between:1,86400',

        ];
    }
}
