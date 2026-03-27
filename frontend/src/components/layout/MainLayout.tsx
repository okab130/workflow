import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, Typography, IconButton, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, Badge, Avatar, Menu,
  MenuItem, Divider, Tooltip, useMediaQuery, useTheme,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  BarChart as GanttIcon,
  CheckCircle as ApprovalIcon,

  Folder as FolderIcon,
  TableChart as TableIcon,
  PictureAsPdf as ReportIcon,
  People as UsersIcon,
  Notifications as NotificationsIcon,
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
  Logout as LogoutIcon,
  Person as PersonIcon,
  AccountTree as AccountTreeIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';

const DRAWER_WIDTH = 240;

const navItems = [
  { label: 'ダッシュボード', icon: <DashboardIcon />, path: '/dashboard', adminOnly: false },
  { label: 'ガントチャート', icon: <GanttIcon />, path: '/gantt', adminOnly: false },
  { label: '承認フロー', icon: <AccountTreeIcon />, path: '/approval', adminOnly: false },
  { label: '申請一覧', icon: <ApprovalIcon />, path: '/approval/list', adminOnly: false },
  { label: 'ファイル管理', icon: <FolderIcon />, path: '/explorer', adminOnly: false },
  { label: 'データ一覧', icon: <TableIcon />, path: '/items', adminOnly: false },
  { label: '帳票出力', icon: <ReportIcon />, path: '/reports', adminOnly: false },
  { label: 'ユーザー管理', icon: <UsersIcon />, path: '/admin/users', adminOnly: true },
];

export default function MainLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(!isMobile);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notifAnchor, setNotifAnchor] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout } = useAuthStore();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotificationStore();

  const handleNavClick = (path: string) => {
    navigate(path);
    if (isMobile) setDrawerOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const drawer = (
    <Box>
      <Toolbar sx={{ justifyContent: 'space-between', bgcolor: 'primary.main', color: 'white' }}>
        <Typography variant="h6" noWrap fontWeight="bold">WorkFlow Pro</Typography>
        {isMobile && (
          <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: 'white' }}>
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Toolbar>
      <Divider />
      <List dense>
        {navItems.map(item => {
          if (item.adminOnly && currentUser?.role !== 'admin') return null;
          const selected = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding>
              <ListItemButton
                selected={selected}
                onClick={() => handleNavClick(item.path)}
                sx={{ '&.Mui-selected': { bgcolor: 'primary.light', color: 'primary.contrastText' } }}
              >
                <ListItemIcon sx={{ color: selected ? 'primary.main' : 'inherit', minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => setDrawerOpen(!drawerOpen)} sx={{ mr: 2 }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
            {navItems.find(n => n.path === location.pathname)?.label || 'WorkFlow Pro'}
          </Typography>

          {/* Notifications */}
          <Tooltip title="通知">
            <IconButton color="inherit" onClick={e => setNotifAnchor(e.currentTarget)}>
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>
          <Menu
            anchorEl={notifAnchor}
            open={Boolean(notifAnchor)}
            onClose={() => setNotifAnchor(null)}
            PaperProps={{ sx: { width: 360, maxHeight: 480 } }}
          >
            <Box sx={{ px: 2, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" fontWeight="bold">通知</Typography>
              <Typography variant="caption" sx={{ cursor: 'pointer', color: 'primary.main' }} onClick={markAllAsRead}>
                すべて既読
              </Typography>
            </Box>
            <Divider />
            {notifications.slice(0, 8).map(n => (
              <MenuItem
                key={n.id}
                onClick={() => markAsRead(n.id)}
                sx={{ whiteSpace: 'normal', bgcolor: n.isRead ? 'transparent' : 'action.hover' }}
              >
                <Box>
                  <Typography variant="body2">{n.message}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(n.createdAt).toLocaleDateString('ja-JP')}
                  </Typography>
                </Box>
              </MenuItem>
            ))}
          </Menu>

          {/* User menu */}
          <Tooltip title={currentUser?.displayName}>
            <IconButton onClick={e => setAnchorEl(e.currentTarget)} sx={{ ml: 1 }}>
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main', fontSize: 14 }}>
                {currentUser?.displayName?.[0] || '?'}
              </Avatar>
            </IconButton>
          </Tooltip>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="subtitle2">{currentUser?.displayName}</Typography>
              <Typography variant="caption" color="text.secondary">{currentUser?.email}</Typography>
            </Box>
            <Divider />
            <MenuItem onClick={() => setAnchorEl(null)}>
              <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>
              プロフィール
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
              ログアウト
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      {isMobile ? (
        <Drawer
          variant="temporary"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }}
        >
          {drawer}
        </Drawer>
      ) : (
        <Drawer
          variant="persistent"
          open={drawerOpen}
          sx={{
            width: drawerOpen ? DRAWER_WIDTH : 0,
            flexShrink: 0,
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
          }}
        >
          {drawer}
        </Drawer>
      )}

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: 8,
          minHeight: '100vh',
          bgcolor: 'background.default',
          transition: theme.transitions.create('margin', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
