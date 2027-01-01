<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('whatsapp_incoming_messages', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('whatsapp_gateway_id')->nullable()->constrained('whatsapp_gateways')->nullOnDelete();
            $table->string('message_id')->unique();
            $table->string('sender_id', 191);
            $table->string('sender_user_id', 191)->nullable();
            $table->string('sender_name')->nullable();
            $table->string('type', 64);
            $table->longText('text')->nullable();
            $table->string('media_id')->nullable();
            $table->json('payload');
            $table->timestamp('message_at')->nullable()->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('whatsapp_incoming_messages');
    }
};
