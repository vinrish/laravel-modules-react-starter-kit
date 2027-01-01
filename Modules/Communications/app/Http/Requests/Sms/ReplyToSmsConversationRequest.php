<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Requests\Sms;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Communications\Models\SmsGateway;

final class ReplyToSmsConversationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('reply', SmsGateway::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'gateway_id' => ['required', 'integer', 'exists:sms_gateways,id'],
            'contact_number' => ['required', 'string', 'max:191'],
            'message' => ['required', 'string', 'max:4096'],
        ];
    }
}
