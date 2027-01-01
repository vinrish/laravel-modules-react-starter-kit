<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('email_inbox_messages', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('email_gateway_id')->nullable()->constrained('email_gateways')->nullOnDelete();
            $table->string('message_id', 64)->unique();
            $table->string('provider_message_id')->nullable();
            $table->string('contact_email');
            $table->string('sender_email');
            $table->string('recipient_email');
            $table->string('sender_name')->nullable();
            $table->string('subject')->default('');
            $table->longText('body');
            $table->string('direction', 16);
            $table->timestamp('message_at')->nullable();
            $table->timestamps();
            $table->index(['email_gateway_id', 'contact_email', 'message_at'], 'email_inbox_thread_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('email_inbox_messages');
    }
};
