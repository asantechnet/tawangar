<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Service\SaveServiceRequest;
use App\Models\ProcessStep;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ProcessStepController extends Controller
{
    public function publicIndex(): JsonResponse
    {
        return response()->json(['data' => ProcessStep::query()->orderBy('position')->orderBy('id')->get()]);
    }

    public function index(): JsonResponse
    {
        return $this->publicIndex();
    }

    public function show(ProcessStep $processStep): JsonResponse
    {
        return response()->json(['data' => $processStep]);
    }

    public function store(Request $request): JsonResponse
    {
        return $this->save($request, null);
    }

    public function update(Request $request, ProcessStep $processStep): JsonResponse
    {
        return $this->save($request, $processStep);
    }

    private function save(Request $request, ?ProcessStep $step): JsonResponse
    {
        $rules = [
            'icon' => ['required', Rule::in(SaveServiceRequest::ICONS)],
            'position' => ['required', 'integer', 'min:1', 'max:10000'],
            'translations' => ['required', 'array:en,fa,ps,tr,de', 'required_array_keys:en,fa,ps,tr,de'],
        ];
        foreach (['en', 'fa', 'ps', 'tr', 'de'] as $locale) {
            $rules["translations.$locale"] = ['required', 'array:title,description'];
            $rules["translations.$locale.title"] = ['required', 'string', 'max:100'];
            $rules["translations.$locale.description"] = ['required', 'string', 'max:300'];
        }
        $data = $request->validate($rules);
        $saved = DB::transaction(function () use ($step, $data) {
            $items = ProcessStep::query()->orderBy('position')->orderBy('id')->lockForUpdate()->get();
            $item = $step ? $items->firstWhere('id', $step->id) : new ProcessStep;
            abort_unless($item, 404);
            $others = $items->reject(fn ($row) => $row->id === $item->id)->values();
            $position = min($data['position'], $others->count() + 1);
            $item->fill($data);
            $item->position = $position;
            $item->save();
            $ordered = $others->all();
            array_splice($ordered, $position - 1, 0, [$item]);
            foreach ($ordered as $index => $row) {
                if ($row->position !== $index + 1) {
                    $row->update(['position' => $index + 1]);
                }
            }

            return $item->fresh();
        });

        return response()->json(['data' => $saved], $step ? 200 : 201);
    }

    public function destroy(ProcessStep $processStep): JsonResponse
    {
        DB::transaction(function () use ($processStep): void {
            $items = ProcessStep::query()->orderBy('position')->orderBy('id')->lockForUpdate()->get();
            $items->firstWhere('id', $processStep->id)?->delete();
            foreach ($items->reject(fn ($row) => $row->id === $processStep->id)->values() as $index => $row) {
                $row->update(['position' => $index + 1]);
            }
        });

        return response()->json(null, 204);
    }
}
