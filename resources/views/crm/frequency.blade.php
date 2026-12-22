<section class="kpis">
    <div><i class="dot blue"></i> Intrări<strong>{{ $entries }}</strong></div>
    <div><i class="dot"></i> În sală acum<strong>{{ $inside }}</strong></div>
    <div>Membri activi<strong>{{ $members }}</strong></div>
    <div>Ora de vârf<strong>{{ $peaks ? sprintf('%02d:00',array_key_first($peaks)) : '—' }}</strong></div>
</section>
<div class="split traffic">
    <section class="panel">
        <div class="between"><h2>Intrări pe ore</h2><div class="legend"><small>Redus</small>
            @foreach([1,2,3,4,5] as $tone)<i class="shade tone-{{ $tone }}"></i>@endforeach
            <small>Ridicat</small></div></div>
        <div class="scroll-table">
            <table class="heat">
                <thead><tr><th></th>@foreach($columns as $h)<th>{{ sprintf('%02d',$h) }}</th>@endforeach</tr></thead>
                <tbody>
                    @foreach($daysOfWeek as $day=>$name)
                        <tr>
                            <th>{{ mb_substr($name,0,3) }}</th>
                            @foreach($columns as $h)
                                @php($value = $heat[$day][$h])
                                <td><button type="button" class="shade tone-{{ ceil($value*5/$maxCell) }}" data-cell aria-label="{{ $name }} · {{ sprintf('%02d:00–%02d:00',$h,$h+1) }} · {{ $value }} intrări"></button></td>
                            @endforeach
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
        <small id="cell-info" aria-live="polite">{{ $entries ? 'Selectează o celulă pentru numărul de intrări.' : 'Nu există intrări în perioada selectată.' }}</small>
    </section>
    <section class="panel">
        <h2>Ore de vârf</h2>
        @forelse($peaks as $h=>$count)
            <div class="peak">
                <div class="between"><strong>{{ sprintf('%02d:00 – %02d:00',$h,$h+1) }}</strong><small>{{ $count }} intrări</small></div>
                <div><span style="width:{{ round(100*$count/max($peaks)) }}%"></span></div>
            </div>
        @empty
            <p>Fără date în această perioadă.</p>
        @endforelse
    </section>
</div>
@if($recent !== null)
    <section class="panel">
        <h2>Ultimele intrări</h2>
        <div class="scroll-table">
            <table class="recent">
                <thead><tr><th>Membru</th><th>Intrare</th><th>Ieșire</th><th>Stare</th></tr></thead>
                <tbody>
                @forelse($recent as $visit)
                    @php($present = !$visit->checked_out_at && $visit->expires_at>$now)
                    <tr>
                        <td><span class="initial">{{ mb_substr($visit->user->name,0,1) }}</span>{{ $visit->user->name }}</td>
                        <td>{{ $local($visit->checked_in_at) }}</td>
                        <td>{{ $visit->checked_out_at ? $local($visit->checked_out_at) : '—' }}</td>
                        <td><span class="badge {{ $present?'':'off' }}">{{ $present ? 'În sală' : ($visit->checked_out_at ? 'Ieșit' : 'Expirată') }}</span></td>
                    </tr>
                @empty
                    <tr><td colspan="4">Nicio vizită în perioada selectată.</td></tr>
                @endforelse
                </tbody>
            </table>
        </div>
    </section>
@endif
