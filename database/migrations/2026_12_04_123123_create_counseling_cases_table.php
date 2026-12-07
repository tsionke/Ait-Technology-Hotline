<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('counseling_cases', function (Blueprint $table) {
            $table->id();

            // Case identification
            $table->string('case_number')->unique();
            $table->string('subject');
            $table->text('description')->nullable();

            // Client information
            $table->boolean('is_anonymous')->default(true);
            $table->string('client_name')->nullable();
            $table->string('client_phone')->nullable();
            $table->string('client_email')->nullable();

            // Case management
            $table->string('priority')->default('medium');
            $table->string('status')->default('open');

            // Counselor assignment and creator
            $table->foreignId('assigned_to')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->foreignId('created_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Case lifecycle
            $table->timestamp('resolved_at')->nullable();
            $table->timestamp('closed_at')->nullable();

            $table->timestamps();

            $table->index(['status', 'priority']);
            $table->index('is_anonymous');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('counseling_cases');
    }
};
