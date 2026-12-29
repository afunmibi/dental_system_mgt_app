<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('drugs', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('strength')->nullable();
            $table->string('form')->nullable();          // tablet, syrup, gel...
            $table->string('category')->nullable();      // analgesic, antibiotic...
            $table->decimal('unit_price', 10, 2)->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('prescription_items', function (Blueprint $table) {
            $table->foreignId('drug_id')->nullable()->after('prescription_id')->constrained('drugs')->nullOnDelete();
            $table->decimal('unit_price', 10, 2)->default(0)->after('quantity');
            $table->decimal('total', 10, 2)->default(0)->after('unit_price');
        });

        Schema::table('prescriptions', function (Blueprint $table) {
            $table->dateTime('dispensed_at')->nullable()->after('status');
            $table->foreignId('dispensed_by')->nullable()->after('dispensed_at')->constrained('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('prescriptions', function (Blueprint $table) {
            $table->dropConstrainedForeignId('dispensed_by');
            $table->dropColumn('dispensed_at');
        });

        Schema::table('prescription_items', function (Blueprint $table) {
            $table->dropConstrainedForeignId('drug_id');
            $table->dropColumn(['unit_price', 'total']);
        });

        Schema::dropIfExists('drugs');
    }
};
