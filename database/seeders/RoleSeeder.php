<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['name' => 'Administrator', 'slug' => 'admin', 'description' => 'System Administrator'],
            ['name' => 'Dentist', 'slug' => 'dentist', 'description' => 'Dental Doctor'],
            ['name' => 'Dental Nurse', 'slug' => 'dental_nurse', 'description' => 'Dental Nurse/Assistant'],
            ['name' => 'Receptionist', 'slug' => 'receptionist', 'description' => 'Front Desk'],
            ['name' => 'Accountant', 'slug' => 'accountant', 'description' => 'Billing & Finance'],
            ['name' => 'Lab Technician', 'slug' => 'lab_technician', 'description' => 'Dental Lab Technician'],
            ['name' => 'Radiographer', 'slug' => 'radiographer', 'description' => 'X-ray/Imaging Technician'],
            ['name' => 'Pharmacist', 'slug' => 'pharmacist', 'description' => 'Pharmacy / Dispensing'],
        ];

        foreach ($roles as $role) {
            Role::create($role);
        }
    }
}
