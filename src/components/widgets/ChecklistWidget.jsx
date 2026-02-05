// Checklist Widget - Toggleable list of items

import { useState, useEffect } from 'react';
import storage from '../../services/storage';

function ChecklistWidget({ config, onDataChange }) {
    const [items, setItems] = useState(config.items || []);

    // Load saved state from data
    useEffect(() => {
        if (config.dataKey) {
            const today = new Date().toISOString().split('T')[0];
            const savedData = storage.queryData(`${config.dataKey}_${today}`, { limit: 1 });
            if (savedData.length > 0 && savedData[0].value) {
                setItems(savedData[0].value);
            }
        }
    }, [config.dataKey]);

    const toggleItem = (itemId) => {
        setItems(prev => {
            const updated = prev.map(item =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
            );

            // Save to storage
            if (config.dataKey) {
                const today = new Date().toISOString().split('T')[0];
                storage.logData(`${config.dataKey}_${today}`, updated);
            }

            onDataChange?.();
            return updated;
        });
    };

    const completedCount = items.filter(i => i.checked).length;
    const totalCount = items.length;
    const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return (
        <div className="widget widget-checklist">
            <div className="widget-header">
                <span className="widget-label">{config.label}</span>
                <span className="checklist-progress">{completedCount}/{totalCount}</span>
            </div>

            <div className="checklist-items">
                {items.map(item => (
                    <div
                        key={item.id}
                        className={`checklist-item ${item.checked ? 'checked' : ''}`}
                        onClick={() => toggleItem(item.id)}
                    >
                        <div className="checklist-checkbox">
                            {item.checked && <span>✓</span>}
                        </div>
                        <span className="checklist-label">{item.label}</span>
                    </div>
                ))}
            </div>

            <div className="checklist-bar">
                <div
                    className="checklist-bar-fill"
                    style={{ width: `${progressPercent}%` }}
                />
            </div>
        </div>
    );
}

export default ChecklistWidget;
