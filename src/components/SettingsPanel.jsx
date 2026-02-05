// Settings Panel Component

import { useState, useEffect } from 'react';
import { geminiService } from '../services/geminiService';

function SettingsPanel({ isOpen, onClose }) {
    const [apiKey, setApiKey] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [saved, setSaved] = useState(false);
    const [testing, setTesting] = useState(false);
    const [testResult, setTestResult] = useState(null);

    useEffect(() => {
        if (isOpen) {
            setApiKey(geminiService.getApiKey() || '');
            setSaved(false);
            setTestResult(null);
        }
    }, [isOpen]);

    const handleSave = () => {
        geminiService.setApiKey(apiKey);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleReset = () => {
        geminiService.clearApiKey();
        setApiKey(geminiService.getApiKey());
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleTest = async () => {
        setTesting(true);
        setTestResult(null);

        try {
            const result = await geminiService.generateResponse('Say hello in 5 words or less', {});
            if (result.success) {
                setTestResult({ success: true, message: 'API key is working!' });
            } else {
                setTestResult({ success: false, message: result.message });
            }
        } catch (error) {
            setTestResult({ success: false, message: error.message });
        }

        setTesting(false);
    };

    if (!isOpen) return null;

    return (
        <div className="settings-overlay" onClick={onClose}>
            <div className="settings-panel" onClick={e => e.stopPropagation()}>
                <div className="settings-header">
                    <h2>⚙️ Settings</h2>
                    <button className="settings-close" onClick={onClose}>×</button>
                </div>

                <div className="settings-content">
                    <div className="settings-section">
                        <h3>Gemini API Configuration</h3>
                        <p className="settings-description">
                            Configure your Google Gemini API key for AI-powered features.
                            Get a key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a>.
                        </p>

                        <div className="settings-field">
                            <label>API Key</label>
                            <div className="api-key-input">
                                <input
                                    type={showKey ? 'text' : 'password'}
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    placeholder="Enter your Gemini API key..."
                                />
                                <button
                                    type="button"
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => setShowKey(!showKey)}
                                >
                                    {showKey ? '🔒' : '👁️'}
                                </button>
                            </div>
                        </div>

                        <div className="settings-actions">
                            <button
                                className="btn btn-primary"
                                onClick={handleSave}
                                disabled={!apiKey.trim()}
                            >
                                {saved ? '✓ Saved!' : 'Save'}
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={handleTest}
                                disabled={testing || !apiKey.trim()}
                            >
                                {testing ? 'Testing...' : 'Test Connection'}
                            </button>
                            <button
                                className="btn btn-ghost"
                                onClick={handleReset}
                            >
                                Reset to Default
                            </button>
                        </div>

                        {testResult && (
                            <div className={`test-result ${testResult.success ? 'success' : 'error'}`}>
                                {testResult.success ? '✓' : '✗'} {testResult.message}
                            </div>
                        )}
                    </div>

                    <div className="settings-section">
                        <h3>About</h3>
                        <p className="settings-description">
                            Life Planner v1.0<br />
                            AI-powered personal task scheduler and goal tracker.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SettingsPanel;
