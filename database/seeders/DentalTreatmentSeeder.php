<?php

namespace Database\Seeders;

use App\Models\DentalTreatment;
use Illuminate\Database\Seeder;

class DentalTreatmentSeeder extends Seeder
{
    public function run(): void
    {
        $treatments = [
            // Examinations & Diagnostics
            ['name' => 'Comprehensive Oral Examination', 'category' => 'Examination', 'fee' => 50.00],
            ['name' => 'Consultation', 'category' => 'Examination', 'fee' => 35.00],
            ['name' => 'Emergency Examination', 'category' => 'Examination', 'fee' => 45.00],
            ['name' => 'Digital X-Ray - Periapical', 'category' => 'Radiology', 'fee' => 25.00],
            ['name' => 'Digital X-Ray - Panoramic (OPG)', 'category' => 'Radiology', 'fee' => 60.00],
            ['name' => 'CBCT Scan', 'category' => 'Radiology', 'fee' => 200.00],
            ['name' => 'Bitewing X-Ray', 'category' => 'Radiology', 'fee' => 30.00],
            ['name' => 'Cephalometric X-Ray', 'category' => 'Radiology', 'fee' => 55.00],

            // Restorative
            ['name' => 'Composite Filling (1 surface)', 'category' => 'Restorative', 'fee' => 80.00],
            ['name' => 'Composite Filling (2 surfaces)', 'category' => 'Restorative', 'fee' => 120.00],
            ['name' => 'Composite Filling (3 surfaces)', 'category' => 'Restorative', 'fee' => 160.00],
            ['name' => 'Glass Ionomer Filling', 'category' => 'Restorative', 'fee' => 60.00],
            ['name' => 'Amalgam Filling', 'category' => 'Restorative', 'fee' => 70.00],

            // Endodontics
            ['name' => 'Root Canal Treatment - Anterior', 'category' => 'Endodontics', 'fee' => 300.00],
            ['name' => 'Root Canal Treatment - Premolar', 'category' => 'Endodontics', 'fee' => 400.00],
            ['name' => 'Root Canal Treatment - Molar', 'category' => 'Endodontics', 'fee' => 600.00],
            ['name' => 'Root Canal Retreatment', 'category' => 'Endodontics', 'fee' => 500.00],
            ['name' => 'Pulpotomy', 'category' => 'Endodontics', 'fee' => 100.00],
            ['name' => 'Pulpectomy', 'category' => 'Endodontics', 'fee' => 150.00],

            // Oral Surgery
            ['name' => 'Simple Extraction', 'category' => 'Oral Surgery', 'fee' => 80.00],
            ['name' => 'Surgical Extraction', 'category' => 'Oral Surgery', 'fee' => 200.00],
            ['name' => 'Impacted Wisdom Tooth Removal', 'category' => 'Oral Surgery', 'fee' => 400.00],
            ['name' => 'Surgical Exposure of Tooth', 'category' => 'Oral Surgery', 'fee' => 250.00],
            ['name' => 'Alveoloplasty', 'category' => 'Oral Surgery', 'fee' => 150.00],
            ['name' => 'Biopsy', 'category' => 'Oral Surgery', 'fee' => 180.00],

            // Periodontics
            ['name' => 'Scaling & Polishing', 'category' => 'Periodontics', 'fee' => 60.00],
            ['name' => 'Root Planing (per quadrant)', 'category' => 'Periodontics', 'fee' => 100.00],
            ['name' => 'Periodontal Flap Surgery', 'category' => 'Periodontics', 'fee' => 350.00],
            ['name' => 'Gingivectomy', 'category' => 'Periodontics', 'fee' => 200.00],
            ['name' => 'Crown Lengthening', 'category' => 'Periodontics', 'fee' => 250.00],

            // Prosthodontics
            ['name' => 'Metal Crown', 'category' => 'Prosthodontics', 'fee' => 400.00],
            ['name' => 'Porcelain Fused to Metal Crown', 'category' => 'Prosthodontics', 'fee' => 500.00],
            ['name' => 'Zirconia Crown', 'category' => 'Prosthodontics', 'fee' => 700.00],
            ['name' => 'E-Max Crown', 'category' => 'Prosthodontics', 'fee' => 650.00],
            ['name' => 'Porcelain Veneer', 'category' => 'Prosthodontics', 'fee' => 500.00],
            ['name' => 'Composite Veneer', 'category' => 'Prosthodontics', 'fee' => 250.00],
            ['name' => 'Partial Denture - Acrylic', 'category' => 'Prosthodontics', 'fee' => 300.00],
            ['name' => 'Partial Denture - Chrome Cobalt', 'category' => 'Prosthodontics', 'fee' => 600.00],
            ['name' => 'Complete Denture - Upper', 'category' => 'Prosthodontics', 'fee' => 800.00],
            ['name' => 'Complete Denture - Lower', 'category' => 'Prosthodontics', 'fee' => 800.00],
            ['name' => 'Denture Repair', 'category' => 'Prosthodontics', 'fee' => 100.00],
            ['name' => 'Denture Reline', 'category' => 'Prosthodontics', 'fee' => 150.00],

            // Orthodontics
            ['name' => 'Orthodontic Consultation', 'category' => 'Orthodontics', 'fee' => 50.00],
            ['name' => 'Fixed Braces (per arch)', 'category' => 'Orthodontics', 'fee' => 1500.00],
            ['name' => 'Clear Aligners (per arch)', 'category' => 'Orthodontics', 'fee' => 2000.00],
            ['name' => 'Retainer - Fixed', 'category' => 'Orthodontics', 'fee' => 200.00],
            ['name' => 'Retainer - Removable', 'category' => 'Orthodontics', 'fee' => 150.00],
            ['name' => 'Space Maintainer', 'category' => 'Orthodontics', 'fee' => 180.00],

            // Implants
            ['name' => 'Implant Placement', 'category' => 'Implants', 'fee' => 1500.00],
            ['name' => 'Implant Crown', 'category' => 'Implants', 'fee' => 800.00],
            ['name' => 'Implant Abutment', 'category' => 'Implants', 'fee' => 400.00],
            ['name' => 'Bone Grafting', 'category' => 'Implants', 'fee' => 500.00],
            ['name' => 'Sinus Lift', 'category' => 'Implants', 'fee' => 800.00],

            // Pediatric Dentistry
            ['name' => 'Pediatric Examination', 'category' => 'Pediatric', 'fee' => 40.00],
            ['name' => 'Fluoride Application', 'category' => 'Pediatric', 'fee' => 30.00],
            ['name' => 'Fissure Sealant (per tooth)', 'category' => 'Pediatric', 'fee' => 25.00],
            ['name' => 'Pulpectomy (Primary Tooth)', 'category' => 'Pediatric', 'fee' => 80.00],
            ['name' => 'Stainless Steel Crown (Primary)', 'category' => 'Pediatric', 'fee' => 120.00],

            // Other
            ['name' => 'Teeth Whitening (per arch)', 'category' => 'Cosmetic', 'fee' => 300.00],
            ['name' => 'Bleaching Tray', 'category' => 'Cosmetic', 'fee' => 100.00],
            ['name' => 'Night Guard', 'category' => 'Other', 'fee' => 200.00],
            ['name' => 'Mouth Guard', 'category' => 'Other', 'fee' => 150.00],
            ['name' => 'Desensitizing Treatment', 'category' => 'Other', 'fee' => 40.00],
        ];

        foreach ($treatments as $t) {
            DentalTreatment::create(array_merge($t, ['description' => '', 'is_active' => true]));
        }
    }
}
