<?php

namespace Database\Seeders;

use App\Models\Gym;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class BaltiClassDescriptionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        abort_unless(app()->environment(['local', 'testing']), 403);

        $gym = Gym::query()->where('name', 'Fitline Bălți')
            ->whereHas('owner', fn (Builder $query): Builder => $query->where('name', 'Proprietar Fitline Demo'))
            ->firstOrFail();

        $descriptions = [
            'Yoga & Mobility' => 'O clasă blândă care combină posturi de yoga, respirație conștientă și exerciții de mobilitate pentru șolduri, umeri și coloană. Mișcările sunt executate lent, cu variante pentru începători și participanți cu experiență. Folosim saltele și blocuri de yoga; adu un prosop și o sticlă cu apă.',
            'Pilates Reformer' => 'Un antrenament ghidat pe aparatul Reformer, cu accent pe controlul mișcării, stabilitatea trunchiului și aliniamentul corpului. Rezistența arcurilor este ajustată în funcție de experiența fiecărui participant. Clasa include încălzire, exerciții pentru întregul corp și relaxare la final. Sunt recomandate șosetele antiderapante.',
            'Functional Strength' => 'Un antrenament de forță pentru întregul corp, construit în jurul genuflexiunilor, împinsului, trasului și exercițiilor de echilibru. Lucrăm în serii cu gantere, kettlebell-uri și greutatea corpului, cu pauze pentru recuperare. Antrenorul explică tehnica și propune greutăți potrivite fiecărui nivel. Adu încălțăminte de interior și apă.',
            'Spinning' => 'O clasă de ciclism indoor pe muzică, cu alternanțe între pedalat constant, urcări și intervale scurte de efort. Fiecare participant își reglează rezistența bicicletei, astfel încât ritmul să rămână adaptat nivelului său. Ajungi cu 10 minute mai devreme pentru reglarea șeii și a ghidonului. Adu un prosop și apă.',
            'HIIT & Conditioning' => 'Un circuit dinamic cu intervale de efort și pauze scurte, care combină exerciții cardio cu mișcări de forță. Stațiile pot include genuflexiuni, fandări, exerciții cu gantere și lucru pe saltea. Sunt disponibile variante fără sărituri și adaptări ale intensității. Clasa începe cu încălzire și se încheie cu revenire treptată.',
            'Posture & Core' => 'O clasă cu mișcări controlate pentru musculatura abdominală, spate și stabilitatea bazinului. Exercițiile pe saltea și cu benzi elastice pun accent pe respirație, echilibru și poziția corpului. Ritmul este moderat, iar dificultatea poate fi ajustată pentru începători. Este potrivită și ca sesiune complementară antrenamentelor de forță.',
            'Stretching' => 'O sesiune liniștită de întinderi active și menținute pentru picioare, șolduri, spate și umeri. Lucrăm fără grabă, în limita confortului fiecărui participant, cu atenție la respirație. Clasa este potrivită după o zi la birou sau ca parte a unei rutine de recuperare după efort. Ai nevoie de haine comode; saltelele sunt disponibile în sală.',
        ];

        DB::transaction(function () use ($gym, $descriptions): void {
            foreach ($descriptions as $name => $description) {
                $gym->trainingSchedules()->where('name', $name)->update(['description' => $description]);
                $gym->trainingSessions()->where('name', $name)->update(['description' => $description]);
            }
        });
    }
}
