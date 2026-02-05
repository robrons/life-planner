// Input Widget - Data entry form for logging values

import { useState } from 'react';
import storage from '../../services/storage';

function InputWidget({ config, onDataChange }) {
    const [value, setValue] = useState('');
    const [notes, setNotes] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!value.trim()) return;

        // Parse value based on input type
        let parsedValue = value;
        if (config.inputType === 'number') {
            parsedValue = parseFloat(value);
            if (isNaN(parsedValue)) return;
        }

        // Log the data
        storage.logData(config.dataKey, parsedValue, {
            unit: config.unit,
            notes: notes.trim() || undefined,
        });

        // Reset form and show success
        setValue('');
        setNotes('');
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);

        onDataChange?.();
    };

    return (
        <div className="widget widget-input">
            <div className="widget-header">
                <span className="widget-label">{config.label}</span>
            </div>

            <form onSubmit={handleSubmit} className="input-form">
                <div className="input-row">
                    <input
                        type={config.inputType || 'text'}
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder={config.placeholder || `Enter ${config.dataKey}...`}
                        step={config.inputType === 'number' ? 'any' : undefined}
                    />
                    {config.unit && <span className="input-unit">{config.unit}</span>}
                </div>

                {config.showNotes && (
                    <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Notes (optional)"
                        className="input-notes"
                    />
                )}

                <button type="submit" className="btn btn-primary" disabled={!value.trim()}>
                    Log
                </button>
            </form>

            {showSuccess && (
                <div className="input-success">
                    ✓ Logged successfully!
                </div>
            )}
        </div>
    );
}

export default InputWidget;
