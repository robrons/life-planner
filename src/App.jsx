import { useState, useEffect } from 'react';
import OnboardingChat from './components/OnboardingChat';
import Dashboard from './components/Dashboard';
import WeeklyView from './components/WeeklyView';
import GoalsPanel from './components/GoalsPanel';
import DynamicModule from './components/DynamicModule';
import AIChatPanel from './components/AIChatPanel';
import SettingsPanel from './components/SettingsPanel';
import storage from './services/storage';
import './index.css';

function App() {
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [planData, setPlanData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentView, setCurrentView] = useState('today');
  const [modules, setModules] = useState({});
  const [showChat, setShowChat] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const loadModules = () => {
    setModules(storage.getModules());
  };

  useEffect(() => {
    const onboardingComplete = storage.isOnboardingComplete();
    setIsOnboarded(onboardingComplete);
    loadModules();
    setIsLoading(false);
  }, []);

  const handleOnboardingComplete = (data) => {
    setPlanData(data);
    setIsOnboarded(true);
  };

  const handleResetOnboarding = () => {
    storage.clearAll();
    setIsOnboarded(false);
    setPlanData(null);
    setCurrentView('today');
    setModules({});
  };

  const handleModulesUpdated = () => {
    loadModules();
  };

  const handleTasksUpdated = () => {
    if (currentView === 'today') {
      setPlanData(null);
    }
  };

  if (isLoading) {
    return (
      <div className="app" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh'
      }}>
        <div className="typing-indicator">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    );
  }

  if (!isOnboarded) {
    return <OnboardingChat onComplete={handleOnboardingComplete} />;
  }

  const moduleIds = Object.keys(modules);

  const renderView = () => {
    switch (currentView) {
      case 'today':
        return <Dashboard initialData={planData} />;
      case 'week':
        return <WeeklyView />;
      case 'goals':
        return <GoalsPanel />;
      default:
        if (modules[currentView]) {
          return <DynamicModule moduleId={currentView} key={currentView} />;
        }
        return <Dashboard initialData={planData} />;
    }
  };

  return (
    <div className="app">
      <nav className="nav">
        <div className="nav-brand">
          🌿 Life Planner
        </div>
        <div className="nav-links">
          <button
            className={`nav-link ${currentView === 'today' ? 'active' : ''}`}
            onClick={() => setCurrentView('today')}
          >
            Today
          </button>
          <button
            className={`nav-link ${currentView === 'week' ? 'active' : ''}`}
            onClick={() => setCurrentView('week')}
          >
            Week
          </button>
          <button
            className={`nav-link ${currentView === 'goals' ? 'active' : ''}`}
            onClick={() => setCurrentView('goals')}
          >
            Goals
          </button>

          {moduleIds.map(id => (
            <button
              key={id}
              className={`nav-link ${currentView === id ? 'active' : ''}`}
              onClick={() => setCurrentView(id)}
            >
              {modules[id].icon} {modules[id].name}
            </button>
          ))}
        </div>
        <div className="nav-actions">
          <button
            className={`btn ${showChat ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setShowChat(!showChat)}
          >
            🤖 AI
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setShowSettings(true)}
            title="Settings"
          >
            ⚙️
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={handleResetOnboarding}
            title="Reset all data and start over"
          >
            Reset
          </button>
        </div>
      </nav>

      <div className="app-container">
        <main className="main-content">
          {renderView()}
        </main>

        {showChat && (
          <aside className="chat-sidebar">
            <AIChatPanel
              onTasksUpdated={handleTasksUpdated}
              onModulesUpdated={handleModulesUpdated}
            />
          </aside>
        )}
      </div>

      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
}

export default App;
