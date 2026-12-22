<form class="panel stack" method="post" action="{{ route('crm.update',$gym) }}">
    @csrf @method('PUT')
    <h2>Profilul sălii</h2>
    <div class="row">
        <label>Denumire<input name="name" value="{{ old('name',$gym->name) }}" required></label>
        <label>Telefon<input name="phone" value="{{ old('phone',$gym->phone) }}"></label>
    </div>
    <div class="row">
        <label>Oraș<input name="city" value="{{ old('city',$gym->city) }}" required></label>
        <label>Sector<input name="area" value="{{ old('area',$gym->area) }}"></label>
        <label>Adresă<input name="address" value="{{ old('address',$gym->address) }}" required></label>
    </div>
    <div class="row">
        <label>Latitudine pe hartă<input type="number" step="any" name="latitude" value="{{ old('latitude',$gym->latitude) }}"></label>
        <label>Longitudine pe hartă<input type="number" step="any" name="longitude" value="{{ old('longitude',$gym->longitude) }}"></label>
    </div>
    <label>Descriere<textarea name="description">{{ old('description',$gym->description) }}</textarea></label>
    @if(in_array($access->role,['admin','owner']))
        <div class="checks">
            <label><input type="checkbox" name="requires_photo" value="1" @checked($gym->requires_photo)>Fotografie la prima intrare</label>
            <label><input type="checkbox" name="is_active" value="1" @checked($gym->is_active)>Sală activă</label>
        </div>
    @endif
    <h2>Program · {{ $gym->timezone }}</h2>
    <small>Lasă ambele ore necompletate pentru zilele închise.</small>
    @foreach($daysOfWeek as $day=>$name)
        <div class="hours">
            <b>{{ $name }}</b>
            @foreach(['opens_at'=>'Deschidere','closes_at'=>'Închidere'] as $field=>$label)
                <input aria-label="{{ $name }} · {{ $label }}" type="time" name="hours[{{ $day }}][{{ $field }}]" value="{{ old('hours.'.$day.'.'.$field,substr($hours->get($day)?->$field ?? '',0,5)) }}">
            @endforeach
        </div>
    @endforeach
    <button>Salvează setările</button>
</form>
