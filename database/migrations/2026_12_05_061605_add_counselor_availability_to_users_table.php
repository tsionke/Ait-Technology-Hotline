<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('availability_status')
                ->default('offline');

            $table->timestamp('last_seen_at')->nullable();

            $table->index('availability_status');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['availability_status']);

            $table->dropColumn([
                'availability_status',
                'last_seen_at',
            ]);
        });
    }
};