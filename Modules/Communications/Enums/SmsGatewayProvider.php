<?php

declare(strict_types=1);

namespace Modules\Communications\Enums;

enum SmsGatewayProvider: string
{
    case Twilio = 'twilio';
    case Nexmo = 'nexmo';
    case Talksasa = 'talksasa';

    public function label(): string
    {
        return match ($this) {
            self::Twilio => 'Twilio',
            self::Nexmo => 'Nexmo (Vonage)',
            self::Talksasa => 'Talksasa',
        };
    }

    /**
     * @return list<array{key: string, label: string, secret: bool}>
     */
    public function credentialFields(): array
    {
        return match ($this) {
            self::Twilio => [
                ['key' => 'account_sid', 'label' => 'Account SID', 'secret' => false],
                ['key' => 'auth_token', 'label' => 'Auth Token', 'secret' => true],
                ['key' => 'from', 'label' => 'From Number', 'secret' => false],
            ],
            self::Nexmo => [
                ['key' => 'api_key', 'label' => 'API Key', 'secret' => false],
                ['key' => 'api_secret', 'label' => 'API Secret', 'secret' => true],
                ['key' => 'from', 'label' => 'From', 'secret' => false],
            ],
            self::Talksasa => [
                ['key' => 'api_token', 'label' => 'API Token', 'secret' => true],
                ['key' => 'sender_id', 'label' => 'Sender ID', 'secret' => false],
            ],
        };
    }

    public function credentialMaxLength(string $key, ?string $value): int
    {
        if ($this === self::Talksasa && $key === 'sender_id') {
            return is_string($value) && preg_match('/\p{L}/u', $value) === 1 ? 11 : 20;
        }

        return 1024;
    }
}
