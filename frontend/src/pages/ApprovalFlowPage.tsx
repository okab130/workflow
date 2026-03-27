import React, { useState, useCallback, useMemo } from 'react';
import { ReactFlow, Background, Controls, MiniMap, Handle, Position } from '@xyflow/react';
import type { Node, Edge, NodeProps } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Box, Paper, Typography, Select, MenuItem, FormControl,
  InputLabel, Button, TextField, Stack, Chip,
  Card, CardContent, Tooltip,
} from '@mui/material';
import {
  CheckCircle, Cancel, HourglassEmpty,
  Person, AdminPanelSettings, Business,
} from '@mui/icons-material';
import { mockApprovals } from '../data/mockData';
import { useAuthStore } from '../store/authStore';
import type { ApprovalRequest, ApprovalStep, AssigneeType } from '../types';

// --- 割り当て種別ごとの表示設定 ---
const assigneeConfig: Record<AssigneeType, { icon: React.ReactNode; color: string; label: string }> = {
  user:       { icon: <Person sx={{ fontSize: 14 }} />,              color: '#1565c0', label: '個人' },
  role:       { icon: <AdminPanelSettings sx={{ fontSize: 14 }} />,  color: '#6a1b9a', label: 'ロール' },
  department: { icon: <Business sx={{ fontSize: 14 }} />,            color: '#e65100', label: '部署' },
};

interface ApprovalNodeData {
  step: ApprovalStep;
  isCurrent: boolean;
  [key: string]: unknown;
}

function ApprovalStepNode({ data }: NodeProps) {
  const d = data as ApprovalNodeData;
  const { step, isCurrent } = d;

  const statusColor =
    step.status === 'approved' ? '#4caf50' :
    step.status === 'rejected' ? '#f44336' : '#1976d2';
  const StatusIcon =
    step.status === 'approved' ? CheckCircle :
    step.status === 'rejected' ? Cancel : HourglassEmpty;

  const ac = assigneeConfig[step.assigneeType];

  return (
    <Box
      sx={{
        background: 'white',
        border: `2px solid ${statusColor}`,
        borderRadius: 2,
        p: 1.5,
        minWidth: 175,
        boxShadow: isCurrent ? `0 0 14px ${statusColor}80` : 1,
      }}
    >
      <Handle type="target" position={Position.Left} />

      {/* ステップ番号 + ステータスアイコン */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
        <StatusIcon sx={{ color: statusColor, fontSize: 20 }} />
        <Typography variant="body2" fontWeight="bold">
          ステップ {step.stepIndex + 1}
        </Typography>
      </Box>

      {/* 割り当て種別バッジ */}
      <Tooltip title={`割り当て種別: ${ac.label}`}>
        <Chip
          icon={<Box sx={{ display: 'flex', color: ac.color }}>{ac.icon}</Box>}
          label={`${ac.label}: ${step.assigneeLabel}`}
          size="small"
          sx={{
            mb: 0.5,
            bgcolor: `${ac.color}18`,
            color: ac.color,
            border: `1px solid ${ac.color}40`,
            fontSize: 10,
            maxWidth: 155,
            '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
          }}
        />
      </Tooltip>

      {/* 実際の承認者（承認済み・差戻し時に表示） */}
      {step.approverName && step.status !== 'pending' && (
        <Typography variant="caption" display="block" color="text.secondary">
          対応者: {step.approverName}
        </Typography>
      )}

      {/* ステータスチップ */}
      <Chip
        label={step.status === 'approved' ? '承認済' : step.status === 'rejected' ? '差戻し' : '承認待ち'}
        size="small"
        sx={{ bgcolor: statusColor, color: 'white', fontSize: 10, mt: 0.5 }}
      />

      {step.comment && (
        <Typography variant="caption" display="block" mt={0.5} color="text.secondary" sx={{ maxWidth: 155 }}>
          💬 {step.comment}
        </Typography>
      )}

      <Handle type="source" position={Position.Right} />
    </Box>
  );
}

const nodeTypes = { approvalStep: ApprovalStepNode };

function buildFlow(request: ApprovalRequest): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [
    {
      id: 'start',
      type: 'input',
      position: { x: 0, y: 80 },
      data: { label: `申請者: ${request.requesterName}` },
      style: { background: '#e3f2fd', border: '2px solid #1976d2', borderRadius: 8, padding: 8 },
    },
    ...request.steps.map((step, i) => ({
      id: `step-${i}`,
      type: 'approvalStep',
      position: { x: 220 + i * 230, y: 30 },
      data: { step, isCurrent: i === request.currentStepIndex } as ApprovalNodeData,
    })),
    {
      id: 'end',
      type: 'output',
      position: { x: 220 + request.steps.length * 230, y: 80 },
      data: {
        label: request.status === 'approved' ? '✓ 承認完了'
             : request.status === 'rejected'  ? '✗ 差戻し'
             : '完了待ち',
      },
      style: {
        background: request.status === 'approved' ? '#e8f5e9'
                  : request.status === 'rejected'  ? '#ffebee' : '#f5f5f5',
        border: `2px solid ${
          request.status === 'approved' ? '#4caf50'
        : request.status === 'rejected' ? '#f44336' : '#9e9e9e'}`,
        borderRadius: 8, padding: 8,
      },
    },
  ];

  const edges: Edge[] = [
    { id: 'e-start-0', source: 'start', target: 'step-0', animated: true },
    ...request.steps.slice(0, -1).map((_, i) => ({
      id: `e-${i}-${i + 1}`, source: `step-${i}`, target: `step-${i + 1}`, animated: true,
    })),
    {
      id: 'e-last-end',
      source: `step-${request.steps.length - 1}`,
      target: 'end',
      animated: request.status === 'pending',
    },
  ];

  return { nodes, edges };
}

/** ログインユーザーが現在のステップを承認できるか判定 */
function canUserAct(step: ApprovalStep | undefined, currentUser: { id: string; role: string; department: string } | null): boolean {
  if (!step || !currentUser) return false;
  switch (step.assigneeType) {
    case 'user':       return currentUser.id === step.assigneeValue;
    case 'role':       return currentUser.role === step.assigneeValue;
    case 'department': return currentUser.department === step.assigneeValue;
    default:           return false;
  }
}

export default function ApprovalFlowPage() {
  const [selectedId, setSelectedId] = useState(mockApprovals[0].id);
  const [comment, setComment] = useState('');
  const [approvals, setApprovals] = useState(mockApprovals);
  const { currentUser } = useAuthStore();

  const selectedRequest = useMemo(
    () => approvals.find(a => a.id === selectedId) || approvals[0],
    [approvals, selectedId]
  );

  const { nodes, edges } = useMemo(() => buildFlow(selectedRequest), [selectedRequest]);

  const currentStep = selectedRequest.steps[selectedRequest.currentStepIndex];
  const canAct = selectedRequest.status === 'pending' && canUserAct(currentStep, currentUser);

  const handleAction = useCallback((action: 'approved' | 'rejected') => {
    setApprovals(prev => prev.map(a => {
      if (a.id !== selectedId) return a;
      const steps = a.steps.map((s, i) =>
        i === a.currentStepIndex
          ? {
              ...s,
              status: action as 'approved' | 'rejected',
              comment,
              actedAt: new Date().toISOString(),
              approverId: currentUser?.id,
              approverName: currentUser?.displayName,
            }
          : s
      );
      const nextStepIndex = a.currentStepIndex + 1;
      const isDone = action === 'rejected' || nextStepIndex >= a.steps.length;
      return {
        ...a,
        steps,
        currentStepIndex: isDone ? a.currentStepIndex : nextStepIndex,
        status: isDone ? (action === 'rejected' ? 'rejected' : 'approved') : 'pending',
        updatedAt: new Date().toISOString(),
      };
    }));
    setComment('');
  }, [selectedId, comment, currentUser]);

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={2}>承認フロー</Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} mb={2} alignItems="flex-start">
        <FormControl sx={{ minWidth: 340 }}>
          <InputLabel>申請を選択</InputLabel>
          <Select value={selectedId} label="申請を選択" onChange={e => setSelectedId(e.target.value)}>
            {approvals.map(a => (
              <MenuItem key={a.id} value={a.id}>
                [{a.id}] {a.title}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* 割り当て種別の凡例 */}
        <Stack direction="row" spacing={1} alignItems="center" pt={1}>
          {(Object.entries(assigneeConfig) as [AssigneeType, typeof assigneeConfig[AssigneeType]][]).map(([type, cfg]) => (
            <Chip
              key={type}
              icon={<Box sx={{ display: 'flex', color: cfg.color }}>{cfg.icon}</Box>}
              label={cfg.label}
              size="small"
              sx={{ bgcolor: `${cfg.color}12`, color: cfg.color, border: `1px solid ${cfg.color}40`, fontSize: 11 }}
            />
          ))}
        </Stack>
      </Stack>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" fontWeight="bold">{selectedRequest.title}</Typography>
          <Typography variant="body2" color="text.secondary" mb={1}>{selectedRequest.description}</Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Chip label={selectedRequest.type} size="small" />
            <Chip label={`申請者: ${selectedRequest.requesterName}`} size="small" variant="outlined" />
            <Chip
              label={
                selectedRequest.status === 'pending'   ? '承認待ち' :
                selectedRequest.status === 'approved'  ? '承認済み' :
                selectedRequest.status === 'rejected'  ? '差戻し'   : '取り下げ'
              }
              size="small"
              color={
                selectedRequest.status === 'approved'  ? 'success' :
                selectedRequest.status === 'rejected'  ? 'error'   :
                selectedRequest.status === 'pending'   ? 'warning' : 'default'
              }
            />
            <Chip
              label={`${selectedRequest.steps.length} ステップ`}
              size="small" variant="outlined"
            />
          </Stack>
        </CardContent>
      </Card>

      {/* ReactFlow diagram */}
      <Paper sx={{ height: 300, mb: 2 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
        >
          <Background />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </Paper>

      {/* Approval action panel */}
      {canAct ? (
        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle1" fontWeight="bold" mb={0.5}>承認アクション</Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            {currentStep?.assigneeType === 'role'
              ? `あなたは「${currentStep.assigneeLabel}」として承認権限があります。`
              : currentStep?.assigneeType === 'department'
              ? `あなたは「${currentStep.assigneeLabel}」として承認権限があります。`
              : 'あなたは現在の承認者です。'}
            コメントを入力して承認または差戻しを行ってください。
          </Typography>
          <TextField
            fullWidth multiline rows={3} label="コメント（任意）"
            value={comment} onChange={e => setComment(e.target.value)} sx={{ mb: 2 }}
          />
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained" color="success" startIcon={<CheckCircle />}
              onClick={() => handleAction('approved')}
            >
              承認する
            </Button>
            <Button
              variant="contained" color="error" startIcon={<Cancel />}
              onClick={() => handleAction('rejected')}
            >
              差戻し
            </Button>
          </Stack>
        </Paper>
      ) : selectedRequest.status !== 'pending' ? (
        <Paper sx={{ p: 2 }}>
          <Typography color="text.secondary">この申請は既に処理済みです。</Typography>
        </Paper>
      ) : (
        <Paper sx={{ p: 2 }}>
          <Typography color="text.secondary">
            現在の承認対象: <strong>{currentStep?.assigneeLabel}</strong>（{assigneeConfig[currentStep?.assigneeType ?? 'user'].label}）が承認待ちです。
          </Typography>
        </Paper>
      )}
    </Box>
  );
}
