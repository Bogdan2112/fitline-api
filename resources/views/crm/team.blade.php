@php
    $roles = array_filter(\App\Services\Crm\Access::ROLES,fn ($key)=>$access->canDelegate($key),ARRAY_FILTER_USE_KEY);
    $defaults = \App\Services\Crm\Access::DEFAULTS;
@endphp
<section class="panel">
    <h2>Adaugă un coleg</h2>
    <p>{{ request()->attributes->has('demoWorkspace') ? 'O adresă nouă creează un coleg în spațiul de test.' : 'Folosește adresa contului Fitline.' }} Rolul propune drepturi pe care le poți ajusta pentru această locație.</p>
    @include('crm.rights',['person'=>null,'role'=>'staff','permissions'=>$defaults['staff']])
</section>
<section class="panel">
    <h2>Echipă · {{ count($team) }}</h2>
    @forelse($team as $person)
        @php($permissions=json_decode($person->permissions,true))
        @if($access->canDelegate($person->role,$permissions))
            <details>
                <summary>{{ $person->name }} · {{ $roles[$person->role] }}</summary>
                @include('crm.rights',['person'=>$person,'role'=>$person->role,'permissions'=>$permissions])
                <form method="post" action="{{ route('crm.remove',[$gym,$person->user_id]) }}" data-confirm="{{ $person->trainer_id ? 'Revoci accesul și anulezi toate ședințele personale viitoare ale acestui antrenor?' : 'Revoci accesul la această sală?' }}">
                    @csrf @method('DELETE')<button class="danger">Revocă accesul</button>
                </form>
            </details>
        @else
            <div class="line">{{ $person->name }} · {{ \App\Services\Crm\Access::ROLES[$person->role] }}</div>
        @endif
    @empty
        <p>Încă nu ai adăugat colegi.</p>
    @endforelse
</section>
