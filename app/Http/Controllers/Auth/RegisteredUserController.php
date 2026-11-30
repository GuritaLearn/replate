<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        // Ambil daftar desa & kecamatan unik yang sudah ada di database sebagai referensi
        $activeVillages = User::whereNotNull('desa')
            ->whereNotNull('kecamatan')
            ->select('desa', 'kecamatan')
            ->distinct()
            ->orderBy('kecamatan')
            ->orderBy('desa')
            ->get();

        return Inertia::render('Auth/Register', [
            'activeVillages' => $activeVillages,
        ]);
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'desa' => 'required|string|max:255',
            'kecamatan' => 'required|string|max:255',
            'address' => 'required|string|max:500',
            'whatsapp_number' => 'nullable|string|max:20',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'desa' => trim($request->desa),
            'kecamatan' => trim($request->kecamatan),
            'address' => trim($request->address),
            'whatsapp_number' => $request->filled('whatsapp_number') ? trim($request->whatsapp_number) : null,
        ]);

        event(new Registered($user));

        Auth::login($user);

        return redirect(route('dashboard', absolute: false));
    }
}
