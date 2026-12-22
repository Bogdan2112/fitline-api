<form class="panel stack" method="post" action="{{ route('crm.enter',$gym) }}" enctype="multipart/form-data">
    @csrf
    <h2>Confirmă intrarea</h2>
    <div class="row">
        <label>E-mail client Fitline<input name="email" type="email" value="{{ old('email') }}" required></label>
        @if($gym->requires_photo)
            <label>Prima intrare · fotografie<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" @required($errors->has('photo'))></label>
        @endif
        <button @disabled(!$gym->is_active)>Înregistrează intrarea</button>
    </div>
    @if($gym->requires_photo)
        <div class="actions">
            <button class="secondary" type="button" data-camera hidden>Deschide camera</button>
            <small data-camera-message role="status">Fotografia se salvează o singură dată pentru această sală. JPG, PNG sau WebP, maximum 1,5 MB.</small>
        </div>
        <dialog id="camera">
            <h2>Fotografie de identificare</h2>
            <video muted playsinline autoplay></video>
            <div class="between">
                <button type="button" class="secondary" data-close>Renunță</button>
                <button type="button" data-capture disabled>Fă fotografia</button>
            </div>
        </dialog>
    @endif
</form>
<section class="panel" data-live="{{ hash('sha256',json_encode([$present,$visits->items(),$visits->hasMorePages()])) }}">
    <div class="between">
        <h2>În sală acum · {{ $present }}</h2>
        <div class="tabs">
            <a href="{{ route('crm.gym',[$gym,'reception']) }}" class="{{ !request()->boolean('history')?'chosen':'' }}">Prezenți</a>
            <a href="{{ route('crm.gym',[$gym,'reception','history'=>1]) }}" class="{{ request()->boolean('history')?'chosen':'' }}">Istoric</a>
        </div>
    </div>
    <small data-refresh>Actualizare la 15 secunde</small>
    @forelse($visits as $visit)
        <div class="line">
            <div class="person">
                @if($visit->has_photo)
                    <img width="56" height="56" loading="lazy" src="{{ route('crm.photo',[$gym,$visit->user_id]) }}" alt="Identificare">
                @endif
                <div><strong>{{ $visit->user->name }}</strong><small>{{ $visit->user->email }}</small>
                    <small>Intrare {{ $local($visit->checked_in_at) }} · {{ $visit->checked_out_at?'Ieșire':'Acces până la' }} {{ $local($visit->checked_out_at ?? $visit->expires_at) }}</small>
                </div>
            </div>
            <div class="actions">
                @if($visit->has_photo && request()->boolean('history'))
                    <form method="post" action="{{ route('crm.forget',[$gym,$visit->user_id]) }}" data-confirm="Ștergi fotografia acestui membru din această sală?">@csrf @method('DELETE')<button class="danger">Șterge foto</button></form>
                @endif
                @if(!$visit->checked_out_at && $visit->expires_at->gt($now))
                    <form method="post" action="{{ route('crm.leave',[$gym,$visit->id]) }}">@csrf<button class="secondary">Ieșire</button></form>
                @endif
            </div>
        </div>
    @empty
        <p>Nicio vizită de afișat.</p>
    @endforelse
    @include('crm.pagination',['rows'=>$visits])
</section>
