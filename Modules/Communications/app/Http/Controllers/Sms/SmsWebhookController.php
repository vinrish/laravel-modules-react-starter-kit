<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\Sms;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Communications\Models\SmsGateway;
use Modules\Communications\Services\Sms\SmsWebhookService;

final readonly class SmsWebhookController
{
    public function receive(Request $request, SmsGateway $smsGateway, string $token, SmsWebhookService $webhookService): JsonResponse
    {
        if (! $webhookService->hasValidToken($smsGateway, $token)) {
            return response()->json(['message' => 'Invalid webhook token.'], 403);
        }

        if (mb_strlen($request->getContent()) > 65536) {
            return response()->json(['message' => 'Webhook payload is too large.'], 413);
        }

        if (! $webhookService->receive($smsGateway, $request->all())) {
            return response()->json(['message' => 'The SMS payload is invalid or this gateway is disabled.'], 422);
        }

        return response()->json(null, 204);
    }
}
