<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends BaseController
{
    public function login(Request $request)
    {
        $request->validate(['login' => 'required|string', 'password' => 'required|string']);

        $user = User::with('role')
            ->where(function ($q) use ($request) {
                $q->where('username', $request->login)->orWhere('email', $request->login);
            })
            ->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages(['login' => ['Invalid credentials']]);
        }

        if (!$user->is_active) {
            return $this->sendError('Account is deactivated.', [], 403);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return $this->sendResponse(['user' => $user, 'token' => $token], 'Login successful');
    }

    public function user(Request $request)
    {
        return $this->sendResponse($request->user()->load('role'));
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => 'sometimes|string|max:100',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:255',
            'date_of_birth' => 'nullable|date',
            'gender' => 'nullable|in:male,female',
            'password' => 'nullable|string|min:8',
        ]);

        if (!empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $user->update($validated);

        return $this->sendResponse($user->fresh()->load('role'), 'Profile updated');
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();
        return $this->sendResponse(null, 'Logged out');
    }
}
