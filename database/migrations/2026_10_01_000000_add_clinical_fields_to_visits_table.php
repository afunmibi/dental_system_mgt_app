<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('visits', function (Blueprint $table) {
            $table->text('history_presenting_illness')->nullable()->after('complaint');
            $table->text('clinical_findings')->nullable()->after('history_presenting_illness');
            $table->text('diagnosis')->nullable()->after('clinical_findings');
            $table->text('treatment_notes')->nullable()->after('diagnosis');
        });
    }

    public function down(): void
    {
        Schema::table('visits', function (Blueprint $table) {
            $table->dropColumn([
                'history_presenting_illness',
                'clinical_findings',
                'diagnosis',
                'treatment_notes',
            ]);
        });
    }
};
