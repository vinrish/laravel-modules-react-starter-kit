<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Requests\Email;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Communications\Models\EmailGateway;

final class ReplyToEmailConversationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('reply', EmailGateway::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'gateway_id' => ['required', 'integer', 'exists:email_gateways,id'],
            'contact_email' => ['required', 'email', 'max:255'],
            'message' => ['required', 'string', 'max:50000'],
        ];
    }
}
