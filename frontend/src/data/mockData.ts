import type { User, TaskDoc, ApprovalRequest, FolderNode, FileMetadata, Notification, KpiData, ItemRecord } from '../types';

export const mockUsers: User[] = [
  { id: 'u1', displayName: '山田 太郎', email: 'yamada@example.com', role: 'admin', department: '総務部', createdAt: '2024-01-10T09:00:00Z', updatedAt: '2024-06-01T09:00:00Z' },
  { id: 'u2', displayName: '鈴木 花子', email: 'suzuki@example.com', role: 'admin', department: '人事部', createdAt: '2024-01-15T09:00:00Z', updatedAt: '2024-06-01T09:00:00Z' },
  { id: 'u3', displayName: '田中 次郎', email: 'tanaka@example.com', role: 'user', department: '営業部', createdAt: '2024-02-01T09:00:00Z', updatedAt: '2024-06-01T09:00:00Z' },
  { id: 'u4', displayName: '佐藤 三郎', email: 'sato@example.com', role: 'user', department: '開発部', createdAt: '2024-02-10T09:00:00Z', updatedAt: '2024-06-01T09:00:00Z' },
  { id: 'u5', displayName: '高橋 美咲', email: 'takahashi@example.com', role: 'user', department: '経理部', createdAt: '2024-02-15T09:00:00Z', updatedAt: '2024-06-01T09:00:00Z' },
  { id: 'u6', displayName: '伊藤 健一', email: 'ito@example.com', role: 'user', department: '開発部', createdAt: '2024-03-01T09:00:00Z', updatedAt: '2024-06-01T09:00:00Z' },
  { id: 'u7', displayName: '渡辺 由美', email: 'watanabe@example.com', role: 'user', department: '営業部', createdAt: '2024-03-10T09:00:00Z', updatedAt: '2024-06-01T09:00:00Z' },
  { id: 'u8', displayName: '小林 浩二', email: 'kobayashi@example.com', role: 'viewer', department: '総務部', createdAt: '2024-03-15T09:00:00Z', updatedAt: '2024-06-01T09:00:00Z' },
  { id: 'u9', displayName: '加藤 さくら', email: 'kato@example.com', role: 'user', department: '人事部', createdAt: '2024-04-01T09:00:00Z', updatedAt: '2024-06-01T09:00:00Z' },
  { id: 'u10', displayName: '松本 隆', email: 'matsumoto@example.com', role: 'user', department: '経理部', createdAt: '2024-04-10T09:00:00Z', updatedAt: '2024-06-01T09:00:00Z' },
];

export const mockTasks: TaskDoc[] = [
  // Project 1: 新システム開発
  { id: 't1', name: '新システム開発', start: '2025-01-01', end: '2025-06-30', progress: 60, type: 'project', assigneeId: 'u4', projectId: 'p1', dependencies: [], createdAt: '2024-12-01T09:00:00Z', updatedAt: '2025-01-15T09:00:00Z' },
  { id: 't2', name: '要件定義', start: '2025-01-01', end: '2025-01-31', progress: 100, type: 'task', parentId: 't1', assigneeId: 'u4', projectId: 'p1', dependencies: [], createdAt: '2024-12-01T09:00:00Z', updatedAt: '2025-02-01T09:00:00Z' },
  { id: 't3', name: '基本設計', start: '2025-02-01', end: '2025-02-28', progress: 100, type: 'task', parentId: 't1', assigneeId: 'u6', projectId: 'p1', dependencies: ['t2'], createdAt: '2024-12-01T09:00:00Z', updatedAt: '2025-03-01T09:00:00Z' },
  { id: 't4', name: '詳細設計', start: '2025-03-01', end: '2025-03-31', progress: 80, type: 'task', parentId: 't1', assigneeId: 'u4', projectId: 'p1', dependencies: ['t3'], createdAt: '2024-12-01T09:00:00Z', updatedAt: '2025-04-01T09:00:00Z' },
  { id: 't5', name: 'フロントエンド実装', start: '2025-04-01', end: '2025-05-31', progress: 40, type: 'task', parentId: 't1', assigneeId: 'u6', projectId: 'p1', dependencies: ['t4'], createdAt: '2024-12-01T09:00:00Z', updatedAt: '2025-04-15T09:00:00Z' },
  { id: 't6', name: 'バックエンド実装', start: '2025-04-01', end: '2025-05-31', progress: 50, type: 'task', parentId: 't1', assigneeId: 'u4', projectId: 'p1', dependencies: ['t4'], createdAt: '2024-12-01T09:00:00Z', updatedAt: '2025-04-15T09:00:00Z' },
  { id: 't7', name: 'リリースマイルストーン', start: '2025-06-30', end: '2025-06-30', progress: 0, type: 'milestone', parentId: 't1', assigneeId: 'u1', projectId: 'p1', dependencies: ['t5', 't6'], createdAt: '2024-12-01T09:00:00Z', updatedAt: '2024-12-01T09:00:00Z' },
  // Project 2: 営業システム改修
  { id: 't8', name: '営業システム改修', start: '2025-02-01', end: '2025-05-31', progress: 70, type: 'project', assigneeId: 'u3', projectId: 'p2', dependencies: [], createdAt: '2025-01-01T09:00:00Z', updatedAt: '2025-02-01T09:00:00Z' },
  { id: 't9', name: '現状調査', start: '2025-02-01', end: '2025-02-15', progress: 100, type: 'task', parentId: 't8', assigneeId: 'u3', projectId: 'p2', dependencies: [], createdAt: '2025-01-01T09:00:00Z', updatedAt: '2025-02-16T09:00:00Z' },
  { id: 't10', name: '改修設計', start: '2025-02-16', end: '2025-03-15', progress: 100, type: 'task', parentId: 't8', assigneeId: 'u7', projectId: 'p2', dependencies: ['t9'], createdAt: '2025-01-01T09:00:00Z', updatedAt: '2025-03-16T09:00:00Z' },
  { id: 't11', name: '実装・テスト', start: '2025-03-16', end: '2025-05-15', progress: 60, type: 'task', parentId: 't8', assigneeId: 'u3', projectId: 'p2', dependencies: ['t10'], createdAt: '2025-01-01T09:00:00Z', updatedAt: '2025-04-01T09:00:00Z' },
  // Project 3: 人事システム刷新
  { id: 't12', name: '人事システム刷新', start: '2025-03-01', end: '2025-08-31', progress: 20, type: 'project', assigneeId: 'u2', projectId: 'p3', dependencies: [], createdAt: '2025-02-01T09:00:00Z', updatedAt: '2025-03-01T09:00:00Z' },
  { id: 't13', name: 'ヒアリング', start: '2025-03-01', end: '2025-03-31', progress: 100, type: 'task', parentId: 't12', assigneeId: 'u9', projectId: 'p3', dependencies: [], createdAt: '2025-02-01T09:00:00Z', updatedAt: '2025-04-01T09:00:00Z' },
  { id: 't14', name: '設計', start: '2025-04-01', end: '2025-05-31', progress: 30, type: 'task', parentId: 't12', assigneeId: 'u2', projectId: 'p3', dependencies: ['t13'], createdAt: '2025-02-01T09:00:00Z', updatedAt: '2025-04-15T09:00:00Z' },
  { id: 't15', name: '開発・検証', start: '2025-06-01', end: '2025-08-31', progress: 0, type: 'task', parentId: 't12', assigneeId: 'u6', projectId: 'p3', dependencies: ['t14'], createdAt: '2025-02-01T09:00:00Z', updatedAt: '2025-02-01T09:00:00Z' },
];

export const mockApprovals: ApprovalRequest[] = [
  {
    id: 'a1', title: '2025年度予算申請', description: '2025年度の部門予算の承認をお願いします。', type: '予算申請',
    status: 'pending', requesterId: 'u3', requesterName: '田中 次郎', currentStepIndex: 1,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u7', assigneeLabel: '渡辺 由美', approverId: 'u7', approverName: '渡辺 由美', status: 'approved', comment: '確認しました。', actedAt: '2025-03-01T10:00:00Z' },
      { stepIndex: 1, assigneeType: 'user', assigneeValue: 'u1', assigneeLabel: '山田 太郎', status: 'pending' },
    ],
    createdAt: '2025-02-28T09:00:00Z', updatedAt: '2025-03-01T10:00:00Z',
  },
  {
    id: 'a2', title: '出張費精算申請', description: '大阪出張に係る費用の精算申請です。', type: '経費精算',
    status: 'approved', requesterId: 'u5', requesterName: '高橋 美咲', currentStepIndex: 1,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u10', assigneeLabel: '松本 隆', approverId: 'u10', approverName: '松本 隆', status: 'approved', comment: '問題ありません。', actedAt: '2025-02-15T10:00:00Z' },
      { stepIndex: 1, assigneeType: 'user', assigneeValue: 'u1', assigneeLabel: '山田 太郎', approverId: 'u1', approverName: '山田 太郎', status: 'approved', comment: '承認します。', actedAt: '2025-02-16T10:00:00Z' },
    ],
    createdAt: '2025-02-13T09:00:00Z', updatedAt: '2025-02-16T10:00:00Z',
  },
  {
    id: 'a3', title: '新規採用計画承認', description: '開発部の新規採用3名の計画承認をお願いします。', type: '採用計画',
    status: 'rejected', requesterId: 'u2', requesterName: '鈴木 花子', currentStepIndex: 1,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u9', assigneeLabel: '加藤 さくら', approverId: 'u9', approverName: '加藤 さくら', status: 'approved', actedAt: '2025-01-20T10:00:00Z' },
      { stepIndex: 1, assigneeType: 'user', assigneeValue: 'u1', assigneeLabel: '山田 太郎', approverId: 'u1', approverName: '山田 太郎', status: 'rejected', comment: '予算上の理由から現時点では承認できません。', actedAt: '2025-01-22T10:00:00Z' },
    ],
    createdAt: '2025-01-18T09:00:00Z', updatedAt: '2025-01-22T10:00:00Z',
  },
  {
    id: 'a4', title: '設備購入申請', description: '開発部用PCの購入申請です（5台）。', type: '購買申請',
    status: 'pending', requesterId: 'u4', requesterName: '佐藤 三郎', currentStepIndex: 0,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u1', assigneeLabel: '山田 太郎', status: 'pending' },
      { stepIndex: 1, assigneeType: 'user', assigneeValue: 'u5', assigneeLabel: '高橋 美咲', status: 'pending' },
    ],
    createdAt: '2025-03-05T09:00:00Z', updatedAt: '2025-03-05T09:00:00Z',
  },
  {
    id: 'a5', title: '有給休暇申請', description: '3月20日〜3月22日の有給休暇申請です。', type: '休暇申請',
    status: 'approved', requesterId: 'u6', requesterName: '伊藤 健一', currentStepIndex: 0,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u4', assigneeLabel: '佐藤 三郎', approverId: 'u4', approverName: '佐藤 三郎', status: 'approved', comment: '承認しました。', actedAt: '2025-03-10T10:00:00Z' },
    ],
    createdAt: '2025-03-08T09:00:00Z', updatedAt: '2025-03-10T10:00:00Z',
  },
  {
    id: 'a6', title: '研修費用申請', description: 'AWS認定試験の受験費用申請です。', type: '教育研修',
    status: 'pending', requesterId: 'u4', requesterName: '佐藤 三郎', currentStepIndex: 0,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u1', assigneeLabel: '山田 太郎', status: 'pending' },
    ],
    createdAt: '2025-03-12T09:00:00Z', updatedAt: '2025-03-12T09:00:00Z',
  },
  {
    id: 'a7', title: 'リモートワーク申請', description: '4月からのフルリモート勤務申請です。', type: '勤務形態変更',
    status: 'withdrawn', requesterId: 'u7', requesterName: '渡辺 由美', currentStepIndex: 0,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u1', assigneeLabel: '山田 太郎', status: 'pending' },
    ],
    createdAt: '2025-02-20T09:00:00Z', updatedAt: '2025-02-25T09:00:00Z',
  },
  {
    id: 'a8', title: '社内規程改定申請', description: '就業規則の一部改定の承認申請です。', type: '規程改定',
    status: 'pending', requesterId: 'u1', requesterName: '山田 太郎', currentStepIndex: 0,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u2', assigneeLabel: '鈴木 花子', status: 'pending' },
      { stepIndex: 1, assigneeType: 'user', assigneeValue: 'u5', assigneeLabel: '高橋 美咲', status: 'pending' },
    ],
    createdAt: '2025-03-15T09:00:00Z', updatedAt: '2025-03-15T09:00:00Z',
  },
  {
    id: 'a9', title: '外注契約申請', description: 'UI/UXデザイン外注契約の申請です。', type: '外注・契約',
    status: 'approved', requesterId: 'u4', requesterName: '佐藤 三郎', currentStepIndex: 1,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u6', assigneeLabel: '伊藤 健一', approverId: 'u6', approverName: '伊藤 健一', status: 'approved', actedAt: '2025-03-02T10:00:00Z' },
      { stepIndex: 1, assigneeType: 'user', assigneeValue: 'u1', assigneeLabel: '山田 太郎', approverId: 'u1', approverName: '山田 太郎', status: 'approved', actedAt: '2025-03-03T10:00:00Z' },
    ],
    createdAt: '2025-02-28T09:00:00Z', updatedAt: '2025-03-03T10:00:00Z',
  },
  {
    id: 'a10', title: '会議室使用申請', description: '第3会議室の長期予約申請です。', type: '施設利用',
    status: 'approved', requesterId: 'u9', requesterName: '加藤 さくら', currentStepIndex: 0,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u1', assigneeLabel: '山田 太郎', approverId: 'u1', approverName: '山田 太郎', status: 'approved', comment: '承認します。', actedAt: '2025-03-11T10:00:00Z' },
    ],
    createdAt: '2025-03-10T09:00:00Z', updatedAt: '2025-03-11T10:00:00Z',
  },
  {
    id: 'a11', title: '残業申請（3月)', description: '3月末のシステム切替のための残業申請。', type: '残業申請',
    status: 'pending', requesterId: 'u6', requesterName: '伊藤 健一', currentStepIndex: 0,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u4', assigneeLabel: '佐藤 三郎', status: 'pending' },
    ],
    createdAt: '2025-03-14T09:00:00Z', updatedAt: '2025-03-14T09:00:00Z',
  },
  {
    id: 'a12', title: '慶弔見舞金申請', description: '社員慶弔規程に基づく見舞金の申請です。', type: '慶弔申請',
    status: 'approved', requesterId: 'u8', requesterName: '小林 浩二', currentStepIndex: 0,
    steps: [
      { stepIndex: 0, assigneeType: 'user', assigneeValue: 'u1', assigneeLabel: '山田 太郎', approverId: 'u1', approverName: '山田 太郎', status: 'approved', actedAt: '2025-03-05T10:00:00Z' },
    ],
    createdAt: '2025-03-04T09:00:00Z', updatedAt: '2025-03-05T10:00:00Z',
  },
  {
    id: 'a13', title: 'システム導入稟議', description: '新CRMシステム導入の稟議申請です。管理者ロールによる承認が必要です。', type: '購買申請',
    status: 'pending', requesterId: 'u3', requesterName: '田中 次郎', currentStepIndex: 0,
    steps: [
      { stepIndex: 0, assigneeType: 'department', assigneeValue: '経理部', assigneeLabel: '経理部（全員）', status: 'pending' },
      { stepIndex: 1, assigneeType: 'role', assigneeValue: 'admin', assigneeLabel: '管理者ロール', status: 'pending' },
    ],
    createdAt: '2025-03-20T09:00:00Z', updatedAt: '2025-03-20T09:00:00Z',
  },
  {
    id: 'a14', title: '部署横断プロジェクト申請', description: '営業部・開発部合同の新規プロジェクト立ち上げ申請。', type: '採用計画',
    status: 'pending', requesterId: 'u4', requesterName: '佐藤 三郎', currentStepIndex: 0,
    steps: [
      { stepIndex: 0, assigneeType: 'department', assigneeValue: '営業部', assigneeLabel: '営業部（全員）', status: 'pending' },
      { stepIndex: 1, assigneeType: 'department', assigneeValue: '人事部', assigneeLabel: '人事部（全員）', status: 'pending' },
      { stepIndex: 2, assigneeType: 'role', assigneeValue: 'admin', assigneeLabel: '管理者ロール', status: 'pending' },
    ],
    createdAt: '2025-03-22T09:00:00Z', updatedAt: '2025-03-22T09:00:00Z',
  },
];

export const mockFolders: FolderNode[] = [
  {
    id: 'f1', name: '全社共有', parentId: undefined, path: '全社共有', ownerUid: 'u1', isFolder: true,
    children: [
      {
        id: 'f2', name: '規程・マニュアル', parentId: 'f1', path: '全社共有\\規程・マニュアル', ownerUid: 'u1', isFolder: true,
        children: [
          { id: 'f5', name: '就業規則', parentId: 'f2', path: '全社共有\\規程・マニュアル\\就業規則', ownerUid: 'u1', isFolder: true, children: [] },
          { id: 'f6', name: '業務マニュアル', parentId: 'f2', path: '全社共有\\規程・マニュアル\\業務マニュアル', ownerUid: 'u1', isFolder: true, children: [] },
        ],
      },
      {
        id: 'f3', name: '営業資料', parentId: 'f1', path: '全社共有\\営業資料', ownerUid: 'u3', isFolder: true,
        children: [
          { id: 'f7', name: '2025年度', parentId: 'f3', path: '全社共有\\営業資料\\2025年度', ownerUid: 'u3', isFolder: true, children: [] },
          { id: 'f8', name: '2024年度', parentId: 'f3', path: '全社共有\\営業資料\\2024年度', ownerUid: 'u3', isFolder: true, children: [] },
        ],
      },
      {
        id: 'f4', name: '開発資料', parentId: 'f1', path: '全社共有\\開発資料', ownerUid: 'u4', isFolder: true,
        children: [
          { id: 'f9', name: '設計書', parentId: 'f4', path: '全社共有\\開発資料\\設計書', ownerUid: 'u4', isFolder: true, children: [] },
          { id: 'f10', name: 'テスト仕様書', parentId: 'f4', path: '全社共有\\開発資料\\テスト仕様書', ownerUid: 'u4', isFolder: true, children: [] },
        ],
      },
    ],
  },
];

export const mockFiles: FileMetadata[] = [
  { id: 'file1', name: '就業規則_2025年版.pdf', storagePath: 'files\\就業規則_2025年版.pdf', folderId: 'f5', mimeType: 'application/pdf', size: 524288, uploaderUid: 'u1', createdAt: '2025-01-10T09:00:00Z' },
  { id: 'file2', name: '給与規程.pdf', storagePath: 'files\\給与規程.pdf', folderId: 'f5', mimeType: 'application/pdf', size: 262144, uploaderUid: 'u1', createdAt: '2025-01-10T09:00:00Z' },
  { id: 'file3', name: '業務フロー図.xlsx', storagePath: 'files\\業務フロー図.xlsx', folderId: 'f6', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 131072, uploaderUid: 'u2', createdAt: '2025-01-15T09:00:00Z' },
  { id: 'file4', name: '業務マニュアルv3.docx', storagePath: 'files\\業務マニュアルv3.docx', folderId: 'f6', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 204800, uploaderUid: 'u2', createdAt: '2025-02-01T09:00:00Z' },
  { id: 'file5', name: '2025年度_営業計画.pptx', storagePath: 'files\\2025年度_営業計画.pptx', folderId: 'f7', mimeType: 'application/vnd.ms-powerpoint', size: 1048576, uploaderUid: 'u3', createdAt: '2025-01-20T09:00:00Z' },
  { id: 'file6', name: '第1四半期_売上実績.xlsx', storagePath: 'files\\第1四半期_売上実績.xlsx', folderId: 'f7', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 327680, uploaderUid: 'u7', createdAt: '2025-04-05T09:00:00Z' },
  { id: 'file7', name: '顧客リスト2024.xlsx', storagePath: 'files\\顧客リスト2024.xlsx', folderId: 'f8', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 655360, uploaderUid: 'u3', createdAt: '2024-12-01T09:00:00Z' },
  { id: 'file8', name: '年間営業報告2024.pdf', storagePath: 'files\\年間営業報告2024.pdf', folderId: 'f8', mimeType: 'application/pdf', size: 2097152, uploaderUid: 'u7', createdAt: '2025-01-05T09:00:00Z' },
  { id: 'file9', name: 'システム基本設計書.pdf', storagePath: 'files\\システム基本設計書.pdf', folderId: 'f9', mimeType: 'application/pdf', size: 786432, uploaderUid: 'u4', createdAt: '2025-02-10T09:00:00Z' },
  { id: 'file10', name: 'DB設計書.xlsx', storagePath: 'files\\DB設計書.xlsx', folderId: 'f9', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 458752, uploaderUid: 'u6', createdAt: '2025-02-15T09:00:00Z' },
  { id: 'file11', name: 'API仕様書.docx', storagePath: 'files\\API仕様書.docx', folderId: 'f9', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 360448, uploaderUid: 'u6', createdAt: '2025-02-20T09:00:00Z' },
  { id: 'file12', name: 'テスト仕様書_UT.xlsx', storagePath: 'files\\テスト仕様書_UT.xlsx', folderId: 'f10', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 229376, uploaderUid: 'u4', createdAt: '2025-03-01T09:00:00Z' },
  { id: 'file13', name: 'テスト仕様書_IT.xlsx', storagePath: 'files\\テスト仕様書_IT.xlsx', folderId: 'f10', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 196608, uploaderUid: 'u6', createdAt: '2025-03-05T09:00:00Z' },
  { id: 'file14', name: 'バグ管理表.xlsx', storagePath: 'files\\バグ管理表.xlsx', folderId: 'f10', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', size: 163840, uploaderUid: 'u6', createdAt: '2025-04-01T09:00:00Z' },
  { id: 'file15', name: '開発環境構築手順.pdf', storagePath: 'files\\開発環境構築手順.pdf', folderId: 'f6', mimeType: 'application/pdf', size: 307200, uploaderUid: 'u4', createdAt: '2025-01-25T09:00:00Z' },
  { id: 'file16', name: 'プロジェクト管理規程.docx', storagePath: 'files\\プロジェクト管理規程.docx', folderId: 'f2', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 180224, uploaderUid: 'u1', createdAt: '2025-01-12T09:00:00Z' },
  { id: 'file17', name: 'セキュリティポリシー.pdf', storagePath: 'files\\セキュリティポリシー.pdf', folderId: 'f2', mimeType: 'application/pdf', size: 409600, uploaderUid: 'u1', createdAt: '2025-01-08T09:00:00Z' },
  { id: 'file18', name: '会社概要2025.pptx', storagePath: 'files\\会社概要2025.pptx', folderId: 'f1', mimeType: 'application/vnd.ms-powerpoint', size: 2621440, uploaderUid: 'u1', createdAt: '2025-01-05T09:00:00Z' },
  { id: 'file19', name: '組織図2025.pdf', storagePath: 'files\\組織図2025.pdf', folderId: 'f1', mimeType: 'application/pdf', size: 102400, uploaderUid: 'u2', createdAt: '2025-01-10T09:00:00Z' },
  { id: 'file20', name: '第1回全社会議議事録.docx', storagePath: 'files\\第1回全社会議議事録.docx', folderId: 'f1', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 122880, uploaderUid: 'u2', createdAt: '2025-02-05T09:00:00Z' },
];

export const mockNotifications: Notification[] = [
  { id: 'n1', message: '「2025年度予算申請」の承認依頼が届いています。', isRead: false, type: 'approval', createdAt: '2025-03-01T10:00:00Z' },
  { id: 'n2', message: '「設備購入申請」の承認依頼が届いています。', isRead: false, type: 'approval', createdAt: '2025-03-05T09:00:00Z' },
  { id: 'n3', message: '「研修費用申請」の承認依頼が届いています。', isRead: false, type: 'approval', createdAt: '2025-03-12T09:00:00Z' },
  { id: 'n4', message: 'タスク「フロントエンド実装」の期限が近づいています。', isRead: false, type: 'task', createdAt: '2025-05-25T09:00:00Z' },
  { id: 'n5', message: '「出張費精算申請」が承認されました。', isRead: true, type: 'approval', createdAt: '2025-02-16T10:00:00Z' },
  { id: 'n6', message: '「有給休暇申請」が承認されました。', isRead: true, type: 'approval', createdAt: '2025-03-10T10:00:00Z' },
  { id: 'n7', message: 'システムメンテナンスのお知らせ: 3/31 22:00〜翌2:00', isRead: false, type: 'system', createdAt: '2025-03-20T09:00:00Z' },
  { id: 'n8', message: '「外注契約申請」が承認されました。', isRead: true, type: 'approval', createdAt: '2025-03-03T10:00:00Z' },
  { id: 'n9', message: 'タスク「詳細設計」の進捗が80%に達しました。', isRead: true, type: 'task', createdAt: '2025-03-25T09:00:00Z' },
  { id: 'n10', message: '「新規採用計画承認」が差し戻されました。', isRead: true, type: 'approval', createdAt: '2025-01-22T10:00:00Z' },
  { id: 'n11', message: 'パスワードの有効期限が30日後に切れます。', isRead: false, type: 'system', createdAt: '2025-03-01T09:00:00Z' },
  { id: 'n12', message: 'タスク「現状調査」が完了しました。', isRead: true, type: 'task', createdAt: '2025-02-16T09:00:00Z' },
  { id: 'n13', message: '「社内規程改定申請」の承認依頼が届いています。', isRead: false, type: 'approval', createdAt: '2025-03-15T09:00:00Z' },
  { id: 'n14', message: 'バックアップが完了しました。', isRead: true, type: 'system', createdAt: '2025-03-14T03:00:00Z' },
  { id: 'n15', message: '「残業申請（3月)」の承認依頼が届いています。', isRead: false, type: 'approval', createdAt: '2025-03-14T09:00:00Z' },
];

export const mockMonthlyData = [
  { month: '1月', 申請件数: 18, 承認件数: 14, 差戻件数: 2 },
  { month: '2月', 申請件数: 22, 承認件数: 18, 差戻件数: 3 },
  { month: '3月', 申請件数: 30, 承認件数: 20, 差戻件数: 4 },
  { month: '4月', 申請件数: 25, 承認件数: 22, 差戻件数: 1 },
  { month: '5月', 申請件数: 28, 承認件数: 24, 差戻件数: 2 },
  { month: '6月', 申請件数: 32, 承認件数: 27, 差戻件数: 3 },
  { month: '7月', 申請件数: 20, 承認件数: 17, 差戻件数: 1 },
  { month: '8月', 申請件数: 15, 承認件数: 13, 差戻件数: 1 },
  { month: '9月', 申請件数: 27, 承認件数: 22, 差戻件数: 3 },
  { month: '10月', 申請件数: 35, 承認件数: 28, 差戻件数: 4 },
  { month: '11月', 申請件数: 29, 承認件数: 25, 差戻件数: 2 },
  { month: '12月', 申請件数: 38, 承認件数: 30, 差戻件数: 5 },
];

export const mockWeeklyData = [
  { week: '第1週', 完了率: 65 },
  { week: '第2週', 完了率: 70 },
  { week: '第3週', 完了率: 68 },
  { week: '第4週', 完了率: 75 },
  { week: '第5週', 完了率: 80 },
  { week: '第6週', 完了率: 77 },
  { week: '第7週', 完了率: 83 },
  { week: '第8週', 完了率: 88 },
];

export const mockPieData = [
  { name: '承認待ち', value: 5, color: '#1976d2' },
  { name: '承認済み', value: 6, color: '#4caf50' },
  { name: '差戻し', value: 1, color: '#f44336' },
  { name: '取り下げ', value: 1, color: '#9e9e9e' },
];

export const mockKpi: KpiData = {
  totalRequests: 12,
  pendingRequests: 5,
  approvedRequests: 6,
  completionRate: 75.5,
  overdueTasks: 2,
};

export const mockItems: ItemRecord[] = [
  { id: 'i1', name: '営業管理システム', category: 'システム', assigneeName: '田中 次郎', status: 'active', createdAt: '2024-01-15T09:00:00Z' },
  { id: 'i2', name: '経費精算ツール', category: 'ツール', assigneeName: '高橋 美咲', status: 'active', createdAt: '2024-02-01T09:00:00Z' },
  { id: 'i3', name: '勤怠管理システム', category: 'システム', assigneeName: '鈴木 花子', status: 'inactive', createdAt: '2024-01-20T09:00:00Z' },
  { id: 'i4', name: 'プロジェクト管理ツール', category: 'ツール', assigneeName: '佐藤 三郎', status: 'active', createdAt: '2024-03-01T09:00:00Z' },
  { id: 'i5', name: '文書管理システム', category: 'システム', assigneeName: '山田 太郎', status: 'active', createdAt: '2024-01-10T09:00:00Z' },
  { id: 'i6', name: 'ワークフローエンジン', category: 'システム', assigneeName: '伊藤 健一', status: 'pending', createdAt: '2024-04-01T09:00:00Z' },
  { id: 'i7', name: 'メール配信ツール', category: 'ツール', assigneeName: '渡辺 由美', status: 'active', createdAt: '2024-02-15T09:00:00Z' },
  { id: 'i8', name: '在庫管理システム', category: 'システム', assigneeName: '小林 浩二', status: 'inactive', createdAt: '2024-03-10T09:00:00Z' },
  { id: 'i9', name: 'CRMシステム', category: 'システム', assigneeName: '田中 次郎', status: 'active', createdAt: '2024-01-25T09:00:00Z' },
  { id: 'i10', name: 'BIダッシュボード', category: 'ツール', assigneeName: '山田 太郎', status: 'active', createdAt: '2024-02-20T09:00:00Z' },
  { id: 'i11', name: '採用管理システム', category: 'システム', assigneeName: '加藤 さくら', status: 'pending', createdAt: '2024-05-01T09:00:00Z' },
  { id: 'i12', name: '会計システム', category: 'システム', assigneeName: '松本 隆', status: 'active', createdAt: '2024-01-05T09:00:00Z' },
  { id: 'i13', name: 'チャットツール', category: 'ツール', assigneeName: '伊藤 健一', status: 'active', createdAt: '2024-03-15T09:00:00Z' },
  { id: 'i14', name: '電子署名システム', category: 'システム', assigneeName: '高橋 美咲', status: 'pending', createdAt: '2024-06-01T09:00:00Z' },
  { id: 'i15', name: 'リモートアクセスVPN', category: 'インフラ', assigneeName: '佐藤 三郎', status: 'active', createdAt: '2024-01-30T09:00:00Z' },
  { id: 'i16', name: 'バックアップシステム', category: 'インフラ', assigneeName: '伊藤 健一', status: 'active', createdAt: '2024-02-10T09:00:00Z' },
  { id: 'i17', name: 'セキュリティ監視ツール', category: 'セキュリティ', assigneeName: '山田 太郎', status: 'active', createdAt: '2024-01-15T09:00:00Z' },
  { id: 'i18', name: 'ヘルプデスクシステム', category: 'システム', assigneeName: '小林 浩二', status: 'inactive', createdAt: '2024-04-15T09:00:00Z' },
  { id: 'i19', name: 'コードレビューツール', category: 'ツール', assigneeName: '佐藤 三郎', status: 'active', createdAt: '2024-03-20T09:00:00Z' },
  { id: 'i20', name: 'CI/CDパイプライン', category: 'インフラ', assigneeName: '伊藤 健一', status: 'active', createdAt: '2024-02-25T09:00:00Z' },
];
