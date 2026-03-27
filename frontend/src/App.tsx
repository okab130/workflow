import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { theme } from './theme';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import GanttPage from './pages/GanttPage';
import ApprovalFlowPage from './pages/ApprovalFlowPage';
import ApprovalListPage from './pages/ApprovalListPage';
import FileExplorerPage from './pages/FileExplorerPage';
import ItemListPage from './pages/ItemListPage';
import ReportsPage from './pages/ReportsPage';
import UserManagementPage from './pages/UserManagementPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="gantt" element={<GanttPage />} />
            <Route path="approval" element={<ApprovalFlowPage />} />
            <Route path="approval/list" element={<ApprovalListPage />} />
            <Route path="explorer" element={<FileExplorerPage />} />
            <Route path="items" element={<ItemListPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="admin/users" element={<UserManagementPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
