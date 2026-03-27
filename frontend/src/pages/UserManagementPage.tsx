import { useState, useMemo } from 'react';
import {
  Box, Paper, Typography, Chip, Button, TextField, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, Dialog, DialogTitle, DialogContent, DialogActions,
  FormControl, InputLabel, Select, MenuItem, InputAdornment,
  IconButton, Avatar,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import {
  useReactTable, getCoreRowModel, getFilteredRowModel,
  getPaginationRowModel, flexRender,
} from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import { mockUsers } from '../data/mockData';
import type { User, UserRole } from '../types';

const roleLabel: Record<UserRole, string> = { admin: '管理者', user: '一般ユーザー', viewer: '閲覧者' };
const roleColor: Record<UserRole, 'primary' | 'default' | 'secondary'> = {
  admin: 'primary', user: 'default', viewer: 'secondary',
};
const departments = ['総務部', '営業部', '開発部', '経理部', '人事部'];
const roles: UserRole[] = ['admin', 'user', 'viewer'];

interface UserForm {
  displayName: string;
  email: string;
  department: string;
  role: UserRole;
}

const defaultForm: UserForm = { displayName: '', email: '', department: '総務部', role: 'user' };

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [globalFilter, setGlobalFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [form, setForm] = useState<UserForm>(defaultForm);
  const [deleteConfirm, setDeleteConfirm] = useState<User | null>(null);

  const openAdd = () => {
    setEditUser(null);
    setForm(defaultForm);
    setDialogOpen(true);
  };

  const openEdit = (user: User) => {
    setEditUser(user);
    setForm({ displayName: user.displayName, email: user.email, department: user.department, role: user.role });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.displayName || !form.email) return;
    if (editUser) {
      setUsers(prev => prev.map(u => u.id === editUser.id ? { ...u, ...form, updatedAt: new Date().toISOString() } : u));
    } else {
      const newUser: User = {
        id: `u${Date.now()}`,
        ...form,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setUsers(prev => [...prev, newUser]);
    }
    setDialogOpen(false);
  };

  const handleDelete = () => {
    if (deleteConfirm) {
      setUsers(prev => prev.filter(u => u.id !== deleteConfirm.id));
      setDeleteConfirm(null);
    }
  };

  const columns = useMemo<ColumnDef<User>[]>(() => [
    {
      id: 'avatar',
      header: '',
      size: 50,
      cell: info => (
        <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 14 }}>
          {info.row.original.displayName[0]}
        </Avatar>
      ),
    },
    { accessorKey: 'displayName', header: '名前' },
    { accessorKey: 'email', header: 'メール' },
    { accessorKey: 'department', header: '部署', size: 100 },
    {
      accessorKey: 'role', header: 'ロール', size: 110,
      cell: info => {
        const r = info.getValue() as UserRole;
        return <Chip label={roleLabel[r]} color={roleColor[r]} size="small" />;
      },
    },
    {
      accessorKey: 'createdAt', header: '作成日', size: 100,
      cell: info => new Date(info.getValue() as string).toLocaleDateString('ja-JP'),
    },
    {
      id: 'actions', header: 'アクション', size: 120,
      cell: info => (
        <Stack direction="row" spacing={0.5}>
          <IconButton size="small" color="primary" onClick={e => { e.stopPropagation(); openEdit(info.row.original); }}>
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={e => { e.stopPropagation(); setDeleteConfirm(info.row.original); }}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ], []);

  const table = useReactTable({
    data: users,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5" fontWeight="bold">ユーザー管理</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>
          ユーザー追加
        </Button>
      </Box>

      <Paper sx={{ p: 2 }}>
        <Stack direction="row" spacing={2} mb={2}>
          <TextField
            size="small" placeholder="名前・メールで検索"
            value={globalFilter} onChange={e => setGlobalFilter(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
            sx={{ width: 260 }}
          />
          <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
            合計 {table.getFilteredRowModel().rows.length} 名
          </Typography>
        </Stack>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                {table.getHeaderGroups().map(hg =>
                  hg.headers.map(header => (
                    <TableCell key={header.id} sx={{ fontWeight: 'bold' }}>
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
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={table.getFilteredRowModel().rows.length}
          page={table.getState().pagination.pageIndex}
          onPageChange={(_, p) => table.setPageIndex(p)}
          rowsPerPage={table.getState().pagination.pageSize}
          onRowsPerPageChange={e => table.setPageSize(Number(e.target.value))}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage="表示件数:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}件`}
        />
      </Paper>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editUser ? 'ユーザー編集' : 'ユーザー追加'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="表示名" fullWidth required
              value={form.displayName} onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))}
            />
            <TextField
              label="メールアドレス" fullWidth required type="email"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            />
            <FormControl fullWidth>
              <InputLabel>部署</InputLabel>
              <Select value={form.department} label="部署" onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
                {departments.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>ロール</InputLabel>
              <Select value={form.role} label="ロール" onChange={e => setForm(f => ({ ...f, role: e.target.value as UserRole }))}>
                {roles.map(r => <MenuItem key={r} value={r}>{roleLabel[r]}</MenuItem>)}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>キャンセル</Button>
          <Button variant="contained" onClick={handleSave}>保存</Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirm dialog */}
      <Dialog open={Boolean(deleteConfirm)} onClose={() => setDeleteConfirm(null)}>
        <DialogTitle>ユーザー削除の確認</DialogTitle>
        <DialogContent>
          <Typography>
            「{deleteConfirm?.displayName}」を削除しますか？この操作は元に戻せません。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirm(null)}>キャンセル</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>削除する</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
