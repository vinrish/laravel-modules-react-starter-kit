<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\WhatsApp;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use JsonException;
use Modules\Communications\Services\WhatsApp\WhatsAppWebhookService;

final readonly class WhatsAppWebhookController
{
    public function __construct(private WhatsAppWebhookService $webhookService) {}

    public function verify(Request $request): Response
    {
        $query = $request->query->all();
        $mode = $query['hub_mode'] ?? $query['hub.mode'] ?? null;
        $verifyToken = $query['hub_verify_token'] ?? $query['hub.verify_token'] ?? null;
        $challenge = $query['hub_challenge'] ?? $query['hub.challenge'] ?? null;

        if (! is_string($mode) || ! is_string($verifyToken) || ! is_string($challenge) || $challenge === ''
            || ! $this->webhookService->verifySubscription($mode, $verifyToken)) {
            return response('', 403);
        }

        return response($challenge, 200, ['Content-Type' => 'text/plain']);
    }

    public function receive(Request $request): Response
    {
        $rawPayload = $request->getContent();

        if (mb_strlen($rawPayload) > 3 * 1024 * 1024) {
            return response('Payload too large.', 413);
        }

        try {
            $payload = json_decode($rawPayload, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            return response('Invalid JSON payload.', 400);
        }

        if (! is_array($payload) || ($payload['object'] ?? null) !== 'whatsapp_business_account' || ! is_array($payload['entry'] ?? null)) {
            return response('Invalid WhatsApp webhook payload.', 400);
        }

        $signature = $request->header('X-Hub-Signature-256', '');

        if (! is_string($signature) || ! $this->webhookService->receive($rawPayload, $signature, $payload)) {
            return response('Invalid webhook signature.', 403);
        }

        return response('EVENT_RECEIVED', 200);
    }
}
