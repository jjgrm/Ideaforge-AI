"use strict";
(() => {
    const get = (id) => document.getElementById(id);
    const dialog = get('feedback-dialog'), form = get('feedback-form');
    const details = get('feedback-details'), type = get('feedback-type');
    const title = get('feedback-title'), section = get('feedback-section'), email = get('feedback-email'), steps = get('feedback-steps');
    const status = get('feedback-status'), submit = get('feedback-submit');
    let expanded = false, busy = false, receipt = crypto.randomUUID();
    const key = 'forgeidea:feedback-draft:v1';
    function stash() { try {
        sessionStorage.setItem(key, JSON.stringify({ type: type.value, details: details.value, title: title.value, section: section.value, email: email.value, steps: steps.value, receipt }));
    }
    catch { } }
    try {
        const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
        if (saved) {
            for (const [field, node] of Object.entries({ type, details, title, section, email, steps }))
                node.value = String(saved[field] || '');
            if (/^[\da-f-]{36}$/.test(saved.receipt))
                receipt = saved.receipt;
        }
    }
    catch { }
    function refresh() { get('feedback-problem-fields').hidden = type.value !== 'problem'; steps.required = expanded && type.value === 'problem'; stash(); }
    type.addEventListener('change', refresh);
    form.addEventListener('input', () => { if (!busy)
        receipt = crypto.randomUUID(); stash(); });
    get('open-feedback').addEventListener('click', () => { dialog.showModal(); details.focus(); refresh(); });
    get('close-feedback').addEventListener('click', () => { stash(); dialog.close(); });
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (busy || !form.reportValidity())
            return;
        if (!expanded) {
            expanded = true;
            get('feedback-survey-fields').hidden = false;
            title.required = true;
            section.required = true;
            if (!title.value)
                title.value = details.value.trim().slice(0, 90);
            submit.textContent = 'إرسال';
            refresh();
            title.focus();
            return;
        }
        busy = true;
        submit.disabled = true;
        status.textContent = 'جارٍ إرسال الرد والتأكد من استلامه…';
        stash();
        form.querySelectorAll('input,select,textarea').forEach(field => field.disabled = true);
        try {
            const response = await fetch('/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: receipt, type: type.value, title: title.value.trim(), details: details.value.trim(), section: section.value, email: email.value.trim(), steps: type.value === 'problem' ? steps.value.trim() : '', website: get('feedback-website').value }) });
            const data = await response.json();
            if (!response.ok || data.received !== true || data.id !== receipt)
                throw Error('not_received');
            status.textContent = 'وصل ردك بنجاح. شكرًا لمساعدتنا على تحسين الموقع. رقم الطلب: ' + receipt;
            form.reset();
            expanded = false;
            get('feedback-survey-fields').hidden = true;
            title.required = false;
            section.required = false;
            steps.required = false;
            submit.textContent = 'متابعة الاستبيان';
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
