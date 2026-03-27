import { useMemo } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Paper, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
} from '@mui/material';
import {
  Assignment as AssignmentIcon,
  HourglassEmpty as PendingIcon,
  CheckCircle as CheckIcon,
  TrendingUp as TrendingIcon,
} from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer,
} from 'recharts';
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import { mockKpi, mockMonthlyData, mockWeeklyData, mockPieData, mockApprovals } from '../data/mockData';
import type { ApprovalRequest } from '../types';

const statusLabel: Record<string, string> = {
  pending: '承認待ち', approved: '承認済み', rejected: '差戻し', withdrawn: '取り下げ',
};
const statusColor: Record<string, 'warning' | 'success' | 'error' | 'default'> = {
  pending: 'warning', approved: 'success', rejected: 'error', withdrawn: 'default',
};

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
}

function KpiCard({ title, value, icon, color, subtitle }: KpiCardProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="body2" color="text.secondary">{title}</Typography>
            <Typography variant="h4" fontWeight="bold" color={color}>{value}</Typography>
            {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
          </Box>
          <Box sx={{ color, opacity: 0.8, fontSize: 40, display: 'flex', alignItems: 'center' }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const recentApprovals = useMemo(() => mockApprovals.slice(0, 5), []);

  const columns = useMemo<ColumnDef<ApprovalRequest>[]>(() => [
    { accessorKey: 'id', header: '申請番号', cell: info => info.getValue() as string },
    { accessorKey: 'title', header: 'タイトル' },
    { accessorKey: 'requesterName', header: '申請者' },
    {
      accessorKey: 'createdAt', header: '申請日',
      cell: info => new Date(info.getValue() as string).toLocaleDateString('ja-JP'),
    },
    {
      accessorKey: 'status', header: 'ステータス',
      cell: info => {
        const s = info.getValue() as string;
        return <Chip label={statusLabel[s]} color={statusColor[s]} size="small" />;
      },
    },
  ], []);

  const table = useReactTable({
    data: recentApprovals,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={3}>ダッシュボード</Typography>

      {/* KPI Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="総申請件数"
            value={mockKpi.totalRequests}
            icon={<AssignmentIcon fontSize="large" />}
            color="primary.main"
            subtitle="今月"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="承認待ち"
            value={mockKpi.pendingRequests}
            icon={<PendingIcon fontSize="large" />}
            color="warning.main"
            subtitle="要対応"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="承認済み"
            value={mockKpi.approvedRequests}
            icon={<CheckIcon fontSize="large" />}
            color="success.main"
            subtitle="今月"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            title="完了率"
            value={`${mockKpi.completionRate}%`}
            icon={<TrendingIcon fontSize="large" />}
            color="info.main"
            subtitle={`期限超過: ${mockKpi.overdueTasks}件`}
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} mb={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>月別処理件数</Typography>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={mockMonthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="申請件数" fill="#1976d2" />
                <Bar dataKey="承認件数" fill="#4caf50" />
                <Bar dataKey="差戻件数" fill="#f44336" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>ステータス内訳</Typography>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={mockPieData}
                  cx="50%" cy="50%"
                  innerRadius={60} outerRadius={90}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {mockPieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3} mb={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>週別完了率推移</Typography>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={mockWeeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis domain={[50, 100]} unit="%" />
                <Tooltip formatter={(v) => `${v}%`} />
                <Line type="monotone" dataKey="完了率" stroke="#1976d2" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Recent approvals */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>最近の申請</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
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
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
