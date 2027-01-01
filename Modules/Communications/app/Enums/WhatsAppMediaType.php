<?php

declare(strict_types=1);

namespace Modules\Communications\Enums;

enum WhatsAppMediaType: string
{
    case Audio = 'audio';
    case Document = 'document';
    case Image = 'image';
    case Sticker = 'sticker';
    case Video = 'video';

    public function supportsCaption(): bool
    {
        return in_array($this, [self::Document, self::Image, self::Video], true);
    }
}
