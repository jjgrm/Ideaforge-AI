"use strict";
(() => {
    const lightButton = document.getElementById("light-mode");
    const darkButton = document.getElementById("dark-mode");
    lightButton?.addEventListener("click", () => {
        document.body.classList.remove("dark-mode");
    });
    darkButton?.addEventListener("click", () => {
        document.body.classList.add("dark-mode");
    });
    function celestPest(id) {
        const container = document.getElementById('project');
        if (!container)
            return;
        const project = container.querySelector('.projectdetail');
        if (!project)
            return;
        project.style.display = 'flex';
    }
    const tabs = document.querySelectorAll(".project-tabs button");
    const panels = document.querySelectorAll(".project-panel");
    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => {
            tabs.forEach((button) => {
                button.classList.remove("active");
            });
            tab.classList.add("active");
            recordEvent('tab_view', ['choose', 'develop', 'workspace'][index] ?? 'home');
            panels.forEach((panel, panelIndex) => {
                panel.hidden = panelIndex !== index;
            });
        });
    });
    // Numeric duration remains a number input with browser validation; visual steppers are hidden in CSS.
    const durationInput = document.getElementById('time');
    durationInput?.addEventListener('keydown', event => { if (!event.ctrlKey && !event.metaKey && event.key.length === 1 && !/^[0-9]$/.test(event.key))
        event.preventDefault(); });
    durationInput?.addEventListener('paste', event => { const raw = event.clipboardData?.getData('text') ?? ''; if (!/^[0-9]+$/.test(raw))
        event.preventDefault(); });
    // تعبئة نموذج «اختر مشروعي»
    const demoDataButton = document.getElementById("demo-data");
    demoDataButton?.addEventListener("click", () => {
        const skills = document.getElementById("skills");
        const goal = document.getElementById("goal");
        const time = document.getElementById("time");
        const budget = document.getElementById("budget");
        if (skills instanceof HTMLInputElement) {
            skills.value = "JavaScript، HTML، CSS";
        }
        if (goal instanceof HTMLSelectElement) {
            goal.value = "development";
        }
        if (time instanceof HTMLInputElement) {
            time.value = "4";
        }
        if (budget instanceof HTMLInputElement) {
            budget.value = "0";
        }
    });
    const demoCodeButton = document.getElementById("demo-code");
    demoCodeButton?.addEventListener("click", () => {
        const snippet = document.getElementById("code-snippet");
        const request = document.getElementById("code-request");
        if (snippet instanceof HTMLTextAreaElement) {
            snippet.value = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <title>تجربة مشروعي</title>
</head>
<body>
    <h1>مشروعي</h1>
    <p>اختر نوع المشروع من القائمة.</p>
</body>
</html>`;
        }
        if (request instanceof HTMLTextAreaElement) {
            request.value = "أبغى أضيف قائمة منسدلة لاختيار نوع المشروع.";
        }
    });
    // نتائج تجريبية لواجهة «اختر مشروعي»
    const ideaForm = document.getElementById("idea-form");
    ideaForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        const results = document.getElementById("idea-results");
        if (results instanceof HTMLElement) {
            results.hidden = false;
        }
    });
    demoCodeButton?.addEventListener('click', () => { const field = document.getElementById('specialty'); const content = document.getElementById('code-snippet'); const request = document.getElementById('code-request'); if (field?.value === 'medicine') {
        content.value = 'مشروع تخرج: تصميم مادة توعوية تعليمية عن الوقاية من العدوى لطلاب الجامعة، مع استبانة مجهولة قبل النشاط وبعده. لا توجد بيانات مرضى.';
        request.value = 'حسّن أهداف المشروع ومنهجيته ومؤشرات التقييم واذكر حدود الدراسة.';
    } if (field?.value === 'engineering') {
        content.value = 'مشروع هندسي تعليمي: نموذج مصغر لترشيد استهلاك المياه في حديقة، باستخدام مستشعر رطوبة وخزان منخفض الجهد.';
        request.value = 'راجع المتطلبات وخطة الاختبار وحدود النموذج والمخاطر التي تحتاج اعتماد مختص.';
    } });
    const analyzeButton = document.getElementById("analyze-code");
    function analyzeCode() {
        const snippet = document.getElementById("code-snippet");
        const results = document.getElementById("code-results");
        if (!(snippet instanceof HTMLTextAreaElement) ||
            !(results instanceof HTMLElement)) {
            return false;
        }
        results.replaceChildren();
        results.hidden = false;
        if (!snippet.value.trim()) {
            results.textContent = "أضف محتوى المشروع أولًا ثم اضغط طوّر مشروعي.";
            return false;
        }
        if (new TextEncoder().encode(snippet.value).length > 51200) {
            results.textContent = "حد المقتطف 50 كيلوبايت.";
            return false;
        }
        const requestField = document.getElementById("code-request");
        if (requestField instanceof HTMLTextAreaElement &&
            requestField.value.trim()) {
            const request = requestField.value.trim();
            const title = document.createElement("h3");
            const explanation = document.createElement("p");
            if (request.includes("منسدلة")) {
                title.textContent = "مثال تجريبي: إضافة قائمة منسدلة";
                explanation.textContent =
                    "إذا كان الكود المدخل ملف HTML كاملًا، ضع المثال داخل body " +
                        "في المكان الذي تريد ظهور القائمة فيه، وقبل وسم إغلاق body. " +
                        "هذا المثال قائمة اختيار بسيطة، وليس قائمة تنقل. " +
                        "لم نحدد رقم سطر لأن مكان الإضافة يعتمد على بنية ملفك.";
                const example = document.createElement("pre");
                example.dir = "ltr";
                example.textContent = `<label for="project-category">نوع المشروع</label>
<select id="project-category" name="project-category">
    <option value="">اختر النوع</option>
    <option value="website">موقع إلكتروني</option>
    <option value="app">تطبيق</option>
</select>`;
                results.append(title, explanation, example);
            }
            else {
                title.textContent = "الطلب غير مدعوم في التجربة الحالية";
                explanation.textContent =
                    "جرّب كتابة: أبغى أضيف قائمة منسدلة. " +
                        "فهم الطلبات الأخرى لم يُربط بعد.";
                results.append(title, explanation);
            }
            return true;
        }
        const rules = [
            {
                pattern: /\bvar\b/,
                title: "راجع استخدام var",
                advice: "استخدم const إذا لم تتغير القيمة، أو let إذا تغيرت."
            },
            {
                pattern: /(^|[^=!<>])==(?!=)/,
                title: "راجع المقارنة غير الصارمة",
                advice: "إذا تقصد مقارنة النوع والقيمة، استخدم ===."
            },
            {
                pattern: /\.innerHTML\b/,
                title: "راجع إدخال HTML",
                advice: "للنص العادي استخدم textContent، وراجع مصدر المحتوى إذا احتجت HTML."
            },
            {
                pattern: /\bconsole\.log\s*\(/,
                title: "راجع رسائل التصحيح",
                advice: "تأكد أن الرسائل مناسبة للنشر ولا تعرض بيانات حساسة."
            }
        ];
        const heading = document.createElement("h3");
        results.append(heading);
        let count = 0;
        snippet.value.split("\n").forEach((line, index) => {
            rules.forEach((rule) => {
                if (!rule.pattern.test(line)) {
                    return;
                }
                count++;
                const card = document.createElement("article");
                card.className = "analysis-note";
                const title = document.createElement("h4");
                title.textContent = `${rule.title} — السطر ${index + 1}`;
                const code = document.createElement("pre");
                code.dir = "auto";
                code.textContent = line.trim();
                const advice = document.createElement("p");
                advice.textContent = rule.advice;
                card.append(title, code, advice);
                results.append(card);
            });
        });
        heading.textContent = `نتيجة الفحص الأولي: ${count} ملاحظات`;
        if (count === 0) {
            const message = document.createElement("p");
            message.textContent =
                "لم تظهر ملاحظات ضمن القواعد الحالية؛ هذا لا يعني أن الكود خالٍ من الأخطاء.";
            results.append(message);
        }
        return true;
    }
    const executionPlans = new Map();
    const reportColumns = 'id,project_id,title,created_at,kind:results->>kind,workflow:results->>workflow_state';
    const environment = window;
    const element = (id) => {
        const result = document.getElementById(id);
        if (!result)
            throw new Error("Missing element: " + id);
        return result;
    };
    const authDialog = element("auth-dialog");
    const authForm = element("auth-form");
    const authEmail = element("auth-email");
    const authPassword = element("auth-password");
    const authName = element("auth-name");
    const openAuth = element("open-auth");
    const signOut = element("sign-out");
    const projectPicker = element("saved-projects");
    const saveReport = element("save-report");
    const moreReports = element("more-reports");
    let client = null;
    let visitId = '';
    let pageTracked = false;
    function recordEvent(event, page) {
        if (!client?.rpc || !visitId)
            return;
        void Promise.resolve(client.rpc('if_record_event', { p_visit_id: visitId, p_event: event, p_page: page })).catch(() => undefined);
    }
    async function loadSiteUpdates() {
        if (!client)
            return;
        const host = document.getElementById('site-updates-list');
        const section = document.getElementById('site-updates');
        if (!host || !section)
            return;
        try {
            const result = await client.from('site_updates').select('id,title,body,published,created_at').eq('published', true).order('created_at', { ascending: false }).range(0, 4);
            if (result.error || !result.data?.length)
                return;
            host.replaceChildren();
            result.data.forEach(row => { const card = document.createElement('article'); const title = document.createElement('h3'); const body = document.createElement('p'); title.textContent = row.title; body.textContent = row.body; card.append(title, body); host.append(card); });
            section.hidden = false;
        }
        catch { /* Published updates never block the project workspace. */ }
    }
    let session = null;
    let authReady = false;
    let workspaceReady = false;
    let loadingWorkspace = false;
    let pendingTasks = 0;
    let identityVersion = 0;
    let projectVersion = 0;
    let projects = [];
    let activeProjectId = null;
    let taskRows = [];
    function boundedQueue(limit, maxWaiting) {
        let active = 0;
        const waiting = [];
        return async function run(task) {
            const version = identityVersion;
            if (active >= limit) {
                if (waiting.length >= maxWaiting)
                    throw Error('طلبات كثيرة. حاول بعد قليل.');
                await new Promise(resolve => waiting.push(resolve));
            }
            else
                active++;
            try {
                if (version !== identityVersion)
                    throw Error('تغيّر الحساب.');
                return await task();
            }
            finally {
                const next = waiting.shift();
                if (next)
                    next();
                else
                    active--;
            }
        };
    }
    const runVault = boundedQueue(2, 32);
    const runAssistant = boundedQueue(2, 6);
    let pendingBatch;
    function vault(owner, operation, value) {
        const version = identityVersion;
        const item = { operation, value };
        const size = JSON.stringify(item).length * 3 + 1;
        if (!pendingBatch || pendingBatch.owner !== owner || pendingBatch.version !== version ||
            pendingBatch.size + size > 3000000 || pendingBatch.jobs.length >= 8) {
            const batch = { owner, version, jobs: [], size: 0 };
            pendingBatch = batch;
            void Promise.resolve().then(async () => {
                if (pendingBatch === batch)
                    pendingBatch = undefined;
                const jobs = batch.jobs;
                try {
                    if (!isCurrent(owner, version))
                        throw Error('تغيّر الحساب.');
                    const items = jobs.map(j => j.item);
                    const payload = items.length === 1 ? items[0] : { operation: 'batch', value: items };
                    const result = await runVault(() => sendVault(owner, version, payload));
                    const output = items.length === 1 ? [result] : result;
                    if (!Array.isArray(output) || output.length !== items.length)
                        throw Error('استجابة غير مكتملة.');
                    jobs.forEach((job, i) => job.resolve(output[i]));
                }
                catch (error) {
                    jobs.forEach(job => job.reject(error));
                }
            });
        }
        const batch = pendingBatch;
        batch.size += size;
        return new Promise((resolve, reject) => batch.jobs.push({ item, resolve: v => resolve(v), reject }));
    }
    async function sendVault(owner, version, { operation, value }) {
        const active = (await db().auth.getSession()).data?.session;
        if (!active?.access_token || active.user.id !== owner || !isCurrent(owner, version))
            throw Error('تغيّر الحساب.');
        const response = await fetch('/api/report-vault', { method: 'POST', signal: AbortSignal.timeout(30000), headers: { 'content-type': 'application/json', authorization: 'Bearer ' + active.access_token }, body: JSON.stringify({ owner, operation, value }) });
        if (!response.ok)
            throw Error(response.status === 413 ? 'التقرير أكبر من حد الحفظ المشفر.' : 'تعذّر الوصول إلى خدمة التشفير. حاول مجددًا.');
        const result = await response.json();
        if (!result.value || !isCurrent(owner, version))
            throw Error('تعذّرت استعادة التقرير.');
        return result.value;
    }
    async function lockReport(owner, content) {
        if (owner === 'guest')
            return { ...content, results: { ...content.results, sealed: undefined } };
        const sealed = await vault(owner, 'seal', content);
        if (![1, 2].includes(sealed.v) || !sealed.data || !sealed.iv)
            throw Error('تعذّر التشفير.');
        return { code_snippet: 'مشفّر', change_request: '', results_text: 'مشفّر', results: { kind: content.results?.kind, sealed } };
    }
    async function unlockReport(owner, row) {
        const meta = row.results;
        const sealed = meta?.sealed ?? meta?.data?.sealed;
        if (!sealed)
            return row;
        const content = await vault(owner, 'open', sealed);
        return { ...row, title: content.title ?? row.title, code_snippet: content.code_snippet, change_request: content.change_request, results_text: content.results_text,
            results: { ...content.results, ...(meta?.workflow_state ? { workflow_state: meta.workflow_state } : {}) } };
    }
    async function readReport(owner, id) {
        const result = await db().from('code_reports').select('*').eq('owner_id', owner).eq('id', id).single();
        if (result.error || !result.data || result.data.id !== id || session?.user.id !== owner)
            throw Error('تعذّر تحميل التقرير.');
        return unlockReport(owner, result.data);
    }
    async function unlockPage(owner, rows) {
        return Promise.all(rows.map(row => {
            if (typeof row.results_text === 'string')
                return unlockReport(owner, row);
            if (row.workflow === 'active')
                return readReport(owner, row.id);
            return { ...row, results: { kind: row.kind, workflow_state: row.workflow } };
        }));
    }
    let reportRows = [];
    let reportOffset = 0;
    const reportPageSize = 6;
    let authMode = "login";
    let authBusy = false;
    let creatingProject = false;
    let reportBusy = false;
    let moreBusy = false;
    let hasMoreReports = false;
    let lastSavedFingerprint = "";
    function message(id, text, error = false) {
        const node = element(id);
        node.textContent = text;
        node.dataset.error = String(error);
    }
    function errorText(error) {
        const value = error;
        const code = value?.code ?? "";
        const text = value?.message ?? "";
        if (text.includes('active_project_exists') || text.includes('projects_one_active_per_owner'))
            return 'تعدد المشاريع يحتاج تحديث قاعدة البيانات. مشروعك الحالي محفوظ.';
        if (text.includes('project_steps_incomplete'))
            return 'أكمل جميع الخطوات قبل الضغط على تم الانتهاء.';
        if (text.includes('completed_project_read_only'))
            return 'هذا مشروع محفوظ؛ خطواته للعرض فقط.';
        if (code === "invalid_credentials")
            return "البريد أو كلمة المرور غير صحيحة.";
        if (code === "email_not_confirmed")
            return "أكّد بريدك الإلكتروني قبل تسجيل الدخول.";
        if (code === "over_email_send_rate_limit" || /rate limit/i.test(text))
            return "محاولات كثيرة الآن. انتظر قليلًا ثم حاول مجددًا.";
        if (/email.*(not authorized|not allowed)|smtp|error sending/i.test(text))
            return "تعذر إرسال بريد التأكيد. تواصل مع مسؤول الموقع لإكمال إعداد إرسال البريد.";
        if (/fetch|network|timeout/i.test(text))
            return "تعذر الاتصال. تحقق من الإنترنت ثم أعد المحاولة.";
        if (code === "42501" || code.startsWith("PGRST"))
            return "تعذر الوصول إلى بيانات الحساب. أعد تسجيل الدخول، وإن استمرت المشكلة تواصل مع مسؤول الموقع.";
        if (code === "23514")
            return "بعض البيانات تتجاوز الحدود المسموحة. راجع طول النص والقيم المدخلة.";
        if (value?.status === 401 || code === "refresh_token_not_found")
            return "انتهت الجلسة. سجّل الدخول مجددًا.";
        return "تعذر إكمال العملية. حاول مرة أخرى؛ لم نعتبر البيانات محفوظة.";
    }
    const guestStore = (() => {
        const key = 'forgeidea:guest-workspace:v1';
        const fresh = () => ({ version: 1, id: crypto.randomUUID(), projects: [], tasks: [], reports: [], draft: {} });
        let state = fresh(), durable = true;
        try {
            const saved = JSON.parse(localStorage.getItem(key) || 'null');
            if (saved?.version === 1 && Array.isArray(saved.projects) && Array.isArray(saved.tasks) && Array.isArray(saved.reports))
                state = saved;
        }
        catch {
            durable = false;
        }
        const copy = (value) => JSON.parse(JSON.stringify(value));
        function commit(next) {
            if (durable) {
                let stored = null;
                try {
                    stored = localStorage.getItem(key);
                }
                catch {
                    durable = false;
                }
                if (stored && JSON.stringify(JSON.parse(stored)) !== JSON.stringify(state))
                    throw Error('تغيّر عمل الضيف في تبويب آخر. أعد تحميل الصفحة أولًا.');
            }
            state = next;
            try {
                localStorage.setItem(key, JSON.stringify(state));
                durable = true;
            }
            catch {
                durable = false;
            }
            guestStatus();
        }
        const field = (row, key) => key === 'results->>kind' ? row.results?.kind : row[key];
        class Query {
            constructor(table) {
                this.table = table;
                this.filters = [];
                this.sort = [];
                this.start = 0;
                this.end = Infinity;
                this.mutation = null;
                this.values = {};
            }
            select(_columns) { return this; }
            insert(values) { this.mutation = 'insert'; this.values = values; return this; }
            update(values) { this.mutation = 'update'; this.values = values; return this; }
            eq(column, value) { this.filters.push([column, value]); return this; }
            order(column, options) { this.sort.push([column, options?.ascending ?? true]); return this; }
            range(start, end) { this.start = start; this.end = end; return this; }
            run() {
                if (this.table === 'profiles')
                    return { data: [{ id: 'guest', display_name: 'ضيف' }], error: null };
                const next = this.mutation ? copy(state) : state, tableKey = { projects: 'projects', project_tasks: 'tasks', code_reports: 'reports' }[this.table];
                if (!tableKey)
                    throw Error('Unsupported guest table');
                let rows = next[tableKey];
                if (this.mutation === 'insert') {
                    const row = { id: crypto.randomUUID(), title: 'تقرير التطوير', owner_id: 'guest', created_at: new Date().toISOString(), ...this.values };
                    rows.unshift(row);
                    commit(next);
                    return { data: [copy(row)], error: null };
                }
                rows = rows.filter(row => this.filters.every(([k, v]) => field(row, k) === v));
                if (this.mutation === 'update') {
                    rows.forEach(row => Object.assign(row, this.values));
                    commit(next);
                }
                for (const [k, asc] of [...this.sort].reverse())
                    rows.sort((a, b) => String(field(a, k)).localeCompare(String(field(b, k))) * (asc ? 1 : -1));
                return { data: copy(rows.slice(this.start, this.end + 1)), error: null };
            }
            async single() { const r = this.run(); return { data: r.data[0] ?? null, error: null }; }
            then(resolve, reject) { return Promise.resolve().then(() => this.run()).then(resolve, reject); }
        }
        async function rpc(name, p) {
            const next = copy(state);
            let data;
            if (name === 'if_start_classified_project') {
                if (next.projects.length >= 3)
                    throw Error('وصلت إلى حد الضيف. سجّل الدخول لإنشاء المزيد.');
                const project = { id: crypto.randomUUID(), owner_id: 'guest', title: p.p_title, description: p.p_description, skills: p.p_skills, goal: p.p_goal, duration_count: p.p_duration, duration_unit: p.p_unit, specialty: p.p_specialty, subspecialty: p.p_subspecialty, source_card: p.p_source, archived: false, created_at: new Date().toISOString() };
                next.projects.unshift(project);
                ['حدد المشكلة والأهداف والمتطلبات.', 'جهّز الأدوات والمراجع وخطة العمل.', 'نفّذ المشروع ووثّق العمل.', 'اختبر النتائج وراجع التحسينات.', 'أكمل التوثيق وجهّز التسليم.'].forEach((title, i) => next.tasks.push({ id: crypto.randomUUID(), owner_id: 'guest', project_id: project.id, title, position: i + 1, is_completed: false }));
                data = project;
            }
            else if (name === 'if_complete_project') {
                const project = next.projects.find(r => r.id === p.p_project);
                if (!project || next.tasks.filter(r => r.project_id === project.id && r.is_completed).length !== 5)
                    throw Error('project_steps_incomplete');
                project.archived = true;
                data = project;
            }
            else if (name === 'if_save_development') {
                const existing = next.reports.find(r => r.guest_key === p.p_key);
                if (existing)
                    return { data: existing, error: null };
                const report = { id: crypto.randomUUID(), owner_id: 'guest', project_id: p.p_project, title: 'تقرير التطوير', code_snippet: p.p_code, change_request: p.p_request, results_text: p.p_rendered, results: { kind: 'gemini_review', workflow_state: 'active', data: p.p_output }, guest_key: p.p_key, created_at: new Date().toISOString() };
                next.reports.unshift(report);
                data = report;
            }
            else if (name === 'if_finish_development') {
                const report = next.reports.find(r => r.id === p.p_report);
                if (!report)
                    throw Error('Missing report');
                report.results.workflow_state = 'completed';
                data = report;
            }
            else
                throw Error('Unsupported guest operation');
            commit(next);
            return { data: copy(data), error: null };
        }
        return { client: { from: (table) => new Query(table), rpc },
            count: () => state.projects.length, hasWork: () => !!(state.projects.length || state.reports.length), durable: () => durable };
    })();
    const guestUser = { user: { id: 'guest', user_metadata: { display_name: 'ضيف' } } };
    const guestButton = element('start-guest');
    function guestStatus() {
        const note = element('storage-note');
        note.hidden = session?.user.id !== 'guest';
        note.textContent = 'مشاريع الضيف ' + guestStore.count() + ' من 3. ' + (guestStore.durable() ? 'الحفظ محلي في هذا المتصفح فقط وقد يُفقد بمسح بياناته.' : 'التخزين غير متاح. عملك في هذا التبويب فقط.') + ' مشاريع الحساب تُحفظ مشفّرة وتبقى منفصلة عن مشاريع الضيف.';
    }
    function beginGuest() {
        if (session || !authReady)
            return;
        session = guestUser;
        identityVersion++;
        guestButton.hidden = true;
        element('open-admin-panel').hidden = true;
        element('reload-workspace').hidden = false;
        message('account-status', '');
        element('account-name').textContent = 'ضيف';
        guestStatus();
        workspaceReady = true;
        updatePrivateControls();
        if (guestStore.hasWork())
            void loadWorkspace();
    }
    guestButton.addEventListener('click', () => { beginGuest(); element('idea-form').scrollIntoView?.(); });
    function db() {
        if (session?.user.id === 'guest')
            return guestStore.client;
        if (!client)
            throw new Error("Network client unavailable");
        return client;
    }
    function showAuth() {
        if (!client || !authReady)
            return;
        if (!authDialog.open)
            authDialog.showModal();
        setAuthMode('login');
        authEmail.focus();
    }
    function requireAccount() {
        beginGuest();
        if (session)
            return session.user.id;
        message("account-status", "سجّل الدخول أولًا لحفظ بياناتك واستعادتها.");
        showAuth();
        return null;
    }
    function isCurrent(owner, version) {
        return session?.user.id === owner && identityVersion === version;
    }
    function updatePrivateControls() {
        document.querySelectorAll(".choose-idea").forEach(button => {
            button.disabled = !authReady || creatingProject || (!!session && !workspaceReady);
        });
        saveReport.disabled = reportBusy || !authReady || (!!session && !workspaceReady);
        projectPicker.disabled = loadingWorkspace || creatingProject || pendingTasks > 0 || reportBusy;
        element("reload-workspace").disabled = loadingWorkspace || creatingProject || pendingTasks > 0 || reportBusy;
        element("analyze-code").disabled = reportBusy;
        element("demo-code").disabled = reportBusy;
        for (const id of ["code-snippet", "code-request", "code-file"]) {
            element(id).disabled = reportBusy;
        }
        moreReports.disabled = moreBusy || loadingWorkspace;
        const current = projects.find(p => p.id === activeProjectId);
        element('finish-project').disabled = !current || current.archived || pendingTasks > 0 || loadingWorkspace || taskRows.length !== 5 || taskRows.some(t => !t.is_completed);
        element('finish-project').hidden = !current || current.archived;
    }
    function clearWorkspace() {
        window.IdeaForgeResetAI?.();
        executionPlans.clear();
        projects = [];
        taskRows = [];
        reportRows = [];
        activeProjectId = null;
        projectVersion++;
        projectPicker.replaceChildren();
        element('project-history-list').replaceChildren();
        element("saved-projects-field").hidden = true;
        element("workspace-project").hidden = true;
        element("workspace-title").textContent = "";
        element("workspace-description").textContent = "";
        element("workspace-progress").value = 0;
        element("workspace-progress-text").textContent = "0 من 5 خطوات مكتملة";
        element("workspace-empty").hidden = false;
        element("workspace-tasks").replaceChildren();
        element("workspace-reports").replaceChildren();
        element("active-development-list").replaceChildren();
        element("workspace-active-developments").hidden = true;
        element("workspace-no-reports").hidden = false;
        element("workspace-no-reports").textContent = "سجّل الدخول لاستعادة تقاريرك المحفوظة.";
        moreReports.hidden = true;
        moreProjects.hidden = true;
        message("workspace-status", "");
    }
    function storageKey(owner) { return "ideaforge:active-project:" + owner; }
    function rememberProject(owner, id) {
        // هذا مؤشر للمشروع فقط، وليس مصدرًا للجلسة أو لبيانات المستخدم.
        try {
            localStorage.setItem(storageKey(owner), id);
        }
        catch { /* يعمل الحفظ دون تفضيل محلي. */ }
    }
    function preferredProject(owner) {
        try {
            return localStorage.getItem(storageKey(owner));
        }
        catch {
            return null;
        }
    }
    async function updateAdminNavigation(owner, version) {
        if (owner === 'guest' || !client?.rpc || !isCurrent(owner, version))
            return;
        try {
            const result = await client.rpc('if_admin_account_access', {});
            if (!isCurrent(owner, version))
                return;
            element('open-admin-panel').hidden = !!result.error || !result.data?.is_admin;
        }
        catch {
            if (isCurrent(owner, version))
                element('open-admin-panel').hidden = true;
        }
    }
    const mfaDialog = element('mfa-dialog'), mfaButton = element('setup-mfa');
    const qr = element('mfa-qr'), mfaCode = element('mfa-code');
    let factor = '', enrolling = false;
    async function checkFactor(owner, setup = false) {
        const api = client?.auth.mfa;
        if (!api)
            return true;
        const assurance = await api.getAuthenticatorAssuranceLevel();
        if (!assurance.data || assurance.error || session?.user.id !== owner)
            throw Error('تعذر التحقق من الجلسة');
        if (assurance.data.nextLevel !== 'aal2' && !setup)
            return true;
        if (assurance.data.currentLevel === 'aal2') {
            mfaButton.textContent = 'التحقق بخطوتين مفعّل';
            return true;
        }
        if (mfaDialog.open)
            return false;
        if (assurance.data.nextLevel === 'aal2') {
            const list = await api.listFactors();
            if (!list.data?.totp.length || session?.user.id !== owner)
                throw Error('عامل التحقق غير متاح');
            if (mfaDialog.open)
                return false;
            factor = list.data.totp[0].id;
            element('mfa-hint').textContent = 'أدخل الرمز من تطبيق المصادقة لإكمال الدخول.';
        }
        else {
            const res = await api.enroll({ factorType: 'totp', issuer: 'Idea Forge AI', friendlyName: 'Idea Forge ' + Date.now() });
            if (!res.data || res.error || session?.user.id !== owner)
                throw Error('لم يكتمل الربط');
            factor = res.data.id;
            enrolling = true;
            qr.src = res.data.totp.qr_code;
            qr.hidden = false;
            element('mfa-hint').textContent = 'امسح الرمز بتطبيق المصادقة وأدخل الأرقام الستة. احتفظ بنسخة استعادة آمنة للتطبيق قبل التأكيد.';
        }
        if (authDialog.open)
            authDialog.close();
        message('mfa-status', '');
        mfaDialog.showModal();
        return false;
    }
    mfaButton.addEventListener('click', async () => {
        if (!session)
            return;
        mfaButton.disabled = true;
        try {
            await checkFactor(session.user.id, true);
        }
        catch {
            message('account-status', 'تعذّر ربط تطبيق المصادقة. أعد المحاولة.', true);
        }
        finally {
            mfaButton.disabled = false;
        }
    });
    element('close-mfa').addEventListener('click', () => mfaDialog.close());
    mfaDialog.addEventListener('close', () => {
        if (enrolling && factor)
            void client?.auth.mfa?.unenroll({ factorId: factor }).catch(() => { });
        factor = '';
        enrolling = false;
        qr.hidden = true;
        qr.removeAttribute('src');
        mfaCode.value = '';
    });
    element('mfa-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!factor || !client?.auth.mfa || !session)
            return;
        const owner = session.user.id, button = element('verify-mfa');
        button.disabled = true;
        try {
            const result = await client.auth.mfa.challengeAndVerify({ factorId: factor, code: mfaCode.value.trim() });
            if (result.error || owner !== session?.user.id)
                throw Error();
            enrolling = false;
            factor = '';
            mfaDialog.close();
            const current = await client.auth.getSession();
            if (current.data?.session?.user.id === owner && session?.user.id === owner)
                applySession(current.data.session, true);
        }
        catch {
            message('mfa-status', 'لم يكتمل التحقق. جرّب رمزًا جديدًا.', true);
        }
        finally {
            mfaCode.value = '';
            button.disabled = false;
        }
    });
    const pendingName = new Map();
    function applySession(next, reloadProfile = false) {
        if (!pageTracked) {
            pageTracked = true;
            recordEvent('page_view', 'home');
        }
        const previousId = session?.user.id ?? null;
        const nextId = next?.user.id ?? null;
        session = next;
        authReady = true;
        openAuth.disabled = false;
        guestButton.hidden = !!next;
        guestStatus();
        openAuth.hidden = !!next;
        signOut.hidden = !next;
        mfaButton.hidden = !next;
        if (previousId !== nextId) {
            mfaButton.textContent = 'التحقق بخطوتين';
            if (mfaDialog.open)
                mfaDialog.close();
        }
        if (previousId === nextId && !reloadProfile) {
            if (!next) {
                element("account-name").textContent = "زائر";
                if (guestStore.hasWork())
                    beginGuest();
                else
                    message('account-status', 'تقدر تكمل كضيف. لحفظ معلوماتك ومشاريعك كاملة والرجوع لها لاحقًا، سجّل دخولك');
            }
            updatePrivateControls();
            return;
        }
        identityVersion++;
        element('open-admin-panel').hidden = true;
        if (previousId && previousId !== nextId) {
            pendingName.delete(previousId);
            try {
                const oldToken = sessionStorage.getItem('ideaforge:admin-session');
                sessionStorage.removeItem('ideaforge:admin-session');
                if (oldToken && client?.rpc)
                    setTimeout(() => { void Promise.resolve(client?.rpc?.('if_admin_logout', { p_token: oldToken })).catch(() => undefined); }, 0);
            }
            catch { /* UI is already hidden if storage is blocked. */ }
        }
        if (next) {
            const owner = next.user.id, version = identityVersion;
            setTimeout(() => { void updateAdminNavigation(owner, version); }, 0);
        }
        workspaceReady = false;
        loadingWorkspace = false;
        pendingTasks = 0;
        creatingProject = false;
        reportBusy = false;
        moreBusy = false;
        lastSavedFingerprint = "";
        clearWorkspace();
        // لا نترك محتوى تقرير حساب سابق معروضًا بعد تبديل الحساب.
        element("code-results").replaceChildren();
        element("code-results").hidden = true;
        element("code-snippet").value = "";
        element("code-request").value = "";
        saveReport.hidden = true;
        message("report-save-status", "");
        element("reload-workspace").hidden = !next;
        element("account-name").textContent = next
            ? String(next.user.user_metadata.display_name || next.user.user_metadata.full_name || "حسابي")
            : "زائر";
        message("account-status", next ? "جارٍ استعادة بيانات حسابك…" : "تم تسجيل الخروج. بياناتك محفوظة في حسابك.");
        updatePrivateControls();
        if (next) {
            const version = identityVersion;
            // نخرج من callback المصادقة قبل أي طلب آخر إلى Supabase.
            setTimeout(() => { void loadWorkspace(version); }, 0);
        }
    }
    async function restorePrivate(owner, table, row) {
        const box = row.private_box;
        if (!box)
            return row;
        const saved = await vault(owner, 'open', box);
        if (saved.table !== table || saved.id !== row.id)
            throw Error('تعذّر التحقق من السجل.');
        const allowed = table === 'profiles' ? ['display_name'] : table === 'project_tasks' ? ['title'] : ['title', 'description', 'skills', 'specialty', 'subspecialty', 'goal', 'budget_sar', 'duration_count', 'duration_unit', 'available_weeks'];
        const fields = Object.fromEntries(Object.entries(saved.fields).filter(([k]) => allowed.includes(k)));
        const restored = { ...row, ...fields };
        delete restored.private_box;
        return restored;
    }
    const moreProjects = element('more-projects');
    const projectPageSize = 8;
    let projectOffset = 0;
    async function projectPage(owner, offset) {
        const version = identityVersion;
        const result = await db().from('projects').select('*').eq('owner_id', owner)
            .order('archived', { ascending: true }).order('created_at', { ascending: false }).order('id', { ascending: false })
            .range(offset, offset + projectPageSize);
        if (result.error)
            throw result.error;
        if (!isCurrent(owner, version))
            throw Error('تغيّر الحساب.');
        const page = result.data ?? [];
        const rows = await Promise.all(page.slice(0, projectPageSize).map(row => restorePrivate(owner, 'projects', row)));
        return { rows, more: page.length > projectPageSize };
    }
    moreProjects.addEventListener('click', async () => {
        const owner = session?.user.id, version = identityVersion;
        if (!owner || !workspaceReady || moreProjects.disabled)
            return;
        moreProjects.disabled = true;
        try {
            const page = await projectPage(owner, projectOffset);
            if (!isCurrent(owner, version))
                return;
            projectOffset += page.rows.length;
            const known = new Set(projects.map(p => p.id));
            projects.push(...page.rows.filter(row => !known.has(row.id)));
            moreProjects.hidden = !page.more;
            renderProjectPicker();
        }
        catch (error) {
            if (isCurrent(owner, version))
                message('workspace-status', errorText(error), true);
        }
        finally {
            if (isCurrent(owner, version))
                moreProjects.disabled = false;
        }
    });
    async function loadWorkspace(version = identityVersion) {
        const owner = session?.user.id;
        if (!owner || !isCurrent(owner, version) || loadingWorkspace)
            return;
        loadingWorkspace = true;
        workspaceReady = false;
        updatePrivateControls();
        message("workspace-status", "جارٍ تحميل المشاريع والتقارير…");
        try {
            if (owner !== "guest" && !await checkFactor(owner)) {
                message('account-status', 'أكمل التحقق بخطوتين لاستعادة حسابك.');
                return;
            }
            if (!isCurrent(owner, version))
                return;
            const [profile, projectRows, reports] = await Promise.all([
                db().from("profiles").select("*").eq("id", owner).single(),
                projectPage(owner, 0),
                db().from("code_reports").select(reportColumns).eq("owner_id", owner)
                    .order("created_at", { ascending: false }).order("id", { ascending: false }).range(0, reportPageSize - 1)
            ]);
            if (!isCurrent(owner, version))
                return;
            if (profile.error)
                throw profile.error;
            if (reports.error)
                throw reports.error;
            if (profile.data && !profile.data.private_box && !profile.data.display_name.trim()) {
                const name = pendingName.get(owner) || window.prompt('اكتب الاسم الظاهر لحفظه مشفّرًا في حسابك')?.trim().slice(0, 100);
                if (name) {
                    pendingName.set(owner, name);
                    const box = await vault(owner, 'seal', { table: 'profiles', id: owner, fields: { display_name: name } });
                    if (!isCurrent(owner, version))
                        return;
                    const written = await db().rpc?.('if_initialize_private_name', { p_box: box });
                    if (!isCurrent(owner, version))
                        return;
                    if (!written || written.error || !written.data)
                        throw Error('تعذّر حفظ الاسم. أعد تحميل بياناتك.');
                    profile.data = written.data;
                    pendingName.delete(owner);
                }
            }
            const [restoredProfile, decrypted] = await Promise.all([
                profile.data ? restorePrivate(owner, 'profiles', profile.data) : null,
                unlockPage(owner, reports.data ?? [])
            ]);
            if (!isCurrent(owner, version))
                return;
            element("account-name").textContent = restoredProfile?.display_name.trim() || "حسابي";
            projects = projectRows.rows;
            projectOffset = projects.length;
            moreProjects.hidden = !projectRows.more;
            moreProjects.disabled = false;
            if (!isCurrent(owner, version))
                return;
            reportRows = decrypted;
            reportOffset = reportRows.length;
            hasMoreReports = reportOffset === reportPageSize;
            renderProjectPicker();
            renderReports();
            const preferred = preferredProject(owner);
            if (preferred && projectRows.more && !projects.some(p => p.id === preferred)) {
                const match = await db().from('projects').select('*').eq('owner_id', owner).eq('id', preferred).single();
                if (!isCurrent(owner, version))
                    return;
                if (match.data && !match.data.archived) {
                    const extra = await restorePrivate(owner, 'projects', match.data);
                    if (!isCurrent(owner, version))
                        return;
                    projects.push(extra);
                    renderProjectPicker();
                }
            }
            const selected = projects.find(project => project.id === preferred && !project.archived) ?? projects.find(project => !project.archived);
            if (selected)
                await selectProject(selected.id, version);
            if (!isCurrent(owner, version))
                return;
            workspaceReady = true;
            message("account-status", "");
            message("workspace-status", projects.length ? "" : "اختر فكرة لحفظ أول مشروع.");
        }
        catch (error) {
            if (isCurrent(owner, version)) {
                message("workspace-status", errorText(error), true);
                message("account-status", "لم تكتمل استعادة البيانات. استخدم «إعادة تحميل بياناتي».", true);
            }
        }
        finally {
            if (isCurrent(owner, version)) {
                loadingWorkspace = false;
                updatePrivateControls();
            }
        }
    }
    function renderProjectPicker() {
        projectPicker.replaceChildren();
        for (const project of projects) {
            const option = document.createElement("option");
            option.value = project.id;
            option.textContent = project.title + (project.archived ? ' — محفوظ' : ' — جارٍ التنفيذ');
            projectPicker.append(option);
        }
        element("saved-projects-field").hidden = projects.length < 2;
        if (activeProjectId)
            projectPicker.value = activeProjectId;
        const history = element('project-history-list');
        history.replaceChildren();
        for (const project of projects) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = project.title + (project.archived ? ' — محفوظ' : ' — جارٍ التنفيذ');
            button.addEventListener('click', () => { void selectProject(project.id).catch(e => message('workspace-status', errorText(e), true)); });
            history.append(button);
        }
        if (!history.children.length) {
            const note = document.createElement('p');
            note.textContent = 'لا توجد مشاريع محفوظة بعد.';
            history.append(note);
        }
    }
    function renderProgress() {
        const done = taskRows.filter(task => task.is_completed).length;
        const progress = element("workspace-progress");
        progress.max = taskRows.length || 5;
        progress.value = done;
        element("workspace-progress-text").textContent = `${done} من ${taskRows.length} خطوات مكتملة`;
    }
    function currentExecutionPlan() {
        if (!activeProjectId)
            return null;
        const temporary = executionPlans.get(activeProjectId);
        if (temporary)
            return temporary;
        const saved = reportRows.find(r => r.results?.data && r.project_id === activeProjectId && r.results?.kind === 'gemini_plan');
        return saved?.results?.data?.phases?.length === 5 ? saved.results.data : null;
    }
    function renderTasks() {
        const container = element('workspace-tasks');
        container.replaceChildren();
        const plan = currentExecutionPlan(), project = projects.find(p => p.id === activeProjectId);
        const add = (host, tag, value) => { const n = document.createElement(tag); n.textContent = String(value ?? ''); host.append(n); return n; };
        const list = (host, items) => { if (!items?.length)
            return; const ul = document.createElement('ul'); items.forEach(value => add(ul, 'li', value)); host.append(ul); };
        for (const task of taskRows) {
            const phase = plan?.phases[task.position - 1], title = phase?.title ?? task.title, row = document.createElement('article');
            row.className = 'workspace-task phase-row';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = task.is_completed;
            checkbox.disabled = !!project?.archived;
            checkbox.setAttribute('aria-label', 'إنجاز ' + title);
            checkbox.addEventListener('change', () => { void updateTask(task, checkbox); });
            const details = document.createElement('details');
            details.className = 'phase-details';
            const summary = document.createElement('summary');
            const first = title.match(/[A-Za-z\u0600-\u06FF]/)?.[0];
            summary.dir = first && /[A-Za-z]/.test(first) ? 'ltr' : 'rtl';
            add(summary, 'span', title);
            const arrow = add(summary, 'span', '‹');
            arrow.className = 'phase-arrow';
            arrow.setAttribute('aria-hidden', 'true');
            details.append(summary);
            const content = document.createElement('div');
            content.className = 'phase-content';
            if (phase) {
                if (task.position === 1) {
                    add(content, 'h4', 'الأدوات وتجهيز المشروع');
                    for (const tool of plan?.tools ?? []) {
                        add(content, 'h5', tool.name);
                        add(content, 'p', tool.setup);
                        try {
                            const url = new URL(tool.url ?? '');
                            if (url.protocol === 'https:' && ['www.who.int', 'who.int', 'www.cdc.gov', 'cdc.gov', 'www.nih.gov', 'nih.gov', 'pubmed.ncbi.nlm.nih.gov', 'www.mathworks.com', 'mathworks.com', 'www.autodesk.com', 'code.visualstudio.com', 'git-scm.com', 'nodejs.org', 'python.org', 'www.python.org', 'developer.mozilla.org', 'flutter.dev', 'docs.flutter.dev', 'developer.android.com', 'dotnet.microsoft.com', 'github.com', 'docs.github.com', 'pages.github.com'].includes(url.hostname)) {
                                const link = document.createElement('a');
                                link.href = url.href;
                                link.textContent = 'رابط الأداة';
                                link.target = '_blank';
                                link.rel = 'noopener noreferrer';
                                content.append(link);
                            }
                        }
                        catch { }
                    }
                    add(content, 'h4', 'المعارف والتقنيات');
                    list(content, plan?.languages);
                    add(content, 'h4', 'تنظيم الملفات');
                    list(content, plan?.files);
                }
                list(content, phase.steps);
                if (phase.deliverable)
                    add(content, 'p', 'الناتج: ' + phase.deliverable);
                if (phase.test)
                    add(content, 'p', 'اختبار المرحلة: ' + phase.test);
                if (task.position === 5) {
                    add(content, 'h4', 'قبل إنهاء المشروع');
                    list(content, plan?.launchChecklist);
                    add(content, 'h4', 'تعلّم لاحقًا');
                    list(content, plan?.nextLearning);
                }
            }
            else
                add(content, 'p', task.title);
            details.append(content);
            row.append(checkbox, details);
            container.append(row);
        }
        renderProgress();
        updatePrivateControls();
    }
    async function selectProject(id, version = identityVersion) {
        const owner = session?.user.id;
        const project = projects.find(item => item.id === id);
        if (!owner || !project)
            return;
        const selectionVersion = ++projectVersion;
        activeProjectId = id;
        window.IdeaForgeProjectChanged?.();
        element("saved-projects-field").hidden = projects.length < 2;
        projectPicker.value = id;
        element("workspace-title").textContent = project.title;
        element("workspace-description").textContent = project.description;
        element("workspace-project").hidden = false;
        element("workspace-empty").hidden = true;
        taskRows = [];
        renderTasks();
        message("workspace-status", "جارٍ تحميل مهام المشروع…");
        const result = await db().from("project_tasks").select("*").eq("owner_id", owner)
            .eq("project_id", id).order("position", { ascending: true });
        if (!isCurrent(owner, version) || selectionVersion !== projectVersion)
            return;
        if (result.error)
            throw result.error;
        const restoredTasks = await Promise.all((result.data ?? []).map(row => restorePrivate(owner, 'project_tasks', row)));
        if (!isCurrent(owner, version) || selectionVersion !== projectVersion)
            return;
        taskRows = restoredTasks;
        renderTasks();
        rememberProject(owner, id);
        message("workspace-status", taskRows.length === 5 ? "" : "لم تكتمل مهام المشروع. أعد تحميل البيانات.", taskRows.length !== 5);
    }
    async function updateTask(task, checkbox) {
        const owner = session?.user.id;
        if (!owner) {
            checkbox.checked = task.is_completed;
            return;
        }
        const version = identityVersion;
        const selected = projectVersion;
        const nextValue = checkbox.checked;
        pendingTasks++;
        updatePrivateControls();
        checkbox.disabled = true;
        message("workspace-status", "جارٍ حفظ التقدم…");
        try {
            const result = await db().from("project_tasks").update({ is_completed: nextValue })
                .eq("id", task.id).eq("owner_id", owner).select("*").single();
            if (!isCurrent(owner, version) || selected !== projectVersion)
                return;
            if (result.error)
                throw result.error;
            if (!result.data)
                throw new Error("Missing saved task");
            task.is_completed = result.data.is_completed;
            checkbox.checked = task.is_completed;
            renderProgress();
            updatePrivateControls();
            message("workspace-status", "تم حفظ التقدم.");
        }
        catch (error) {
            if (isCurrent(owner, version) && selected === projectVersion) {
                checkbox.checked = task.is_completed;
                message("workspace-status", errorText(error), true);
            }
        }
        finally {
            checkbox.disabled = false;
            if (isCurrent(owner, version)) {
                pendingTasks--;
                updatePrivateControls();
            }
        }
    }
    document.querySelectorAll(".choose-idea").forEach((chooseButton, index) => {
        chooseButton.addEventListener("click", async () => {
            recordEvent('idea_select', 'idea_' + (index + 1));
            const owner = requireAccount();
            const card = chooseButton.closest(".idea-card");
            if (!owner || !card || !workspaceReady || creatingProject)
                return;
            const version = identityVersion;
            creatingProject = true;
            updatePrivateControls();
            message("account-status", "جارٍ حفظ المشروع…");
            try {
                let selected = projects.find(project => project.source_card === index + 1 && (!card.dataset.aiGenerated || project.title === (card.querySelector("h3")?.textContent?.trim() ?? "")));
                if (!selected) {
                    if (owner === 'guest' && guestStore.count() >= 3) {
                        message('account-status', 'أنشأت 3 مشاريع كضيف. سجّل الدخول لإنشاء مشاريع بلا حد.', true);
                        openAuth.focus();
                        return;
                    }
                    const input = { p_title: card.querySelector('h3')?.textContent?.trim() ?? '', p_description: card.querySelectorAll('p')[1]?.textContent?.trim() ?? '', p_source: index + 1, p_skills: card.dataset.skills ?? element('skills').value.trim(), p_goal: card.dataset.goal ?? element('goal').value, p_duration: Number(card.dataset.duration ?? element('time').value), p_unit: card.dataset.unit ?? element('time-unit').value, p_specialty: card.dataset.specialty ?? element('specialty').value, p_subspecialty: card.dataset.subspecialty ?? element('subspecialty').value };
                    if (owner === 'guest') {
                        const local = await db().rpc?.('if_start_classified_project', input);
                        if (!local?.data || !isCurrent(owner, version))
                            return;
                        selected = local.data;
                        guestStatus();
                    }
                    else {
                        const id = crypto.randomUUID();
                        const fields = { title: input.p_title, description: input.p_description, skills: input.p_skills,
                            goal: input.p_goal, duration_count: input.p_duration, duration_unit: input.p_unit,
                            specialty: input.p_specialty, subspecialty: input.p_subspecialty, budget_sar: 0,
                            available_weeks: input.p_unit === 'months' ? Math.ceil(input.p_duration * 4.345) : input.p_duration };
                        const tasks = ['حدد المشكلة والأهداف والمتطلبات.', 'جهّز الأدوات والمراجع وخطة العمل.', 'نفّذ المشروع ووثّق العمل.', 'اختبر النتائج وراجع التحسينات.', 'أكمل التوثيق وجهّز التسليم.'];
                        const values = [{ table: 'projects', id, fields }, ...tasks.map(title => ({ table: 'project_tasks', id: crypto.randomUUID(), fields: { title } }))];
                        const boxes = await Promise.all(values.map(async (value) => ({ id: value.id, box: await vault(owner, 'seal', value) })));
                        if (!isCurrent(owner, version))
                            return;
                        const result = await db().rpc?.('if_start_private_project', { p_previous: null, p_source: input.p_source, p_rows: boxes });
                        if (!result)
                            throw new Error('Project service unavailable');
                        if (!isCurrent(owner, version))
                            return;
                        if (result.error)
                            throw result.error;
                        if (!result.data)
                            throw new Error("Missing saved project");
                        const saved = result.data;
                        selected = saved.id === id && saved.private_box?.data === boxes[0].box.data ?
                            { ...saved, ...fields, private_box: undefined } : await restorePrivate(owner, 'projects', saved);
                        if (!isCurrent(owner, version))
                            return;
                    }
                    projects.unshift(selected);
                    renderProjectPicker();
                }
                await selectProject(selected.id, version);
                if (!isCurrent(owner, version))
                    return;
                message("account-status", owner === 'guest' ? 'تم إنشاء مشروع الضيف.' : "مشروعك وخطواته محفوظة في حسابك.");
                tabs[2]?.click();
                window.IdeaForgeEnsurePlan?.();
            }
            catch (error) {
                if (isCurrent(owner, version))
                    message("account-status", errorText(error), true);
            }
            finally {
                if (isCurrent(owner, version)) {
                    creatingProject = false;
                    updatePrivateControls();
                }
            }
        });
    });
    projectPicker.addEventListener("change", () => {
        void selectProject(projectPicker.value).catch(error => message("workspace-status", errorText(error), true));
    });
    element("reload-workspace").addEventListener("click", () => { void loadWorkspace(); });
    function renderReports() {
        const container = element("workspace-reports");
        container.replaceChildren();
        const activeContainer = element("active-development-list");
        activeContainer.replaceChildren();
        const developments = reportRows.filter(r => r.results?.kind !== 'gemini_plan');
        for (const report of developments) {
            const article = document.createElement("details");
            article.className = "workspace-report development-record";
            const working = report.results?.workflow_state === 'active';
            article.open = working;
            const title = document.createElement("summary");
            title.textContent = report.title.includes('Gemini') ? (report.title.includes('خطة') ? 'خطة تنفيذ المشروع' : 'تقرير التطوير') : report.title === 'تقرير تطوير الكود' ? 'تقرير التطوير' : report.title;
            const date = document.createElement("time");
            date.dateTime = report.created_at;
            date.textContent = new Date(report.created_at).toLocaleString("ar-SA");
            article.append(title, date);
            function showBody(report) {
                const request = document.createElement("p");
                request.textContent = report.change_request ? 'الطلب: ' + report.change_request : '';
                const code = document.createElement("pre");
                code.dir = "auto";
                code.textContent = report.code_snippet;
                const notes = document.createElement("pre");
                notes.textContent = report.results_text.replace(/^مراجعة Gemini/, "تقرير التطوير");
                article.append(request, code, notes);
                const saved = report.results?.data?.correctedCode;
                if (saved) {
                    const download = document.createElement('button');
                    download.type = 'button';
                    download.textContent = 'تنزيل التطوير المحفوظ كاملًا';
                    download.onclick = () => { const url = URL.createObjectURL(new Blob([saved], { type: 'text/plain;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = 'project-development.txt'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
                    article.append(download);
                }
            }
            if (working)
                showBody(report);
            else {
                const owner = session?.user.id, version = identityVersion;
                let change = 0;
                article.addEventListener('toggle', async () => {
                    const ticket = ++change;
                    article.replaceChildren(title, date);
                    if (!article.open || !owner || !isCurrent(owner, version))
                        return;
                    const status = document.createElement('p');
                    status.textContent = 'جارٍ تحميل التقرير…';
                    article.append(status);
                    try {
                        const full = typeof report.results_text === 'string' ? report : await readReport(owner, report.id);
                        if (ticket !== change || !isCurrent(owner, version) || !article.open)
                            return;
                        article.replaceChildren(title, date);
                        showBody(full);
                    }
                    catch {
                        status.textContent = 'تعذّر تحميل التقرير. أغلقه وافتحه للمحاولة مجددًا.';
                    }
                });
            }
            if (working) {
                const finish = document.createElement('button');
                finish.type = 'button';
                finish.textContent = 'تم الانتهاء';
                finish.addEventListener('click', async () => { const owner = session?.user.id, version = identityVersion; if (!owner)
                    return; finish.disabled = true; try {
                    const result = await db().rpc?.('if_finish_development', { p_report: report.id });
                    if (!isCurrent(owner, version))
                        return;
                    if (!result || result.error)
                        throw result?.error ?? new Error('Missing report');
                    const index = reportRows.findIndex(r => r.id === report.id);
                    const updated = await unlockReport(owner, result.data);
                    if (!isCurrent(owner, version))
                        return;
                    if (index >= 0)
                        reportRows[index] = updated;
                    renderReports();
                    window.IdeaForgeDevelopmentFinished?.(report.id);
                    message('workspace-status', 'تم الانتهاء. التقرير محفوظ في «تطويراتي».');
                }
                catch (error) {
                    message('workspace-status', errorText(error), true);
                    finish.disabled = false;
                } });
                article.append(finish);
                activeContainer.append(article);
            }
            else
                container.append(article);
        }
        element('workspace-active-developments').hidden = !developments.some(r => r.results?.workflow_state === 'active');
        element("workspace-no-reports").hidden = developments.some(r => r.results?.workflow_state !== 'active');
        element("workspace-no-reports").textContent = "لا توجد تقارير محفوظة بعد.";
        moreReports.hidden = !hasMoreReports;
    }
    async function saveCurrentReport() {
        const owner = requireAccount();
        const results = element("code-results");
        const snippet = element("code-snippet").value;
        const request = element("code-request").value.trim();
        if (!owner) {
            message("report-save-status", "التحليل ظاهر هنا فقط. سجّل الدخول ثم أعد التحليل لحفظه.");
            return;
        }
        if (reportBusy || results.hidden || !snippet.trim() || !results.textContent?.trim())
            return;
        if (!workspaceReady) {
            message("report-save-status", "انتظر اكتمال استعادة بياناتك، ثم أعد محاولة الحفظ.");
            return;
        }
        if (new TextEncoder().encode(snippet).length > 51200 || request.length > 10000) {
            message("report-save-status", "حد المقتطف 50 كيلوبايت وحد الطلب 10000 حرف.", true);
            return;
        }
        const version = identityVersion;
        const projectId = activeProjectId;
        const notes = Array.from(results.children).map(node => node.textContent ?? "").join("\n\n");
        const fingerprint = JSON.stringify([owner, projectId, snippet, request, notes]);
        if (lastSavedFingerprint === fingerprint) {
            saveReport.hidden = true;
            message("report-save-status", "هذا التقرير محفوظ بالفعل.");
            return;
        }
        reportBusy = true;
        saveReport.hidden = false;
        updatePrivateControls();
        message("report-save-status", "جارٍ حفظ التقرير…");
        try {
            const locked = await lockReport(owner, { code_snippet: snippet, change_request: request, results_text: notes,
                results: { kind: request ? 'request_example' : 'regex_review', text: notes, version: 1 } });
            if (!isCurrent(owner, version))
                return;
            const result = await db().from("code_reports").insert({ project_id: projectId, ...locked }).select("*").single();
            if (!isCurrent(owner, version))
                return;
            if (result.error)
                throw result.error;
            if (!result.data)
                throw new Error("Missing saved report");
            const restored = await unlockReport(owner, result.data);
            if (!isCurrent(owner, version))
                return;
            reportRows.unshift(restored);
            lastSavedFingerprint = fingerprint;
            renderReports();
            saveReport.hidden = true;
            message("report-save-status", "تم حفظ التقرير.");
            tabs[2]?.click();
        }
        catch (error) {
            if (isCurrent(owner, version))
                message("report-save-status", errorText(error) + " يمكنك إعادة محاولة الحفظ.", true);
        }
        finally {
            if (isCurrent(owner, version)) {
                reportBusy = false;
                updatePrivateControls();
            }
        }
    }
    element('finish-project').addEventListener('click', async () => {
        const current = projects.find(p => p.id === activeProjectId), owner = session?.user.id, version = identityVersion;
        if (!current || !owner || current.archived || taskRows.length !== 5 || taskRows.some(t => !t.is_completed))
            return;
        const button = element('finish-project');
        button.disabled = true;
        try {
            const result = await db().rpc?.('if_complete_project', { p_project: current.id });
            if (!isCurrent(owner, version))
                return;
            if (!result || result.error)
                throw result?.error ?? new Error('Missing result');
            current.archived = true;
            activeProjectId = null;
            taskRows = [];
            element('workspace-project').hidden = true;
            element('workspace-empty').hidden = false;
            window.IdeaForgeProjectChanged?.();
            renderProjectPicker();
            renderTasks();
            message('workspace-status', 'تم الانتهاء. مشروعك وخطته وتقاريره محفوظة في «مشاريعي» و«تطويراتي». يمكنك بدء مشروع جديد.');
        }
        catch (error) {
            message('workspace-status', errorText(error), true);
        }
        finally {
            if (isCurrent(owner, version))
                updatePrivateControls();
        }
    });
    saveReport.addEventListener("click", () => { void saveCurrentReport(); });
    moreReports.addEventListener("click", async () => {
        const owner = session?.user.id;
        if (!owner || moreBusy)
            return;
        const version = identityVersion;
        moreBusy = true;
        updatePrivateControls();
        try {
            const result = await db().from("code_reports").select(reportColumns).eq("owner_id", owner)
                .order("created_at", { ascending: false }).order("id", { ascending: false }).range(reportOffset, reportOffset + reportPageSize - 1);
            if (!isCurrent(owner, version))
                return;
            if (result.error)
                throw result.error;
            const rows = await unlockPage(owner, result.data ?? []);
            if (!isCurrent(owner, version))
                return;
            const known = new Set(reportRows.map(row => row.id));
            reportRows.push(...rows.filter(row => !known.has(row.id)));
            reportOffset += rows.length;
            hasMoreReports = rows.length === reportPageSize;
            renderReports();
        }
        catch (error) {
            if (isCurrent(owner, version))
                message("workspace-status", errorText(error), true);
        }
        finally {
            if (isCurrent(owner, version)) {
                moreBusy = false;
                updatePrivateControls();
            }
        }
    });
    analyzeButton?.addEventListener("click", () => {
        if (!analyzeCode())
            return;
        recordEvent('analysis', 'develop');
        saveReport.hidden = false;
        message("report-save-status", "");
        // تحليل الزائر متاح، لكن الحفظ يتطلب جلسة حقيقية.
        if (session)
            void saveCurrentReport();
        else
            message("report-save-status", "لم يُحفظ التقرير. سجّل الدخول ثم أعد التحليل لحفظه.");
    });
    element("code-file").addEventListener("change", async (event) => {
        const input = event.currentTarget;
        const file = input.files?.[0];
        if (!file)
            return;
        if (!/\.(js|ts|jsx|tsx|html|css|py|java|c|cpp|cs|php|json|txt|md|csv)$/i.test(file.name) || file.size > 1048576) {
            message("report-save-status", "اختر ملفًا نصيًا بحجم لا يتجاوز واحد ميجابايت.", true);
            input.value = "";
            return;
        }
        try {
            element("code-snippet").value = await file.text();
            element("code-results").hidden = true;
            saveReport.hidden = true;
            message("report-save-status", "تم تحميل المحتوى. اضغط طوّر مشروعي.");
        }
        catch {
            message("report-save-status", "تعذرت قراءة الملف.", true);
        }
    });
    for (const id of ["code-snippet", "code-request"]) {
        element(id).addEventListener("input", () => {
            element("code-results").hidden = true;
            saveReport.hidden = true;
            message("report-save-status", "تغيّر المقتطف أو الطلب. أعد التحليل قبل الحفظ.");
        });
    }
    demoCodeButton?.addEventListener("click", () => {
        element("code-results").hidden = true;
        saveReport.hidden = true;
        message("report-save-status", "تمت تعبئة المثال. اضغط طوّر مشروعي.");
    });
    function setAuthMode(mode) {
        if (authBusy)
            return;
        authMode = mode;
        authForm.hidden = false;
        element('auth-modes').hidden = false;
        element("auth-title").textContent = mode === "signup" ? "إنشاء حساب" : "تسجيل الدخول";
        authEmail.type = mode === "signup" ? "email" : "text";
        authEmail.autocomplete = mode === "signup" ? "email" : "username";
        element("auth-identity-label").textContent = mode === "signup" ? "البريد الإلكتروني" : "البريد الإلكتروني أو اسم المستخدم";
        authPassword.value = "";
        element("auth-name-field").hidden = mode !== "signup";
        authName.required = mode === "signup";
        authPassword.autocomplete = mode === "signup" ? "new-password" : "current-password";
        element("auth-submit").textContent = mode === "signup" ? "إنشاء حساب" : "دخول";
        element("auth-login").setAttribute("aria-pressed", String(mode === "login"));
        element("auth-signup").setAttribute("aria-pressed", String(mode === "signup"));
        message("auth-message", "");
    }
    openAuth.addEventListener("click", showAuth);
    element("auth-login").addEventListener("click", () => setAuthMode("login"));
    element("auth-signup").addEventListener("click", () => setAuthMode("signup"));
    element("close-auth").addEventListener("click", () => { authDialog.close(); authPassword.value = ""; });
    authDialog.addEventListener("close", () => { authPassword.value = ""; });
    authForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!client || authBusy || !authForm.reportValidity())
            return;
        if (authMode === "signup" && !authName.value.trim()) {
            message("auth-message", "اكتب اسمًا ظاهرًا للحساب.", true);
            return;
        }
        authBusy = true;
        for (const button of authForm.querySelectorAll("button"))
            button.disabled = true;
        element("auth-login").disabled = true;
        element("auth-signup").disabled = true;
        const mode = authMode;
        message("auth-message", mode === "signup" ? "جارٍ إنشاء الحساب…" : "جارٍ تسجيل الدخول…");
        try {
            const credentials = { email: authEmail.value.trim(), password: authPassword.value };
            let result = mode === "signup"
                ? await client.auth.signUp({ ...credentials, options: {
                        data: { display_name: "" },
                        emailRedirectTo: new URL("./", location.origin + location.pathname).href
                    } })
                : await client.auth.signInWithPassword(credentials);
            if (mode === 'signup' && !result.error && !result.data?.session) {
                result = await client.auth.signInWithPassword(credentials);
            }
            if (result.error && (result.error.code === 'email_not_confirmed' || result.error.message.includes('Email not confirmed'))) {
                message('auth-message', 'تعذر دخول هذا الحساب القديم. تواصل مع مسؤول الموقع لمراجعة حالته.', true);
                return;
            }
            if (mode === "login" && result.error && client.rpc) {
                const response = await client.rpc('if_admin_login', { p_username: credentials.email, p_password: credentials.password });
                if (response.error)
                    throw response.error;
                const admin = response.data;
                if (admin?.ok && admin.token) {
                    sessionStorage.setItem('ideaforge:admin-session', admin.token);
                    authPassword.value = "";
                    location.assign('admin.html');
                    return;
                }
                if (admin?.code === 'rate_limited') {
                    message('auth-message', 'توقفت محاولات هذا الحساب مؤقتًا. حاول بعد عشر دقائق.', true);
                    return;
                }
            }
            if (result.error)
                throw result.error;
            authPassword.value = "";
            if (result.data?.session) {
                if (mode === 'signup') {
                    pendingName.set(result.data.session.user.id, authName.value.trim());
                    authName.value = '';
                    applySession(result.data.session, true);
                }
                else
                    applySession(result.data.session);
                if (client.auth.mfa && !await checkFactor(result.data.session.user.id))
                    return;
                if (client.rpc) {
                    const access = await client.rpc('if_admin_login_with_account', {});
                    const admin = access.data;
                    if (access.error)
                        message('account-status', 'اكتمل دخول الحساب، لكن تعذر التحقق من صلاحياته. أعد المحاولة لاحقًا.', true);
                    if (!access.error && admin?.ok && admin.token) {
                        sessionStorage.setItem('ideaforge:admin-session', admin.token);
                        location.assign('admin.html');
                        return;
                    }
                }
                authDialog.close();
            }
            else {
                message("auth-message", "لم تبدأ جلسة دخول. جرّب «لدي حساب» أو تواصل مع مسؤول الموقع.");
            }
        }
        catch (error) {
            message("auth-message", errorText(error), true);
        }
        finally {
            authPassword.value = "";
            authBusy = false;
            for (const button of authForm.querySelectorAll("button"))
                button.disabled = false;
            element("auth-login").disabled = false;
            element("auth-signup").disabled = false;
        }
    });
    element('open-admin-panel').addEventListener('click', async (event) => {
        if (!session || session.user.id === 'guest' || !client?.rpc)
            return;
        event.preventDefault();
        try {
            const response = await client.rpc('if_admin_login_with_account', {});
            if (response.error)
                throw response.error;
            const result = response.data;
            if (!result?.ok || !result.token) {
                element('open-admin-panel').hidden = true;
                message('account-status', 'لا توجد صلاحية إدارة مفعّلة لهذا الحساب.', true);
                return;
            }
            sessionStorage.setItem('ideaforge:admin-session', result.token);
            location.assign('admin.html');
        }
        catch (error) {
            message('account-status', errorText(error), true);
        }
    });
    signOut.addEventListener("click", async () => {
        if (!client)
            return;
        signOut.disabled = true;
        try {
            try {
                const adminToken = sessionStorage.getItem('ideaforge:admin-session');
                sessionStorage.removeItem('ideaforge:admin-session');
                element('open-admin-panel').hidden = true;
                if (adminToken && client.rpc)
                    await client.rpc('if_admin_logout', { p_token: adminToken });
            }
            catch { /* Normal sign out remains available if the admin endpoint is offline. */ }
            const result = await client.auth.signOut({ scope: "local" });
            if (result.error)
                throw result.error;
            applySession(null);
        }
        catch (error) {
            message("account-status", errorText(error), true);
        }
        finally {
            signOut.disabled = false;
        }
    });
    try {
        const config = environment.IDEAFORGE_SUPABASE;
        if (!config || !config.publishableKey.startsWith("sb_publishable_") || !environment.supabase) {
            throw new Error("Network client unavailable");
        }
        if (!/^https?:$/.test(location.protocol)) {
            throw new Error("Open the app over HTTP");
        }
        client = environment.supabase.createClient(config.url, config.publishableKey, {
            auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" }
        });
        try {
            visitId = sessionStorage.getItem('ideaforge:visit') ?? crypto.randomUUID();
            sessionStorage.setItem('ideaforge:visit', visitId);
            element('open-admin-panel').hidden = !sessionStorage.getItem('ideaforge:admin-session');
        }
        catch { /* Measurement is optional when browser storage is blocked. */ }
        void loadSiteUpdates();
        let observedSession = false;
        client.auth.onAuthStateChange((event, next) => {
            observedSession = true;
            applySession(next, event === "USER_UPDATED");
        });
        void client.auth.getSession().then(result => {
            if (result.error) {
                message("account-status", errorText(result.error), true);
                return;
            }
            if (!observedSession)
                applySession(result.data?.session ?? null);
        }).catch(error => message("account-status", errorText(error), true));
        const callbackError = new URLSearchParams(location.search).get("error_description")
            ?? new URLSearchParams(location.hash.slice(1)).get("error_description");
        if (callbackError) {
            message("account-status", "لم يكتمل تأكيد البريد أو انتهت صلاحية الرابط. سجّل الدخول أو اطلب المساعدة.", true);
        }
    }
    catch {
        message("account-status", location.protocol === "file:"
            ? "افتح الموقع من عنوان الخادم المحلي لتفعيل الحساب والحفظ."
            : "تعذر تحميل خدمة الحساب. تحقق من الإنترنت وأعد تحميل الصفحة.", true);
        element("account-name").textContent = "خدمة الحساب غير متاحة";
        authReady = true;
        guestButton.hidden = false;
    }
    updatePrivateControls();
    // The browser never receives the Gemini key; all AI requests use the authenticated server route.
    window.IdeaForgeAI = {
        project: () => projects.find(p => p.id === activeProjectId) ?? null,
        setPlan: (plan, id) => { if (activeProjectId === id && plan.phases?.length === 5) {
            if (executionPlans.size >= 6)
                executionPlans.delete(executionPlans.keys().next().value);
            executionPlans.set(id, plan);
            renderTasks();
        } },
        async loadPlan(id) { const owner = session?.user.id, version = identityVersion; if (!owner || id !== activeProjectId)
            return null; const cached = currentExecutionPlan(); if (cached)
            return cached; if (!hasMoreReports && !reportRows.some(row => row.project_id === id && row.results?.kind === 'gemini_plan'))
            return null; const result = await db().from('code_reports').select('*').eq('owner_id', owner).eq('project_id', id).eq('results->>kind', 'gemini_plan').order('created_at', { ascending: false }).range(0, 0); if (!isCurrent(owner, version) || activeProjectId !== id)
            return null; if (result.error)
            throw new Error(errorText(result.error)); const restored = result.data?.[0] ? await unlockReport(owner, result.data[0]) : undefined; if (!isCurrent(owner, version) || activeProjectId !== id)
            return null; const saved = restored; return saved?.results?.data ?? null; },
        plans: () => reportRows.filter(r => r.results?.kind === 'gemini_plan'),
        async request(kind, payload) {
            beginGuest();
            return runAssistant(async () => {
                const configuredEndpoint = environment.IDEAFORGE_AI?.endpoint?.trim();
                if (!configuredEndpoint && location.hostname?.endsWith('.github.io'))
                    throw new Error('خدمة الذكاء الاصطناعي غير مربوطة بهذه النسخة بعد. يلزم ربط خادم الخدمة من إعدادات الموقع.');
                const endpoint = new URL(configuredEndpoint || '/api/ai', location.origin + location.pathname);
                if (endpoint.protocol !== 'https:' && endpoint.origin !== location.origin)
                    throw new Error('عنوان خدمة الذكاء غير صالح.');
                const guest = session?.user.id === 'guest';
                const expected = session?.user.id;
                const credential = guest ? guestUser : (await client?.auth.getSession())?.data?.session;
                if (!expected || expected !== credential?.user.id || expected !== session?.user.id)
                    throw Error('تحقّق من جلسة المستخدم ثم حاول مرة أخرى.');
                if (!credential || (!guest && !credential.access_token)) {
                    showAuth();
                    throw new Error('سجّل الدخول لاستخدام الذكاء الاصطناعي.');
                }
                const owner = credential.user.id, version = identityVersion;
                const response = await fetch(endpoint.href, { method: 'POST', signal: AbortSignal.timeout(130000), headers: { 'content-type': 'application/json', ...(guest ? { 'x-ideaforge-guest': '1' } : { authorization: 'Bearer ' + credential.access_token }) }, body: JSON.stringify({ kind, payload }) });
                if (!isCurrent(owner, version))
                    throw new Error('تغيّر الحساب. أعد المحاولة.');
                if (response.status === 404 || !response.headers.get('content-type')?.includes('application/json'))
                    throw new Error('تعذر الوصول إلى خدمة الذكاء الاصطناعي. راجع ربط خادم الخدمة من إعدادات الموقع.');
                let result;
                try {
                    result = await response.json();
                }
                catch {
                    throw new Error('وصل رد غير مكتمل من خدمة الذكاء. حاول مرة أخرى لاحقًا.');
                }
                const errors = { daily_limit: 'وصلت إلى حد الاستخدام اليومي للموقع. تعود المحاولات مع بداية اليوم التالي بتوقيت UTC.', provider_billing_required: 'رصيد خدمة الذكاء غير كافٍ أو الفوترة تحتاج مراجعة من مالك الموقع.', provider_refusal: 'تعذر تقديم إجابة لهذا الطلب. عدّل وصف المشروع وحاول مرة أخرى.', no_unique_ideas: 'لم تتوفر فكرة جديدة مختلفة هذه المرة. غيّر المهارات أو الهدف وحاول مجددًا.', ideas_history_unavailable: 'تعذر التحقق من سجل الأفكار؛ لم نعرض أفكارًا قد تتكرر. أعد المحاولة لاحقًا.', provider_key_rejected: 'تعذر اعتماد مفتاح المزوّد. راجع إعداد الربط مع مسؤول الموقع.', ai_not_configured: 'خدمة المساعد تنتظر إضافة المفتاح السري من مالك الموقع.', sign_in_required: 'انتهت الجلسة. سجّل الدخول مجددًا.', provider_busy: 'خدمة المساعد مشغولة مؤقتًا بعد إعادة المحاولة. جرّب مرة أخرى لاحقًا.', provider_limit: 'وصلت الخدمة إلى حد الاستخدام. حاول لاحقًا.', rate_limited: 'محاولات كثيرة خلال دقيقة. انتظر قليلًا.', code_limit: 'أدخل محتوى لا يتجاوز واحد ميجابايت.', incomplete_response: 'لم تكتمل الإجابة. جرّب ملفًا أصغر أو طلبًا أدق.', timeout: 'استغرق الطلب وقتًا طويلًا. حاول مجددًا.' };
                if (!response.ok || !result.data) {
                    const failure = new Error(errors[result.error ?? ''] ?? 'لم تكتمل استجابة المساعد. تحقق من الاتصال أو حاول لاحقًا.');
                    if (result.error === 'provider_limit') {
                        const scope = result.quotaScope;
                        failure.message = scope === 'daily' ? 'نفدت الحصة اليومية لدى مزوّد الذكاء الاصطناعي. الانتظار دقيقة لن يجدّدها.' : scope === 'minute' ? 'وصل المزوّد إلى حد الطلبات أو النصوص بالدقيقة. انتظر قليلًا ثم حاول.' : 'وصل مزوّد الذكاء الاصطناعي إلى حد الاستخدام. راجع الحصة في حساب المزوّد.';
                    }
                    failure.code = result.error;
                    failure.retryAfterSeconds = result.retryAfterSeconds;
                    throw failure;
                }
                return result.data;
            });
        },
        async saveDevelopment(output, rendered, code, request, key, projectId) {
            const owner = requireAccount();
            if (!owner || !workspaceReady)
                throw new Error('انتظر استعادة بيانات الحساب ثم حاول الحفظ.');
            const version = identityVersion;
            const locked = await lockReport(owner, { code_snippet: code, change_request: request, results_text: rendered, results: { kind: 'gemini_review', data: output } });
            if (!isCurrent(owner, version))
                throw Error('تغيّر الحساب.');
            const result = await db().rpc?.('if_save_development', { p_key: key, p_project: projectId, p_output: owner === 'guest' ? output : { sealed: locked.results.sealed, summary: 'تقرير مشفّر', correctedCode: '' }, p_rendered: locked.results_text, p_code: locked.code_snippet, p_request: owner === 'guest' ? request : '' });
            if (!isCurrent(owner, version))
                throw new Error('تغيّر الحساب.');
            if (!result || result.error)
                throw result?.error ?? new Error('لم يكتمل الحفظ التلقائي.');
            const report = await unlockReport(owner, result.data);
            if (!isCurrent(owner, version) || !report?.id)
                throw new Error('لم يكتمل الحفظ التلقائي.');
            const index = reportRows.findIndex(r => r.id === report.id);
            if (index >= 0)
                reportRows[index] = report;
            else
                reportRows.unshift(report);
            renderReports();
            tabs[2]?.click();
            return report.id;
        },
        async save(kind, output, rendered, code = 'خطة مشروع', request = '') {
            const owner = requireAccount();
            if (!owner || !workspaceReady)
                throw new Error('انتظر استعادة بيانات الحساب ثم حاول الحفظ.');
            const version = identityVersion;
            const snippet = new TextEncoder().encode(code).length <= 51200 ? code : 'محتوى يتجاوز حد التخزين؛ النص الأصلي غير مخزن. المحفوظ هو التقرير فقط.';
            const target = activeProjectId;
            const locked = await lockReport(owner, { code_snippet: snippet || 'خطة مشروع', change_request: request, results: { kind, data: output }, results_text: rendered.slice(0, 100000) });
            if (!isCurrent(owner, version) || target !== activeProjectId)
                throw Error('تغيّر المشروع.');
            const result = await db().from('code_reports').insert({ project_id: target, title: kind === 'gemini_plan' ? 'خطة تنفيذ المشروع' : 'تقرير التطوير', ...locked }).select('*').single();
            if (!isCurrent(owner, version))
                throw new Error('تغيّر الحساب.');
            if (result.error)
                throw new Error(errorText(result.error));
            if (!result.data)
                throw new Error('لم يكتمل الحفظ.');
            const restored = await unlockReport(owner, result.data);
            if (!isCurrent(owner, version))
                return;
            reportRows.unshift(restored);
            renderReports();
        }
    };
})();
