import { useState } from 'react';
import type { ScorecardReport, ChatMessage, PersonaRole, AgentDefinition, IdeaPayload } from '../types';
import type { CSSProperties } from 'react';
import { Shield, TrendingUp, Cpu, Eye, AlertOctagon, ListChecks, RotateCcw, AlertTriangle, CheckCircle2, Download, Scale, MessageSquare, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { DynamicIcon } from './IconRegistry';

interface ScorecardProps {
  report: ScorecardReport;
  transcript: ChatMessage[];
  agentDefs: Record<PersonaRole, AgentDefinition>;
  payload?: IdeaPayload;
  onReset: () => void;
}

const renderText = (text: string) =>
  text.split(/(\*\*.*?\*\*|`.*?`)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    return part;
  });

const renderMarkdown = (text: string) =>
  text.split('\n').map((line, i) => {
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      return <li key={i}>{renderText(line.replace(/^[-*]\s+/, ''))}</li>;
    }
    if (line.trim().startsWith('### ')) return <h4 key={i} style={{ color: 'var(--col-text-1)', fontWeight: 700, margin: '1rem 0 0.5rem' }}>{renderText(line.replace(/^###\s+/, ''))}</h4>;
    if (line.trim().startsWith('## ')) return <h3 key={i} style={{ color: 'var(--col-text-1)', fontWeight: 800, margin: '1rem 0 0.5rem' }}>{renderText(line.replace(/^##\s+/, ''))}</h3>;
    if (!line.trim()) return null;
    return <p key={i}>{renderText(line)}</p>;
  });

const CATEGORIES = [
  { key: 'marketViability', icon: TrendingUp, color: '#f43f5e', label: 'Market Viability' },
  { key: 'technicalFeasibility', icon: Cpu, color: '#3b82f6', label: 'Technical Feasibility' },
  { key: 'userExperience', icon: Eye, color: '#10b981', label: 'User Experience' },
  { key: 'securityRisk', icon: Shield, color: '#f59e0b', label: 'Security & Compliance' },
];

const scoreColor = (s: number) => s >= 70 ? '#10b981' : s >= 45 ? '#f59e0b' : '#ef4444';
const scoreVerdict = (s: number) => s >= 70 ? 'Strong Viability' : s >= 45 ? 'Moderate Risk' : 'High Risk';

export default function Scorecard({ report, transcript, agentDefs, payload, onReset }: ScorecardProps) {
  const [showPitchDetails, setShowPitchDetails] = useState(true);
  const mainColor = scoreColor(report.crucibleScore);
  const circumference = 2 * Math.PI * 44;
  const offset = circumference - (circumference * report.crucibleScore) / 100;

  const handleExportMarkdown = () => {
    const timeString = new Date().toLocaleDateString();
    let md = `# Pitch Crucible - Viability Report (${timeString})\n\n`;
    
    if (payload) {
      md += `## Project: ${payload.title}\n`;
      md += `- **Category:** ${payload.category}\n`;
      md += `- **Target Audience:** ${payload.targetAudience}\n`;
      md += `- **Tech Stack:** ${payload.techStack}\n\n`;
      md += `### Description\n${payload.description}\n\n`;
    }

    md += `---\n\n`;
    md += `## 2. Executive Board Verdict\n\n`;
    md += `### **Crucible Score: ${report.crucibleScore} / 100**\n\n`;
    md += `> ${report.summary}\n\n`;

    md += `### Score Breakdown\n`;
    md += `- **Market Viability:** ${report.marketViability.score}/100\n`;
    md += `  *${report.marketViability.critique}*\n`;
    md += `- **Technical Feasibility:** ${report.technicalFeasibility.score}/100\n`;
    md += `  *${report.technicalFeasibility.critique}*\n`;
    md += `- **User Experience:** ${report.userExperience.score}/100\n`;
    md += `  *${report.userExperience.critique}*\n`;
    md += `- **Security & Compliance:** ${report.securityRisk.score}/100\n`;
    md += `  *${report.securityRisk.critique}*\n\n`;

    md += `### Key Blindspots\n`;
    report.keyBlindspots.forEach(item => {
      md += `- [ ] ${item}\n`;
    });
    md += `\n`;

    md += `### Actionable Mitigations\n`;
    report.actionableMitigations.forEach(item => {
      md += `- [x] ${item}\n`;
    });
    md += `\n`;

    md += `---\n\n`;
    md += `## 3. Boardroom Debate Transcript\n\n`;
    transcript.forEach(msg => {
      const def = agentDefs[msg.role as PersonaRole];
      const senderName = def?.name || msg.sender;
      const roleDesc = def?.roleDescription || msg.role;
      md += `### **${senderName}** (${roleDesc})\n`;
      md += `${msg.text}\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanTitle = payload ? payload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'pitch';
    link.setAttribute('download', `${cleanTitle}-crucible-report.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="scorecard-split-container">
      {/* Left Column: Chat Transcript */}
      <div className="card card--no-hover chat-panel" style={{ height: '780px' }}>
        <div className="chat-topbar">
          <div className="chat-topbar-left">
            <MessageSquare size={16} style={{ color: 'var(--accent-light)' }} />
            <div>
              <div className="chat-topbar-title">Debate Transcript</div>
              <div className="chat-topbar-subtitle">Review advisor arguments</div>
            </div>
          </div>
        </div>

        <div className="chat-messages" style={{ flex: 1, overflowY: 'auto' }}>
          {transcript.map(msg => {
            const def = agentDefs[msg.role as PersonaRole];
            return (
              <div key={msg.id} className="msg-row">
                <div className="msg-avatar" style={{ borderColor: def?.color || 'var(--col-border)', '--ag-color': def?.color } as CSSProperties}>
                  {def ? <DynamicIcon name={def.avatar} size={16} /> : <DynamicIcon name="Brain" size={16} />}
                </div>
                <div className="msg-body">
                  <div className="msg-header">
                    <span className="msg-sender">{msg.sender}</span>
                    <span className="msg-role-tag">{def?.roleDescription}</span>
                  </div>
                  <div className="msg-bubble">
                    {renderMarkdown(msg.text)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Scorecard details */}
      <div className="scorecard-shell" style={{ animation: 'none' }}>
        {payload && (
          <div className="card card--no-hover pitch-details-card" style={{ padding: 'var(--sp-5) var(--sp-6)' }}>
            <div 
              onClick={() => setShowPitchDetails(!showPitchDetails)} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                cursor: 'pointer',
                userSelect: 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
                <div className="score-icon-box" style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', width: '2.25rem', height: '2.25rem', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Info size={14} style={{ color: 'var(--accent-light)' }} />
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--col-text-3)' }}>Pitch Idea</span>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--col-text-1)', marginTop: '0.1rem' }}>{payload.title}</h4>
                </div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 'var(--sp-4)' }}>
                <span className="chip chip-success" style={{ textTransform: 'capitalize', fontSize: '0.7rem' }}>{payload.category.toLowerCase().replace('_', ' ')}</span>
                {showPitchDetails ? <ChevronUp size={16} style={{ color: 'var(--col-text-3)' }} /> : <ChevronDown size={16} style={{ color: 'var(--col-text-3)' }} />}
              </div>
            </div>

            {showPitchDetails && (
              <div style={{ marginTop: 'var(--sp-5)', borderTop: '1px solid var(--col-border)', paddingTop: 'var(--sp-4)', display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--col-text-3)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.25rem' }}>Description</div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--col-text-2)', lineHeight: 1.6 }}>{payload.description}</p>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-4)' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--col-text-3)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.25rem' }}>Target Audience</div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--col-text-2)' }}>{payload.targetAudience}</p>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--col-text-3)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.25rem' }}>Tech Stack</div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--col-text-2)' }}>{payload.techStack}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Hero Row: Gauge + Summary */}
        <div className="card card--no-hover scorecard-hero">
          {/* Circular Gauge */}
          <div className="gauge-wrapper">
            <div className="gauge-ring">
              <svg
                viewBox="0 0 100 100"
                style={{ position: 'absolute', width: '100%', height: '100%', transform: 'rotate(-90deg)' }}
              >
                <circle cx="50" cy="50" r="44" fill="none" className="gauge-bg-circle" strokeWidth="7" />
                <circle
                  cx="50" cy="50" r="44"
                  fill="none"
                  stroke={mainColor}
                  strokeWidth="7"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)', filter: `drop-shadow(0 0 6px ${mainColor})` }}
                />
              </svg>
              <div className="gauge-inner">
                <div className="gauge-number" style={{ color: mainColor }}>{report.crucibleScore}</div>
                <div className="gauge-label">/ 100</div>
              </div>
            </div>
            <div className="gauge-verdict">
              <div className="gauge-verdict-text" style={{ color: mainColor }}>{scoreVerdict(report.crucibleScore)}</div>
              <div className="gauge-verdict-sub">Crucible Score</div>
            </div>
          </div>

          {/* Summary */}
          <div className="scorecard-summary-section">
            <div className="scorecard-summary-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Scale size={18} style={{ color: mainColor }} /> Boardroom Verdict
            </div>
            <p className="scorecard-summary-body">{report.summary}</p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
              <button className="btn-ghost" onClick={onReset}>
                <RotateCcw size={14} /> Reset Boardroom
              </button>
              <button className="btn-ghost" onClick={handleExportMarkdown}>
                <Download size={14} /> Export Report
              </button>
            </div>
          </div>
        </div>

        {/* Category Score Cards */}
        <div className="scores-grid">
          {CATEGORIES.map(({ key, icon: Icon, color, label }) => {
            const detail = report[key as keyof ScorecardReport] as { score: number; critique: string };
            const col = scoreColor(detail.score);
            return (
              <div key={key} className="card card--no-hover score-card">
                <div className="score-card-header">
                  <div className="score-card-icon-area">
                    <div className="score-icon-box" style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
                      <Icon size={16} style={{ color }} />
                    </div>
                    <span className="score-card-title">{label}</span>
                  </div>
                  <span className="score-number" style={{ color: col }}>{detail.score}</span>
                </div>
                <div className="score-track">
                  <div className="score-fill" style={{ width: `${detail.score}%`, background: col }} />
                </div>
                <p className="score-critique">{detail.critique}</p>
              </div>
            );
          })}
        </div>

        {/* Blindspots + Mitigations */}
        <div className="details-grid">
          <div className="card card--no-hover detail-card detail-card--blindspots">
            <div className="detail-card-title">
              <AlertOctagon size={17} /> Key Blindspots
            </div>
            <ul className="detail-list">
              {report.keyBlindspots.map((item, i) => (
                <li key={i} className="detail-list-item">
                  <AlertTriangle size={14} className="detail-list-icon detail-list-icon--blindspot" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card card--no-hover detail-card detail-card--mitigations">
            <div className="detail-card-title">
              <ListChecks size={17} /> Actionable Mitigations
            </div>
            <ul className="detail-list">
              {report.actionableMitigations.map((item, i) => (
                <li key={i} className="detail-list-item">
                  <CheckCircle2 size={14} className="detail-list-icon detail-list-icon--mitigation" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
