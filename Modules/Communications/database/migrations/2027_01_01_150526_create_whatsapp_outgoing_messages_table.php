<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('whatsapp_outgoing_messages', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('whatsapp_gateway_id')->nullable()->constrained('whatsapp_gateways')->nullOnDelete();
            $table->string('message_id')->unique();
            $table->string('recipient_id', 191);
            $table->longText('text');
            $table->timestamp('message_at')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('whatsapp_outgoing_messages');
    }
};
