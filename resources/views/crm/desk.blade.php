<div class="grid">
@foreach(['plan'=>'Abonament','product'=>'Produs'] as $kind=>$title)
    <form method="post" action="{{ route('crm.sell',$gym) }}" class="panel stack" data-confirm="Confirmi că ai încasat suma afișată pentru articolul selectat?">
        @csrf
        <h2>{{ $title }}</h2>
        <input type="hidden" name="kind" value="{{ $kind }}">
        <input type="hidden" name="receipt" value="{{ (string) Str::uuid() }}">
        <label>Articol și preț<select name="id" required>
            <option value="">Alege din catalog</option>
            @foreach(($kind==='plan'?$plans:$products) as $item)
                <option value="{{ $item->id }}">{{ $item->name }} · {{ $price($item->price_amount) }} MDL</option>
            @endforeach
        </select></label>
        @if($kind==='plan')
            <label>E-mail client Fitline<input type="email" name="email" required value="{{ old('email') }}"></label>
            @if(request()->attributes->has('demoWorkspace'))<small>O adresă nouă creează un client de test.</small>@endif
            <small>Același plan se prelungește de la expirare. Un plan nou începe imediat.</small>
        @endif
        <label>Plată primită<select name="payment" required><option value="cash">Numerar</option><option value="card">Card la terminal</option></select></label>
        <button @disabled(!$gym->is_active)>Înregistrează încasarea</button>
    </form>
@endforeach
</div>
<section class="panel"><h2>Ultimele mele vânzări</h2>@include('crm.sales',['rows'=>$sales])</section>
