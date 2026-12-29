<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use App\Models\Role;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminController extends BaseController
{
    public function dashboard()
    {
        $users = User::with('role')->get()->groupBy(fn($u) => $u->role?->slug ?? 'none')->map(fn($g) => $g->count());
        return $this->sendResponse([
            'total_users' => User::count(),
            'active_users' => User::where('is_active', true)->count(),
            'users_by_role' => $users,
        ]);
    }

    public function users()
    {
        return $this->sendResponse(User::with('role')->orderBy('name')->paginate(20));
    }

    public function storeUser(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'username' => 'required|string|max:50|unique:users,username',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'role_id' => 'required|exists:roles,id',
            'phone' => 'nullable|string|max:20',
            'specialization' => 'nullable|string|max:100',
        ]);

        $validated['password'] = Hash::make($validated['password']);
        $validated['employee_id'] = User::generateEmployeeId();
        $validated['is_active'] = true;

        return $this->sendResponse(User::create($validated)->load('role'), 'User created', 201);
    }

    public function updateUser(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'role_id' => 'required|exists:roles,id',
            'phone' => 'nullable|string|max:20',
            'is_active' => 'boolean',
            'specialization' => 'nullable|string|max:100',
        ]);

        if ($request->filled('password')) {
            $request->validate(['password' => 'string|min:8']);
            $validated['password'] = Hash::make($request->password);
        }

        $user->update($validated);
        return $this->sendResponse($user->fresh()->load('role'), 'User updated');
    }

    public function roles()
    {
        return $this->sendResponse(Role::all());
    }

    public function storeRole(Request $request)
    {
        return $this->sendResponse(Role::create($request->validate([
            'name' => 'required|string|max:50',
            'slug' => 'required|string|max:50|unique:roles,slug',
            'description' => 'nullable|string',
        ])), 'Role created', 201);
    }

    public function settings()
    {
        return $this->sendResponse(Setting::all()->pluck('value', 'key'));
    }

    /**
     * Public (unauthenticated) branding/settings payload consumed by the SPA
     * on boot so the company name, address, phone and currency are global.
     */
    public function publicSettings()
    {
        $settings = Setting::whereIn('key', [
            'hospital_name', 'hospital_address', 'hospital_phone', 'hospital_email', 'currency',
        ])->pluck('value', 'key');

        return $this->sendResponse([
            'hospital_name' => $settings['hospital_name'] ?? 'Dental Specialist Hospital',
            'hospital_address' => $settings['hospital_address'] ?? '',
            'hospital_phone' => $settings['hospital_phone'] ?? '',
            'hospital_email' => $settings['hospital_email'] ?? '',
            'currency' => $settings['currency'] ?? 'NGN',
        ]);
    }

    public function updateSettings(Request $request)
    {
        $request->validate(['settings' => 'required|array', 'settings.*.key' => 'required|string', 'settings.*.value' => 'nullable|string']);
        foreach ($request->settings as $setting) {
            Setting::setValue($setting['key'], $setting['value']);
        }
        return $this->sendResponse(null, 'Settings updated');
    }
}
