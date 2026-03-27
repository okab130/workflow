import { useState, useMemo } from 'react';
import {
  Box, Paper, Typography, Chip, Button, TextField, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, Dialog, DialogTitle, DialogContent, DialogActions,
  InputAdornment, Select, MenuItem, FormControl, InputLabel,
} from '@mui/material';
import {
  Search as SearchIcon,
  Download as DownloadIcon,
  Sort as SortIcon,
  ArrowUpward as AscIcon,
  ArrowDownward as DescIcon,
} from '@mui/icons-material';
import {
  useReactTable, getCoreRowModel, getSortedRowModel,
  getFilteredRowModel, getPaginationRowModel, flexRender,
} from '@tanstack/react-table';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import { mockItems } from '../data/mockData';
import type { ItemRecord } from '../types';

const statusLabel: Record<ItemRecord['status'], string> = {
  active: '稼働中', inactive: '停止中', pending: '準備中',
};
const statusColor: Record<ItemRecord['status'], 'success' | 'error' | 'warning'> = {
  active: 'success', inactive: 'error', pending: 'warning',
};

const categoryOptions = ['全て', 'システム', 'ツール', 'インフラ', 'セキュリティ'];

export default function ItemListPage() {
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [categoryFilter, setCategoryFilter] = useState('全て');
  const [selectedItem, setSelectedItem] = useState<ItemRecord | null>(null);

  const filteredData = useMemo(() => {
    let data = mockItems;
    if (categoryFilter !== '全て') data = data.filter(d => d.category === categoryFilter);
    return data;
  }, [categoryFilter]);

  const columns = useMemo<ColumnDef<ItemRecord>[]>(() => [
    {
      accessorKey: 'id', header: 'ID', size: 80,
      cell: info => <Typography variant="body2" color="primary" sx={{ fontFamily: 'monospace' }}>{info.getValue() as string}</Typography>,
    },
    { accessorKey: 'name', header: '名前' },
    {
      accessorKey: 'category', header: 'カテゴリ', size: 100,
      cell: info => <Chip label={info.getValue() as string} size="small" variant="outlined" />,
    },
    { accessorKey: 'assigneeName', header: '担当者', size: 110 },
    {
      accessorKey: 'status', header: '状態', size: 90,
      cell: info => {
        const s = info.getValue() as ItemRecord['status'];
        return <Chip label={statusLabel[s]} color={statusColor[s]} size="small" />;
      },
    },
    {
      accessorKey: 'createdAt', header: '作成日', size: 100,
      cell: info => new Date(info.getValue() as string).toLocaleDateString('ja-JP'),
    },
    {
      id: 'actions', header: 'アクション', size: 90,
      cell: info => (
        <Button size="small" onClick={() => setSelectedItem(info.row.original)}>
          詳細
        </Button>
      ),
    },
  ], []);

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { globalFilter, sorting },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  const handleExportCsv = () => {
    const headers = ['ID', '名前', 'カテゴリ', '担当者', '状態', '作成日'];
    const rows = filteredData.map(d => [
      d.id, d.name, d.category, d.assigneeName, statusLabel[d.status],
      new Date(d.createdAt).toLocaleDateString('ja-JP'),
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'items.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5" fontWeight="bold">データ一覧</Typography>
        <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleExportCsv}>
          CSVエクスポート
        </Button>
      </Box>

      <Paper sx={{ p: 2 }}>
        <Stack direction="row" spacing={2} mb={2} alignItems="center" flexWrap="wrap">
          <TextField
            size="small" placeholder="名前・担当者で検索"
            value={globalFilter} onChange={e => setGlobalFilter(e.target.value)}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
            sx={{ width: 260 }}
          />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>カテゴリ</InputLabel>
            <Select value={categoryFilter} label="カテゴリ" onChange={e => setCategoryFilter(e.target.value)}>
              {categoryOptions.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </Select>
          </FormControl>
          <Typography variant="body2" color="text.secondary">
            {table.getFilteredRowModel().rows.length} 件
          </Typography>
        </Stack>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                {table.getHeaderGroups().map(hg =>
                  hg.headers.map(header => (
                    <TableCell
                      key={header.id}
                      sx={{ fontWeight: 'bold', cursor: header.column.getCanSort() ? 'pointer' : 'default', whiteSpace: 'nowrap' }}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && (
                          header.column.getIsSorted() === 'asc' ? <AscIcon fontSize="small" /> :
                          header.column.getIsSorted() === 'desc' ? <DescIcon fontSize="small" /> :
                          <SortIcon fontSize="small" sx={{ opacity: 0.3 }} />
                        )}
                      </Box>
                    </TableCell>
                  ))
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {table.getRowModel().rows.map(row => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => setSelectedItem(row.original)}
                >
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
          onRowsPerPageChange={e => { table.setPageSize(Number(e.target.value)); table.setPageIndex(0); }}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage="表示件数:"
          labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}件`}
        />
      </Paper>

      {/* Detail Dialog */}
      <Dialog open={Boolean(selectedItem)} onClose={() => setSelectedItem(null)} maxWidth="sm" fullWidth>
        <DialogTitle>詳細情報</DialogTitle>
        <DialogContent>
          {selectedItem && (
            <Stack spacing={2} mt={1}>
              {([
                ['ID', selectedItem.id],
                ['名前', selectedItem.name],
                ['カテゴリ', selectedItem.category],
                ['担当者', selectedItem.assigneeName],
                ['状態', statusLabel[selectedItem.status]],
                ['作成日', new Date(selectedItem.createdAt).toLocaleDateString('ja-JP')],
              ] as [string, string][]).map(([label, value]) => (
                <Box key={label}>
                  <Typography variant="caption" color="text.secondary">{label}</Typography>
                  <Typography>{value}</Typography>
                </Box>
              ))}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedItem(null)}>閉じる</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
