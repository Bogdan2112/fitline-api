document.querySelectorAll('[data-cell]').forEach(cell => {
    const show = () => { document.getElementById('cell-info').textContent = cell.getAttribute('aria-label'); };
    for (const event of ['focus', 'mouseenter', 'click']) cell.addEventListener(event, show);
});

document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.hasAttribute('data-open')) document.getElementById(button.dataset.open).showModal();
    if (button?.hasAttribute('data-close')) button.closest('dialog').close();
});

document.addEventListener('submit', event => {
    const form = event.target;
    if (form.dataset.assigned && (form.elements.role.value !== 'trainer' || form.elements.trainer_id.value !== form.dataset.assigned)) {
        if (!confirm('Schimbarea va anula ședințele personale viitoare ale acestui antrenor. Continui?')) event.preventDefault();
    }
    const question = event.target.dataset.confirm;
    if (question && !confirm(question)) event.preventDefault();
});

document.querySelectorAll('[data-role]').forEach(select => {
    const coach = select.form.querySelector('[data-coach]');
    const custom = coach.querySelector('[data-custom]');
    const shifts = coach.querySelector('[data-shifts]');
    custom.addEventListener('change', () => {
        shifts.hidden = shifts.disabled = !custom.checked;
    });
    select.addEventListener('change', () => {
        coach.hidden = coach.disabled = select.value !== 'trainer';
        const grants = select.selectedOptions[0].dataset.rights.split(',');
        select.form.querySelectorAll('.checks input[type=checkbox]').forEach(box => {
            box.disabled = ['staff', 'trainer'].includes(select.value) && box.value === 'team';
            box.checked = grants.includes(box.value) && !box.disabled;
        });
    });
});

document.querySelector('[name=category]')?.addEventListener('change', event => {
    const category = event.target.value;
    event.target.form.querySelectorAll('input[type=checkbox]').forEach(box => {
        box.checked = category === 'full_access' || (category === 'weekend' ? box.value > 5 : box.value <= 5);
    });
});

const live = document.querySelector('[data-live]');
if (live) {
    const refresh = async () => {
        if (document.hidden || live.contains(document.activeElement)) return;
        try {
            const response = await fetch(location.href, {cache: 'no-store'});
            if (response.redirected || [403, 404].includes(response.status)) return location.reload();
            if (!response.ok) throw new Error();
            const template = document.createElement('template');
            template.innerHTML = await response.text();
            const list = template.content.querySelector('[data-live]');
            if (!list) throw new Error();
            if (list.dataset.live !== live.dataset.live) {
                live.replaceChildren(...list.childNodes);
                live.dataset.live = list.dataset.live;
            }
            live.querySelector('[data-refresh]').textContent = 'Actualizare la 15 secunde';
        } catch {
            live.querySelector('[data-refresh]').textContent = 'Actualizare eșuată. Reîncercăm în 15 secunde.';
        }
    };
    setInterval(refresh, 15000);
}

const camera = document.querySelector('#camera');
if (camera && navigator.mediaDevices?.getUserMedia) {
    const open = document.querySelector('[data-camera]');
    const capture = camera.querySelector('[data-capture]');
    const message = document.querySelector('[data-camera-message]');
    const video = camera.querySelector('video');
    const photo = camera.closest('form').elements.photo;
    open.hidden = false;
    function stopCamera() {
        video.srcObject?.getTracks().forEach(track => track.stop());
        video.srcObject = null;
        capture.disabled = true;
    }
    camera.addEventListener('close', stopCamera);
    window.addEventListener('pagehide', stopCamera);
    video.addEventListener('loadeddata', () => { capture.disabled = false; });
    open.addEventListener('click', async () => {
        open.disabled = true;
        try {
            video.srcObject = await navigator.mediaDevices.getUserMedia({video: true, audio: false});
            camera.showModal();
        } catch {
            stopCamera();
            message.textContent = 'Camera nu este disponibilă. Poți încărca o fotografie din fișier.';
        } finally {
            open.disabled = false;
        }
    });
    capture.addEventListener('click', () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 800 / Math.max(video.videoWidth, video.videoHeight));
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
        camera.close();
        canvas.toBlob(blob => {
            if (!blob) return;
            const transfer = new DataTransfer();
            transfer.items.add(new File([blob], 'membru.jpg', {type: 'image/jpeg'}));
            photo.files = transfer.files;
            message.textContent = 'Fotografie pregătită. Se salvează la confirmarea intrării.';
        }, 'image/jpeg', 0.85);
    });
}
