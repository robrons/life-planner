import { useState, useEffect } from 'react';
import storage from '../services/storage';
import AIChatPanel from './AIChatPanel';

function Dashboard({ initialData }) {
    const [tasks, setTasks] = useState([]);
    const [profile, setProfile] = useState(null);
    const [goals, setGoals] = useState({ shortTerm: [], longTerm: [] });
    const [editingTask, setEditingTask] = useState(null);
    const [showAddTask, setShowAddTask] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', time: '09:00', category: 'personal' });
    const [showChat, setShowChat] = useState(false);

    const loadData = () => {
        setTasks(storage.getTasks());
        setProfile(storage.getUserProfile());
        setGoals(storage.getGoals());
    };

    useEffect(() => {
        if (initialData?.dailyTasks) {
            setTasks(initialData.dailyTasks);
        } else {
            loadData();
        }
        setProfile(storage.getUserProfile());
        setGoals(initialData?.goals || storage.getGoals());
    }, [initialData]);

    const toggleTask = (taskId) => {
        setTasks(prev => {
            const updated = prev.map(task =>
                task.id === taskId ? { ...task, completed: !task.completed } : task
            );
            storage.setTasks(updated);
            return updated;
        });
    };

    const updateTask = (taskId, updates) => {
        setTasks(prev => {
            const updated = prev.map(task =>
                task.id === taskId ? { ...task, ...updates } : task
            ).sort((a, b) => a.time.localeCompare(b.time));
            storage.setTasks(updated);
            return updated;
        });
        setEditingTask(null);
    };

    const deleteTask = (taskId) => {
        setTasks(prev => {
            const updated = prev.filter(t => t.id !== taskId);
            storage.setTasks(updated);
            return updated;
        });
        setEditingTask(null);
    };

    const addTask = () => {
        if (!newTask.title.trim()) return;

        const task = {
            id: `task_${Date.now()}`,
            title: newTask.title,
            time: newTask.time,
            category: newTask.category,
            date: new Date().toISOString().split('T')[0],
            completed: false,
        };

        setTasks(prev => {
            const updated = [...prev, task].sort((a, b) => a.time.localeCompare(b.time));
            storage.setTasks(updated);
            return updated;
        });

        setNewTask({ title: '', time: '09:00', category: 'personal' });
        setShowAddTask(false);
    };

    const completedCount = tasks.filter(t => t.completed).length;
    const totalCount = tasks.length;
    const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const today = new Date();
    const dateString = today.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });

    const circumference = 2 * Math.PI * 52;
    const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                    <div className="greeting">
                        Good {getTimeOfDay()}, {profile?.userName || 'friend'}! ✨
                    </div>
                    <div className="date-display">{dateString}</div>
                </div>
                <button
                    className={`btn ${showChat ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setShowChat(!showChat)}
                >
                    🤖 {showChat ? 'Hide' : 'AI'} Assistant
                </button>
            </div>

            <div className={`dashboard-grid ${showChat ? 'with-chat' : ''}`}>
                <div className="tasks-section">
                    <div className="card">
                        <div className="card-title">
                            <span>📋 Today's Plan</span>
                            <button
                                className="btn btn-primary btn-sm"
                                onClick={() => setShowAddTask(true)}
                            >
                                + Add Task
                            </button>
                        </div>

                        {showAddTask && (
                            <div className="add-task-form">
                                <input
                                    type="text"
                                    placeholder="Task name..."
                                    value={newTask.title}
                                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                    autoFocus
                                />
                                <input
                                    type="time"
                                    value={newTask.time}
                                    onChange={(e) => setNewTask({ ...newTask, time: e.target.value })}
                                />
                                <select
                                    value={newTask.category}
                                    onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                                >
                                    <option value="personal">Personal</option>
                                    <option value="work">Work</option>
                                    <option value="health">Health</option>
                                    <option value="learning">Learning</option>
                                </select>
                                <div className="form-actions">
                                    <button className="btn btn-primary" onClick={addTask}>Add</button>
                                    <button className="btn btn-ghost" onClick={() => setShowAddTask(false)}>Cancel</button>
                                </div>
                            </div>
                        )}

                        {tasks.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">🎯</div>
                                <p>No tasks for today yet.</p>
                                <button className="btn btn-secondary" onClick={() => setShowAddTask(true)}>
                                    Add your first task
                                </button>
                            </div>
                        ) : (
                            <div className="tasks-list">
                                {tasks.map(task => (
                                    <div key={task.id} className="task-item-wrapper">
                                        {editingTask === task.id ? (
                                            <div className="task-edit-form">
                                                <input
                                                    type="text"
                                                    defaultValue={task.title}
                                                    id={`task-title-${task.id}`}
                                                    autoFocus
                                                />
                                                <input
                                                    type="time"
                                                    defaultValue={task.time}
                                                    id={`task-time-${task.id}`}
                                                />
                                                <select defaultValue={task.category} id={`task-cat-${task.id}`}>
                                                    <option value="personal">Personal</option>
                                                    <option value="work">Work</option>
                                                    <option value="health">Health</option>
                                                    <option value="learning">Learning</option>
                                                </select>
                                                <div className="form-actions">
                                                    <button
                                                        className="btn btn-primary btn-sm"
                                                        onClick={() => {
                                                            const title = document.getElementById(`task-title-${task.id}`).value;
                                                            const time = document.getElementById(`task-time-${task.id}`).value;
                                                            const category = document.getElementById(`task-cat-${task.id}`).value;
                                                            updateTask(task.id, { title, time, category });
                                                        }}
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        className="btn btn-ghost btn-sm"
                                                        onClick={() => setEditingTask(null)}
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => deleteTask(task.id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div
                                                className={`task-item ${task.completed ? 'completed' : ''}`}
                                            >
                                                <div className={`task-category ${task.category}`}></div>
                                                <div
                                                    className="task-checkbox"
                                                    onClick={() => toggleTask(task.id)}
                                                >
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                                        <polyline points="20 6 9 17 4 12"></polyline>
                                                    </svg>
                                                </div>
                                                <div className="task-content" onClick={() => setEditingTask(task.id)}>
                                                    <div className="task-title">{task.title}</div>
                                                    {task.time && (
                                                        <div className="task-time">{formatTime(task.time)}</div>
                                                    )}
                                                </div>
                                                <button
                                                    className="task-edit-btn"
                                                    onClick={() => setEditingTask(task.id)}
                                                >
                                                    ✏️
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="sidebar">
                    <div className="card">
                        <div className="card-title">📊 Today's Progress</div>
                        <div className="progress-ring-container">
                            <div className="progress-ring">
                                <svg width="120" height="120">
                                    <circle
                                        className="progress-ring-bg"
                                        cx="60" cy="60" r="52"
                                    />
                                    <circle
                                        className="progress-ring-fill"
                                        cx="60" cy="60" r="52"
                                        strokeDasharray={circumference}
                                        strokeDashoffset={strokeDashoffset}
                                    />
                                </svg>
                                <div className="progress-ring-text">
                                    <div className="progress-value">{progressPercent}%</div>
                                    <div className="progress-label">Complete</div>
                                </div>
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                {completedCount} of {totalCount} tasks done
                            </p>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-title">🎯 Goals</div>
                        <div className="goals-list">
                            {goals.shortTerm.slice(0, 3).map((goal, index) => (
                                <div key={index} className="goal-item">
                                    <span className="goal-icon">→</span>
                                    <span className="goal-text">{goal.text}</span>
                                </div>
                            ))}
                            {goals.shortTerm.length === 0 && (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                    Your goals will appear here
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {showChat && (
                    <div className="chat-sidebar">
                        <AIChatPanel onTasksUpdated={loadData} />
                    </div>
                )}
            </div>
        </div>
    );
}

function getTimeOfDay() {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
}

function formatTime(time) {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}

export default Dashboard;
