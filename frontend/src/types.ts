export type PersonaRole =
  | 'SKEPTICAL_VC'
  | 'GRUMPY_TECH_LEAD'
  | 'UX_PURIST'
  | 'SECURITY_AUDITOR'
  | 'FIELD_EXPERT'
  | 'MARKET_ANALYST';

export type IdeaCategory =
  | 'SOCIAL_MEDIA'
  | 'FINTECH'
  | 'SAAS'
  | 'E_COMMERCE'
  | 'AI_ML'
  | 'GENERAL';

export interface IdeaPayload {
  title: string;
  description: string;
  targetAudience: string;
  techStack: string;
  selectedPersonas: PersonaRole[];
  category: IdeaCategory;
}

export interface ChatMessage {
  id: string;
  sender: string;
  role: PersonaRole | 'SYSTEM' | 'USER';
  text: string;
  timestamp: number;
}

export interface ScoreDetail {
  score: number;
  critique: string;
}

export interface ScorecardReport {
  crucibleScore: number;
  marketViability: ScoreDetail;
  technicalFeasibility: ScoreDetail;
  userExperience: ScoreDetail;
  securityRisk: ScoreDetail;
  keyBlindspots: string[];
  actionableMitigations: string[];
  summary: string;
}

export interface AgentDefinition {
  role: PersonaRole;
  name: string;
  avatar: string;
  color: string;
  roleDescription: string;
  focus: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  payload: IdeaPayload;
  report: ScorecardReport;
  transcript: ChatMessage[];
  agentDefs: Record<PersonaRole, AgentDefinition>;
}
