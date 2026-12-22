<section class="panel">
    <form class="row" method="get">
        <label>Caută un membru<input type="search" name="q" value="{{ $term }}" placeholder="Nume sau e-mail"></label>
        <button>Caută</button>
    </form>
    @forelse($contracts as $contract)
        @php($state=$contract->statusAt($now))
        <details>
            <summary>#{{ $contract->id }} · {{ $contract->user->name }} · {{ $contract->plan_name }}
                <span class="badge {{ $state==='active'?'':'off' }}">{{ ['active'=>'Activ','cancelled'=>'Anulat','scheduled'=>'Programat','expired'=>'Expirat'][$state] }}</span>
                @if($contract->is_demo) Demo @endif
            </summary>
            <p>{{ $contract->user->email }} · {{ $price($contract->price_amount) }} {{ $contract->currency }}</p>
            <p>{{ $local($contract->starts_at) }} → {{ $local($contract->ends_at) }}</p>
            <p>{{ implode(', ',array_intersect_key($daysOfWeek,array_flip($contract->allowed_days))) }} · până la {{ $contract->access_ends_at ?? 'închidere' }}</p>
            @if(in_array($state,['active','scheduled']))
                <form class="row" method="post" action="{{ route('crm.cancel',[$gym,$contract->id]) }}" data-confirm="Contractul va fi anulat fără rambursare automată. Continui?">
                    @csrf<label>Motivul anulării<input name="reason" required maxlength="300"></label>
                    <button class="danger">Anulează contractul</button>
                </form>
            @endif
        </details>
    @empty
        <p>Niciun contract găsit.</p>
    @endforelse
    @include('crm.pagination',['rows'=>$contracts])
</section>
