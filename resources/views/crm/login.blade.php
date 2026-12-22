@extends('crm.layout')
@section('title','Conectare')
@section('body')
<div class="narrow">
    <form class="panel stack" method="post" action="{{ route('crm.signin') }}">
        @csrf
        <h2>Contul Fitline</h2>
        <label>E-mail<input name="email" type="email" autocomplete="username" value="{{ old('email') }}" required></label>
        <label>Parolă<input name="password" type="password" autocomplete="current-password" required></label>
        <button>Intră în CRM →</button>
    </form>
    <details class="panel" @if(old('setup')) open @endif>
        <summary>Prima conectare ca super admin</summary>
        <form method="post" action="{{ route('crm.activate') }}" class="stack">
            @csrf
            <input type="hidden" name="setup" value="1">
            <label>E-mail<input type="email" name="email" autocomplete="username" required value="{{ old('email') }}"></label>
            <label>Cod de activare<input name="token" autocomplete="one-time-code" required></label>
            <label>Parolă nouă · minimum 12 caractere<input type="password" name="password" autocomplete="new-password" minlength="12" maxlength="72" required></label>
            <label>Repetă parola<input type="password" name="password_confirmation" autocomplete="new-password" minlength="12" maxlength="72" required></label>
            <button>Salvează parola</button>
        </form>
    </details>
</div>
@endsection
