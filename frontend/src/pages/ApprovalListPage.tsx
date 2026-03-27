import React, { useState, useMemo } from 'react';
import {
  Box, Paper, Typography, Chip, Button, TextField, Tab, Tabs,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, Dialog, DialogTitle, DialogContent, DialogActions,
  FormControl, InputLabel, Select, MenuItem, Stack, InputAdornment,
  IconButton, Tooltip, Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
  DeleteOutline as DeleteIcon,
  Person, AdminPanelSettings, Business,
} from '@mui/icons-material';
import {
  useReactTable, getCoreRowModel, getFilteredRowModel,
  getPaginationRowModel, flexRender,
} from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import { mockApprovals, mockUsers } from '../data/mockData';
import type { ApprovalRequest, ApprovalStatus, AssigneeType, ApprovalStep } from '../types';
import { useAuthStore } from '../store/authStore';

const statusLabel: Record<ApprovalStatus, string> = {
  pending: '承認待ち', approved: '承認済み', rejected: '差戻し', withdrawn: '取り下げ',
};
const statusColor: Record<ApprovalStatus, 'warning' | 'success' | 'error' | 'default'> = {
  pending: 'warning', approved: 'success', rejected: 'error', withdrawn: 'default',
};

const typeOptions = ['予算申請', '経費精算', '採用計画', '購買申請', '休暇申請', '教育研修', '勤務形態変更', '規程改定', '外注・契約', '施設利用', '残業申請', '慶弔申請'];

const roleOptions = [
  { value: 'admin', label: '管理者' },
  { value: 'user', label: '一般ユーザー' },
  { value: 'viewer', label: '閲覧者' },
];

const departmentOptions = [...new Set(mockUsers.map(u => u.department))];

const assigneeTypeConfig: Record<AssigneeType, { icon: React.ReactElement; label: string; color: string }> = {
  user:       { icon: <Person sx={{ fontSize: 14 }} />,              label: '個人',   color: '#1565c0' },
  role:       { icon: <AdminPanelSettings sx={{ fontSize: 14 }} />,  label: 'ロール', color: '#6a1b9a' },
  department: { icon: <Business sx={{ fontSize: 14 }} />,            label: '部署',   color: '#e65100' },
};

interface StepForm {
  assigneeType: AssigneeType;
  assigneeValue: string;
}

function defaultStep(): StepForm {
  return { assigneeType: 'user', assigneeValue: mockUsers[0]?.id ?? '' };
}

export default function ApprovalListPage() {
  const { currentUser } = useAuthStore();
  const [approvals, setApprovals] = useState<ApprovalRequest[]>(mockApprovals);
  const [tabValue, setTabValue] = useState(0);
  const [globalFilter, setGlobalFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailRequest, setDetailRequest] = useState<ApprovalRequest | null>(null);
  const [form, setForm] = useState({ title: '', type: '予算申請', description: '' });
  const [steps, setSteps] = useState<StepForm[]>([defaultStep()]);

  const tabStatuses: (ApprovalStatus | 'all')[] = ['all', 'pending', 'approved', 'rejected'];

  const filteredData = useMemo(() => {
    let data = approvals;
    if (tabValue > 0) data = data.filter(a => a.status === tabStatuses[tabValue]);
    if (globalFilter) data = data.filter(a =>
      a.title.includes(globalFilter) || a.requesterName.includes(globalFilter)
    );
    return data;
  }, [approvals, tabValue, globalFilter]);

  const columns = useMemo<ColumnDef<ApprovalRequest>[]>(() => [
    { accessorKey: 'id', header: '申請番号', size: 90 },
    { accessorKey: 'title', header: 'タイトル' },
    { accessorKey: 'type', header: '申請種別', size: 100 },
    { accessorKey: 'requesterName', header: '申請者', size: 110 },
    {
      accessorKey: 'createdAt', header: '申請日', size: 100,
      cell: info => new Date(info.getValue() as string).toLocaleDateString('ja-JP'),
    },
    {
      accessorKey: 'status', header: 'ステータス', size: 110,
      cell: info => {
        const s = info.getValue() as ApprovalStatus;
        return <Chip label={statusLabel[s]} color={statusColor[s]} size="small" />;
      },
    },
    {
      id: 'actions', header: 'アクション', size: 90,
      cell: info => (
        <Button
          size="small" startIcon={<ViewIcon />}
          onClick={() => setDetailRequest(info.row.original)}
        >
          詳細
        </Button>
      ),
    },
  ], []);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  const addStep = () => setSteps(s => [...s, defaultStep()]);
  const removeStep = (i: number) => setSteps(s => s.filter((_, idx) => idx !== i));
  const updateStep = (i: number, patch: Partial<StepForm>) =>
    setSteps(s => s.map((st, idx) => idx === i ? { ...st, ...patch } : st));

  const resolveLabel = (st: StepForm): string => {
    if (st.assigneeType === 'user') {
      return mockUsers.find(u => u.id === st.assigneeValue)?.displayName ?? st.assigneeValue;
    }
    if (st.assigneeType === 'role') {
      return roleOptions.find(r => r.value === st.assigneeValue)?.label ?? st.assigneeValue;
    }
    return st.assigneeValue; // department
  };

  const handleSubmitApproval = () => {
    if (!form.title || steps.length === 0) return;
    const builtSteps: ApprovalStep[] = steps.map((st, i) => ({
      stepIndex: i,
      assigneeType: st.assigneeType,
      assigneeValue: st.assigneeValue,
      assigneeLabel: resolveLabel(st),
      status: 'pending',
    }));
    const newRequest: ApprovalRequest = {
      id: `a${Date.now()}`,
      title: form.title, description: form.description, type: form.type,
      status: 'pending',
      requesterId: currentUser?.id || 'u1',
      requesterName: currentUser?.displayName || '山田 太郎',
      currentStepIndex: 0, steps: builtSteps,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    setApprovals(prev => [newRequest, ...prev]);
    setDialogOpen(false);
    setForm({ title: '', type: '予算申請', description: '' });
    setSteps([defaultStep()]);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5" fontWeight="bold">申請一覧</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
          新規申請
        </Button>
      </Box>

      <Paper sx={{ p: 2 }}>
        <Stack direction="row" spacing={2} mb={2} alignItems="center">
          <TextField
            size="small" placeholder="タイトル・申請者で検索"
            value={globalFilter} onChange={e => setGlobalFilter(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
            sx={{ width: 280 }}
          />
        </Stack>

        <Tabs value={tabValue} onChange={(_, v) => { setTabValue(v); table.setPageIndex(0); }} sx={{ mb: 2 }}>
          <Tab label="全て" />
          <Tab label="承認待ち" />
          <Tab label="承認済み" />
          <Tab label="差戻し" />
        </Tabs>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                {table.getHeaderGroups().map(hg =>
                  hg.headers.map(header => (
                    <TableCell key={header.id} sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </TableCell>
                  ))
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {table.getRowModel().rows.map(row => (
                <TableRow key={row.id} hover>
                  {row.getVisibleCells().map(cell => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
              {table.getRowModel().rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center">データがありません</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filteredData.length}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, p) => table.setPageIndex(p)}
          rowsPerPage={table.getState().pagination.pageSize}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage="表示件数:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}件`}
        />
      </Paper>

      {/* Detail Dialog */}
      <Dialog open={Boolean(detailRequest)} onClose={() => setDetailRequest(null)} maxWidth="sm" fullWidth>
        <DialogTitle>申請詳細</DialogTitle>
        <DialogContent>
          {detailRequest && (
            <Stack spacing={2} mt={1}>
              <Box>
                <Typography variant="caption" color="text.secondary">申請番号</Typography>
                <Typography>{detailRequest.id}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">タイトル</Typography>
                <Typography fontWeight="bold">{detailRequest.title}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">申請種別</Typography>
                <Typography>{detailRequest.type}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">内容</Typography>
                <Typography>{detailRequest.description}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">申請者</Typography>
                <Typography>{detailRequest.requesterName}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">ステータス</Typography>
                <Chip
                  label={statusLabel[detailRequest.status]}
                  color={statusColor[detailRequest.status]}
                  size="small"
                />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">承認ステップ</Typography>
                {detailRequest.steps.map(s => {
                  const cfg = assigneeTypeConfig[s.assigneeType ?? 'user'];
                  return (
                    <Box key={s.stepIndex} sx={{ mt: 1, p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="body2">ステップ{s.stepIndex + 1}:</Typography>
                        <Chip
                          icon={cfg.icon}
                          label={cfg.label}
                          size="small"
                          sx={{ bgcolor: cfg.color, color: 'white', '& .MuiChip-icon': { color: 'white' } }}
                        />
                        <Typography variant="body2">{s.assigneeLabel}</Typography>
                        <Chip
                          label={s.status === 'approved' ? '承認' : s.status === 'rejected' ? '差戻し' : '待機中'}
                          size="small"
                          color={s.status === 'approved' ? 'success' : s.status === 'rejected' ? 'error' : 'warning'}
                        />
                      </Stack>
                      {s.comment && <Typography variant="caption" color="text.secondary">{s.comment}</Typography>}
                    </Box>
                  );
                })}
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailRequest(null)}>閉じる</Button>
        </DialogActions>
      </Dialog>

      {/* New approval dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>新規申請</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="タイトル" fullWidth required
              value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            />
            <FormControl fullWidth>
              <InputLabel>申請種別</InputLabel>
              <Select value={form.type} label="申請種別" onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {typeOptions.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField
              label="内容・理由" fullWidth multiline rows={3}
              value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />

            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle2" fontWeight="bold">承認ステップ</Typography>
              <Button size="small" startIcon={<AddIcon />} onClick={addStep}>ステップ追加</Button>
            </Box>

            {steps.map((st, i) => (
              <Paper key={i} variant="outlined" sx={{ p: 1.5 }}>
                <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                  <Typography variant="body2" fontWeight="bold" sx={{ minWidth: 72 }}>
                    ステップ {i + 1}
                  </Typography>
                  {steps.length > 1 && (
                    <Tooltip title="ステップを削除">
                      <IconButton size="small" onClick={() => removeStep(i)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                  <FormControl size="small" sx={{ minWidth: 110 }}>
                    <InputLabel>割り当て種別</InputLabel>
                    <Select
                      value={st.assigneeType}
                      label="割り当て種別"
                      onChange={e => {
                        const t = e.target.value as AssigneeType;
                        const defaultVal =
                          t === 'user' ? (mockUsers[0]?.id ?? '') :
                          t === 'role' ? 'admin' :
                          departmentOptions[0] ?? '';
                        updateStep(i, { assigneeType: t, assigneeValue: defaultVal });
                      }}
                    >
                      <MenuItem value="user"><Stack direction="row" spacing={0.5} alignItems="center"><Person sx={{ fontSize: 16 }} /><span>個人</span></Stack></MenuItem>
                      <MenuItem value="role"><Stack direction="row" spacing={0.5} alignItems="center"><AdminPanelSettings sx={{ fontSize: 16 }} /><span>ロール</span></Stack></MenuItem>
                      <MenuItem value="department"><Stack direction="row" spacing={0.5} alignItems="center"><Business sx={{ fontSize: 16 }} /><span>部署</span></Stack></MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl size="small" fullWidth>
                    <InputLabel>
                      {st.assigneeType === 'user' ? '承認者' :
                       st.assigneeType === 'role' ? 'ロール' : '部署'}
                    </InputLabel>
                    <Select
                      value={st.assigneeValue}
                      label={st.assigneeType === 'user' ? '承認者' : st.assigneeType === 'role' ? 'ロール' : '部署'}
                      onChange={e => updateStep(i, { assigneeValue: e.target.value })}
                    >
                      {st.assigneeType === 'user' && mockUsers.map(u => (
                        <MenuItem key={u.id} value={u.id}>{u.displayName} ({u.department})</MenuItem>
                      ))}
                      {st.assigneeType === 'role' && roleOptions.map(r => (
                        <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>
                      ))}
                      {st.assigneeType === 'department' && departmentOptions.map(d => (
                        <MenuItem key={d} value={d}>{d}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Stack>
              </Paper>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setDialogOpen(false); setSteps([defaultStep()]); }}>キャンセル</Button>
          <Button variant="contained" onClick={handleSubmitApproval} disabled={!form.title}>申請する</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
