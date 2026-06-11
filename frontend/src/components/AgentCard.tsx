import type { CSSProperties } from 'react';
import { DynamicIcon } from './IconRegistry';

interface AgentCardProps {
  name: string;
  avatar: string;
  roleDescription: string;
  color: string;
  status: 'idle' | 'speaking' | 'done';
}

export default function AgentCard({ name, avatar, roleDescription, color, status }: AgentCardProps) {
  const isSpeaking = status === 'speaking';
  const isDone = status === 'done';

  return (
    <div
      className={`card agent-chip ${isSpeaking ? 'speaking' : ''}`}
      style={{ '--ag-color': color } as CSSProperties}
    >
      <div className="agent-chip-avatar">
        <DynamicIcon name={avatar} size={18} />
      </div>
      <div className="agent-chip-info">
        <div className="agent-chip-name">{name}</div>
        <div className="agent-chip-role">{roleDescription}</div>
        <div className="agent-chip-status">
          {isSpeaking ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color }}>
              <span className="typing-dots">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </span>
              Arguing...
            </span>
          ) : isDone ? (
            <span style={{ color: '#10b981' }}>✓ Spoken</span>
          ) : (
            <span>Listening</span>
          )}
        </div>
      </div>
    </div>
  );
}
