// Log Widget - Time-stamped entries list

function LogWidget({ config, data }) {
    const entries = (data || []).slice(-1 * (config.limit || 5)).reverse();

    return (
        <div className="widget widget-log">
            <div className="widget-header">
                <span className="widget-label">{config.label}</span>
            </div>

            {entries.length === 0 ? (
                <div className="log-empty">No entries yet</div>
            ) : (
                <div className="log-entries">
                    {entries.map((entry, index) => (
                        <div key={entry.id || index} className="log-entry">
                            <div className="log-timestamp">
                                {formatTimestamp(entry.timestamp)}
                            </div>
                            <div className="log-content">
                                {typeof entry.value === 'boolean'
                                    ? (entry.notes || 'Completed')
                                    : `${entry.value}${entry.unit ? ' ' + entry.unit : ''}`
                                }
                            </div>
                            {entry.notes && typeof entry.value !== 'boolean' && (
                                <div className="log-notes">{entry.notes}</div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const isToday = date.toDateString() === today.toDateString();
    const isYesterday = date.toDateString() === yesterday.toDateString();

    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    if (isToday) return `Today ${time}`;
    if (isYesterday) return `Yesterday ${time}`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ` ${time}`;
}

export default LogWidget;
