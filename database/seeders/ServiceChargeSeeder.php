<?php

namespace Database\Seeders;

use App\Models\ServiceCharge;
use Illuminate\Database\Seeder;

class ServiceChargeSeeder extends Seeder
{
    public function run(): void
    {
        $charges = [
            ['name' => 'Consultation Fee', 'type' => 'consultation', 'amount' => 35.00],
            ['name' => 'Emergency Fee', 'type' => 'emergency', 'amount' => 50.00],
            ['name' => 'Follow-up Fee', 'type' => 'follow_up', 'amount' => 25.00],
            ['name' => 'Local Anesthesia', 'type' => 'misc', 'amount' => 15.00],
            ['name' => 'Sterilization Fee', 'type' => 'misc', 'amount' => 10.00],
            ['name' => 'Late Cancellation Fee', 'type' => 'penalty', 'amount' => 20.00],
        ];

        foreach ($charges as $charge) {
            ServiceCharge::create(array_merge($charge, ['is_active' => true]));
        }
    }
}
