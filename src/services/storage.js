// Enhanced Storage Service with Module and Time-Series Data Support

const STORAGE_KEYS = {
    USER_PROFILE: 'lp_user_profile',
    TASKS: 'lp_tasks',
    GOALS: 'lp_goals',
    ROUTINES: 'lp_routines',
    ONBOARDING_COMPLETE: 'lp_onboarded',
    MODULES: 'lp_modules',
    DATA: 'lp_data',
};

// Helper to safely parse JSON
const parseJSON = (str, fallback) => {
    try {
        return str ? JSON.parse(str) : fallback;
    } catch {
        return fallback;
    }
};

const storage = {
    // ============ User Profile ============
    getUserProfile: () => parseJSON(localStorage.getItem(STORAGE_KEYS.USER_PROFILE), null),
    setUserProfile: (profile) => localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile)),

    // ============ Tasks ============
    getTasks: () => parseJSON(localStorage.getItem(STORAGE_KEYS.TASKS), []),
    setTasks: (tasks) => localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks)),

    addTask: (task) => {
        const tasks = storage.getTasks();
        tasks.push({ ...task, id: task.id || `task_${Date.now()}` });
        tasks.sort((a, b) => (a.time || '').localeCompare(b.time || ''));
        storage.setTasks(tasks);
        return task;
    },

    updateTask: (taskId, updates) => {
        const tasks = storage.getTasks().map(t =>
            t.id === taskId ? { ...t, ...updates } : t
        );
        storage.setTasks(tasks);
        return tasks.find(t => t.id === taskId);
    },

    deleteTask: (taskId) => {
        storage.setTasks(storage.getTasks().filter(t => t.id !== taskId));
    },

    // ============ Goals ============
    getGoals: () => parseJSON(localStorage.getItem(STORAGE_KEYS.GOALS), { shortTerm: [], longTerm: [] }),
    setGoals: (goals) => localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals)),

    // ============ Onboarding ============
    isOnboardingComplete: () => localStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETE) === 'true',
    setOnboardingComplete: (value) => localStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, String(value)),

    // ============ Modules (Schema-Driven Dashboards) ============
    getModules: () => parseJSON(localStorage.getItem(STORAGE_KEYS.MODULES), {}),

    getModule: (moduleId) => {
        const modules = storage.getModules();
        return modules[moduleId] || null;
    },

    setModule: (moduleId, schema) => {
        const modules = storage.getModules();
        modules[moduleId] = { ...schema, updatedAt: new Date().toISOString() };
        localStorage.setItem(STORAGE_KEYS.MODULES, JSON.stringify(modules));
        return modules[moduleId];
    },

    deleteModule: (moduleId) => {
        const modules = storage.getModules();
        delete modules[moduleId];
        localStorage.setItem(STORAGE_KEYS.MODULES, JSON.stringify(modules));
    },

    // Add widget to module
    addWidget: (moduleId, widget) => {
        const module = storage.getModule(moduleId);
        if (!module) return null;

        module.widgets = module.widgets || [];
        widget.id = widget.id || `widget_${Date.now()}`;
        module.widgets.push(widget);

        return storage.setModule(moduleId, module);
    },

    // Update widget in module
    updateWidget: (moduleId, widgetId, updates) => {
        const module = storage.getModule(moduleId);
        if (!module) return null;

        module.widgets = module.widgets.map(w =>
            w.id === widgetId ? { ...w, ...updates } : w
        );

        return storage.setModule(moduleId, module);
    },

    // Delete widget from module
    deleteWidget: (moduleId, widgetId) => {
        const module = storage.getModule(moduleId);
        if (!module) return null;

        module.widgets = module.widgets.filter(w => w.id !== widgetId);
        return storage.setModule(moduleId, module);
    },

    // ============ Time-Series Data ============
    getAllData: () => parseJSON(localStorage.getItem(STORAGE_KEYS.DATA), {}),

    getData: (dataKey) => {
        const allData = storage.getAllData();
        return allData[dataKey] || [];
    },

    // Log a data point (for metrics like weight, gym visits, etc.)
    logData: (dataKey, value, options = {}) => {
        const allData = storage.getAllData();
        const entries = allData[dataKey] || [];

        const entry = {
            id: `entry_${Date.now()}`,
            value,
            timestamp: options.timestamp || new Date().toISOString(),
            unit: options.unit,
            notes: options.notes,
        };

        entries.push(entry);

        // Keep data sorted by timestamp
        entries.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

        allData[dataKey] = entries;
        localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(allData));

        return entry;
    },

    // Query data with filters
    queryData: (dataKey, options = {}) => {
        const entries = storage.getData(dataKey);
        let filtered = [...entries];

        // Filter by period
        if (options.period) {
            const now = new Date();
            const periodMs = parsePeriod(options.period);
            const cutoff = new Date(now.getTime() - periodMs);
            filtered = filtered.filter(e => new Date(e.timestamp) >= cutoff);
        }

        // Filter by date range
        if (options.startDate) {
            filtered = filtered.filter(e => new Date(e.timestamp) >= new Date(options.startDate));
        }
        if (options.endDate) {
            filtered = filtered.filter(e => new Date(e.timestamp) <= new Date(options.endDate));
        }

        // Limit results
        if (options.limit) {
            filtered = filtered.slice(-options.limit);
        }

        return filtered;
    },

    // Get latest data point
    getLatestData: (dataKey) => {
        const entries = storage.getData(dataKey);
        return entries.length > 0 ? entries[entries.length - 1] : null;
    },

    // Get data statistics
    getDataStats: (dataKey, period) => {
        const entries = storage.queryData(dataKey, { period });
        if (entries.length === 0) return null;

        const values = entries.map(e => Number(e.value)).filter(v => !isNaN(v));
        if (values.length === 0) return null;

        return {
            count: entries.length,
            latest: entries[entries.length - 1],
            oldest: entries[0],
            min: Math.min(...values),
            max: Math.max(...values),
            avg: values.reduce((a, b) => a + b, 0) / values.length,
            sum: values.reduce((a, b) => a + b, 0),
        };
    },

    // ============ Clear All ============
    clearAll: () => {
        Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
    },
};

// Helper: Parse period string to milliseconds
function parsePeriod(period) {
    const match = period.match(/^(\d+)([hdwmy])$/);
    if (!match) return 0;

    const [, num, unit] = match;
    const n = parseInt(num);

    switch (unit) {
        case 'h': return n * 60 * 60 * 1000;
        case 'd': return n * 24 * 60 * 60 * 1000;
        case 'w': return n * 7 * 24 * 60 * 60 * 1000;
        case 'm': return n * 30 * 24 * 60 * 60 * 1000;
        case 'y': return n * 365 * 24 * 60 * 60 * 1000;
        default: return 0;
    }
}

export default storage;
