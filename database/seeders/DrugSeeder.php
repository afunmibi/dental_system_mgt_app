<?php

namespace Database\Seeders;

use App\Models\Drug;
use Illuminate\Database\Seeder;

class DrugSeeder extends Seeder
{
    public function run(): void
    {
        $drugs = [
            // Analgesics
            ['name' => 'Paracetamol', 'strength' => '500mg', 'form' => 'Tablet', 'category' => 'Analgesic', 'unit_price' => 50],
            ['name' => 'Ibuprofen', 'strength' => '400mg', 'form' => 'Tablet', 'category' => 'Analgesic', 'unit_price' => 80],
            ['name' => 'Diclofenac', 'strength' => '50mg', 'form' => 'Tablet', 'category' => 'Analgesic', 'unit_price' => 120],
            ['name' => 'Tramadol', 'strength' => '50mg', 'form' => 'Capsule', 'category' => 'Analgesic', 'unit_price' => 200],
            // Antibiotics
            ['name' => 'Amoxicillin', 'strength' => '500mg', 'form' => 'Capsule', 'category' => 'Antibiotic', 'unit_price' => 150],
            ['name' => 'Amoxicillin/Clavulanate', 'strength' => '625mg', 'form' => 'Tablet', 'category' => 'Antibiotic', 'unit_price' => 300],
            ['name' => 'Metronidazole', 'strength' => '400mg', 'form' => 'Tablet', 'category' => 'Antibiotic', 'unit_price' => 100],
            ['name' => 'Azithromycin', 'strength' => '500mg', 'form' => 'Tablet', 'category' => 'Antibiotic', 'unit_price' => 450],
            // Antiseptics / rinses
            ['name' => 'Chlorhexidine Mouthwash', 'strength' => '0.2%', 'form' => 'Mouthwash', 'category' => 'Antiseptic', 'unit_price' => 800],
            ['name' => 'Hydrogen Peroxide Rinse', 'strength' => '3%', 'form' => 'Mouthwash', 'category' => 'Antiseptic', 'unit_price' => 500],
            ['name' => 'Povidone-Iodine', 'strength' => '10%', 'form' => 'Solution', 'category' => 'Antiseptic', 'unit_price' => 600],
            // Anaesthetics
            ['name' => 'Lignocaine Gel', 'strength' => '2%', 'form' => 'Gel', 'category' => 'Anaesthetic', 'unit_price' => 700],
            ['name' => 'Lignocaine Injection', 'strength' => '2%', 'form' => 'Injection', 'category' => 'Anaesthetic', 'unit_price' => 350],
            // Others
            ['name' => 'Fluconazole', 'strength' => '150mg', 'form' => 'Capsule', 'category' => 'Antifungal', 'unit_price' => 400],
            ['name' => 'Vitamin C', 'strength' => '100mg', 'form' => 'Tablet', 'category' => 'Supplement', 'unit_price' => 60],
        ];

        foreach ($drugs as $drug) {
            Drug::create(array_merge($drug, ['is_active' => true]));
        }
    }
}
