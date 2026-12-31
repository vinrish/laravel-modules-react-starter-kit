<?php

declare(strict_types=1);

namespace Modules\UserManagement\DataTransferObjects;

use Illuminate\Foundation\Http\FormRequest;

final readonly class UserData
{
    /**
     * @param  array<int, string>|null  $roles
     */
    public function __construct(
        public string $name,
        public string $email,
        public ?string $password = null,
        public ?array $roles = null,
        public ?bool $isActive = null,
    ) {}

    /**
     * Create a DTO instance from a FormRequest.
     */
    public static function fromRequest(FormRequest $request): self
    {
        /** @var array<int, string>|null $roles */
        $roles = $request->validated('roles');

        return new self(
            name: (string) $request->validated('name'),
            email: (string) $request->validated('email'),
            password: $request->validated('password') ? (string) $request->validated('password') : null,
            roles: $roles,
            isActive: $request->validated('is_active') === null
                ? null
                : (bool) $request->validated('is_active'),
        );
    }

    /**
     * Create a DTO instance from an array.
     *
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        /** @var array<int, string>|null $roles */
        $roles = $data['roles'] ?? null;

        return new self(
            name: (string) $data['name'],
            email: (string) $data['email'],
            password: isset($data['password']) ? (string) $data['password'] : null,
            roles: $roles,
            isActive: array_key_exists('is_active', $data) ? (bool) $data['is_active'] : null,
        );
    }
}
