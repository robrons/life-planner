// Progress Widget - Shows progress towards a goal

function ProgressWidget({ config, data }) {
    const entries = data || [];
    const count = entries.length;
    const goal = config.goal || 7;
    const progressPercent = Math.min((count / goal) * 100, 100);

    return (
        <div className="widget widget-progress">
            <div className="widget-header">
                <span className="widget-label">{config.label}</span>
                <span className="progress-count">{count}/{goal}</span>
            </div>

            <div className="progress-ring-sm">
                <svg width="80" height="80">
                    <circle
                        className="progress-ring-bg"
                        cx="40" cy="40" r="35"
                        strokeWidth="6"
                    />
                    <circle
                        className="progress-ring-fill"
                        cx="40" cy="40" r="35"
                        strokeWidth="6"
                        strokeDasharray={2 * Math.PI * 35}
                        strokeDashoffset={2 * Math.PI * 35 * (1 - progressPercent / 100)}
                    />
                </svg>
                <div className="progress-ring-text">
                    <span className="progress-percent">{Math.round(progressPercent)}%</span>
                </div>
            </div>

            {config.period && (
                <div className="progress-period">
                    {formatPeriod(config.period)}
                </div>
            )}
        </div>
    );
}

function formatPeriod(period) {
    const match = period.match(/^(\d+)([hdwmy])$/);
    if (!match) return period;

    const labels = { d: 'day', w: 'week', m: 'month', y: 'year' };
    return `This ${labels[match[2]] || period}`;
}

export default ProgressWidget;
