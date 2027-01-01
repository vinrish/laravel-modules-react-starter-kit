<?php

declare(strict_types=1);

namespace Modules\Communications\Enums;

enum EmailEncryption: string
{
    case StartTls = 'starttls';
    case Ssl = 'ssl';
    case None = 'none';

    public function label(): string
    {
        return match ($this) {
            self::StartTls => 'STARTTLS',
            self::Ssl => 'SSL/TLS',
            self::None => 'None',
        };
    }

    public function scheme(): string
    {
        return $this === self::Ssl ? 'smtps' : 'smtp';
    }

    public function usesAutoTls(): bool
    {
        return $this !== self::None;
    }

    public function requiresTls(): bool
    {
        return $this === self::StartTls;
    }
}
