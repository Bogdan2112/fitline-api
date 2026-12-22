@extends('crm.layout')
@section('title', $page==='schedule' && $own ? 'Orarul meu' : $pages[$page])
@section('context')
{{ $gym->name }} · {{ \App\Services\Crm\Access::ROLES[$access->role] ?? ($access->role==='admin'?'Super admin':'Proprietar') }}
@endsection
@section('tools')
    @if($page==='schedule' && $own && $gym->is_active)
        <button data-open="new-training">＋ Antrenament personal</button>
    @elseif($page==='stats')
        <div class="actions">
            <div class="tabs">@foreach([1=>'Azi',7=>'7 zile',30=>'30 zile'] as $period=>$caption)<a class="{{ $days===$period?'chosen':'' }}" href="{{ request()->fullUrlWithQuery(['days'=>$period,'page'=>null]) }}">{{ $caption }}</a>@endforeach</div>
            @if(isset($pages['desk']))<a class="button" href="{{ route('crm.gym',[$gym,'desk']) }}">＋ Vânzare</a>@endif
        </div>
    @elseif($page!=='desk' && isset($pages['desk']))
        <a class="button" href="{{ route('crm.gym',[$gym,'desk']) }}">＋ Vânzare</a>
    @endif
@endsection
@section('body')
    @php
        $price = static fn ($amount) => number_format($amount/100,2,',',' ');
        $local = static fn ($date) => \Carbon\CarbonImmutable::parse($date,'UTC')->setTimezone($gym->timezone)->format('d.m.Y · H:i');
        $daysOfWeek = [1=>'Luni','Marți','Miercuri','Joi','Vineri','Sâmbătă','Duminică'];
    @endphp
    @unless($gym->is_active)<p class="notice error">Sală inactivă. Vânzările și intrările sunt oprite.</p>@endunless
    @include('crm.'.$page)
@endsection
