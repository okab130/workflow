import { useState } from 'react';
import {
  Box, Paper, Typography, Grid, Button,
  FormControl, InputLabel, Select, MenuItem, Stack, Divider,
  TextField, Chip,
} from '@mui/material';
import {
  PictureAsPdf as PdfIcon,
  TableChart as ExcelIcon,
} from '@mui/icons-material';
import { Document, Page, Text, View, StyleSheet, PDFDownloadLink } from '@react-pdf/renderer';
import { mockApprovals, mockTasks, mockUsers } from '../data/mockData';

const pdfStyles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica' },
  title: { fontSize: 20, marginBottom: 20, textAlign: 'center' },
  subtitle: { fontSize: 14, marginBottom: 10, color: '#444' },
  table: { marginTop: 10 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#1976d2', color: 'white', padding: 6 },
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#eee', padding: 6 },
  cell: { flex: 1, fontSize: 9 },
  headerCell: { flex: 1, fontSize: 9, color: 'white', fontFamily: 'Helvetica-Bold' },
  footer: { position: 'absolute', bottom: 30, left: 40, right: 40, textAlign: 'center', fontSize: 9, color: '#999' },
  metaRow: { flexDirection: 'row', marginBottom: 4 },
  metaLabel: { fontSize: 10, color: '#666', width: 100 },
  metaValue: { fontSize: 10 },
});

const statusLabel: Record<string, string> = {
  pending: '承認待ち', approved: '承認済み', rejected: '差戻し', withdrawn: '取り下げ',
};

interface ApprovalReportProps {
  dateFrom: string;
  dateTo: string;
}

function ApprovalReportDocument({ dateFrom, dateTo }: ApprovalReportProps) {
  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.title}>承認申請一覧レポート</Text>
        <View style={pdfStyles.metaRow}>
          <Text style={pdfStyles.metaLabel}>出力期間:</Text>
          <Text style={pdfStyles.metaValue}>{dateFrom} 〜 {dateTo}</Text>
        </View>
        <View style={pdfStyles.metaRow}>
          <Text style={pdfStyles.metaLabel}>出力日時:</Text>
          <Text style={pdfStyles.metaValue}>{new Date().toLocaleDateString('ja-JP')}</Text>
        </View>
        <View style={pdfStyles.table}>
          <View style={pdfStyles.tableHeader}>
            <Text style={pdfStyles.headerCell}>申請番号</Text>
            <Text style={[pdfStyles.headerCell, { flex: 2 }]}>タイトル</Text>
            <Text style={pdfStyles.headerCell}>種別</Text>
            <Text style={pdfStyles.headerCell}>申請者</Text>
            <Text style={pdfStyles.headerCell}>ステータス</Text>
            <Text style={pdfStyles.headerCell}>申請日</Text>
          </View>
          {mockApprovals.map(a => (
            <View key={a.id} style={pdfStyles.tableRow}>
              <Text style={pdfStyles.cell}>{a.id}</Text>
              <Text style={[pdfStyles.cell, { flex: 2 }]}>{a.title}</Text>
              <Text style={pdfStyles.cell}>{a.type}</Text>
              <Text style={pdfStyles.cell}>{a.requesterName}</Text>
              <Text style={pdfStyles.cell}>{statusLabel[a.status]}</Text>
              <Text style={pdfStyles.cell}>{new Date(a.createdAt).toLocaleDateString('ja-JP')}</Text>
            </View>
          ))}
        </View>
        <Text style={pdfStyles.footer}>WorkFlow Pro - {new Date().toLocaleDateString('ja-JP')} 出力</Text>
      </Page>
    </Document>
  );
}

function TaskReportDocument({ dateFrom, dateTo }: ApprovalReportProps) {
  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.title}>タスク進捗レポート</Text>
        <View style={pdfStyles.metaRow}>
          <Text style={pdfStyles.metaLabel}>出力期間:</Text>
          <Text style={pdfStyles.metaValue}>{dateFrom} 〜 {dateTo}</Text>
        </View>
        <View style={pdfStyles.metaRow}>
          <Text style={pdfStyles.metaLabel}>出力日時:</Text>
          <Text style={pdfStyles.metaValue}>{new Date().toLocaleDateString('ja-JP')}</Text>
        </View>
        <View style={pdfStyles.table}>
          <View style={pdfStyles.tableHeader}>
            <Text style={[pdfStyles.headerCell, { flex: 2 }]}>タスク名</Text>
            <Text style={pdfStyles.headerCell}>種別</Text>
            <Text style={pdfStyles.headerCell}>開始日</Text>
            <Text style={pdfStyles.headerCell}>終了日</Text>
            <Text style={pdfStyles.headerCell}>進捗</Text>
          </View>
          {mockTasks.map(t => (
            <View key={t.id} style={pdfStyles.tableRow}>
              <Text style={[pdfStyles.cell, { flex: 2 }]}>{t.name}</Text>
              <Text style={pdfStyles.cell}>{t.type}</Text>
              <Text style={pdfStyles.cell}>{t.start}</Text>
              <Text style={pdfStyles.cell}>{t.end}</Text>
              <Text style={pdfStyles.cell}>{t.progress}%</Text>
            </View>
          ))}
        </View>
        <Text style={pdfStyles.footer}>WorkFlow Pro - {new Date().toLocaleDateString('ja-JP')} 出力</Text>
      </Page>
    </Document>
  );
}

function UserReportDocument({ dateFrom, dateTo }: ApprovalReportProps) {
  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.title}>ユーザー一覧レポート</Text>
        <View style={pdfStyles.metaRow}>
          <Text style={pdfStyles.metaLabel}>出力期間:</Text>
          <Text style={pdfStyles.metaValue}>{dateFrom} 〜 {dateTo}</Text>
        </View>
        <View style={pdfStyles.table}>
          <View style={pdfStyles.tableHeader}>
            <Text style={[pdfStyles.headerCell, { flex: 1.5 }]}>名前</Text>
            <Text style={[pdfStyles.headerCell, { flex: 2 }]}>メール</Text>
            <Text style={pdfStyles.headerCell}>部署</Text>
            <Text style={pdfStyles.headerCell}>ロール</Text>
          </View>
          {mockUsers.map(u => (
            <View key={u.id} style={pdfStyles.tableRow}>
              <Text style={[pdfStyles.cell, { flex: 1.5 }]}>{u.displayName}</Text>
              <Text style={[pdfStyles.cell, { flex: 2 }]}>{u.email}</Text>
              <Text style={pdfStyles.cell}>{u.department}</Text>
              <Text style={pdfStyles.cell}>{u.role}</Text>
            </View>
          ))}
        </View>
        <Text style={pdfStyles.footer}>WorkFlow Pro - {new Date().toLocaleDateString('ja-JP')} 出力</Text>
      </Page>
    </Document>
  );
}

type ReportType = '承認一覧' | 'タスク進捗' | 'ユーザー一覧';

export default function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>('承認一覧');
  const [dateFrom, setDateFrom] = useState('2025-01-01');
  const [dateTo, setDateTo] = useState('2025-03-31');

  const handleExcelExport = () => {
    let headers: string[];
    let rows: string[][];

    if (reportType === '承認一覧') {
      headers = ['申請番号', 'タイトル', '種別', '申請者', 'ステータス', '申請日'];
      rows = mockApprovals.map(a => [a.id, a.title, a.type, a.requesterName, statusLabel[a.status], new Date(a.createdAt).toLocaleDateString('ja-JP')]);
    } else if (reportType === 'タスク進捗') {
      headers = ['タスクID', 'タスク名', '種別', '開始日', '終了日', '進捗(%)'];
      rows = mockTasks.map(t => [t.id, t.name, t.type, t.start, t.end, String(t.progress)]);
    } else {
      headers = ['ユーザーID', '名前', 'メール', '部署', 'ロール'];
      rows = mockUsers.map(u => [u.id, u.displayName, u.email, u.department, u.role]);
    }

    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportType}_${dateFrom}_${dateTo}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getPdfDocument = () => {
    if (reportType === 'タスク進捗') return <TaskReportDocument dateFrom={dateFrom} dateTo={dateTo} />;
    if (reportType === 'ユーザー一覧') return <UserReportDocument dateFrom={dateFrom} dateTo={dateTo} />;
    return <ApprovalReportDocument dateFrom={dateFrom} dateTo={dateTo} />;
  };

  const getFileName = () => `${reportType}_${dateFrom}_${dateTo}.pdf`;

  return (
    <Box>
      <Typography variant="h5" fontWeight="bold" mb={3}>帳票出力</Typography>

      <Grid container spacing={3}>
        {/* Settings panel */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>帳票設定</Typography>
            <Stack spacing={2}>
              <FormControl fullWidth>
                <InputLabel>帳票種別</InputLabel>
                <Select value={reportType} label="帳票種別" onChange={e => setReportType(e.target.value as ReportType)}>
                  <MenuItem value="承認一覧">承認申請一覧</MenuItem>
                  <MenuItem value="タスク進捗">タスク進捗</MenuItem>
                  <MenuItem value="ユーザー一覧">ユーザー一覧</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="開始日" type="date" fullWidth
                value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="終了日" type="date" fullWidth
                value={dateTo} onChange={e => setDateTo(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />

              <Divider />

              <Typography variant="subtitle2" fontWeight="bold">PDF帳票</Typography>
              <PDFDownloadLink document={getPdfDocument()} fileName={getFileName()}>
                {({ loading }) => (
                  <Button
                    fullWidth variant="contained" color="error"
                    startIcon={<PdfIcon />}
                    disabled={loading}
                  >
                    {loading ? 'PDFを生成中...' : 'PDFダウンロード'}
                  </Button>
                )}
              </PDFDownloadLink>

              <Typography variant="subtitle2" fontWeight="bold" mt={1}>Excelエクスポート</Typography>
              <Button
                fullWidth variant="contained" color="success"
                startIcon={<ExcelIcon />}
                onClick={handleExcelExport}
              >
                CSVダウンロード
              </Button>
            </Stack>
          </Paper>
        </Grid>

        {/* Preview */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" fontWeight="bold" mb={2}>プレビュー</Typography>
            <Box sx={{ bgcolor: 'grey.50', p: 3, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h6" textAlign="center" mb={2}>{reportType}レポート</Typography>
              <Stack spacing={0.5} mb={2}>
                <Typography variant="body2"><strong>出力期間:</strong> {dateFrom} 〜 {dateTo}</Typography>
                <Typography variant="body2"><strong>出力日時:</strong> {new Date().toLocaleDateString('ja-JP')}</Typography>
                <Typography variant="body2"><strong>レコード数:</strong> {
                  reportType === '承認一覧' ? mockApprovals.length :
                  reportType === 'タスク進捗' ? mockTasks.length :
                  mockUsers.length
                } 件</Typography>
              </Stack>
              <Divider sx={{ my: 2 }} />

              {reportType === '承認一覧' && (
                <Stack spacing={0.5}>
                  {mockApprovals.slice(0, 5).map(a => (
                    <Box key={a.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="body2">{a.title}</Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="caption" color="text.secondary">{a.requesterName}</Typography>
                        <Chip label={statusLabel[a.status]} size="small"
                          color={a.status === 'approved' ? 'success' : a.status === 'rejected' ? 'error' : a.status === 'pending' ? 'warning' : 'default'}
                        />
                      </Stack>
                    </Box>
                  ))}
                  {mockApprovals.length > 5 && (
                    <Typography variant="caption" color="text.secondary" textAlign="center">
                      ...他 {mockApprovals.length - 5} 件
                    </Typography>
                  )}
                </Stack>
              )}

              {reportType === 'タスク進捗' && (
                <Stack spacing={0.5}>
                  {mockTasks.slice(0, 5).map(t => (
                    <Box key={t.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="body2">{t.name}</Typography>
                      <Stack direction="row" spacing={1}>
                        <Chip label={t.type} size="small" variant="outlined" />
                        <Chip label={`${t.progress}%`} size="small" color={t.progress >= 80 ? 'success' : t.progress >= 50 ? 'warning' : 'error'} />
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}

              {reportType === 'ユーザー一覧' && (
                <Stack spacing={0.5}>
                  {mockUsers.slice(0, 5).map(u => (
                    <Box key={u.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="body2">{u.displayName}</Typography>
                      <Stack direction="row" spacing={1}>
                        <Chip label={u.department} size="small" variant="outlined" />
                        <Chip label={u.role} size="small" color={u.role === 'admin' ? 'primary' : 'default'} />
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
