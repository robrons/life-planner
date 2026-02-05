// Module Schema Definitions
// These define the structure for AI-controllable dashboard modules

export const WIDGET_TYPES = {
    METRIC: 'metric',
    CHART: 'chart',
    CHECKLIST: 'checklist',
    INPUT: 'input',
    PROGRESS: 'progress',
    LOG: 'log',
};

export const CHART_TYPES = {
    LINE: 'line',
    BAR: 'bar',
    AREA: 'area',
    PIE: 'pie',
};

// Default module templates
export const MODULE_TEMPLATES = {
    health: {
        id: 'health',
        name: 'Health Dashboard',
        icon: '❤️',
        description: 'Track weight, vitals, and health metrics',
        widgets: [
            {
                id: 'weight-input',
                type: WIDGET_TYPES.INPUT,
                label: 'Log Weight',
                dataKey: 'weight',
                unit: 'lbs',
                inputType: 'number',
            },
            {
                id: 'weight-metric',
                type: WIDGET_TYPES.METRIC,
                label: 'Current Weight',
                dataKey: 'weight',
                unit: 'lbs',
                showTrend: true,
            },
            {
                id: 'weight-chart',
                type: WIDGET_TYPES.CHART,
                label: 'Weight Trend',
                dataKey: 'weight',
                chartType: CHART_TYPES.LINE,
                period: '30d',
            },
            {
                id: 'daily-health',
                type: WIDGET_TYPES.CHECKLIST,
                label: 'Daily Health Habits',
                dataKey: 'health-habits',
                items: [
                    { id: 'water', label: '8 glasses of water', checked: false },
                    { id: 'vitamins', label: 'Take vitamins', checked: false },
                    { id: 'sleep', label: '7+ hours sleep', checked: false },
                ],
            },
        ],
    },
    fitness: {
        id: 'fitness',
        name: 'Fitness Tracker',
        icon: '💪',
        description: 'Track workouts, gym visits, and exercise goals',
        widgets: [
            {
                id: 'gym-checkin',
                type: WIDGET_TYPES.INPUT,
                label: 'Log Workout',
                dataKey: 'workouts',
                inputType: 'text',
                placeholder: 'What did you do today?',
            },
            {
                id: 'gym-streak',
                type: WIDGET_TYPES.METRIC,
                label: 'Gym Streak',
                dataKey: 'gym-visits',
                unit: 'days',
                calculation: 'streak',
            },
            {
                id: 'weekly-workouts',
                type: WIDGET_TYPES.PROGRESS,
                label: 'Weekly Workouts',
                dataKey: 'workouts',
                period: '7d',
                goal: 4,
            },
            {
                id: 'workout-log',
                type: WIDGET_TYPES.LOG,
                label: 'Recent Workouts',
                dataKey: 'workouts',
                limit: 5,
            },
        ],
    },
};

// Create a new module schema
export function createModuleSchema(id, name, icon = '📊', description = '') {
    return {
        id,
        name,
        icon,
        description,
        widgets: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
}

// Create a widget definition
export function createWidgetSchema(type, config) {
    return {
        id: `widget_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type,
        ...config,
        createdAt: new Date().toISOString(),
    };
}

// Validate a module schema
export function validateModuleSchema(schema) {
    if (!schema.id || !schema.name) {
        return { valid: false, error: 'Module must have id and name' };
    }
    if (!Array.isArray(schema.widgets)) {
        return { valid: false, error: 'Module must have widgets array' };
    }
    return { valid: true };
}

// Validate a widget schema
export function validateWidgetSchema(widget) {
    if (!widget.id || !widget.type) {
        return { valid: false, error: 'Widget must have id and type' };
    }
    if (!Object.values(WIDGET_TYPES).includes(widget.type)) {
        return { valid: false, error: `Invalid widget type: ${widget.type}` };
    }
    return { valid: true };
}
