document.querySelector('[data-auto]')?.addEventListener('change', event => event.target.form.requestSubmit());

const training = document.querySelector('[data-training]');
if (training) {
    const dialog = training.closest('dialog');
    const lookup = document.getElementById('member-search');
    const results = document.getElementById('matches');
    const selected = document.getElementById('selected-members');
    const save = training.querySelector('[type=submit]');
    const info = document.getElementById('working-time');
    const hours = JSON.parse(info.dataset.hours);
    const date = training.elements.date;
    const time = training.elements.time;
    const refresh = () => {
        const interval = hours[new Date(date.value + 'T12:00:00').getDay() || 7];
        const end = time.valueAsNumber / 60000 + 90;
        const finish = Number.isFinite(end)
            ? [Math.floor(end / 60), end % 60].map(n => String(n).padStart(2,'0')).join(':') : '';
        document.getElementById('finish').textContent = finish || '—';
        info.textContent = interval ? 'Program de lucru · ' + interval.join(' – ') : 'Zi fără program de lucru';
        const blocked = !interval || (finish && (time.value < interval[0] || finish > interval[1]));
        time.setCustomValidity(blocked ? 'Alege un interval de 90 de minute în programul de lucru.' : '');
        save.disabled = !selected.childElementCount;
    };
    for (const button of document.querySelectorAll('[data-date]')) {
        button.addEventListener('click', () => {
            date.value = button.dataset.date;
            time.value = button.dataset.time;
            refresh();
        });
    }
    date.addEventListener('input', refresh);
    time.addEventListener('input', refresh);
    refresh();
    if (dialog.hasAttribute('data-reopen')) dialog.showModal();

    function choose(member) {
        if (selected.childElementCount >= 20) {
            results.textContent = 'Ai selectat deja 20 de membri.';
            return;
        }
        if (selected.querySelector('input[value="' + member.id + '"]')) return;
        const tag = document.createElement('button');
        tag.type = 'button';
        tag.className = 'member-tag';
        tag.textContent = member.name + ' · #' + member.id + ' ×';
        const field = document.createElement('input');
        field.type = 'hidden';
        field.name = 'members[]';
        field.value = member.id;
        tag.append(field);
        tag.addEventListener('click', () => { tag.remove(); refresh(); });
        selected.append(tag);
        results.replaceChildren();
        lookup.value = '';
        lookup.focus();
        refresh();
    }

    let timeout, pending;
    lookup.addEventListener('input', () => {
        clearTimeout(timeout);
        pending?.abort();
        results.replaceChildren();
        const q = lookup.value.trim();
        if (q.length < 2) return;
        pending = new AbortController();
        timeout = setTimeout(async () => {
            try {
                const response = await fetch(lookup.dataset.url + '?q=' + encodeURIComponent(q), {
                    signal: pending.signal, headers: { Accept: 'application/json' }
                });
                if (!response.ok) throw new Error();
                const members = await response.json();
                results.replaceChildren();
                if (!members.length) results.textContent = 'Niciun membru găsit în această sală.';
                for (const member of members) {
                    const option = document.createElement('button');
                    option.type = 'button';
                    option.textContent = member.name + ' · #' + member.id;
                    option.addEventListener('click', () => choose(member));
                    results.append(option);
                }
            } catch (error) {
                if (error.name !== 'AbortError') results.textContent = 'Căutarea a eșuat. Încearcă din nou.';
            }
        }, 250);
    });
    lookup.addEventListener('keydown', event => {
        if (event.key === 'Enter') { event.preventDefault(); results.querySelector('button')?.click(); }
    });
}
