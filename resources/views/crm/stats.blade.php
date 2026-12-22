<nav class="sections" aria-label="Rapoarte">
    @foreach(['summary'=>'Rezumat','visits'=>'Frecvență','revenue'=>'Venituri','plans'=>'Abonamente'] as $key=>$caption)
        <a href="{{ route('crm.gym',[$gym,'stats','days'=>$days,'section'=>$key]) }}" @if($section===$key) aria-current="page" @endif>{{ $caption }}</a>
    @endforeach
</nav>
@if($section==='visits')
    @include('crm.frequency')
@else
<div class="metrics kpis">
    <div class="panel featured"><small>Încasări · MDL</small><strong>{{ $price($totals->revenue) }}</strong><small>{{ $totals->receipts }} vânzări</small></div>
    <div class="panel"><small>Intrări în perioadă</small><strong>{{ $entries }}</strong><small>{{ $inside }} acum în sală</small></div>
    <div class="panel"><small>Membri activi</small><strong>{{ $members }}</strong><small>Fără contorizarea demo</small></div>
    <div class="panel"><small>Contracte care expiră</small><strong>{{ $expiring }}</strong><small>În următoarele 7 zile</small></div>
</div>
@if($section==='plans')
    <section class="panel">
        <h2>Contracte active pe tip de abonament</h2>
        <small>Acum în această sală · fără contractele demo</small>
        @forelse($breakdown as $plan)
            <div class="line"><strong>{{ $plan->plan_name }}</strong><b>{{ $plan->total }}</b></div>
        @empty
            <p>Niciun contract activ.</p>
        @endforelse
    </section>
@else
@if($section==='revenue')
    <section class="panel">
        <h2>Venit mediu pe vânzare</h2>
        <strong>{{ $totals->receipts ? $price($totals->revenue/$totals->receipts).' MDL' : '—' }}</strong>
        <small>{{ $start->format('d.m.Y') }} – {{ $start->addDays($days-1)->format('d.m.Y') }}</small>
    </section>
@endif
<div class="split">
    <section class="panel">
        <div class="between"><h2>Încasări zilnice</h2><small>MDL</small></div>
        @if($totals->receipts)
            <div class="chart">
                @foreach($values as $i=>$amount)
                    <div class="bar" tabindex="0" aria-label="{{ $labels[$i] }} · {{ $price($amount) }} MDL">
                        <div style="height:{{ max(1,round(100*$amount/max(1,max($values)))) }}%"></div>
                        <small>@if($days<30 || $i%6===0){{ $labels[$i] }}@endif</small>
                    </div>
                @endforeach
            </div>
        @else
            <div class="empty">Nu există încasări în perioada selectată.</div>
        @endif
    </section>
    <section class="panel">
        <h2>Metode de plată</h2>
        <div class="line"><span>Numerar</span><strong>{{ $price($totals->revenue-$totals->cards) }} MDL</strong></div>
        <div class="line"><span>Card</span><strong>{{ $price($totals->cards) }} MDL</strong></div>
        <small>Încasări brute la casă, inclusiv contractele anulate ulterior.</small>
    </section>
</div>
<section class="panel">
    <h2>Registru de vânzări</h2>
    @include('crm.sales',['rows'=>$history])
    @include('crm.pagination',['rows'=>$history])
</section>
@endif
@endif
