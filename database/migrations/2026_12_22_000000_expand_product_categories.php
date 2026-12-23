<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('category', 50)->change();
        });

        DB::table('products')
            ->where('category', 'mentah')
            ->where('condition', 'layak_pakan_kompos')
            ->update(['category' => 'sisa_organik']);

        DB::table('products')
            ->where('category', 'mentah')
            ->update(['category' => 'bahan_pokok']);

        DB::table('products')
            ->where('category', 'hasil_bumi')
            ->update(['category' => 'sayur_buah']);

        DB::table('products')
            ->where('category', 'olahan')
            ->update(['category' => 'olahan_umkm']);
    }

    public function down(): void
    {
        DB::table('products')
            ->where('category', 'sisa_organik')
            ->update(['category' => 'mentah']);

        DB::table('products')
            ->whereIn('category', ['bahan_pokok', 'siap_santap', 'roti_kemasan'])
            ->update(['category' => 'mentah']);

        DB::table('products')
            ->where('category', 'sayur_buah')
            ->update(['category' => 'hasil_bumi']);

        DB::table('products')
            ->where('category', 'olahan_umkm')
            ->update(['category' => 'olahan']);

        Schema::table('products', function (Blueprint $table) {
            $table->enum('category', ['mentah', 'olahan', 'hasil_bumi'])->change();
        });
    }
};
