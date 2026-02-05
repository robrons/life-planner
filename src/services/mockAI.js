// Mocked AI service for the prototype
// Will be replaced with real Gemini API later

import { categories } from '../data/onboardingFlow';

// Simulates AI processing delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Better parsing - splits by commas and line breaks but keeps phrases together
const parseGoalsFromText = (text, type) => {
    if (!text) return [];

    // Split by comma or newline, but be smarter about it
    const items = text
        .split(/[,\n]+/)
        .map(s => s.trim())
        .filter(s => s.length > 3)
        // Filter out fragments that are clearly part of another phrase
        .filter(s => !/^(a week|per week|times|per day|daily|weekly|monthly)$/i.test(s));

    return items.map((text, index) => ({
        id: `${type}_${Date.now()}_${index}`,
        text: capitalizeFirst(text),
        type,
        createdAt: new Date().toISOString(),
    }));
};

const capitalizeFirst = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
};

// Categorize a task based on keywords
const categorizeTask = (text) => {
    const lowerText = text.toLowerCase();

    if (/exercise|gym|workout|run|yoga|health|sleep|meditat|walk|stretch|fitness/.test(lowerText)) {
        return 'health';
    }
    if (/work|meeting|project|email|client|deadline|career|job|complete/.test(lowerText)) {
        return 'work';
    }
    if (/read|learn|study|course|book|practice|skill/.test(lowerText)) {
        return 'learning';
    }
    return 'personal';
};

// Better time slot assignment based on task type and user's ideal day
const getSmartTimeSlot = (task, index, profile) => {
    const lowerTask = task.toLowerCase();

    // Morning tasks
    if (/morning|wake|meditat|stretch|breakfast/.test(lowerTask)) {
        return '07:00';
    }
    // Evening/night tasks  
    if (/bed|night|evening|dinner|relax|sleep/.test(lowerTask)) {
        return '20:00';
    }
    // Afternoon exercise
    if (/exercise|gym|workout|run|yoga|fitness/.test(lowerTask)) {
        return '17:00';
    }
    // Planning usually happens at end of day
    if (/plan|review|reflect/.test(lowerTask)) {
        return '21:00';
    }

    // Work/focus tasks in morning-afternoon
    const workSlots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
    return workSlots[index % workSlots.length];
};

// Generate daily tasks from user profile
const generateDailyTasks = (profile) => {
    const tasks = [];
    const today = new Date().toISOString().split('T')[0];
    let usedTimes = new Set();

    // Helper to get next available time slot
    const getAvailableTime = (preferredTime) => {
        if (!usedTimes.has(preferredTime)) {
            usedTimes.add(preferredTime);
            return preferredTime;
        }
        // Find next available 30-min slot
        const [hours, mins] = preferredTime.split(':').map(Number);
        let newHours = hours;
        let newMins = mins + 30;
        if (newMins >= 60) {
            newMins = 0;
            newHours++;
        }
        const newTime = `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
        return getAvailableTime(newTime);
    };

    // Parse non-negotiables as daily tasks
    if (profile.nonNegotiables) {
        const habits = parseGoalsFromText(profile.nonNegotiables, 'daily');
        habits.forEach((habit, index) => {
            const preferredTime = getSmartTimeSlot(habit.text, index, profile);
            tasks.push({
                id: `daily_${Date.now()}_${index}`,
                title: habit.text,
                category: categorizeTask(habit.text),
                date: today,
                time: getAvailableTime(preferredTime),
                recurring: 'daily',
                completed: false,
            });
        });
    }

    // Add some tasks from short-term goals
    if (profile.shortTermGoals) {
        const goals = parseGoalsFromText(profile.shortTermGoals, 'weekly');
        goals.slice(0, 2).forEach((goal, index) => {
            const preferredTime = getSmartTimeSlot(goal.text, index + 5, profile);
            tasks.push({
                id: `goal_${Date.now()}_${index}`,
                title: `Work on: ${goal.text}`,
                category: categorizeTask(goal.text),
                date: today,
                time: getAvailableTime(preferredTime),
                recurring: null,
                completed: false,
            });
        });
    }

    // Sort tasks by time
    tasks.sort((a, b) => a.time.localeCompare(b.time));

    return tasks;
};

// Generate weekly plan
const generateWeeklyPlan = (profile) => {
    const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const plan = {};

    weekDays.forEach(day => {
        plan[day] = {
            focus: day === 'Saturday' || day === 'Sunday' ? 'Rest & Personal' : 'Work & Growth',
            tasks: [],
        };
    });

    return plan;
};

// Generate insights based on profile
const generateInsights = (profile) => {
    const insights = [];

    if (profile.idealDay && /morning|early|6|7|8/.test(profile.idealDay.toLowerCase())) {
        insights.push({
            type: 'tip',
            text: 'You seem to be a morning person! I\'ve scheduled your most important tasks early in the day.',
        });
    }

    if (profile.challenges && /procrastinat|distract|focus/.test(profile.challenges.toLowerCase())) {
        insights.push({
            type: 'suggestion',
            text: 'Consider using time-blocking and removing distractions during focus hours.',
        });
    }

    return insights;
};

// Main AI service export
export const mockAI = {
    // Process onboarding answers and generate initial plan
    processOnboarding: async (profile) => {
        await delay(1500); // Simulate AI thinking

        const dailyTasks = generateDailyTasks(profile);
        const weeklyPlan = generateWeeklyPlan(profile);
        const shortTermGoals = parseGoalsFromText(profile.shortTermGoals, 'short');
        const longTermGoals = parseGoalsFromText(profile.longTermGoals, 'long');
        const insights = generateInsights(profile);

        return {
            dailyTasks,
            weeklyPlan,
            goals: {
                shortTerm: shortTermGoals,
                longTerm: longTermGoals,
            },
            insights,
            summary: `Based on what you've shared, I've created a personalized plan focused on your goals. You have ${dailyTasks.length} daily habits to maintain and ${shortTermGoals.length} short-term objectives to work towards.`,
        };
    },

    // Generate a daily plan
    generateDayPlan: async (profile, date) => {
        await delay(800);
        return generateDailyTasks(profile);
    },

    // Get motivational message
    getMotivation: async (profile) => {
        await delay(500);
        const messages = [
            `Great job staying on track, ${profile.userName || 'friend'}! Every small step counts.`,
            `Remember why you started. Your goals are within reach!`,
            `Today is a new opportunity to move closer to your dreams.`,
            `Consistency is key. You're building great habits!`,
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    },

    // Suggest task adjustments
    suggestAdjustments: async (completedTasks, pendingTasks) => {
        await delay(600);

        if (completedTasks.length > pendingTasks.length) {
            return {
                type: 'encouragement',
                message: 'You\'re crushing it today! Consider adding a stretch goal.',
            };
        } else if (pendingTasks.length > 5) {
            return {
                type: 'warning',
                message: 'You have quite a few tasks pending. Consider prioritizing the top 3.',
            };
        }
        return null;
    },
};

export default mockAI;
