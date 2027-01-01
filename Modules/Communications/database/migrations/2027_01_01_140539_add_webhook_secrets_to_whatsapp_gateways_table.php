<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('whatsapp_gateways', function (Blueprint $table): void {
            $table->text('app_secret')->nullable();
            $table->text('webhook_verify_token')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('whatsapp_gateways', function (Blueprint $table): void {
            $table->dropColumn(['app_secret', 'webhook_verify_token']);
        });
    }
};
