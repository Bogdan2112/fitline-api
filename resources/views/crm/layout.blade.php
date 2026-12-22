<!doctype html>
<html lang="ro">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex,nofollow">
    <title>@yield('title') · Fitline CRM</title>
    <link rel="stylesheet" href="{{ asset('crm.css') }}">
    <script defer src="{{ asset('crm.js') }}"></script>
    <script defer src="{{ asset('training.js') }}"></script>
</head>
<body>
<div class="shell">
    <aside>
        <a class="brand" href="{{ route('crm.home') }}"><svg width="43" height="37" viewBox="0 0 43 37" aria-hidden="true"><path fill="#073bff" d="M16 2H43L38 11H22L19 17H34L29 25H15L10 35H0Z"/><path fill="#346fff" d="M16 2H43L38 11H12Z"/></svg> Fitline <small>CRM</small></a>
        @isset($gym)
            <a class="switch" href="{{ route('crm.home') }}" title="Schimbă sala"><svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M3 21V3H15V21M15 8H21V21M1 21H23M6 7H8M10 7H12M6 11H8M10 11H12M8 21V16H11V21"/></svg>{{ $gym->name }} <span>⌄</span></a>
            <nav>
                @php
                    $icons = [
                        'schedule'=>'M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M7 14H10M14 14H17M7 17H10',
                        'stats'=>'M4 20V12H7V20ZM11 20V4H14V20ZM18 20V9H21V20Z',
                        'reception'=>'M4 21V3H15V7M15 17V21H4M10 12H22M18 8L22 12L18 16',
                        'desk'=>'M2 5H22V19H2ZM2 10H22M6 15H10',
                        'contracts'=>'M5 2H14L19 7V22H5ZM14 2V7H19M9 12H15M9 16H13',
                        'catalog'=>'M3 8L12 3L21 8V17L12 22L3 17ZM3 8L12 13L21 8M12 13V22M8 6L16 11',
                        'team'=>'M3 20V18Q3 14 9 14T15 18V20M9 11A4 4 0 1 1 9 3A4 4 0 1 1 9 11M16 4Q22 7 16 10M18 14Q22 15 21 20',
                        'settings'=>'M3 7H8M12 7H21M3 17H12M16 17H21M10 9A2 2 0 1 1 10 5A2 2 0 1 1 10 9M14 19A2 2 0 1 1 14 15A2 2 0 1 1 14 19',
                        'audit'=>'M3 11A9 9 0 1 1 6 19M3 5V11H9M12 7V12L15 14',
                    ];
                @endphp
                @foreach($pages as $key=>$label)
                    <a href="{{ route('crm.gym',[$gym,$key]) }}" @if($page===$key) aria-current="page" @endif>
                        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="{{ $icons[$key] }}"/></svg>{{ $key==='schedule' && $access->role==='trainer' ? 'Orarul meu' : $label }}
                    </a>
                @endforeach
            </nav>
        @else
            <div class="intro">@auth Administrare <br> @else Spațiul tău de lucru <br> @endauth<span>Fitline</span></div>
        @endisset
        @auth
            @php($workspace = request()->attributes->get('demoWorkspace'))
            @php($demo = $workspace ?? \App\Services\Crm\DemoAccounts::forRequest(request()))
            @if($demo)
                @include('crm.account-switcher')
            @else
                <div class="identity">
                    <strong>{{ auth()->user()->name }}</strong>
                    <small>@isset($access){{ \App\Services\Crm\Access::ROLES[$access->role] ?? ($access->role==='admin'?'Super admin':'Proprietar') }}@else{{ auth()->user()->email }}@endisset</small>
                    <form method="post" action="{{ route('crm.logout') }}">@csrf<button class="logout">Deconectare ↗</button></form>
                </div>
            @endif
        @endauth
    </aside>
    <main>
        <header>
            <div><div class="eyebrow">@yield('context','Fitline · Administrare')</div><h1>@yield('title')</h1></div>
            @yield('tools')
        </header>
        @isset($workspace)
            <div class="notice workspace-notice between">
                <span><strong>Spațiu de test</strong> · Modificările se salvează doar aici.</span>
                <form action="{{ route('crm.switch') }}" method="post">
                    @csrf<button name="user_id" value="exit-demo">Înapoi la {{ $workspace->returnName }} ↗</button>
                </form>
            </div>
        @endisset
        @if(session('status'))<div class="notice" role="status">{{ session('status') }}</div>@endif
        @if($errors->any())<div class="notice error" role="alert">{{ $errors->first() }}</div>@endif
        @yield('body')
    </main>
</div>
</body>
</html>
