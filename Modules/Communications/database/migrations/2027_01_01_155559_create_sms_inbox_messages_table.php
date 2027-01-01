<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sms_inbox_messages', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('sms_gateway_id')->nullable()->constrained('sms_gateways')->nullOnDelete();
            $table->string('message_id', 64)->unique();
            $table->string('provider_message_id')->nullable();
            $table->string('contact_number', 191);
            $table->string('sender_number', 191);
            $table->string('recipient_number', 191);
            $table->longText('body');
            $table->string('direction', 16);
            $table->timestamp('message_at')->nullable();
            $table->timestamps();
            $table->index(['sms_gateway_id', 'contact_number', 'message_at'], 'sms_inbox_thread_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sms_inbox_messages');
    }
};
