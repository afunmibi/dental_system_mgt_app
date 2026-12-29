<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('roles')->updateOrInsert(
            ['slug' => 'pharmacist'],
            ['name' => 'Pharmacist', 'description' => 'Pharmacy / Dispensing', 'updated_at' => now(), 'created_at' => now()]
        );
    }

    public function down(): void
    {
        DB::table('roles')->where('slug', 'pharmacist')->delete();
    }
};
