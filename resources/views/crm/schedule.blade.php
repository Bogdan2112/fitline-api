@if(!$coach)
    <section class="panel">
        <h2>Adaugă primul antrenor</h2>
        <p>În Echipă, alege rolul Antrenor pentru un cont Fitline și leagă-l de profilul din această sală.</p>
        <a class="button inline-action" href="{{ route('crm.gym',[$gym,'team']) }}">Deschide echipa →</a>
    </section>
@else
    @php
        $weekLink = fn($day) => route('crm.gym',[$gym,'schedule','trainer'=>$coach->trainer_id,'week'=>$day->toDateString()]);
        $personalCount = $events->whereNotNull('personal')->count();
        $firstDate = array_key_first($suggestions) ?? $week->max($today)->toDateString();
        $next = $events->first(fn($event)=>$event['start']>$today);
    @endphp
    <div class="between week-tools">
        @if(!$own)
            <form method="get" class="actions">
                <input type="hidden" name="week" value="{{ $week->toDateString() }}">
                <select name="trainer" aria-label="Antrenor" data-auto>
                    @foreach($coaches as $option)
                        <option value="{{ $option->trainer_id }}" @selected($coach->trainer_id===$option->trainer_id)>{{ $option->name }}</option>
                    @endforeach
                </select>
                <noscript><button>Afișează</button></noscript>
            </form>
        @else
            <strong>{{ $coach->name }} · {{ $gym->timezone }}</strong>
        @endif
        <div class="actions">
            <a class="step" aria-label="Săptămâna trecută" href="{{ $weekLink($week->subWeek()) }}">‹</a>
            <b>{{ $week->format('d.m') }} – {{ $week->addDays(6)->format('d.m.Y') }}</b>
            <a class="step" aria-label="Săptămâna următoare" href="{{ $weekLink($week->addWeek()) }}">›</a>
            <a class="step" href="{{ $weekLink($today) }}">Azi</a>
        </div>
    </div>
    <section class="kpis">
        <div>Total săptămână<strong>{{ $events->count() }}</strong></div>
        <div><i class="dot blue"></i> Clase de grup<strong>{{ $events->count()-$personalCount }}</strong></div>
        <div><i class="dot"></i> Personale<strong>{{ $personalCount }}</strong></div>
        <div>Următoarea din orar<strong>{{ $next ? $next['start']->format('d.m · H:i') : '—' }}</strong></div>
    </section>
    <section class="panel">
        <div class="between"><h2>Calendar săptămânal</h2><small>Ora locală · {{ $gym->timezone }}</small></div>
        <div class="week-grid">
            @foreach($daysOfWeek as $i=>$name)
                @php
                    $day = $week->addDays($i-1);
                    $shift = $hours[$i] ?? null;
                    $dayEvents = $events->filter(fn($event)=>$event['start']->isSameDay($day));
                @endphp
                <div class="day {{ $day->isSameDay($today) ? 'current-day' : '' }}">
                    <div class="day-title"><b>{{ mb_substr($name,0,3) }} {{ $day->format('d') }}</b>
                        <small>{{ $shift ? implode('–',$shift) : 'Zi liberă' }}</small>
                    </div>
                    @foreach($dayEvents as $event)
                        <div class="session-card {{ $event['personal'] ? 'private-slot' : '' }}">
                            <b>{{ $event['start']->format('H:i') }}–{{ $event['end']->format('H:i') }}</b>
                            <strong>{{ $event['title'] }}</strong>
                            <span>{{ $event['detail'] }}</span>
                            @if($own && $event['personal'] && $event['start']>$today)
                                <form method="post" action="{{ route('crm.trainer.cancel',[$gym,$event['personal']]) }}" data-confirm="Anulezi acest antrenament personal?">
                                    @csrf @method('DELETE')
                                    <button class="cancel-slot">Anulează</button>
                                </form>
                            @endif
                        </div>
                    @endforeach
                    @if($own && $shift && $day->endOfDay()>$today && $gym->is_active)
                        <button class="add-slot" data-open="new-training" data-date="{{ $day->format('Y-m-d') }}" data-time="{{ $suggestions[$day->toDateString()] ?? '' }}" aria-label="Adaugă antrenament {{ $name }}">＋</button>
                    @elseif($dayEvents->isEmpty())
                        <small class="no-events">—</small>
                    @endif
                </div>
            @endforeach
        </div>
    </section>
    @if($own && $gym->is_active)
        <dialog id="new-training" aria-labelledby="training-title" @if($errors->any()) data-reopen @endif>
            <div class="between"><h2 id="training-title">Antrenament personal</h2><button class="step" data-close aria-label="Închide">×</button></div>
            <p>{{ $gym->name }} · 90 de minute · {{ $gym->timezone }}</p>
            @if($errors->any())<p class="notice error">{{ $errors->first() }}</p>@endif
            <form class="stack" method="post" action="{{ route('crm.trainer.store',$gym) }}" data-training>
                @csrf
                <div class="row">
                    <label>Data<input type="date" required name="date" min="{{ $today->toDateString() }}" value="{{ is_string(old('date')) ? old('date') : $firstDate }}"></label>
                    <label>Început<input type="time" required name="time" value="{{ is_string(old('time')) ? old('time') : ($suggestions[$firstDate] ?? '') }}"></label>
                    <label>Sfârșit<output id="finish">—</output></label>
                </div>
                <small id="working-time" data-hours="{{ json_encode($hours) }}"></small>
                <label>Participanți<input type="search" id="member-search" autocomplete="off" placeholder="Caută după nume sau e-mail" data-url="{{ route('crm.trainer.members',$gym) }}"></label>
                <div id="matches" aria-live="polite"></div>
                <div id="selected-members" class="checks"></div>
                <small>Poți selecta până la 20 de membri. Fiecare trebuie să aibă acces pe întreaga durată a ședinței.</small>
                <button type="submit" disabled>Programează antrenamentul</button>
            </form>
        </dialog>
    @endif
@endif
