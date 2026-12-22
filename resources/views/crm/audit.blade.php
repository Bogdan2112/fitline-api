<section class="panel">
    <h2>Activitate în CRM</h2>
    @forelse($events as $event)
        <div class="line">
            <div><strong>{{ $event->action }}</strong><small>{{ $event->name }} · {{ $local($event->created_at) }}</small>
                <small>@foreach(json_decode($event->details,true) as $field=>$value)
                    {{ $field }} = {{ is_array($value)?implode(', ',$value):(is_bool($value)?($value?'da':'nu'):$value) }} @unless($loop->last) · @endunless
                @endforeach</small>
            </div>
        </div>
    @empty
        <p>Nu sunt acțiuni înregistrate.</p>
    @endforelse
    @include('crm.pagination',['rows'=>$events])
</section>
