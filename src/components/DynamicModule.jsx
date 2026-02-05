// Dynamic Module Renderer - Builds UI from JSON schema

import { useState, useEffect, useCallback } from 'react';
import storage from '../services/storage';
import { WIDGET_TYPES } from '../schemas/moduleSchema';
import {
    MetricWidget,
    ChartWidget,
    ChecklistWidget,
    InputWidget,
    ProgressWidget,
    LogWidget,
} from './widgets';

function DynamicModule({ moduleId }) {
    const [module, setModule] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const loadModule = useCallback(() => {
        const mod = storage.getModule(moduleId);
        setModule(mod);
    }, [moduleId]);

    useEffect(() => {
        loadModule();
    }, [loadModule, refreshKey]);

    const handleDataChange = () => {
        // Trigger refresh after data changes
        setRefreshKey(k => k + 1);
    };

    if (!module) {
        return (
            <div className="module-empty">
                <div className="empty-state">
                    <div className="empty-state-icon">📊</div>
                    <h2>Module not found</h2>
                    <p>This dashboard hasn't been created yet.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dynamic-module">
            <div className="module-header">
                <span className="module-icon">{module.icon}</span>
                <h1>{module.name}</h1>
                {module.description && <p className="module-description">{module.description}</p>}
            </div>

            <div className="widgets-grid">
                {module.widgets.map(widget => (
                    <WidgetRenderer
                        key={widget.id}
                        widget={widget}
                        onDataChange={handleDataChange}
                    />
                ))}
            </div>

            {module.widgets.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon">🎨</div>
                    <p>No widgets yet. Use the AI chat to add some!</p>
                    <p className="empty-hint">Try: "Add a weight tracker" or "Add a daily checklist"</p>
                </div>
            )}
        </div>
    );
}

function WidgetRenderer({ widget, onDataChange }) {
    // Get data for this widget based on its configuration
    const getData = () => {
        if (!widget.dataKey) return null;

        const period = widget.period || '30d';

        switch (widget.type) {
            case WIDGET_TYPES.METRIC:
                return storage.getDataStats(widget.dataKey, period);

            case WIDGET_TYPES.CHART:
            case WIDGET_TYPES.LOG:
                return storage.queryData(widget.dataKey, { period, limit: widget.limit });

            case WIDGET_TYPES.PROGRESS:
                return storage.queryData(widget.dataKey, { period });

            default:
                return storage.getData(widget.dataKey);
        }
    };

    const data = getData();

    const renderWidget = () => {
        switch (widget.type) {
            case WIDGET_TYPES.METRIC:
                return <MetricWidget config={widget} data={data} />;

            case WIDGET_TYPES.CHART:
                return <ChartWidget config={widget} data={data} />;

            case WIDGET_TYPES.CHECKLIST:
                return <ChecklistWidget config={widget} onDataChange={onDataChange} />;

            case WIDGET_TYPES.INPUT:
                return <InputWidget config={widget} onDataChange={onDataChange} />;

            case WIDGET_TYPES.PROGRESS:
                return <ProgressWidget config={widget} data={data} />;

            case WIDGET_TYPES.LOG:
                return <LogWidget config={widget} data={data} />;

            default:
                return (
                    <div className="widget widget-unknown">
                        <p>Unknown widget type: {widget.type}</p>
                    </div>
                );
        }
    };

    return (
        <div className={`widget-wrapper widget-${widget.type}`}>
            {renderWidget()}
        </div>
    );
}

export default DynamicModule;
