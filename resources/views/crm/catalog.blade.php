@foreach(['plan'=>'Abonamente','product'=>'Produse'] as $kind=>$title)
<section class="panel">
    <h2>{{ $title }}</h2>
    <details @if(old('kind')===$kind) open @endif>
        <summary>＋ {{ $kind==='plan'?'Abonament nou':'Produs nou' }}</summary>
        <form method="post" action="{{ route('crm.catalog',$gym) }}" class="stack">
            @csrf
            <input type="hidden" name="kind" value="{{ $kind }}">
            <div class="row">
                <label>Denumire<input name="name" required></label>
                <label>Preț în MDL<input name="price" inputmode="decimal" placeholder="450,00" required></label>
            </div>
            @if($kind==='plan')
                <label>Descriere<textarea name="description"></textarea></label>
                <div class="row">
                    <label>Durată în zile<input type="number" name="duration_days" value="30" min="1" max="3650" required></label>
                    <label>Categorie<select name="category"><option value="full_access">Acces complet</option><option value="part_time">Program redus</option><option value="weekend">Weekend</option></select></label>
                    <label>Oră limită, opțional<input type="time" name="access_ends_at"></label>
                </div>
                <b>Zile cu acces</b>
                <div class="checks">@foreach($daysOfWeek as $day=>$name)<label><input type="checkbox" name="allowed_days[]" value="{{ $day }}" checked>{{ $name }}</label>@endforeach</div>
            @endif
            <button>{{ $kind==='plan'?'Publică abonamentul':'Adaugă produs' }}</button>
        </form>
    </details>
    @forelse(($kind==='plan'?$plans:$products) as $item)
        <div class="line">
            <div>
                <strong>{{ $item->name }}</strong>
                <small>{{ $price($item->price_amount) }} {{ $item->currency ?? 'MDL' }} @if($kind==='plan') · {{ $item->duration_days }} zile · {{ implode(', ',array_intersect_key($daysOfWeek,array_flip($item->allowed_days))) }} · până la {{ $item->access_ends_at ?? 'închidere' }} @endif</small>
            </div>
            <form method="post" action="{{ route('crm.toggle',[$gym,$kind,$item->id]) }}">
                @csrf @method('PATCH')<input type="hidden" name="active" value="{{ $item->is_active?0:1 }}">
                <button class="secondary">{{ $item->is_active?'Dezactivează':'Reactivează' }}</button>
            </form>
        </div>
    @empty
        <p>Catalog gol.</p>
    @endforelse
</section>
@endforeach
