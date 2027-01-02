<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Services\ImageService;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $latestVerification = \App\Models\SellerVerification::where('user_id', $user->id)
            ->latest()
            ->first();

        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $user instanceof MustVerifyEmail,
            'status' => session('status'),
            'verification' => $latestVerification,
            'banyuwangiRegions' => config('banyuwangi_regions'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request, ImageService $imageService): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validated();
        unset($validated['profile_photo'], $validated['remove_profile_photo']);
        $user->fill($validated);

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        // Update field tambahan
        $user->whatsapp_number = $request->input('whatsapp_number');
        $user->desa = $request->input('desa');
        $user->kecamatan = $request->input('kecamatan');
        $user->address = $request->input('address');

        if ($request->boolean('remove_profile_photo')) {
            if ($user->profile_photo && ! str_starts_with($user->profile_photo, 'http')) {
                Storage::disk('public')->delete($user->profile_photo);
            }
            $user->profile_photo = null;
        } elseif ($request->hasFile('profile_photo')) {
            if ($user->profile_photo && ! str_starts_with($user->profile_photo, 'http')) {
                Storage::disk('public')->delete($user->profile_photo);
            }
            $user->profile_photo = $imageService->storeOptimized(
                $request->file('profile_photo'),
                'profiles',
                600,
                82
            );
        }

        $user->save();

        return Redirect::route('profile.edit')->with('success', 'Profil dan foto berhasil diperbarui!');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}