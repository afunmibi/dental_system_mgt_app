<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::where('slug', 'admin')->first();
        $dentistRole = Role::where('slug', 'dentist')->first();
        $nurseRole = Role::where('slug', 'dental_nurse')->first();
        $receptionistRole = Role::where('slug', 'receptionist')->first();
        $accountantRole = Role::where('slug', 'accountant')->first();
        $labRole = Role::where('slug', 'lab_technician')->first();
        $radioRole = Role::where('slug', 'radiographer')->first();

        $users = [
            ['name' => 'Admin', 'username' => 'admin', 'email' => 'admin@dentalhospital.com', 'password' => 'password', 'role_id' => $adminRole->id, 'is_active' => true],
            ['name' => 'Dr. Smith', 'username' => 'drsmith', 'email' => 'drsmith@dentalhospital.com', 'password' => 'password', 'role_id' => $dentistRole->id, 'is_active' => true, 'specialization' => 'General Dentistry'],
            ['name' => 'Dr. Johnson', 'username' => 'drjohnson', 'email' => 'drjohnson@dentalhospital.com', 'password' => 'password', 'role_id' => $dentistRole->id, 'is_active' => true, 'specialization' => 'Orthodontics'],
            ['name' => 'Nurse Anne', 'username' => 'nurseanne', 'email' => 'nurseanne@dentalhospital.com', 'password' => 'password', 'role_id' => $nurseRole->id, 'is_active' => true],
            ['name' => 'Nurse Betty', 'username' => 'nursebetty', 'email' => 'nursebetty@dentalhospital.com', 'password' => 'password', 'role_id' => $nurseRole->id, 'is_active' => true],
            ['name' => 'Receptionist Clara', 'username' => 'clara', 'email' => 'clara@dentalhospital.com', 'password' => 'password', 'role_id' => $receptionistRole->id, 'is_active' => true],
            ['name' => 'Accountant David', 'username' => 'david', 'email' => 'david@dentalhospital.com', 'password' => 'password', 'role_id' => $accountantRole->id, 'is_active' => true],
            ['name' => 'Lab Tech Evans', 'username' => 'evans', 'email' => 'evans@dentalhospital.com', 'password' => 'password', 'role_id' => $labRole->id, 'is_active' => true],
            ['name' => 'Radiographer Frank', 'username' => 'frank', 'email' => 'frank@dentalhospital.com', 'password' => 'password', 'role_id' => $radioRole->id, 'is_active' => true],
        ];

        foreach ($users as $user) {
            $user['employee_id'] = User::generateEmployeeId();
            User::create($user);
        }
    }
}
