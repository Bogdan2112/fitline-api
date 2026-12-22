@if($rows->hasPages())
<div class="pagination">
    @if($rows->previousPageUrl())<a href="{{ $rows->previousPageUrl() }}">← Înapoi</a>@endif
    <span>Pagina {{ $rows->currentPage() }}</span>
    @if($rows->nextPageUrl())<a href="{{ $rows->nextPageUrl() }}">Înainte →</a>@endif
</div>
@endif
