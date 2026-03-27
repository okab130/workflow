// User types
export type UserRole = 'admin' | 'user' | 'viewer';
export interface User {
  id: string;
  displayName: string;
  email: string;
  role: UserRole;
  department: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// Task types for Gantt
export type TaskType = 'task' | 'milestone' | 'project';
export interface TaskDoc {
  id: string;
  name: string;
  start: string;
  end: string;
  progress: number;
  type: TaskType;
  parentId?: string;
  assigneeId: string;
  projectId: string;
  dependencies: string[];
  createdAt: string;
  updatedAt: string;
}

// Approval flow types
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn';
export type AssigneeType = 'user' | 'role' | 'department';

export interface ApprovalStep {
  stepIndex: number;
  /** 割り当て種別: user=個人 / role=ロール / department=部署 */
  assigneeType: AssigneeType;
  /** 割り当て値: ユーザーUID / 'admin'|'user'|'viewer' / 部署名 */
  assigneeValue: string;
  /** ノードに表示するラベル */
  assigneeLabel: string;
  /** 実際に承認操作を行ったユーザーUID（承認・差戻し後に設定） */
  approverId?: string;
  /** 実際に承認操作を行ったユーザー名（承認・差戻し後に設定） */
  approverName?: string;
  status: 'pending' | 'approved' | 'rejected';
  comment?: string;
  actedAt?: string;
}
export interface ApprovalRequest {
  id: string;
  title: string;
  description: string;
  type: string;
  status: ApprovalStatus;
  requesterId: string;
  requesterName: string;
  currentStepIndex: number;
  steps: ApprovalStep[];
  relatedDocRef?: string;
  createdAt: string;
  updatedAt: string;
}

// Folder / File types
export interface FolderNode {
  id: string;
  name: string;
  parentId?: string;
  path: string;
  ownerUid: string;
  children?: FolderNode[];
  isFolder: true;
}
export interface FileMetadata {
  id: string;
  name: string;
  storagePath: string;
  folderId: string;
  mimeType: string;
  size: number;
  uploaderUid: string;
  createdAt: string;
}

// Notification
export interface Notification {
  id: string;
  message: string;
  isRead: boolean;
  type: 'approval' | 'task' | 'system';
  createdAt: string;
}

// KPI / Dashboard
export interface KpiData {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  completionRate: number;
  overdueTasks: number;
}

// Item list
export interface ItemRecord {
  id: string;
  name: string;
  category: string;
  assigneeName: string;
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
}
