// Metric Widget - Displays a single value with optional trend

function MetricWidget({ config, data }) {
    const latest = data?.latest;
    const previous = data?.oldest;

    const value = latest?.value ?? '--';
    const unit = config.unit || latest?.unit || '';

    // Calculate trend
    let trend = null;
    if (config.showTrend && latest && previous && latest !== previous) {
        const diff = Number(latest.value) - Number(previous.value);
        const percent = ((diff / Number(previous.value)) * 100).toFixed(1);
        trend = {
            direction: diff > 0 ? 'up' : 'down',
            value: Math.abs(diff).toFixed(1),
            percent,
        };
    }

    return (
        <div className="widget widget-metric">
            <div className="widget-header">
                <span className="widget-label">{config.label}</span>
            </div>
            <div className="metric-content">
                <span className="metric-value">{value}</span>
                {unit && <span className="metric-unit">{unit}</span>}
            </div>
            {trend && (
                <div className={`metric-trend ${trend.direction}`}>
                    <span className="trend-arrow">{trend.direction === 'up' ? '↑' : '↓'}</span>
                    <span>{trend.value} ({trend.percent}%)</span>
                </div>
            )}
            {latest?.timestamp && (
                <div className="metric-timestamp">
                    Last updated: {formatRelativeTime(latest.timestamp)}
                </div>
            )}
        </div>
    );
}

function formatRelativeTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
}

export default MetricWidget;
