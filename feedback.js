"use strict";
(() => {
    const get = (id) => document.getElementById(id);
    const dialog = get('feedback-dialog'), form = get('feedback-form');
    const details = get('feedback-details'), type = get('feedback-type');
    const title = get('feedback-title'), section = get('feedback-section'), email = get('feedback-email');
    const status = get('feedback-status'), submit = get('feedback-submit');
    let busy = false, receipt = crypto.randomUUID();
    const key = 'forgeidea:feedback-draft:v1';
    function stash() { try {
        sessionStorage.setItem(key, JSON.stringify({ type: type.value, details: details.value, title: title.value, section: section.value, email: email.value, receipt }));
    }
    catch { } }
    try {
        const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
        if (saved) {
            for (const [field, node] of Object.entries({ type, details, title, section, email }))
                node.value = String(saved[field] || '');
            if (/^[\da-f-]{36}$/.test(saved.receipt))
                receipt = saved.receipt;
        }
    }
    catch { }
    function refresh() {
        const problem = type.value === 'problem';
        get('feedback-survey-fields').hidden = problem;
        title.required = !problem;
        section.required = !problem;
        email.disabled = problem;
        get('feedback-details-field').hidden = !problem && !section.value;
        details.required = problem || !!section.value;
        submit.textContent = 'إرسال';
        stash();
    }
    type.addEventListener('change', () => { receipt = crypto.randomUUID(); status.textContent = ''; refresh(); });
    section.addEventListener('change', refresh);
    form.addEventListener('input', () => { if (!busy)
        receipt = crypto.randomUUID(); stash(); });
    get('open-feedback').addEventListener('click', () => { refresh(); dialog.showModal(); (type.value === 'problem' ? details : title).focus(); });
    refresh();
    get('close-feedback').addEventListener('click', () => { stash(); dialog.close(); });
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (busy || !form.reportValidity())
            return;
        busy = true;
        submit.disabled = true;
        status.textContent = 'جارٍ إرسال الرد والتأكد من استلامه…';
        stash();
        form.querySelectorAll('input,select,textarea').forEach(field => field.disabled = true);
        try {
            const response = await fetch('/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: receipt, type: type.value, title: type.value === 'problem' ? '' : title.value.trim(), details: details.value.trim(), section: type.value === 'problem' ? '' : section.value, email: type.value === 'problem' ? '' : email.value.trim(), steps: '', website: get('feedback-website').value }) });
            const data = await response.json();
            if (!response.ok || data.received !== true || data.id !== receipt)
                throw Error('not_received');
            status.textContent = 'وصل ردك بنجاح. شكرًا لمساعدتنا على تحسين الموقع. رقم الطلب: ' + receipt;
            form.reset();
            refresh();
            receipt = crypto.randomUUID();
            try {
                sessionStorage.removeItem(key);
            }
            catch { }
        }
        catch {
            status.textContent = 'لم نتمكن من تأكيد وصول الرد. احتفظنا برسالتك؛ حاول الإرسال مجددًا.';
            stash();
        }
        finally {
            busy = false;
            submit.disabled = false;
            form.querySelectorAll('input,select,textarea').forEach(field => field.disabled = false);
        }
    });
})();
