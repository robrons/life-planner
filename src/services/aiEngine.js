// AI Action Engine
// Translates natural language into actions and executes them

import storage from './storage';
import {
    createModuleSchema,
    createWidgetSchema,
    WIDGET_TYPES,
    CHART_TYPES,
    MODULE_TEMPLATES
} from '../schemas/moduleSchema';

// Action types that the AI can execute
export const ACTIONS = {
    // Module actions
    CREATE_MODULE: 'createModule',
    DELETE_MODULE: 'deleteModule',
    UPDATE_MODULE: 'updateModule',

    // Widget actions
    ADD_WIDGET: 'addWidget',
    UPDATE_WIDGET: 'updateWidget',
    DELETE_WIDGET: 'deleteWidget',

    // Data actions
    LOG_DATA: 'logData',
    QUERY_DATA: 'queryData',

    // Task actions
    ADD_TASK: 'addTask',
    UPDATE_TASK: 'updateTask',
    DELETE_TASK: 'deleteTask',
    COMPLETE_TASK: 'completeTask',
    UNCHECK_TASK: 'uncheckTask',

    // Goal actions
    ADD_GOAL: 'addGoal',
    UPDATE_GOAL: 'updateGoal',
    DELETE_GOAL: 'deleteGoal',
};

// Execute an action
export async function executeAction(action, params) {
    const handlers = {
        // ============ Module Actions ============
        [ACTIONS.CREATE_MODULE]: () => {
            const { id, name, icon, description, template } = params;

            // Use template if specified
            if (template && MODULE_TEMPLATES[template]) {
                const templateSchema = { ...MODULE_TEMPLATES[template] };
                if (name) templateSchema.name = name;
                if (icon) templateSchema.icon = icon;
                storage.setModule(templateSchema.id, templateSchema);
                return {
                    success: true,
                    message: `Created "${templateSchema.name}" dashboard from template`,
                    moduleId: templateSchema.id,
                    data: templateSchema,
                };
            }

            // Create custom module
            const schema = createModuleSchema(id, name, icon, description);
            storage.setModule(id, schema);
            return {
                success: true,
                message: `Created new dashboard: ${name}`,
                moduleId: id,
                data: schema,
            };
        },

        [ACTIONS.DELETE_MODULE]: () => {
            storage.deleteModule(params.moduleId);
            return { success: true, message: `Deleted module: ${params.moduleId}` };
        },

        [ACTIONS.UPDATE_MODULE]: () => {
            const module = storage.getModule(params.moduleId);
            if (!module) return { success: false, message: 'Module not found' };

            const updated = { ...module, ...params.updates };
            storage.setModule(params.moduleId, updated);
            return { success: true, message: `Updated module: ${updated.name}`, data: updated };
        },

        // ============ Widget Actions ============
        [ACTIONS.ADD_WIDGET]: () => {
            const { moduleId, widgetType, config } = params;
            const module = storage.getModule(moduleId);
            if (!module) return { success: false, message: 'Module not found' };

            const widget = createWidgetSchema(widgetType, config);
            storage.addWidget(moduleId, widget);
            return {
                success: true,
                message: `Added ${widgetType} widget to ${module.name}`,
                widgetId: widget.id,
                data: widget,
            };
        },

        [ACTIONS.UPDATE_WIDGET]: () => {
            const { moduleId, widgetId, updates } = params;
            storage.updateWidget(moduleId, widgetId, updates);
            return { success: true, message: 'Widget updated' };
        },

        [ACTIONS.DELETE_WIDGET]: () => {
            const { moduleId, widgetId } = params;
            storage.deleteWidget(moduleId, widgetId);
            return { success: true, message: 'Widget removed' };
        },

        // ============ Data Actions ============
        [ACTIONS.LOG_DATA]: () => {
            const { dataKey, value, unit, notes } = params;
            const entry = storage.logData(dataKey, value, { unit, notes });
            return {
                success: true,
                message: `Logged ${value}${unit ? ' ' + unit : ''} for ${dataKey}`,
                data: entry,
            };
        },

        [ACTIONS.QUERY_DATA]: () => {
            const { dataKey, period, limit } = params;
            const data = storage.queryData(dataKey, { period, limit });
            const stats = storage.getDataStats(dataKey, period);
            return {
                success: true,
                data,
                stats,
                message: `Found ${data.length} entries for ${dataKey}`,
            };
        },

        // ============ Task Actions ============
        [ACTIONS.ADD_TASK]: () => {
            const task = storage.addTask({
                title: params.title,
                time: params.time || '09:00',
                category: params.category || 'personal',
                date: params.date || new Date().toISOString().split('T')[0],
                completed: false,
            });
            return { success: true, message: `Added task: ${task.title}`, data: task };
        },

        [ACTIONS.UPDATE_TASK]: () => {
            const task = storage.updateTask(params.taskId, params.updates);
            return { success: true, message: 'Task updated', data: task };
        },

        [ACTIONS.DELETE_TASK]: () => {
            storage.deleteTask(params.taskId);
            return { success: true, message: 'Task deleted' };
        },

        [ACTIONS.COMPLETE_TASK]: () => {
            const task = storage.updateTask(params.taskId, { completed: true });
            return { success: true, message: `Completed: ${task?.title}`, data: task };
        },

        [ACTIONS.UNCHECK_TASK]: () => {
            const task = storage.updateTask(params.taskId, { completed: false });
            return { success: true, message: `Unchecked: ${task?.title}`, data: task };
        },

        // ============ Goal Actions ============
        [ACTIONS.ADD_GOAL]: () => {
            const goals = storage.getGoals();
            const type = params.type === 'long' ? 'longTerm' : 'shortTerm';
            const goal = {
                id: `goal_${Date.now()}`,
                text: params.text,
                type: params.type,
                completed: false,
                createdAt: new Date().toISOString(),
            };
            goals[type].push(goal);
            storage.setGoals(goals);
            return { success: true, message: `Added ${params.type}-term goal: ${params.text}`, data: goal };
        },

        [ACTIONS.DELETE_GOAL]: () => {
            const { goalId, goalType } = params;
            const goals = storage.getGoals();
            const type = goalType === 'long' ? 'longTerm' : 'shortTerm';
            const index = goals[type].findIndex(g => g.id === goalId);
            if (index !== -1) {
                const removed = goals[type].splice(index, 1)[0];
                storage.setGoals(goals);
                return { success: true, message: `Removed goal: ${removed.text}` };
            }
            return { success: false, message: 'Goal not found' };
        },

        [ACTIONS.UPDATE_GOAL]: () => {
            const { goalId, goalType, completed, text } = params;
            const goals = storage.getGoals();
            const type = goalType === 'long' ? 'longTerm' : 'shortTerm';
            const goal = goals[type].find(g => g.id === goalId);
            if (goal) {
                if (completed !== undefined) goal.completed = completed;
                if (text) goal.text = text;
                storage.setGoals(goals);
                const statusMsg = completed ? 'Completed' : 'Updated';
                return { success: true, message: `${statusMsg} goal: ${goal.text}`, data: goal };
            }
            return { success: false, message: 'Goal not found' };
        },
    };

    const handler = handlers[action];
    if (!handler) {
        return { success: false, message: `Unknown action: ${action}` };
    }

    try {
        return await handler();
    } catch (error) {
        return { success: false, message: `Action failed: ${error.message}` };
    }
}

// Parse natural language into actions
export function parseUserMessage(message) {
    const lower = message.toLowerCase().trim();

    // ============ Module Creation ============
    if (/create\s+(a\s+)?(health|fitness|finance|custom)\s+(dashboard|tracker|module)/i.test(lower)) {
        const match = lower.match(/(health|fitness|finance|custom)/i);
        const type = match ? match[1].toLowerCase() : 'custom';

        if (type === 'health' || type === 'fitness') {
            return [{
                action: ACTIONS.CREATE_MODULE,
                params: { template: type },
            }];
        }

        return [{
            action: ACTIONS.CREATE_MODULE,
            params: {
                id: `custom_${Date.now()}`,
                name: 'Custom Dashboard',
                icon: '📊',
            },
        }];
    }

    // ============ Data Logging ============
    // "I weigh 172 lbs" / "my weight is 172"
    const weightMatch = lower.match(/(?:i\s+weigh|my\s+weight\s+is|weight[:\s]+)(\d+(?:\.\d+)?)\s*(lbs?|kg|pounds?|kilos?)?/i);
    if (weightMatch) {
        return [{
            action: ACTIONS.LOG_DATA,
            params: {
                dataKey: 'weight',
                value: parseFloat(weightMatch[1]),
                unit: weightMatch[2] || 'lbs',
            },
        }];
    }

    // "went to the gym" / "worked out" / "did exercise"
    if (/went\s+to\s+(the\s+)?gym|worked\s+out|did\s+(a\s+)?workout|exercised/i.test(lower)) {
        const notes = message.replace(/went\s+to\s+(the\s+)?gym|worked\s+out|did\s+(a\s+)?workout|exercised/i, '').trim();
        return [{
            action: ACTIONS.LOG_DATA,
            params: {
                dataKey: 'workouts',
                value: true,
                notes: notes || 'Workout completed',
            },
        }];
    }

    // ============ Task Management ============
    // "add task X at Y" / "schedule X at Y"
    const addTaskMatch = lower.match(/(?:add|create|schedule)\s+(?:task\s+)?(.+?)(?:\s+at\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)|$)/i);
    if (addTaskMatch && addTaskMatch[1]) {
        return [{
            action: ACTIONS.ADD_TASK,
            params: {
                title: capitalizeFirst(addTaskMatch[1].trim()),
                time: addTaskMatch[2] ? parseTimeString(addTaskMatch[2]) : '09:00',
            },
        }];
    }

    // "remove/delete task X"
    const removeTaskMatch = lower.match(/(?:remove|delete|cancel)\s+(?:task\s+)?(.+)/i);
    if (removeTaskMatch) {
        const taskName = removeTaskMatch[1].trim();
        const tasks = storage.getTasks();
        const task = tasks.find(t => t.title.toLowerCase().includes(taskName));
        if (task) {
            return [{
                action: ACTIONS.DELETE_TASK,
                params: { taskId: task.id },
            }];
        }
    }

    // ============ Data Queries ============
    // "show my weight" / "how much do I weigh"
    if (/show\s+(my\s+)?weight|how\s+much\s+do\s+i\s+weigh|what('s|s)?\s+(my\s+)?weight/i.test(lower)) {
        return [{
            action: ACTIONS.QUERY_DATA,
            params: { dataKey: 'weight', period: '30d' },
        }];
    }

    // "show workout history" / "my gym visits"
    if (/show\s+(my\s+)?(workout|gym|exercise)\s*(history|log)?|my\s+(workout|gym)\s*(visits|history)?/i.test(lower)) {
        return [{
            action: ACTIONS.QUERY_DATA,
            params: { dataKey: 'workouts', period: '30d' },
        }];
    }

    // ============ Widget Management ============
    // "add a weight chart" / "add weight tracker"
    if (/add\s+(a\s+)?weight\s+(chart|graph|tracker)/i.test(lower)) {
        return [
            {
                action: ACTIONS.ADD_WIDGET,
                params: {
                    moduleId: 'health',
                    widgetType: WIDGET_TYPES.CHART,
                    config: {
                        label: 'Weight Trend',
                        dataKey: 'weight',
                        chartType: CHART_TYPES.LINE,
                        period: '30d',
                    },
                },
            },
        ];
    }

    // Return null if no action matched
    return null;
}

// Helper functions
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function parseTimeString(str) {
    const clean = str.toLowerCase().replace(/\s/g, '');
    const match = clean.match(/(\d{1,2})(?::(\d{2}))?(am|pm)?/);

    if (match) {
        let hours = parseInt(match[1]);
        const mins = match[2] || '00';
        const period = match[3];

        if (period === 'pm' && hours < 12) hours += 12;
        if (period === 'am' && hours === 12) hours = 0;

        return `${String(hours).padStart(2, '0')}:${mins}`;
    }

    return '09:00';
}

export default { executeAction, parseUserMessage, ACTIONS };
