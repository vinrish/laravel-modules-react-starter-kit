<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\Email;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Communications\Models\EmailGateway;
use Modules\Communications\Services\Email\EmailWebhookService;

final readonly class EmailWebhookController
{
    public function receive(Request $request, EmailGateway $emailGateway, string $token, EmailWebhookService $webhookService): JsonResponse
    {
        if (! $webhookService->hasValidToken($emailGateway, $token)) {
            return response()->json(['message' => 'Invalid webhook token.'], 403);
        }

        if (mb_strlen($request->getContent()) > 1_000_000) {
            return response()->json(['message' => 'Webhook payload is too large.'], 413);
        }

        if (! $webhookService->receive($emailGateway, $request->all())) {
            return response()->json(['message' => 'The email payload is invalid or this gateway is disabled.'], 422);
        }

        return response()->json(null, 204);
    }
}
