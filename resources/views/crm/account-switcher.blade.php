@php
    $profiles = $demo->profiles();
    $currentId = $workspace?->currentId() ?? auth()->id();
    $current = $profiles[$currentId];
    $initials = static fn ($name) => str($name)->squish()->explode(' ')->take(2)->map(fn ($word) => mb_substr($word, 0, 1))->implode('');
@endphp
<div class="identity demo-profile">
    <button type="button" class="account-row account-trigger" popovertarget="account-menu"
            aria-label="Schimbă contul · {{ $current['name'] }} · {{ $current['label'] }}">
        <span class="account-avatar" aria-hidden="true">{{ $initials($current['name']) }}</span>
        @if($currentId === 'admin-demo')
            <span class="account-text">Super admin<span>Demo</span></span>
        @else
            <span class="account-text">{{ $current['name'] }}<span>{{ $current['label'] }}</span></span>
        @endif
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m4 6 4-4 4 4M4 10l4 4 4-4"/></svg>
    </button>
    <div id="account-menu" popover>
        <div class="account-heading">Schimbă contul <span>{{ $workspace ? 'Spațiu de test' : 'Demo' }}</span></div>
        <form method="post" action="{{ route('crm.switch') }}">
            @csrf
            @isset($page)<input type="hidden" name="page" value="{{ $page }}">@endisset
            @foreach($profiles as $id => $option)
                <button class="account-row" name="user_id" value="{{ $id }}" @disabled($id === $currentId)>
                    <span class="account-avatar" aria-hidden="true">{{ $initials($option['name']) }}</span>
                    <span class="account-text">{{ $option['name'] }}<span>{{ $option['label'] }}</span></span>
                    @if($id === $currentId)<span aria-label="Cont activ">✓</span>@endif
                </button>
            @endforeach
            @isset($workspace)
                <button class="account-row" name="user_id" value="exit-demo">↩ Înapoi la {{ $workspace->returnName }}</button>
            @endisset
        </form>
        <form method="post" action="{{ route('crm.logout') }}">@csrf<button class="logout">Deconectare ↗</button></form>
    </div>
</div>
