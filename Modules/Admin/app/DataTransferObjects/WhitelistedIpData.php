<?php

declare(strict_types=1);

namespace Modules\Admin\DataTransferObjects;

use Illuminate\Foundation\Http\FormRequest;

final readonly class WhitelistedIpData
{
    public function __construct(
        public string $ipAddress,
        public string $label,
        public ?string $description = null,
        public bool $isActive = true,
    ) {}

    /**
     * Create a DTO instance from a FormRequest.
     */
    public static function fromRequest(FormRequest $request): self
    {
        return new self(
            ipAddress: mb_trim((string) $request->validated('ip_address')),
            label: mb_trim((string) $request->validated('label')),
            description: $request->validated('description') ? mb_trim((string) $request->validated('description')) : null,
            isActive: (bool) ($request->validated('is_active', true)),
        );
    }

    /**
     * Create a DTO instance from an array.
     *
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            ipAddress: mb_trim((string) $data['ip_address']),
            label: mb_trim((string) $data['label']),
            description: isset($data['description']) ? mb_trim((string) $data['description']) : null,
            isActive: (bool) ($data['is_active'] ?? true),
        );
    }
}
