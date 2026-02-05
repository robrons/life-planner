// Chart Widget - Line, Bar, Area, Pie charts using Recharts

import {
    LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const COLORS = ['#4CAF50', '#42A5F5', '#AB47BC', '#FFA726', '#EF5350'];

function ChartWidget({ config, data }) {
    const chartData = (data || []).map(entry => ({
        date: formatDate(entry.timestamp),
        value: Number(entry.value),
        ...entry,
    }));

    if (chartData.length === 0) {
        return (
            <div className="widget widget-chart">
                <div className="widget-header">
                    <span className="widget-label">{config.label}</span>
                </div>
                <div className="chart-empty">
                    <p>No data yet</p>
                    <p className="chart-empty-hint">Start logging to see trends</p>
                </div>
            </div>
        );
    }

    const renderChart = () => {
        switch (config.chartType) {
            case 'bar':
                return (
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                        <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} />
                        <YAxis stroke="var(--text-muted)" fontSize={12} />
                        <Tooltip content={<CustomTooltip unit={config.unit} />} />
                        <Bar dataKey="value" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                );

            case 'area':
                return (
                    <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                        <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} />
                        <YAxis stroke="var(--text-muted)" fontSize={12} />
                        <Tooltip content={<CustomTooltip unit={config.unit} />} />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="var(--accent-primary)"
                            fill="var(--accent-tertiary)"
                        />
                    </AreaChart>
                );

            case 'pie':
                return (
                    <PieChart>
                        <Pie
                            data={chartData}
                            dataKey="value"
                            nameKey="date"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            label
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                );

            case 'line':
            default:
                return (
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
                        <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} />
                        <YAxis stroke="var(--text-muted)" fontSize={12} />
                        <Tooltip content={<CustomTooltip unit={config.unit} />} />
                        <Line
                            type="monotone"
                            dataKey="value"
                            stroke="var(--accent-primary)"
                            strokeWidth={2}
                            dot={{ fill: 'var(--accent-primary)', strokeWidth: 2 }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                );
        }
    };

    return (
        <div className="widget widget-chart">
            <div className="widget-header">
                <span className="widget-label">{config.label}</span>
                {config.period && <span className="widget-period">{formatPeriod(config.period)}</span>}
            </div>
            <div className="chart-container">
                <ResponsiveContainer width="100%" height={200}>
                    {renderChart()}
                </ResponsiveContainer>
            </div>
        </div>
    );
}

function CustomTooltip({ active, payload, unit }) {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="chart-tooltip">
                <p className="tooltip-value">{data.value}{unit ? ` ${unit}` : ''}</p>
                <p className="tooltip-date">{data.date}</p>
                {data.notes && <p className="tooltip-notes">{data.notes}</p>}
            </div>
        );
    }
    return null;
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatPeriod(period) {
    const match = period.match(/^(\d+)([hdwmy])$/);
    if (!match) return period;

    const [, num, unit] = match;
    const labels = { h: 'hours', d: 'days', w: 'weeks', m: 'months', y: 'years' };
    return `Last ${num} ${labels[unit] || unit}`;
}

export default ChartWidget;
