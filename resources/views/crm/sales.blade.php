@forelse($rows as $sale)
    <div class="line">
        <div><strong>#{{ $sale->id }} · {{ $sale->item }}</strong><small>{{ $local($sale->sold_at) }} · {{ $sale->name ?? request()->user()->name }} @if($sale->membership_id) · Contract #{{ $sale->membership_id }} @endif</small></div>
        <div class="right"><b>{{ $price($sale->amount) }} MDL</b><small>{{ $sale->payment==='cash'?'Numerar':'Card' }}</small></div>
    </div>
@empty
    <p>Nicio vânzare înregistrată.</p>
@endforelse
