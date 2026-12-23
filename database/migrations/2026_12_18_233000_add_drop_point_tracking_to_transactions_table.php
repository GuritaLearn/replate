<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tambah pencatatan waktu penitipan dan batas ambil di Pos Drop Point.
     */
    public function up(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->timestamp('dropped_off_at')->nullable()->after('completed_at');
            $table->timestamp('pickup_deadline_at')->nullable()->after('dropped_off_at');
        });
    }

    /**
     * Kembalikan kolom drop point pada tabel transactions.
     */
    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropColumn(['dropped_off_at', 'pickup_deadline_at']);
        });
    }
};
