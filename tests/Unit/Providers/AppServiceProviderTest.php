<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

it('enforces production password defaults', function (): void {
    $previousEnvironment = app()->environment();

    app()->detectEnvironment(static fn (): string => 'production');

    try {
        $validator = Validator::make(
            ['password' => 'Aa1!bcDEFxy'],
            ['password' => [Password::defaults()]],
        );

        expect($validator->errors()->get('password'))
            ->toContain(__('validation.min.string', ['attribute' => 'password', 'min' => 12]));
    } finally {
        app()->detectEnvironment(static fn (): string => $previousEnvironment);
    }
});
