const form = document.getElementById('newsletter-form');

if (form) {
    const submitBtn = form.querySelector('[type="submit"]');

    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const data = new FormData(form);

        submitBtn.disabled = true;

        // Only ever show the server's own message or this one. A thrown error's text is not for
        // visitors — a dropped connection surfaces the browser's "Failed to fetch".
        const FALLBACK = 'Não foi possível subscrever. Tente novamente.';

        const fail = (message) => {
            submitBtn.disabled = false;
            const errEl = form.querySelector('.form-error') || Object.assign(document.createElement('p'), { className: 'form-error' });
            errEl.textContent = message;
            if (!form.contains(errEl)) form.appendChild(errEl);
        };

        try {
            const res  = await fetch('./starter/app/subscribe.php', { method: 'POST', body: data });
            // Guarded so an HTML error page (a 500 from the host) falls through to FALLBACK
            // rather than throwing on the parse.
            const json = await res.json().catch(() => ({}));

            if (res.ok && json.success) {
                form.querySelector('.newsletter__row').style.display = 'none';
                const msg = Object.assign(document.createElement('p'), { className: 'form-success', textContent: json.message || 'Obrigado por subscrever.' });
                form.appendChild(msg);
            } else {
                fail(json.message || FALLBACK);
            }
        } catch {
            fail(FALLBACK);
        }
    });
}
