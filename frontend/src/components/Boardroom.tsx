import { useState, useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import type { IdeaPayload, ChatMessage, PersonaRole, ScorecardReport, AgentDefinition } from '../types';
import AgentCard from './AgentCard';
import { Terminal, AlertTriangle } from 'lucide-react';
import { DynamicIcon } from './IconRegistry';

interface BoardroomProps {
  payload: IdeaPayload;
  agentDefs: Record<PersonaRole, AgentDefinition>;
  onFinished: (report: ScorecardReport, transcript: ChatMessage[]) => void;
  onReset: () => void;
}

// Inline markdown renderer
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

export default function Boardroom({ payload, agentDefs, onFinished, onReset }: BoardroomProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeSpeaker, setActiveSpeaker] = useState<PersonaRole | null>(null);
  const [agentStatuses, setAgentStatuses] = useState<Record<PersonaRole, 'idle' | 'speaking' | 'done'>>(() => {
    const s = {} as Record<PersonaRole, 'idle' | 'speaking' | 'done'>;
    Object.keys(agentDefs).forEach(k => { s[k as PersonaRole] = 'idle'; });
    return s;
  });
  const [statusText, setStatusText] = useState('Initializing boardroom debate...');
  const [streamingText, setStreamingText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  const chatRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const messagesRef = useRef<ChatMessage[]>([]);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    startDebate();
  }, []);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, streamingText]);

  const startDebate = async () => {
    try {
      setErrorMsg(null);
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/api/debate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error(`Server error ${response.status}`);
      if (!response.body) throw new Error('No readable stream from backend.');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() || '';

        for (const block of blocks) {
          if (!block.trim()) continue;
          let event = '', dataStr = '';
          for (const line of block.split('\n')) {
            if (line.startsWith('event: ')) event = line.substring(7).trim();
            else if (line.startsWith('data: ')) dataStr = line.substring(6).trim();
          }
          if (event && dataStr) {
            try { handleStreamEvent(event, JSON.parse(dataStr)); }
            catch (e) { console.error('SSE parse error', e); }
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Connection failed.';
      setErrorMsg(msg);
    }
  };

  const handleStreamEvent = (event: string, data: Record<string, unknown>) => {
    switch (event) {
      case 'info':
        setStatusText(data.message as string);
        if ((data.message as string).includes('Round')) {
          setAgentStatuses(() => {
            const s = {} as Record<PersonaRole, 'idle' | 'speaking' | 'done'>;
            Object.keys(agentDefs).forEach(k => { s[k as PersonaRole] = 'idle'; });
            return s;
          });
        }
        break;
      case 'agent-start':
        setActiveSpeaker(data.role as PersonaRole);
        setStreamingText('');
        setAgentStatuses(p => ({ ...p, [data.role as PersonaRole]: 'speaking' }));
        setStatusText(`${agentDefs[data.role as PersonaRole]?.name || data.role} is formulating a response...`);
        break;
      case 'agent-chunk':
        setStreamingText(p => p + (data.text as string));
        break;
      case 'agent-done':
        setActiveSpeaker(null);
        setStreamingText('');
        setAgentStatuses(p => ({ ...p, [data.role as PersonaRole]: 'done' }));
        {
          const msg = data.message as ChatMessage;
          setMessages(p => {
            const next = [...p, msg];
            messagesRef.current = next;
            return next;
          });
        }
        break;
      case 'report-start': setStatusText('Synthesizing final verdict and Crucible Score...'); break;
      case 'report-done':
        setIsDone(true);
        setStatusText('Debate concluded. Generating scorecard...');
        setTimeout(() => onFinished(data.scorecard as ScorecardReport, messagesRef.current), 1200);
        break;
      case 'error': setErrorMsg(data.message as string); break;
    }
  };

  return (
    <div className="boardroom-shell">
      {/* Agent Status Strips */}
      <div className="agents-strip">
        {payload.selectedPersonas.map(role => {
          const def = agentDefs[role];
          if (!def) return null;
          return (
            <AgentCard
              key={role}
              name={def.name}
              avatar={def.avatar}
              roleDescription={def.roleDescription}
              color={def.color}
              status={agentStatuses[role]}
            />
          );
        })}
      </div>

      {/* Debate Chat Panel */}
      <div className="card card--no-hover chat-panel">
        {/* Top bar */}
        <div className="chat-topbar">
          <div className="chat-topbar-left">
            <Terminal size={14} style={{ color: 'var(--accent-light)' }} />
            <div>
              <div className="chat-topbar-title">Live Debate</div>
              <div className="chat-topbar-subtitle">{payload.title}</div>
            </div>
          </div>
          <div className={`live-dot ${isDone ? 'done' : ''}`} title={isDone ? 'Concluded' : 'Live'} />
        </div>

        {/* Error */}
        {errorMsg && (
          <div className="chat-error-bar">
            <AlertTriangle size={15} />
            <span>{errorMsg}</span>
            <button onClick={onReset}>Try Again</button>
          </div>
        )}

        {/* Messages */}
        <div className="chat-messages" ref={chatRef}>
          {messages.map(msg => {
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

          {/* Live streaming bubble */}
          {activeSpeaker && streamingText && agentDefs[activeSpeaker] && (
            <div className="msg-row">
              <div
                className="msg-avatar"
                style={{ borderColor: agentDefs[activeSpeaker].color, '--ag-color': agentDefs[activeSpeaker].color } as CSSProperties}
              >
                <DynamicIcon name={agentDefs[activeSpeaker].avatar} size={16} />
              </div>
              <div className="msg-body">
                <div className="msg-header">
                  <span className="msg-sender">{agentDefs[activeSpeaker].name}</span>
                  <span className="msg-role-tag" style={{ color: agentDefs[activeSpeaker].color }}>
                    {agentDefs[activeSpeaker].roleDescription}
                  </span>
                </div>
                <div className="msg-bubble" style={{ borderColor: `${agentDefs[activeSpeaker].color}18` }}>
                  {renderMarkdown(streamingText)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Status bar */}
        <div className="chat-statusbar">
          {!isDone && !errorMsg && (
            <span className="typing-dots" style={{ color: 'var(--accent-light)' }}>
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </span>
          )}
          <span className="chat-statusbar-text">{statusText}</span>
        </div>
      </div>
    </div>
  );
}
