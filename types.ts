
export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed',
  BLOCKED = 'blocked'
}

export interface Node {
  id: string;
  x: number;
  y: number;
  label: string;
  description: string;
  status: TaskStatus;
}

export interface Edge {
  id: string;
  sourceId: string;
  targetId: string;
}

export interface Workflow {
  nodes: Node[];
  edges: Edge[];
}
