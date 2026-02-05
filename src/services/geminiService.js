// Gemini AI Service - Real AI integration using Google's Gemini API

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

// Default API key (user can override in settings)
const DEFAULT_API_KEY = '';

class GeminiService {
    constructor() {
        this.apiKey = localStorage.getItem('lp_gemini_api_key') || DEFAULT_API_KEY;
    }

    setApiKey(key) {
        this.apiKey = key;
        localStorage.setItem('lp_gemini_api_key', key);
    }

    getApiKey() {
        return this.apiKey;
    }

    clearApiKey() {
        this.apiKey = DEFAULT_API_KEY;
        localStorage.removeItem('lp_gemini_api_key');
    }

    async generateResponse(userMessage, context = {}) {
        const systemPrompt = this.buildSystemPrompt(context);

        try {
            const response = await fetch(`${GEMINI_API_URL}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [
                        {
                            role: 'user',
                            parts: [{ text: `${systemPrompt}\n\nUser message: ${userMessage}` }]
                        }
                    ],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 1024,
                        responseMimeType: 'application/json',
                    }
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || 'API request failed');
            }

            const data = await response.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

            if (!text) {
                throw new Error('No response generated');
            }

            return this.parseResponse(text);
        } catch (error) {
            console.error('Gemini API error:', error);
            return {
                success: false,
                message: `AI Error: ${error.message}`,
                actions: []
            };
        }
    }

    buildSystemPrompt(context) {
        // Format tasks for context
        const tasksContext = (context.tasks || []).map(t =>
            `- "${t.title}" at ${t.time}${t.completed ? ' (completed)' : ''}`
        ).join('\n') || 'No tasks yet';

        // Format goals for context
        const goalsContext = context.goals ?
            [...(context.goals.shortTerm || []), ...(context.goals.longTerm || [])]
                .map(g => `- "${g.text}" (${g.type}-term)${g.completed ? ' ✓' : ''}`)
                .join('\n') || 'No goals yet'
            : 'No goals yet';

        return `You are an AI assistant for a Life Planner app. You help users manage their tasks, goals, and health metrics through natural conversation.

IMPORTANT: Your response MUST be valid JSON in this exact format:
{
  "message": "Your friendly response to the user",
  "actions": [
    {
      "action": "actionName",
      "params": { "param1": "value1" }
    }
  ]
}

Available actions:

TASK ACTIONS:
- addTask: Add a new task. params: { title: string, time?: "HH:MM" }
- completeTask: Mark a task as done. params: { taskName: string }
- uncheckTask: Mark a task as NOT done (uncheck). params: { taskName: string }
- updateTask: Edit a task. params: { taskName: string, newTitle?: string, newTime?: "HH:MM" }
- deleteTask: Remove a task. params: { taskName: string }

GOAL ACTIONS:
- addGoal: Add a goal. params: { text: string, type: "short" | "long" }
- completeGoal: Mark a goal as achieved. params: { goalText: string }
- uncheckGoal: Mark a goal as NOT achieved (uncheck). params: { goalText: string }
- deleteGoal: Remove a goal. params: { goalText: string }

DATA ACTIONS:
- logData: Log health/fitness data. params: { dataKey: string, value: number|string|boolean, unit?: string, notes?: string }
- queryData: Get data history. params: { dataKey: string, period?: "7d" | "30d" | "90d" }

DASHBOARD ACTIONS:
- createModule: Create a dashboard. params: { template: "health" | "fitness" }

Current context:
- User: ${context.userName || 'User'}
- Today: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}
- Modules: ${JSON.stringify(context.modules || [])}

Current tasks:
${tasksContext}

Current goals:
${goalsContext}

Examples:
- "I finished the gym task" → completeTask with taskName containing "gym"
- "Mark reading as done" → completeTask with taskName containing "reading"
- "Change meeting to 3pm" → updateTask with taskName: "meeting", newTime: "15:00"
- "I weigh 172 lbs" → logData with dataKey: "weight", value: 172, unit: "lbs"
- "I achieved my running goal" → completeGoal with goalText containing "running"
- "Add goal to learn Spanish" → addGoal with text: "Learn Spanish", type: "long"

Rules:
1. Always respond with valid JSON
2. Be friendly and encouraging
3. Match task/goal names flexibly (partial match is fine)
4. If unsure which task/goal the user means, ask for clarification
5. Multiple actions can be in the actions array`;
    }

    parseResponse(text) {
        console.log('Gemini raw response:', text);
        try {
            // With responseMimeType='application/json', text should be pure JSON
            let parsed;

            // First try direct JSON parse (for when responseMimeType is set)
            try {
                parsed = JSON.parse(text);
            } catch {
                // Fallback: extract JSON from mixed content
                const jsonMatch = text.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    parsed = JSON.parse(jsonMatch[0]);
                }
            }

            if (parsed) {
                console.log('Parsed Gemini response:', parsed);
                console.log('Actions to execute:', parsed.actions);
                return {
                    success: true,
                    message: parsed.message || 'Done!',
                    actions: parsed.actions || []
                };
            }

            // Fallback: treat as plain text response
            return {
                success: true,
                message: text,
                actions: []
            };
        } catch (e) {
            console.error('JSON parse error:', e, 'Raw text:', text);
            // If JSON parsing fails, return the text as-is
            return {
                success: true,
                message: text,
                actions: []
            };
        }
    }

    // Process onboarding data and generate personalized plan
    async processOnboarding(answers) {
        const prompt = `Based on the following user profile, create a personalized daily plan:
    
Name: ${answers.userName}
Long-term aspirations: ${answers.longTermGoals}
Short-term goals: ${answers.shortTermGoals}
Daily non-negotiables: ${answers.dailyRoutine}
Ideal day: ${answers.idealDay}
Challenges: ${answers.challenges}
Schedule: ${answers.schedule}

Respond with JSON in this format:
{
  "summary": "A personalized welcome message (2-3 sentences)",
  "dailyTasks": [
    { "id": "unique_id", "title": "Task name", "time": "HH:MM", "category": "health|work|personal|learning" }
  ],
  "goals": {
    "shortTerm": [{ "id": "id", "text": "goal text", "type": "short" }],
    "longTerm": [{ "id": "id", "text": "goal text", "type": "long" }]
  }
}`;

        try {
            const response = await fetch(`${GEMINI_API_URL}?key=${this.apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ role: 'user', parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
                })
            });

            if (!response.ok) throw new Error('API request failed');

            const data = await response.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }

            // Fallback to mock response if parsing fails
            return this.getMockOnboardingResponse(answers);
        } catch (error) {
            console.error('Onboarding AI error:', error);
            return this.getMockOnboardingResponse(answers);
        }
    }

    getMockOnboardingResponse(answers) {
        // Fallback mock response
        return {
            summary: `Welcome ${answers.userName}! Based on your goals, I've created a personalized plan focusing on your aspirations. Let's make progress together! 🌟`,
            dailyTasks: [
                { id: 'task_1', title: 'Morning routine', time: '07:00', category: 'personal' },
                { id: 'task_2', title: 'Work on goals', time: '09:00', category: 'work' },
                { id: 'task_3', title: 'Exercise', time: '17:00', category: 'health' },
                { id: 'task_4', title: 'Evening reflection', time: '21:00', category: 'personal' },
            ],
            goals: {
                shortTerm: [{ id: 'goal_s1', text: answers.shortTermGoals, type: 'short' }],
                longTerm: [{ id: 'goal_l1', text: answers.longTermGoals, type: 'long' }]
            }
        };
    }
}

export const geminiService = new GeminiService();
export default geminiService;
