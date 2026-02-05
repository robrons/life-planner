// Onboarding question flow for AI conversation
export const onboardingQuestions = [
  {
    id: 'greeting',
    type: 'message',
    text: "Hi there! 👋 I'm your Life Planner assistant. I'm here to help you organize your days and achieve your goals. Let's get to know each other better!",
    delay: 1000,
  },
  {
    id: 'name',
    type: 'question',
    text: "First, what should I call you?",
    field: 'userName',
    placeholder: "Enter your name...",
  },
  {
    id: 'name_response',
    type: 'dynamic_message',
    template: "Nice to meet you, {{userName}}! 🌟",
  },
  {
    id: 'long_term_goals',
    type: 'question',
    text: "What are your long-term aspirations? Think about where you want to be in 1-5 years. These could be career goals, personal growth, health, relationships—anything that matters to you.",
    field: 'longTermGoals',
    placeholder: "Share your dreams and aspirations...",
    multiline: true,
  },
  {
    id: 'goals_ack',
    type: 'message',
    text: "Those are wonderful aspirations! Having a clear vision really helps with daily motivation. 💪",
  },
  {
    id: 'short_term_goals',
    type: 'question',
    text: "Now, what are you focusing on this week or month? What specific things do you want to accomplish in the near term?",
    field: 'shortTermGoals',
    placeholder: "What's on your agenda this week/month...",
    multiline: true,
  },
  {
    id: 'non_negotiables',
    type: 'question',
    text: "What are your non-negotiable daily habits? These are things you do (or want to do) every single day, no matter what. For example: morning exercise, meditation, reading, family time, etc.",
    field: 'nonNegotiables',
    placeholder: "List your daily must-dos...",
    multiline: true,
  },
  {
    id: 'ideal_day',
    type: 'question',
    text: "Describe your ideal productive day. What time do you wake up? When do you do your best work? When do you prefer to exercise or relax?",
    field: 'idealDay',
    placeholder: "Paint a picture of your perfect day...",
    multiline: true,
  },
  {
    id: 'challenges',
    type: 'question',
    text: "What challenges do you face in sticking to routines or achieving your goals? Understanding your obstacles helps me give better suggestions.",
    field: 'challenges',
    placeholder: "What gets in the way...",
    multiline: true,
  },
  {
    id: 'work_schedule',
    type: 'question',
    text: "Do you have fixed work hours or a flexible schedule? Any recurring commitments I should know about (meetings, classes, etc.)?",
    field: 'workSchedule',
    placeholder: "Describe your typical schedule...",
    multiline: true,
  },
  {
    id: 'closing',
    type: 'message',
    text: "Thank you for sharing all of this with me! 🙏 I now have a good understanding of who you are and what you want to achieve.",
  },
  {
    id: 'generating',
    type: 'message',
    text: "Let me create a personalized plan for you based on everything you've shared...",
  },
  {
    id: 'complete',
    type: 'complete',
  }
];

// Categories for tasks
export const categories = [
  { id: 'health', name: 'Health & Fitness', icon: '💪', color: 'health' },
  { id: 'work', name: 'Work & Career', icon: '💼', color: 'work' },
  { id: 'learning', name: 'Learning & Growth', icon: '📚', color: 'learning' },
  { id: 'personal', name: 'Personal & Family', icon: '❤️', color: 'personal' },
];

// Default time blocks
export const defaultTimeBlocks = [
  { id: 'morning', name: 'Morning', startTime: '06:00', endTime: '12:00' },
  { id: 'afternoon', name: 'Afternoon', startTime: '12:00', endTime: '18:00' },
  { id: 'evening', name: 'Evening', startTime: '18:00', endTime: '22:00' },
];
