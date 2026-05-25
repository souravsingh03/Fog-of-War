export type UserRole = 'TEACHER' | 'STUDENT';

export interface AuthUser {
  userId: number;
  name: string;
  role: UserRole;
  token: string;
  username: string;
}

export interface MapNode {
  id: number;
  label: string;
  subLabel: string;
  parentId: number | null;
  posX: number;
  posY: number;
  displayOrder: number;
}

export interface KnowledgeMap {
  id: number;
  title: string;
  subject: string;
  grade: string;
  description: string;
  active: boolean;
  teacherName: string;
  createdAt: string;
  nodes: MapNode[];
  submissionCount: number;
}

export interface NodeAnalysis {
  nodeId: number;
  label: string;
  subLabel: string;
  parentId: number | null;
  posX: number;
  posY: number;
  greenCount: number;
  amberCount: number;
  fogCount: number;
  greenPct: number;
  amberPct: number;
  fogPct: number;
  dominantColor: string;
  fillColor: string;
}

export interface AlertItem {
  type: string;
  badge: string;
  concept: string;
  stats: string;
  recommendation: string;
  action: string;
  meta?: string;
}

export interface AnalysisResponse {
  mapId: number;
  mapTitle: string;
  subject: string;
  grade: string;
  totalSubmissions: number;
  nodeAnalyses: NodeAnalysis[];
  alerts: AlertItem[];
  summary: {
    criticalGaps: number;
    shakyNodes: number;
    readyNodes: number;
    totalNodes: number;
    avgConfidencePct: number;
  };
}

export type ConfidenceLevel = 'GREEN' | 'AMBER' | 'FOG';

export interface Rating {
  nodeId: number;
  confidence: ConfidenceLevel;
}
