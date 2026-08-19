<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $dbOk = false;

        try {
            DB::connection()->getPdo();
            $dbOk = true;
        } catch (\Exception $e) {
            $dbOk = false;
        }

        $status = $dbOk ? 'ok' : 'degraded';

        return response()->json([
            'status' => $status,
            'timestamp' => now()->toISOString(),
            'services' => [
                'database' => $dbOk ? 'ok' : 'error',
            ],
        ], $dbOk ? 200 : 503);
    }
}
