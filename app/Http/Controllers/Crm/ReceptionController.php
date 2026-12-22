<?php

namespace App\Http\Controllers\Crm;

use App\Http\Controllers\Controller;
use App\Models\Gym;
use App\Models\GymVisit;
use App\Models\User;
use App\Services\Crm\Access;
use App\Services\GymVisitService;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReceptionController extends Controller
{
    public function enter(Request $request, Gym $gym, GymVisitService $visits): RedirectResponse
    {
        $request->validate(['email' => 'required|email|max:255', 'photo' => 'nullable|image|mimes:jpeg,png,webp|max:1536|dimensions:min_width=80,min_height=80,max_width=4096,max_height=4096']);
        $email = $request->input('email');
        $member = User::where('email', $request->attributes->has('demoWorkspace') ? mb_strtolower($email) : $email)
            ->whereHas('memberships.membershipPlan', fn ($query) => $query->where('gym_id', $gym->id))->lockForUpdate()->first();
        if (! $member) {
            throw ValidationException::withMessages(['email' => 'Nu există contract în această sală pentru adresa indicată.']);
        }
        $key = ['gym_id' => $gym->id, 'user_id' => $member->id];
        if (! DB::table('crm_photos')->where($key)->exists() && $gym->requires_photo) {
            if (! $request->hasFile('photo')) {
                throw ValidationException::withMessages(['photo' => 'Prima intrare în această sală. Adaugă o fotografie de identificare.']);
            }
            DB::table('crm_photos')->insert($key + [
                'encrypted_image' => Crypt::encryptString($request->file('photo')->get()), 'created_at' => now('UTC'),
            ]);
            Access::log($request->user(), $gym, 'Fotografie înregistrată', ['user' => $member->id]);
        }
        $visits->checkIn($member, $gym);
        Access::log($request->user(), $gym, 'Intrare confirmată', ['user' => $member->id]);

        return back()->with('status', $member->name.' este în sală.');
    }

    public function leave(Request $request, Gym $gym, int $id, GymVisitService $visits): RedirectResponse
    {
        $visit = GymVisit::whereBelongsTo($gym)->presentAt(CarbonImmutable::now('UTC'))->findOrFail($id);
        $visits->checkOut($visit->user, $gym);
        Access::log($request->user(), $gym, 'Ieșire', ['visit' => $id]);

        return back()->with('status', 'Ieșire înregistrată.');
    }

    public function photo(Gym $gym, int $id): Response
    {
        $value = DB::table('crm_photos')->where(['gym_id' => $gym->id, 'user_id' => $id])->value('encrypted_image');
        abort_unless($value, 404);
        $image = Crypt::decryptString($value);

        return response($image, 200, ['Content-Type' => getimagesizefromstring($image)['mime'], 'Content-Security-Policy' => "default-src 'none'"]);
    }

    public function forget(Request $request, Gym $gym, int $id): RedirectResponse
    {
        abort_unless(DB::table('crm_photos')->where(['gym_id' => $gym->id, 'user_id' => $id])->delete(), 404);
        Access::log($request->user(), $gym, 'Fotografie ștearsă', ['user' => $id]);

        return back()->with('status', 'Fotografie ștearsă.');
    }
}
