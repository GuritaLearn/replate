<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('products')
            ->where('category', 'roti_kemasan')
            ->update(['category' => 'roti_kue']);

        DB::table('products')
            ->where('category', 'sayur_buah')
            ->update(['category' => 'sayur']);
    }

    public function down(): void
    {
        DB::table('products')
            ->where('category', 'roti_kue')
            ->update(['category' => 'roti_kemasan']);

        DB::table('products')
            ->where('category', 'sayur')
            ->update(['category' => 'sayur_buah']);
    }
};
