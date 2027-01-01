<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Requests\WhatsApp;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Communications\Models\WhatsAppGateway;

final class ReplyToWhatsAppConversationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('reply', WhatsAppGateway::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'gateway_id' => ['required', 'integer', 'exists:whatsapp_gateways,id'],
            'recipient_id' => ['required', 'string', 'max:191'],
            'message' => ['required', 'string', 'max:4096'],
        ];
    }
}
