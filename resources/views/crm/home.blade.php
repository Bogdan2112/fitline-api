@extends('crm.layout')
@section('title','Săli')
@section('context', $admin ? 'Super admin' : ($canCreate ? 'Proprietar' : 'Echipă'))
@section('tools')
    @if($canCreate)<button data-open="create">＋ Adaugă sală</button>@endif
@endsection
@section('body')
@php($sandbox = request()->attributes->has('demoWorkspace'))
@if($admin)
<details class="panel" @if($sandbox || $errors->has('email')) open @endif>
    <summary>Proprietari · {{ $owners->count() }}</summary>
    @if($sandbox)
        <p>Introdu o adresă de test. Dacă nu există în acest spațiu, vom crea un cont fără să trimitem e-mail.</p>
    @endif
    <form class="row" method="post" action="{{ route('crm.owner') }}">
        @csrf
        @if($sandbox)
            <label>Nume (opțional)<input name="demo_name" maxlength="100" placeholder="Ana Popa" value="{{ old('demo_name') }}"></label>
        @endif
        <label>{{ $sandbox ? 'E-mail de test' : 'E-mailul contului Fitline' }}<input type="email" name="email" placeholder="nume@exemplu.md" value="{{ old('email') }}" required></label>
        <button>{{ $sandbox ? 'Adaugă proprietar' : 'Acordă rol de proprietar' }}</button>
    </form>
    @foreach($owners as $owner)
        <div class="line">
            <div><strong>{{ $owner->name }}</strong><small>{{ $owner->email }}</small></div>
            <form method="post" action="{{ route('crm.owner') }}" data-confirm="Suspendăm drepturile de proprietar în toate sălile acestui cont?">
                @csrf<input type="hidden" name="email" value="{{ $owner->email }}"><input type="hidden" name="revoke" value="1">
                <button class="danger">Suspendă</button>
            </form>
        </div>
    @endforeach
</details>
@endif
@if($canCreate)
<dialog id="create" @if($errors->any() && !$errors->hasAny(['email','demo_name','demo'])) open @endif>
    <div class="between"><h2>Sală nouă</h2><button class="secondary" data-close aria-label="Închide">×</button></div>
    <form class="stack" method="post" action="{{ route('crm.create') }}">
        @csrf
        @if($admin)
            <label>Proprietar<select name="owner_id"><option value="">Contul meu</option>@foreach($owners as $owner)<option value="{{ $owner->id }}" @selected(old('owner_id')==$owner->id)>{{ $owner->email }}</option>@endforeach</select></label>
        @endif
        <label>Denumire<input name="name" required value="{{ old('name') }}"></label>
        <div class="row"><label>Oraș<input name="city" value="{{ old('city','Chișinău') }}" required></label><label>Fus orar<input name="timezone" value="{{ old('timezone','Europe/Chisinau') }}" required></label></div>
        <label>Adresă<input name="address" required value="{{ old('address') }}"></label>
        <div class="row"><label>Deschidere<input type="time" name="opens_at" required value="{{ old('opens_at','07:00') }}"></label><label>Închidere<input type="time" name="closes_at" required value="{{ old('closes_at','22:00') }}"></label></div>
        <small>Programul se aplică zilnic. Îl poți personaliza după creare.</small>
        <button>{{ $sandbox ? 'Creează sala de test' : 'Publică sala în Fitline' }}</button>
    </form>
</dialog>
@endif
<div class="between"><h2>Locații disponibile · {{ $gyms->total() }}</h2></div>
<div class="grid">
    @forelse($gyms as $location)
        <a class="panel location" href="{{ route('crm.gym',$location) }}">
            <div class="between"><span class="badge {{ $location->is_active?'':'off' }}">{{ $location->is_active?'Activă':'Inactivă' }}</span><b>↗</b></div>
            <h2>{{ $location->name }}</h2><small>{{ $location->city }} · {{ $location->address }}</small>
            @if($admin)<small>Proprietar · {{ $location->owner?->name }}</small>@endif
        </a>
    @empty
        <p>Adaugă prima sală pentru a gestiona echipa, abonamentele și încasările.</p>
    @endforelse
</div>
@include('crm.pagination',['rows'=>$gyms])
@endsection
