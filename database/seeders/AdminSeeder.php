<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\Staff;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $admin = Staff::firstOrCreate(
            ['email' => 'admin@kargomood.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password'),
            ]
        );

        $role = Role::firstOrCreate(['name' => 'Admin']);

        if (! $admin->roles()->where('roles.id', $role->id)->exists()) {
            $admin->roles()->attach($role);
        }
    }
}
