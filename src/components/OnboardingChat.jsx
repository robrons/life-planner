import { useState, useEffect, useRef } from 'react';
import { onboardingQuestions } from '../data/onboardingFlow';
import storage from '../services/storage';
import mockAI from '../services/mockAI';

function OnboardingChat({ onComplete }) {
    const [messages, setMessages] = useState([]);
    const [questionIndex, setQuestionIndex] = useState(0);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [showInput, setShowInput] = useState(false);
    const answersRef = useRef({});
    const messagesEndRef = useRef(null);
    const hasProcessed = useRef(new Set());

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    // Process questions sequentially
    useEffect(() => {
        const process = async () => {
            // Skip if already processed this index
            if (hasProcessed.current.has(questionIndex)) return;

            const q = onboardingQuestions[questionIndex];
            if (!q) return;

            hasProcessed.current.add(questionIndex);

            if (q.type === 'message') {
                setIsTyping(true);
                await delay(q.delay || 800);
                setIsTyping(false);
                setMessages(m => [...m, { type: 'ai', text: q.text }]);
                setQuestionIndex(i => i + 1);
            }
            else if (q.type === 'dynamic_message') {
                setIsTyping(true);
                await delay(600);
                setIsTyping(false);
                let text = q.template;
                Object.entries(answersRef.current).forEach(([k, v]) => {
                    text = text.replace(`{{${k}}}`, v);
                });
                setMessages(m => [...m, { type: 'ai', text }]);
                setQuestionIndex(i => i + 1);
            }
            else if (q.type === 'question') {
                setIsTyping(true);
                await delay(800);
                setIsTyping(false);
                setMessages(m => [...m, { type: 'ai', text: q.text }]);
                setShowInput(true);
            }
            else if (q.type === 'complete') {
                await finishOnboarding();
            }
        };

        process();
    }, [questionIndex]);

    const finishOnboarding = async () => {
        setIsTyping(true);
        const result = await mockAI.processOnboarding(answersRef.current);
        storage.setUserProfile(answersRef.current);
        storage.setTasks(result.dailyTasks);
        storage.setGoals(result.goals);
        storage.setOnboardingComplete(true);
        setIsTyping(false);
        setMessages(m => [...m, { type: 'ai', text: result.summary }]);
        await delay(1500);
        onComplete(result);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!inputValue.trim() || !showInput) return;

        const q = onboardingQuestions[questionIndex];
        const answer = inputValue.trim();

        setMessages(m => [...m, { type: 'user', text: answer }]);

        if (q?.field) {
            answersRef.current[q.field] = answer;
        }

        setInputValue('');
        setShowInput(false);
        setQuestionIndex(i => i + 1);
    };

    const currentQ = onboardingQuestions[questionIndex];

    return (
        <div className="chat-container">
            <div className="chat-header">
                <h1>🌿 Life Planner</h1>
                <p>Let's create your personalized plan</p>
            </div>

            <div className="messages-container">
                {messages.map((msg, i) => (
                    <div key={i} className={`message ${msg.type}`}>
                        {msg.type === 'ai' && <div className="message-avatar">🌱</div>}
                        <div className="message-bubble">{msg.text}</div>
                        {msg.type === 'user' && <div className="message-avatar">👤</div>}
                    </div>
                ))}

                {isTyping && (
                    <div className="message ai">
                        <div className="message-avatar">🌱</div>
                        <div className="message-bubble">
                            <div className="typing-indicator">
                                <span></span><span></span><span></span>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {showInput && !isTyping && (
                <div className="input-container">
                    <form onSubmit={handleSubmit} className="input-wrapper">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder={currentQ?.placeholder || "Type your answer..."}
                            autoFocus
                        />
                        <button type="submit" className="send-button" disabled={!inputValue.trim()}>
                            Send
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}

const delay = (ms) => new Promise(r => setTimeout(r, ms));

export default OnboardingChat;
