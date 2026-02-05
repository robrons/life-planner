import { useState, useEffect } from 'react';
import storage from '../services/storage';

function GoalsPanel() {
    const [goals, setGoals] = useState({ shortTerm: [], longTerm: [] });
    const [profile, setProfile] = useState(null);
    const [editingGoal, setEditingGoal] = useState(null);
    const [newGoalText, setNewGoalText] = useState('');
    const [showAddForm, setShowAddForm] = useState(null); // 'short' or 'long'

    useEffect(() => {
        setGoals(storage.getGoals());
        setProfile(storage.getUserProfile());
    }, []);

    const addGoal = (type) => {
        if (!newGoalText.trim()) return;

        const newGoal = {
            id: `${type}_${Date.now()}`,
            text: newGoalText.trim(),
            type,
            createdAt: new Date().toISOString(),
            completed: false,
        };

        const updatedGoals = {
            ...goals,
            [type === 'short' ? 'shortTerm' : 'longTerm']: [
                ...goals[type === 'short' ? 'shortTerm' : 'longTerm'],
                newGoal
            ]
        };

        setGoals(updatedGoals);
        storage.setGoals(updatedGoals);
        setNewGoalText('');
        setShowAddForm(null);
    };

    const updateGoal = (type, goalId, newText) => {
        const key = type === 'short' ? 'shortTerm' : 'longTerm';
        const updatedGoals = {
            ...goals,
            [key]: goals[key].map(g =>
                g.id === goalId ? { ...g, text: newText } : g
            )
        };
        setGoals(updatedGoals);
        storage.setGoals(updatedGoals);
        setEditingGoal(null);
    };

    const toggleGoalComplete = (type, goalId) => {
        const key = type === 'short' ? 'shortTerm' : 'longTerm';
        const updatedGoals = {
            ...goals,
            [key]: goals[key].map(g =>
                g.id === goalId ? { ...g, completed: !g.completed } : g
            )
        };
        setGoals(updatedGoals);
        storage.setGoals(updatedGoals);
    };

    const deleteGoal = (type, goalId) => {
        const key = type === 'short' ? 'shortTerm' : 'longTerm';
        const updatedGoals = {
            ...goals,
            [key]: goals[key].filter(g => g.id !== goalId)
        };
        setGoals(updatedGoals);
        storage.setGoals(updatedGoals);
    };

    const renderGoalList = (goalList, type) => (
        <div className="goals-list">
            {goalList.map(goal => (
                <div key={goal.id} className={`goal-item-full ${goal.completed ? 'completed' : ''}`}>
                    <button
                        className={`goal-checkbox ${goal.completed ? 'checked' : ''}`}
                        onClick={() => toggleGoalComplete(type, goal.id)}
                    >
                        {goal.completed && '✓'}
                    </button>

                    {editingGoal === goal.id ? (
                        <input
                            type="text"
                            className="goal-edit-input"
                            defaultValue={goal.text}
                            autoFocus
                            onBlur={(e) => updateGoal(type, goal.id, e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') updateGoal(type, goal.id, e.target.value);
                                if (e.key === 'Escape') setEditingGoal(null);
                            }}
                        />
                    ) : (
                        <span
                            className="goal-text-full"
                            onClick={() => setEditingGoal(goal.id)}
                        >
                            {goal.text}
                        </span>
                    )}

                    <button
                        className="goal-delete"
                        onClick={() => deleteGoal(type, goal.id)}
                    >
                        ×
                    </button>
                </div>
            ))}

            {showAddForm === type ? (
                <div className="add-goal-form">
                    <input
                        type="text"
                        value={newGoalText}
                        onChange={(e) => setNewGoalText(e.target.value)}
                        placeholder="Enter new goal..."
                        autoFocus
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') addGoal(type);
                            if (e.key === 'Escape') setShowAddForm(null);
                        }}
                    />
                    <button className="btn btn-primary" onClick={() => addGoal(type)}>Add</button>
                    <button className="btn btn-ghost" onClick={() => setShowAddForm(null)}>Cancel</button>
                </div>
            ) : (
                <button
                    className="add-goal-btn"
                    onClick={() => setShowAddForm(type)}
                >
                    + Add Goal
                </button>
            )}
        </div>
    );

    const shortTermCompleted = goals.shortTerm.filter(g => g.completed).length;
    const longTermCompleted = goals.longTerm.filter(g => g.completed).length;

    return (
        <div className="goals-panel">
            <div className="goals-section">
                <div className="section-header">
                    <h2>🎯 Short-Term Goals</h2>
                    <span className="goals-count">
                        {shortTermCompleted}/{goals.shortTerm.length} completed
                    </span>
                </div>
                <p className="section-description">Things to accomplish this week or month</p>
                {renderGoalList(goals.shortTerm, 'short')}
            </div>

            <div className="goals-section">
                <div className="section-header">
                    <h2>🌟 Long-Term Goals</h2>
                    <span className="goals-count">
                        {longTermCompleted}/{goals.longTerm.length} completed
                    </span>
                </div>
                <p className="section-description">Your aspirations for the next 1-5 years</p>
                {renderGoalList(goals.longTerm, 'long')}
            </div>

            {profile && (
                <div className="profile-summary card">
                    <h3>📝 Your Profile</h3>
                    <div className="profile-item">
                        <strong>Non-negotiables:</strong>
                        <p>{profile.nonNegotiables || 'Not set'}</p>
                    </div>
                    <div className="profile-item">
                        <strong>Ideal day:</strong>
                        <p>{profile.idealDay || 'Not set'}</p>
                    </div>
                    <div className="profile-item">
                        <strong>Challenges:</strong>
                        <p>{profile.challenges || 'Not set'}</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default GoalsPanel;
