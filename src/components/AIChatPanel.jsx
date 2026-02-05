import { useState, useRef, useEffect } from 'react';
import storage from '../services/storage';
import geminiService from '../services/geminiService';
import { executeAction, parseUserMessage, ACTIONS } from '../services/aiEngine';

function AIChatPanel({ onTasksUpdated, onModulesUpdated }) {
    const [messages, setMessages] = useState([
        { type: 'ai', text: "Hi! I'm powered by Gemini AI. Try:\n• \"Create a health dashboard\"\n• \"I weigh 172 lbs\"\n• \"Add task gym at 5pm\"\n• \"What should I focus on today?\"" }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [useGemini, setUseGemini] = useState(true);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!inputValue.trim() || isTyping) return;

        const userMessage = inputValue.trim();
        setInputValue('');
        setMessages(prev => [...prev, { type: 'user', text: userMessage }]);

        setIsTyping(true);

        try {
            if (useGemini) {
                await handleGeminiResponse(userMessage);
            } else {
                await handleLocalResponse(userMessage);
            }
        } catch (error) {
            setMessages(prev => [...prev, {
                type: 'ai',
                text: `Sorry, I encountered an error: ${error.message}`
            }]);
        }

        setIsTyping(false);
    };

    const handleGeminiResponse = async (userMessage) => {
        // Build context for Gemini with full task and goal information
        const context = {
            userName: storage.getUserProfile()?.userName || 'User',
            modules: Object.keys(storage.getModules()),
            tasks: storage.getTasks(),
            goals: storage.getGoals(),
        };

        const result = await geminiService.generateResponse(userMessage, context);

        // Execute any actions returned by Gemini
        if (result.actions && result.actions.length > 0) {
            for (const actionDef of result.actions) {
                await executeActionFromGemini(actionDef);
            }
        }

        setMessages(prev => [...prev, { type: 'ai', text: result.message }]);
    };

    const executeActionFromGemini = async (actionDef) => {
        console.log('=== executeActionFromGemini START ===');
        console.log('Action definition:', JSON.stringify(actionDef, null, 2));
        const { action, params } = actionDef;

        // Map Gemini action names to our action system
        const actionMap = {
            'createModule': ACTIONS.CREATE_MODULE,
            'logData': ACTIONS.LOG_DATA,
            'addTask': ACTIONS.ADD_TASK,
            'deleteTask': ACTIONS.DELETE_TASK,
            'updateTask': ACTIONS.UPDATE_TASK,
            'completeTask': ACTIONS.COMPLETE_TASK,
            'uncheckTask': ACTIONS.UNCHECK_TASK,
            'addGoal': ACTIONS.ADD_GOAL,
            'deleteGoal': ACTIONS.DELETE_GOAL,
            'updateGoal': ACTIONS.UPDATE_GOAL,
            'completeGoal': ACTIONS.UPDATE_GOAL,  // completeGoal maps to updateGoal with completed: true
            'uncheckGoal': ACTIONS.UPDATE_GOAL,   // uncheckGoal maps to updateGoal with completed: false
            'queryData': ACTIONS.QUERY_DATA,
        };

        const mappedAction = actionMap[action];
        console.log('Mapped action:', action, '->', mappedAction);

        if (!mappedAction) {
            console.warn('Unknown action:', action);
            return;
        }

        // For task actions that use taskName, find the actual task ID
        let resolvedParams = { ...params };

        if (['deleteTask', 'updateTask', 'completeTask', 'uncheckTask'].includes(action) && params.taskName) {
            const tasks = storage.getTasks();
            const task = tasks.find(t =>
                t.title.toLowerCase().includes(params.taskName.toLowerCase())
            );
            if (task) {
                resolvedParams.taskId = task.id;
                // For updateTask, map newTitle/newTime to updates object
                if (action === 'updateTask') {
                    resolvedParams.updates = {};
                    if (params.newTitle) resolvedParams.updates.title = params.newTitle;
                    if (params.newTime) resolvedParams.updates.time = params.newTime;
                }
            } else {
                console.warn('Task not found:', params.taskName);
                return { success: false, message: `Couldn't find task "${params.taskName}"` };
            }
        }

        // For goal actions that use goalText, find and handle the goal
        if (['deleteGoal', 'updateGoal', 'completeGoal', 'uncheckGoal'].includes(action) && params.goalText) {
            const goals = storage.getGoals();
            const allGoals = [...(goals.shortTerm || []), ...(goals.longTerm || [])];
            const goal = allGoals.find(g =>
                g.text.toLowerCase().includes(params.goalText.toLowerCase())
            );
            if (goal) {
                resolvedParams.goalId = goal.id;
                resolvedParams.goalType = goal.type;
                // For completeGoal/uncheckGoal, set completed appropriately
                if (action === 'completeGoal') {
                    resolvedParams.completed = true;
                } else if (action === 'uncheckGoal') {
                    resolvedParams.completed = false;
                }
            } else {
                console.warn('Goal not found:', params.goalText);
                return { success: false, message: `Couldn't find goal "${params.goalText}"` };
            }
        }

        const result = await executeAction(mappedAction, resolvedParams);
        console.log('Action result:', result);

        // Notify parent components based on action type
        const moduleActions = [ACTIONS.CREATE_MODULE, ACTIONS.ADD_WIDGET, ACTIONS.DELETE_MODULE];
        const taskActions = [ACTIONS.ADD_TASK, ACTIONS.DELETE_TASK, ACTIONS.UPDATE_TASK, ACTIONS.COMPLETE_TASK, ACTIONS.UNCHECK_TASK];
        const goalActions = [ACTIONS.ADD_GOAL, ACTIONS.DELETE_GOAL, ACTIONS.UPDATE_GOAL];

        console.log('Checking if should trigger callbacks...');
        console.log('mappedAction:', mappedAction, 'taskActions:', taskActions, 'is task:', taskActions.includes(mappedAction));
        console.log('onTasksUpdated is:', typeof onTasksUpdated);

        if (moduleActions.includes(mappedAction)) {
            console.log('Triggering onModulesUpdated');
            onModulesUpdated?.();
        }
        if (taskActions.includes(mappedAction)) {
            console.log('Triggering onTasksUpdated for task action');
            onTasksUpdated?.();
        }
        if (goalActions.includes(mappedAction)) {
            console.log('Triggering onTasksUpdated for goal action');
            onTasksUpdated?.();  // This will trigger a refresh
        }

        console.log('=== executeActionFromGemini END ===');

        return result;
    };

    const handleLocalResponse = async (userMessage) => {
        await new Promise(r => setTimeout(r, 500));

        const actions = parseUserMessage(userMessage);

        if (actions && actions.length > 0) {
            const results = [];
            for (const { action, params } of actions) {
                const result = await executeAction(action, params);
                results.push(result);
            }

            const successResults = results.filter(r => r.success);
            let response = successResults.map(r => r.message).join('\n');

            if (successResults[0]?.stats) {
                const stats = successResults[0].stats;
                response += `\n\n📊 Stats:\n• Latest: ${stats.latest?.value}${stats.latest?.unit ? ' ' + stats.latest.unit : ''}\n• Average: ${stats.avg?.toFixed(1)}\n• Range: ${stats.min} - ${stats.max}`;
            }

            setMessages(prev => [...prev, { type: 'ai', text: response || 'Done!' }]);

            // Notify parent components
            const moduleActions = [ACTIONS.CREATE_MODULE, ACTIONS.DELETE_MODULE, ACTIONS.ADD_WIDGET];
            const taskActions = [ACTIONS.ADD_TASK, ACTIONS.DELETE_TASK, ACTIONS.UPDATE_TASK, ACTIONS.COMPLETE_TASK, ACTIONS.UNCHECK_TASK];

            if (actions.some(a => moduleActions.includes(a.action))) {
                onModulesUpdated?.();
            }
            if (actions.some(a => taskActions.includes(a.action))) {
                onTasksUpdated?.();
            }
        } else {
            setMessages(prev => [...prev, {
                type: 'ai',
                text: getHelpResponse(userMessage)
            }]);
        }
    };

    return (
        <div className="ai-chat-panel">
            <div className="ai-chat-header">
                <span>🤖 AI Assistant</span>
                <button
                    className={`ai-mode-toggle ${useGemini ? 'gemini' : 'local'}`}
                    onClick={() => setUseGemini(!useGemini)}
                    title={useGemini ? 'Using Gemini AI' : 'Using local parsing'}
                >
                    {useGemini ? '✨ Gemini' : '💻 Local'}
                </button>
            </div>

            <div className="ai-chat-messages">
                {messages.map((msg, index) => (
                    <div key={index} className={`ai-chat-message ${msg.type}`}>
                        {msg.type === 'ai' && <span className="ai-avatar">🌱</span>}
                        <div className="ai-message-content">{msg.text}</div>
                    </div>
                ))}

                {isTyping && (
                    <div className="ai-chat-message ai">
                        <span className="ai-avatar">🌱</span>
                        <div className="ai-message-content">
                            <div className="typing-indicator">
                                <span></span><span></span><span></span>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <form className="ai-chat-input" onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={useGemini ? "Ask Gemini anything..." : "Type a command..."}
                    disabled={isTyping}
                />
                <button type="submit" disabled={!inputValue.trim() || isTyping}>
                    Send
                </button>
            </form>
        </div>
    );
}

function getHelpResponse(message) {
    const lower = message.toLowerCase();

    if (/help|what can you do/i.test(lower)) {
        return `I can help you with:

📊 **Dashboards**: "Create a health dashboard"
📝 **Data**: "I weigh 172 lbs", "Went to the gym"
📋 **Tasks**: "Add task meeting at 2pm"
📈 **Queries**: "Show my weight"

Switch to Gemini mode for smarter, conversational AI!`;
    }

    if (/how are you|hello|hi/i.test(lower)) {
        return "Hello! I'm doing great! How can I help you today? 😊";
    }

    return `I didn't quite understand that. Try "help" for options, or switch to Gemini mode for smarter responses!`;
}

export default AIChatPanel;
