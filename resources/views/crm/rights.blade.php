<form class="stack" method="post" action="{{ route('crm.team',$gym) }}" @if($person?->trainer_id) data-assigned="{{ $person->trainer_id }}" @endif>
    @csrf
    <div class="row">
        @if(!$person && request()->attributes->has('demoWorkspace'))
            <label>Nume (opțional)<input name="demo_name" maxlength="100"></label>
        @endif
        <label>E-mail<input type="email" name="email" required value="{{ $person?->email }}" @readonly($person)></label>
        <label>Rol<select name="role" data-role>
            @foreach($roles as $key=>$label)
                <option value="{{ $key }}" data-rights="{{ implode(',',$defaults[$key]) }}" @selected($key===$role)>{{ $label }}</option>
            @endforeach
        </select></label>
    </div>
    <fieldset class="coach-fields" data-coach @disabled($role!=='trainer') @if($role!=='trainer') hidden @endif>
        <legend>Orar antrenor</legend>
        @php($work = $person?->working_hours ? json_decode($person->working_hours,true) : null)
        <input type="hidden" name="permissions[]" value="schedule">
        <label>Profil în aplicație
            <select name="trainer_id">
                @if(!$person?->trainer_id)<option value="">Creează profil din numele contului</option>@endif
                @foreach($profiles as $profile)
                    @if(!$team->contains('trainer_id',$profile->id) || $person?->trainer_id===$profile->id)
                        <option value="{{ $profile->id }}" @selected($person?->trainer_id===$profile->id)>{{ $profile->name }}</option>
                    @endif
                @endforeach
            </select>
        </label>
        <small>Profilul apare în aplicația membrilor. Folosește profilul existent pentru a păstra clasele deja atribuite.</small>
        <label class="work-toggle"><input type="checkbox" name="custom_hours" value="1" @checked($work) data-custom> Program de lucru personalizat</label>
        <small>Implicit se aplică orarul sălii. Pentru o zi liberă golește ambele ore.</small>
        <fieldset data-shifts @disabled(!$work) @if(!$work) hidden @endif>
            @foreach($daysOfWeek as $i=>$name)
                <div class="hours">
                    <strong>{{ $name }}</strong>
                    @foreach(['from','to'] as $index=>$field)
                        @php($defaultHour = $index ? $gymHours->get($i)?->closes_at : $gymHours->get($i)?->opens_at)
                        <input type="time" name="hours[{{ $i }}][{{ $field }}]" aria-label="{{ $name }} {{ $index ? 'sfârșit' : 'început' }}" value="{{ $work ? ($work[$i][$index] ?? '') : substr($defaultHour ?? '',0,5) }}">
                    @endforeach
                </div>
            @endforeach
        </fieldset>
        @if($person?->trainer_id)<small>Schimbarea profilului, schimbarea rolului și revocarea anulează programările personale viitoare.</small>@endif
    </fieldset>
    <div class="checks">
        @foreach($pages as $key=>$label)
            @continue($key==='schedule')
            <label><input type="checkbox" name="permissions[]" value="{{ $key }}" @checked(in_array($key,$permissions)) @disabled(in_array($role,['staff','trainer']) && $key==='team')>{{ $label }}</label>
        @endforeach
    </div>
    <button>{{ $person?'Salvează drepturile':'Acordă acces' }}</button>
</form>
