<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Menyimpan path relatif file di disk "public", bukan URL penuh, supaya
     * URL publik dapat dibentuk ulang jika domain/APP_URL berubah.
     */
    public function up(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->string('thumbnail')->nullable()->after('release_year');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->dropColumn('thumbnail');
        });
    }
};
