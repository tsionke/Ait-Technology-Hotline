<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('referral_follow_ups', function (Blueprint $table) {
            $table->id();

            $table->foreignId('referral_id')
                ->constrained('referrals')
                ->cascadeOnDelete();

            $table->date('follow_up_date');
            $table->string('follow_up_method')->default('phone');
            $table->text('description');
            $table->text('outcome')->nullable();
            $table->date('next_follow_up_date')->nullable();

            $table->foreignId('created_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();

            $table->index(['referral_id', 'follow_up_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('referral_follow_ups');
    }
};
