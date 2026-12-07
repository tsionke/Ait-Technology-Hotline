<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('calls', function (Blueprint $table) {
            $table->id();

            $table->string('call_reference')->unique();

            // Caller information
            $table->string('caller_name')->nullable();
            $table->string('caller_phone')->nullable();
            $table->string('caller_gender')->nullable();
            $table->unsignedTinyInteger('caller_age')->nullable();

            // Call handling
            $table->foreignId('counselor_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->dateTime('started_at');
            $table->dateTime('ended_at')->nullable();
            $table->unsignedInteger('duration_seconds')->default(0);

            // Call classification
            $table->string('presenting_issue')->nullable();
            $table->text('presenting_issue_details')->nullable();

            // Disposition and outcome
            $table->string('disposition')->nullable();
            $table->text('outcome_notes')->nullable();

            // Session logging
            $table->text('session_notes')->nullable();
            $table->string('session_status')->default('in_progress');

            // Case connection
            $table->foreignId('counseling_case_id')
                ->nullable()
                ->constrained('counseling_cases')
                ->nullOnDelete();

            $table->string('status')->default('in_progress');
            $table->timestamps();

            $table->index(['counselor_id', 'started_at']);
            $table->index(['status', 'started_at']);
            $table->index('disposition');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('calls');
    }
};

