import { useState, useEffect } from 'react';
import SetupForm from './components/SetupForm';
import Boardroom from './components/Boardroom';
import Scorecard from './components/Scorecard';
import type { IdeaPayload, ScorecardReport, ChatMessage, PersonaRole, AgentDefinition, HistoryItem } from './types';
import { Flame, Sun, Moon } from 'lucide-react';

type Step = 'setup' | 'debate' | 'scorecard';

function App() {
  const [step, setStep] = useState<Step>('setup');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);
  const [payload, setPayload] = useState<IdeaPayload | null>(null);
  const [agentDefs, setAgentDefs] = useState<Record<PersonaRole, AgentDefinition> | null>(null);
  const [report, setReport] = useState<ScorecardReport | null>(null);
  const [transcript, setTranscript] = useState<ChatMessage[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('pitch_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to parse pitch history:', e);
      return [];
    }
  });

  const handleSetupSubmit = (data: IdeaPayload, defs: Record<PersonaRole, AgentDefinition>) => {
    setPayload(data);
    setAgentDefs(defs);
    setStep('debate');
  };

  const handleDebateFinished = (scorecard: ScorecardReport, historyLog: ChatMessage[]) => {
    setReport(scorecard);
    setTranscript(historyLog);

    if (payload && agentDefs) {
      const newRun: HistoryItem = {
        id: `run-${Date.now()}`,
        timestamp: Date.now(),
        payload,
        report: scorecard,
        transcript: historyLog,
        agentDefs
      };
      setHistory(prev => {
        const updated = [newRun, ...prev];
        localStorage.setItem('pitch_history', JSON.stringify(updated));
        return updated;
      });
    }

    setStep('scorecard');
  };

  const handleLoadHistory = (item: HistoryItem) => {
    setPayload(item.payload);
    setAgentDefs(item.agentDefs);
    setReport(item.report);
    setTranscript(item.transcript);
    setStep('scorecard');
  };

  const handleDeleteHistory = (id: string) => {
    setHistory(prev => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem('pitch_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleReset = () => {
    setPayload(null);
    setAgentDefs(null);
    setReport(null);
    setTranscript([]);
    setStep('setup');
  };

  return (
    <div className="page-shell">
      {/* Header */}
      <header className="site-header">
        <div className="header-brand">
          <div className="brand-icon">
            <Flame size={22} className="danger-glow" />
          </div>
          <div className="brand-text">
            <h1>
              Pitch Crucible
              <span className="chip chip-danger">Adversarial Boardroom</span>
            </h1>
            <p>Stress-test ideas against a panel of sharp, adversarial AI advisors</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn-theme-toggle"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {step !== 'setup' && (
            <button className="btn-ghost" onClick={handleReset}>
              ← New Idea
            </button>
          )}
        </div>
      </header>

      {/* Views */}
      <main>
        {step === 'setup' && (
          <SetupForm 
            onSubmit={handleSetupSubmit} 
            isLoading={false} 
            history={history}
            onLoadHistory={handleLoadHistory}
            onDeleteHistory={handleDeleteHistory}
          />
        )}
        {step === 'debate' && payload && agentDefs && (
          <Boardroom payload={payload} agentDefs={agentDefs} onFinished={handleDebateFinished} onReset={handleReset} />
        )}
        {step === 'scorecard' && report && agentDefs && (
          <Scorecard report={report} transcript={transcript} agentDefs={agentDefs} payload={payload || undefined} onReset={handleReset} />
        )}
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <p>Pitch Crucible — built for indie developers who ship fast and think harder.</p>
        <p style={{ marginTop: '0.25rem' }}>Powered by Google Gemini 1.5 Flash · Free AI Studio API</p>
      </footer>
    </div>
  );
}

export default App;
