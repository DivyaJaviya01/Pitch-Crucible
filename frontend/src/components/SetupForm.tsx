import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import type { IdeaPayload, PersonaRole, IdeaCategory, AgentDefinition, HistoryItem } from '../types';
import { Sparkles, Target, Layers, Trash2, History } from 'lucide-react';
import { DynamicIcon } from './IconRegistry';

interface SetupFormProps {
  onSubmit: (payload: IdeaPayload, agentDefs: Record<PersonaRole, AgentDefinition>) => void;
  isLoading: boolean;
  history?: HistoryItem[];
  onLoadHistory?: (item: HistoryItem) => void;
  onDeleteHistory?: (id: string) => void;
}

const CATEGORY_OPTIONS = [
  { value: 'GENERAL' as IdeaCategory, label: 'General Startup', icon: 'Brain', description: 'Standard digital product or general startup idea.' },
  { value: 'SOCIAL_MEDIA' as IdeaCategory, label: 'Social Media', icon: 'MessageSquare', description: 'Social networks, viral communities, chat apps.' },
  { value: 'FINTECH' as IdeaCategory, label: 'Fintech / Money', icon: 'Coins', description: 'Banking, payment processing, ledger security.' },
  { value: 'SAAS' as IdeaCategory, label: 'B2B SaaS', icon: 'Layers', description: 'Enterprise software, work tools, user life-cycle.' },
  { value: 'E_COMMERCE' as IdeaCategory, label: 'E-Commerce', icon: 'ShoppingBag', description: 'Stores, supply log, marketplaces, checkout.' },
  { value: 'AI_ML' as IdeaCategory, label: 'AI / ML Systems', icon: 'Cpu', description: 'LLMs, AI agents, pipelines, cost, inference.' }
];

const hexToRgb = (hex: string): string => {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return isNaN(r) || isNaN(g) || isNaN(b) ? '255,255,255' : `${r},${g},${b}`;
};

export default function SetupForm({ onSubmit, isLoading, history = [], onLoadHistory, onDeleteHistory }: SetupFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [techStack, setTechStack] = useState('');
  const [category, setCategory] = useState<IdeaCategory>('GENERAL');
  const [personas, setPersonas] = useState<AgentDefinition[]>([]);
  const [selectedPersonas, setSelectedPersonas] = useState<PersonaRole[]>([
    'SKEPTICAL_VC', 'GRUMPY_TECH_LEAD', 'UX_PURIST', 'FIELD_EXPERT'
  ]);
  const [fetchingPersonas, setFetchingPersonas] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchPersonas = async () => {
      setFetchingPersonas(true);
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        const queryParams = new URLSearchParams({
          category,
          techStack: techStack || '',
          targetAudience: targetAudience || ''
        });
        const res = await fetch(`${apiUrl}/api/personas?${queryParams.toString()}`);
        if (!res.ok) throw new Error('Failed to fetch personas');
        const data = await res.json();
        if (active) {
          setPersonas(data);
        }
      } catch (err) {
        console.error('Failed to load dynamic advisors:', err);
      } finally {
        if (active) setFetchingPersonas(false);
      }
    };

    const timer = setTimeout(() => {
      fetchPersonas();
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [category, techStack, targetAudience]);

  const toggle = (role: PersonaRole) => {
    if (selectedPersonas.includes(role)) {
      if (selectedPersonas.length > 1) setSelectedPersonas(selectedPersonas.filter(p => p !== role));
    } else {
      setSelectedPersonas([...selectedPersonas, role]);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title || !description || selectedPersonas.length === 0) return;

    const agentDefs = {} as Record<PersonaRole, AgentDefinition>;
    personas.forEach(p => {
      agentDefs[p.role] = p;
    });

    onSubmit({
      title,
      description,
      targetAudience: targetAudience || 'General public',
      techStack: techStack || 'Not specified',
      selectedPersonas,
      category
    }, agentDefs);
  };

  const canSubmit = !isLoading && !!title && !!description && selectedPersonas.length > 0;

  const hasHistory = history.length > 0;

  const getCategoryIcon = (cat: IdeaCategory) => {
    const opt = CATEGORY_OPTIONS.find(o => o.value === cat);
    return opt ? opt.icon : 'Brain';
  };

  const getScoreColor = (s: number) => {
    return s >= 70 ? '#10b981' : s >= 45 ? '#f59e0b' : '#ef4444';
  };

  return (
    <div className={`setup-split-container ${hasHistory ? 'has-history' : ''}`}>
      <div className="card card--no-hover form-card">
        {/* Header */}
        <div className="form-card-header">
          <div className="form-eyebrow">
            <Sparkles size={13} />
            Mentor Boardroom
          </div>
          <h2>Stress-Test Your Idea</h2>
          <p>
            Submit your idea and tech stack to a panel of expert mentors. 
            Get feedback on tech choice alternatives, UI layout, utility, and market scalability.
          </p>
        </div>

        <div className="form-divider" />

        <form onSubmit={handleSubmit}>
          <div className="form-fields">
            {/* Category Selector */}
            <div className="form-field">
              <label className="field-label">Project Domain</label>
              <div className="category-options-grid">
                {CATEGORY_OPTIONS.map(opt => {
                  const isSelected = category === opt.value;
                  return (
                    <div
                      key={opt.value}
                      className={`category-opt-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => !isLoading && setCategory(opt.value)}
                    >
                      <div className="category-opt-icon">
                        <DynamicIcon name={opt.icon} size={20} />
                      </div>
                      <div className="category-opt-meta">
                        <div className="category-opt-title">{opt.label}</div>
                        <div className="category-opt-desc">{opt.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Title */}
            <div className="form-field">
              <label className="field-label" htmlFor="title">Project Title</label>
              <input
                id="title"
                type="text"
                className="field-input"
                placeholder="e.g. Uber for Cats, AI-powered code reviewer"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            {/* Target Audience + Tech Stack */}
            <div className="form-row">
              <div className="form-field">
                <label className="field-label" htmlFor="targetAudience">Target Audience</label>
                <div className="input-wrapper">
                  <span className="input-icon"><Target size={16} /></span>
                  <input
                    id="targetAudience"
                    type="text"
                    className="field-input field-input--icon"
                    placeholder="e.g. Remote developers, feline owners"
                    value={targetAudience}
                    onChange={e => setTargetAudience(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="field-label" htmlFor="techStack">Tech Stack</label>
                <div className="input-wrapper">
                  <span className="input-icon"><Layers size={16} /></span>
                  <input
                    id="techStack"
                    type="text"
                    className="field-input field-input--icon"
                    placeholder="e.g. React, FastAPI, PostgreSQL"
                    value={techStack}
                    onChange={e => setTechStack(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="form-field">
              <label className="field-label" htmlFor="description">Detailed Explanation</label>
              <textarea
                id="description"
                className="field-input field-textarea"
                placeholder="Describe the problem you're solving, how the product works, and what makes it different..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                required
                disabled={isLoading}
              />
              <span className="field-hint">Be specific. Vague ideas get generic feedback.</span>
            </div>

            {/* Advisor selection */}
            <div className="form-field">
              <div className="advisor-section-heading">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h3>Choose Your Critics</h3>
                  {fetchingPersonas && (
                    <span className="typing-dots" style={{ color: 'var(--accent-light)' }}>
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                    </span>
                  )}
                </div>
                <p>At least one required. Advisors will analyze from their respective domain.</p>
              </div>
              <div className="advisors-grid">
                {personas.map(opt => {
                  const isSelected = selectedPersonas.includes(opt.role);
                  return (
                    <div
                      key={opt.role}
                      className={`advisor-option ${isSelected ? 'selected' : ''}`}
                      style={{
                        '--ag-color': opt.color,
                        '--ag-color-rgb': hexToRgb(opt.color)
                      } as React.CSSProperties}
                      onClick={() => !isLoading && toggle(opt.role)}
                    >
                      <div className="advisor-check">
                        <span className="advisor-check-icon">✓</span>
                      </div>
                      <div className="advisor-option-head">
                        <div className="advisor-emoji">
                          <DynamicIcon name={opt.avatar} size={18} />
                        </div>
                        <div>
                          <div className="advisor-name">{opt.name}</div>
                          <div className="advisor-role">{opt.roleDescription}</div>
                        </div>
                      </div>
                      <div className="advisor-focus">{opt.focus}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="submit-area" style={{ marginTop: '2.5rem' }}>
            <button type="submit" className="btn-primary" disabled={!canSubmit}>
              {isLoading ? (
                <>
                  <span className="typing-dots" style={{ color: 'currentColor' }}>
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </span>
                  Summoning Board...
                </>
              ) : (
                <>
                  Send to the Boardroom →
                </>
              )}
            </button>
            <p className="submit-hint">
              {selectedPersonas.length} advisor{selectedPersonas.length !== 1 ? 's' : ''} selected · 2-round dynamic debate
            </p>
          </div>
        </form>
      </div>

      {/* Right: History Sidebar */}
      {hasHistory && (
        <div className="card card--no-hover history-sidebar">
          <div className="history-sidebar-header">
            <History size={16} style={{ color: 'var(--accent-light)' }} />
            <h3>Past Audits</h3>
          </div>
          <div className="history-list">
            {history.map(item => (
              <div key={item.id} className="history-item-card">
                <div 
                  className="history-item-click-area"
                  onClick={() => onLoadHistory && onLoadHistory(item)}
                >
                  <div className="history-item-meta">
                    <span className="history-item-icon">
                      <DynamicIcon name={getCategoryIcon(item.payload.category)} size={14} />
                    </span>
                    <div className="history-item-title-row">
                      <div className="history-item-title">{item.payload.title}</div>
                      <div className="history-item-date">{new Date(item.timestamp).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div className="history-item-score" style={{ color: getScoreColor(item.report.crucibleScore) }}>
                    {item.report.crucibleScore}
                  </div>
                </div>
                <button 
                  type="button"
                  className="btn-delete-history"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteHistory && onDeleteHistory(item.id);
                  }}
                  title="Delete Audit"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
