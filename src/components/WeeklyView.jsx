import { useState, useEffect } from 'react';
import storage from '../services/storage';

function WeeklyView() {
    const [tasks, setTasks] = useState([]);
    const [weekStart, setWeekStart] = useState(getWeekStart(new Date()));

    useEffect(() => {
        setTasks(storage.getTasks());
    }, []);

    const weekDays = getWeekDays(weekStart);

    const getTasksForDay = (date) => {
        const dateStr = date.toISOString().split('T')[0];
        return tasks.filter(t => t.date === dateStr);
    };

    const toggleTask = (taskId) => {
        setTasks(prev => {
            const updated = prev.map(task =>
                task.id === taskId ? { ...task, completed: !task.completed } : task
            );
            storage.setTasks(updated);
            return updated;
        });
    };

    const navigateWeek = (direction) => {
        const newStart = new Date(weekStart);
        newStart.setDate(newStart.getDate() + (direction * 7));
        setWeekStart(newStart);
    };

    return (
        <div className="weekly-view">
            <div className="week-header">
                <button className="btn btn-ghost" onClick={() => navigateWeek(-1)}>
                    ← Previous
                </button>
                <h2>{formatWeekRange(weekStart)}</h2>
                <button className="btn btn-ghost" onClick={() => navigateWeek(1)}>
                    Next →
                </button>
            </div>

            <div className="week-grid">
                {weekDays.map((day, index) => {
                    const dayTasks = getTasksForDay(day);
                    const isToday = isSameDay(day, new Date());

                    return (
                        <div key={index} className={`day-column ${isToday ? 'today' : ''}`}>
                            <div className="day-header">
                                <span className="day-name">{formatDayName(day)}</span>
                                <span className="day-date">{day.getDate()}</span>
                            </div>
                            <div className="day-tasks">
                                {dayTasks.length === 0 ? (
                                    <div className="no-tasks">No tasks</div>
                                ) : (
                                    dayTasks.map(task => (
                                        <div
                                            key={task.id}
                                            className={`week-task ${task.completed ? 'completed' : ''}`}
                                            onClick={() => toggleTask(task.id)}
                                        >
                                            <div className={`task-dot ${task.category}`}></div>
                                            <span className="week-task-title">{task.title}</span>
                                            {task.time && <span className="week-task-time">{formatTime(task.time)}</span>}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// Helper functions
function getWeekStart(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
}

function getWeekDays(start) {
    const days = [];
    for (let i = 0; i < 7; i++) {
        const day = new Date(start);
        day.setDate(start.getDate() + i);
        days.push(day);
    }
    return days;
}

function formatWeekRange(start) {
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const options = { month: 'short', day: 'numeric' };
    return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', options)}`;
}

function formatDayName(date) {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
}

function isSameDay(d1, d2) {
    return d1.toDateString() === d2.toDateString();
}

function formatTime(time) {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}

export default WeeklyView;
