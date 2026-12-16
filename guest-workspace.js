"use strict";
(() => {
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
        state = next;
        try {
            localStorage.setItem(key, JSON.stringify(state));
            durable = true;
        }
        catch {
            durable = false;
        }
        const label = document.getElementById('storage-note');
        if (label)
            label.textContent = durable ? 'كضيف: يُحفظ عملك محليًا في هذا المتصفح فقط، وقد يُفقد عند مسح بياناته أو استخدام التصفح الخاص. في الحساب: تُحفظ مشاريعك وتقدمك على الخادم وتستعيدها عند الدخول.' : 'تخزين المتصفح غير متاح أو ممتلئ؛ عمل الضيف محفوظ في ذاكرة هذا التبويب فقط. سجّل الدخول لحفظه على الخادم قبل إغلاق الصفحة.';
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
            const next = copy(state), tableKey = { projects: 'projects', project_tasks: 'tasks', code_reports: 'reports' }[this.table];
            if (!tableKey)
                throw Error('Unsupported guest table');
            let rows = next[tableKey];
            if (this.mutation === 'insert') {
                const row = { id: crypto.randomUUID(), owner_id: 'guest', created_at: new Date().toISOString(), ...this.values };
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
            if (p.p_previous) {
                next.projects = next.projects.filter(r => r.id !== p.p_previous);
                next.tasks = next.tasks.filter(r => r.project_id !== p.p_previous);
                next.reports = next.reports.filter(r => r.project_id !== p.p_previous);
            }
            if (next.projects.some(r => !r.archived))
                throw Error('active_project_exists');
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
    const api = { client: { from: (table) => new Query(table), rpc }, snapshot: () => copy(state), hasWork: () => !!(state.projects.length || state.reports.length || state.ideas || state.draft.skills || state.draft['code-snippet']),
        clear: () => commit(fresh()), durable: () => durable,
        bindImport: (owner) => { if (state.importOwner && state.importOwner !== owner)
            return false; const next = copy(state); next.importOwner = owner; commit(next); return true; },
        draft: (draft) => { const next = copy(state); next.draft = draft; commit(next); },
        ideas: (ideas) => { const next = copy(state); next.ideas = ideas; commit(next); }, notice: () => commit(state) };
    window.ForgeGuest = api;
})();
